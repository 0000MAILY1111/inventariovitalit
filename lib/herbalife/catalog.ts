import { promises as fs } from 'node:fs'
import path from 'node:path'
import seed from '@/data/herbalife-catalog.json'
import type { CatalogItem,CatalogSnapshot, CategoryCount, ProductDetail, ProductTab, Variant } from './types'

/**
 * Lector del catálogo público de Herbalife Bolivia.
 * - Solo usa páginas públicas: el sitemap que publica robots.txt y las fichas de producto (HTML).
 * - No usa la API privada ni sus claves.
 * - Es cortés: identifica al cliente, limita la concurrencia, deja pausas y guarda el resultado en caché.
 */
const ORIGIN = 'https://www.herbalife.com'
const MARKET = 'es-bo'
const SITEMAP = `${ORIGIN}/${MARKET}/products_sitemap.xml`
const CACHE_VERSION = 4                // subir al cambiar el formato de los datos: invalida cachés viejos
const TTL_MS = 15 * 60 * 1000          // el catálogo se considera fresco 15 minutos
const MIN_REFRESH_GAP_MS = 60 * 1000   // nunca refrescar más de una vez por minuto
const CONCURRENCY = 3
const PAUSE_MS = 250
const CACHE_FILE = path.join(process.cwd(), '.cache', 'herbalife-catalog.json')
const UA = 'VitalifeCatalogReader/1.0 (+catalogo de distribuidor independiente)'

const CATEGORY_LABELS: Record<string, string> = {
  'potenciadores-de-proteina': 'Potenciadores de Proteína',
  'energia': 'Energía',
  'vitaminas-suplementos': 'Vitaminas & Suplementos',
  'cuidado-piel': 'Cuidado de la Piel',
  'cuidado-corporal': 'Cuidado Corporal',
  'bienestar-digestivo': 'Bienestar Digestivo',
  'preservacion-masa-muscular': 'Masa Muscular',
  'bienestar-corazon': 'Bienestar del Corazón',
  'bienestar-cerebro': 'Bienestar del Cerebro',
  'bienestar-huesos-articulaciones': 'Huesos y Articulaciones',
  'bienestar-piel': 'Bienestar de la Piel',
  'relajacion': 'Relajación',
  'rendimiento': 'Rendimiento',
  'recuperacion': 'Recuperación',
}
/** Reubicaciones propias de la tienda: producto (por nombre) → categoría, sobre la clasificación original del sitio. */
const CATEGORY_OVERRIDES: Record<string, string> = {
  'Fibra Activa': 'bienestar-digestivo',
  'Herbalifeline': 'bienestar-corazon', // Omega 3
  // Huesos y Articulaciones: calcio y multivitamínico
  'Xtra-Cal Advanced': 'bienestar-huesos-articulaciones',
  'Fórmula 2 Complejo Multivitamínico': 'bienestar-huesos-articulaciones',
  // Masa Muscular: proteínas y creatina
  'Proteína en Polvo': 'preservacion-masa-muscular',
  'Bebida de Proteína en Polvo': 'preservacion-masa-muscular',
  'Crocante de Proteína': 'preservacion-masa-muscular',
  'Beverage Mix': 'preservacion-masa-muscular',
  'Herbalife24 Rebuild Strength': 'preservacion-masa-muscular',
  // Rendimiento: creatina, N-R-G y Liftoff
  'Herbalife24 Creatina': 'rendimiento',
  'N-R-G': 'rendimiento',
  'Liftoff®': 'rendimiento',
}

const humanize = (id: string) => CATEGORY_LABELS[id] ?? id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase())

/* ---------- utilidades ---------- */
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function getText(url: string, retries = 1): Promise<string> {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'es-BO,es;q=0.9' }, signal: AbortSignal.timeout(20000), cache: 'no-store' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.text()
    } catch (err) {
      if (attempt >= retries) throw err
      await sleep(800)
    }
  }
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Ntilde: 'Ñ', reg: '®', trade: '™', deg: '°' }
function decode(s: string) {
  return s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === '#') { const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(code) ? String.fromCodePoint(code) : m }
    return ENTITIES[e] ?? m
  })
}
/** HTML → líneas de texto plano (sin etiquetas; los <li> quedan con viñeta). */
export function htmlToBlocks(html?: string): string[] {
  if (!html) return []
  const text = decode(html
    .replace(/<li[^>]*>/gi, '\n• ')
    .replace(/<\/(p|li|div|h[1-6]|ul|ol|tr)>|<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ''))
  return text.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean)
}

const abs = (u?: string) => !u ? undefined : u.startsWith('http') ? u : `${ORIGIN}/assets${u}`
const imgOf = (img: any) => abs(img?.desktopImage?._publishUrl ?? img?.desktopImage?._path)
const swatchUrl = (name?: string) => name ? `${ORIGIN}/assets/global-reusable-assets/swatches/sw_${name.replace(/-/g, '_')}.png` : undefined

/* ---------- parser de una ficha ---------- */
type RawVariant = { text: string; canonicalURL: string }

function parseProduct(html: string, slug: string): { detail: ProductDetail; flavorRaw: (RawVariant & { flavorName?: string })[] } {
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)
  if (!m) throw new Error('Sin datos en la ficha')
  const pd = JSON.parse(m[1]).props.pageProps.productDetails.productData
  const v = pd.variant
  const a = v.aemresponse
  const productName: string = a.product?.name ?? v.name?.['es-BO'] ?? slug
  const categoryId: string = CATEGORY_OVERRIDES[productName] ?? v.category_id ?? 'otros'
  const price = typeof v.price?.centAmount === 'number' ? v.price.centAmount : null
  const images = [imgOf(a.defaultImage), ...(a.additionalImages ?? []).map(imgOf)].filter(Boolean) as string[]
  const tabs: ProductTab[] = (a.productTabs ?? []).map((t: any): ProductTab => {
    const blocks = [
      ...htmlToBlocks(t.description?.html), ...htmlToBlocks(t.descriptionLeft?.html), ...htmlToBlocks(t.descriptionRight?.html),
      ...(t.accordion ?? []).flatMap((acc: any) => [acc?.title, ...htmlToBlocks(acc?.description?.html)].filter(Boolean)),
      ...htmlToBlocks(t.ingredients?.html), ...htmlToBlocks(t.allergenInfo?.html),
    ]
    return { title: String(t.title ?? ''), blocks }
  }).filter((t: ProductTab) => t.title && t.blocks.length)
  const ov = pd.otherVariants ?? {}
  const sizeText = a.attributes?.size1?.values?.[0] ?? ov.size?.find((s: any) => s.canonicalURL === slug)?.text
  const flavorText = a.attributes?.flavor?.values?.[0] ?? ov.flavor?.find((s: any) => s.canonicalURL === slug)?.text
  const detail: ProductDetail = {
    slug, sku: v.sku, name: a.product?.name ?? v.name?.['es-BO'] ?? slug, categoryId, category: humanize(categoryId),
    price, available: Boolean(pd.isProductAvailable), flavor: flavorText, size: sizeText, image: images[0],
    summary: htmlToBlocks(a.product?.shortDescription?.html).join(' ') || (a.metaDescription ?? ''),
    badge: v.productTag && v.productTag !== 'None' ? String(v.productTag) : undefined,
    images, flavors: [], sizes: [], tabs, disclaimer: htmlToBlocks(a.skuDisclaimer?.html).join(' ') || undefined,
    sourceUrl: `${ORIGIN}/${MARKET}/u/products/${slug}`,
  }
  return { detail, flavorRaw: ov.flavor ?? [] }
}

/* ---------- construcción del catálogo ---------- */
async function build(): Promise<CatalogSnapshot> {
  const xml = await getText(SITEMAP)
  const slugs = [...xml.matchAll(/<loc>([^<]*\/u\/products\/([^<\/]+))<\/loc>/g)].map((x) => x[2])
  if (!slugs.length) throw new Error('El sitemap no listó productos')

  const parsed = new Map<string, ReturnType<typeof parseProduct>>()
  let next = 0
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (next < slugs.length) {
      const slug = slugs[next++]
      try { parsed.set(slug, parseProduct(await getText(`${ORIGIN}/${MARKET}/u/products/${slug}`), slug)) } catch { /* se omite el producto que falle */ }
      await sleep(PAUSE_MS)
    }
  }))

  // Variantes: el sitio lista un tamaño por cada sabor, así que se agrupan por producto (mismo nombre)
  const swatchBySlug = new Map<string, string>()
  for (const p of parsed.values()) for (const f of p.flavorRaw) if (f.flavorName) swatchBySlug.set(f.canonicalURL, f.flavorName)
  const all = [...parsed.values()].map((p) => p.detail)
  const pick = (group: ProductDetail[], flavor: string | undefined, size: string | undefined) =>
    group.find((x) => x.flavor === flavor && x.size === size) ?? group.find((x) => x.flavor === flavor) ?? group.find((x) => x.size === size) ?? group[0]
  const details: Record<string, ProductDetail> = {}
  for (const d of all) {
    const group = all.filter((x) => x.name === d.name)
    const flavors = [...new Set(group.map((x) => x.flavor).filter(Boolean))] as string[]
    const sizes = [...new Set(group.map((x) => x.size).filter(Boolean))] as string[]
    d.flavors = flavors.map((f): Variant => { const t = pick(group.filter((x) => x.flavor === f), f, d.size); return { text: f, slug: t.slug, price: t.price, swatch: swatchUrl(swatchBySlug.get(t.slug)) } })
    d.sizes = sizes.map((z): Variant => { const t = pick(group.filter((x) => x.size === z), d.flavor, z); return { text: z, slug: t.slug, price: t.price } })
    details[d.slug] = d
  }
  const items: CatalogItem[] = Object.values(details).map(({ images, flavors, sizes, tabs, disclaimer, sourceUrl, ...item }) => item)
  if (!items.length) throw new Error('No se pudo leer ningún producto')
  return { version: CACHE_VERSION, updatedAt: Date.now(), items, details }
}

/* ---------- caché (memoria + archivo) con refresco en segundo plano ---------- */
const g = globalThis as unknown as { __hlCatalog?: { snap?: CatalogSnapshot; inflight?: Promise<CatalogSnapshot>; lastAttempt?: number } }
const state = (g.__hlCatalog ??= {})

async function refresh(): Promise<CatalogSnapshot> {
  if (state.inflight) return state.inflight
  state.lastAttempt = Date.now()
  state.inflight = build().then(async (snap) => {
    state.snap = snap
    try { await fs.mkdir(path.dirname(CACHE_FILE), { recursive: true }); await fs.writeFile(CACHE_FILE, JSON.stringify(snap)) } catch { /* caché en disco opcional */ }
    return snap
  }).finally(() => { state.inflight = undefined })
  return state.inflight
}

export async function getCatalog(): Promise<{ snap: CatalogSnapshot; stale: boolean }> {
  if (state.snap && state.snap.version !== CACHE_VERSION) state.snap = undefined
  if (!state.snap) {
    try {
      const fromDisk = JSON.parse(await fs.readFile(CACHE_FILE, 'utf8')) as CatalogSnapshot
      if (fromDisk.version === CACHE_VERSION) state.snap = fromDisk
    } catch { /* sin caché en disco */ }
  }
  // En el deploy no hay .cache y rastrear todas las fichas excede el límite de tiempo: se parte de la copia incluida en el repo.
  if (!state.snap && (seed as CatalogSnapshot).version === CACHE_VERSION) state.snap = seed as CatalogSnapshot
  const age = state.snap ? Date.now() - state.snap.updatedAt : Infinity
  const mayRefresh = Date.now() - (state.lastAttempt ?? 0) > MIN_REFRESH_GAP_MS
  if (!state.snap) return { snap: await refresh(), stale: false }            // primera carga: esperar
  if (age > TTL_MS && mayRefresh) refresh().catch(() => {})                   // viejo: responder ya y refrescar atrás
  return { snap: state.snap, stale: age > TTL_MS }
}

export function categoriesOf(items: CatalogItem[]): CategoryCount[] {
  const map = new Map<string, CategoryCount>()
  for (const i of items) map.set(i.categoryId, { id: i.categoryId, label: i.category, count: (map.get(i.categoryId)?.count ?? 0) + 1 })
  return [...map.values()].sort((a, b) => b.count - a.count)
}
