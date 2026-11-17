import { BASE } from '@/config/demo-admin'
import type { Product } from '@/config/products'
import type { CatalogItem } from '@/lib/herbalife/types'

export type CatalogGroup = { name: string; category: string; sku: string; skus: string[]; slug: string; price: number; image?: string; flavors: string[]; size?: string }

const TONES = ['rose', 'sage', 'lime', 'mint', 'orange', 'purple']
const round2 = (n: number) => Math.round(n * 100) / 100

/** Hash estable (FNV-1a): da el mismo número para el mismo texto, para ids y stock de demostración repetibles. */
export function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
  return h >>> 0
}

/** El catálogo lista un ítem por sabor/tamaño; en el admin se gestiona un producto por nombre. */
export function groupCatalog(items: CatalogItem[]): CatalogGroup[] {
  const map = new Map<string, CatalogGroup>()
  for (const it of items) {
    const g = map.get(it.name)
    if (!g) {
      map.set(it.name, { name: it.name, category: it.category, sku: it.sku, skus: [it.sku], slug: it.slug, price: it.price ?? 0, image: it.image, flavors: it.flavor ? [it.flavor] : [], size: it.size })
    } else {
      if (!g.skus.includes(it.sku)) g.skus.push(it.sku)
      if (it.flavor && !g.flavors.includes(it.flavor)) g.flavors.push(it.flavor)
      if (!g.price && it.price) g.price = it.price
      if (!g.image && it.image) g.image = it.image
    }
  }
  return [...map.values()]
}

/** Stock, ventas y costo son DE DEMOSTRACIÓN (no existen en ninguna fuente pública). */
function seedProduct(g: CatalogGroup): Product {
  const h = hash(g.name + g.sku)
  const bucket = h % 64
  const stock = bucket < 3 ? 0 : bucket < 9 ? bucket - 3 || 1 : 6 + ((h >>> 6) % 55)
  return {
    id: hash(g.name) || 1, name: g.name, category: g.category, sku: g.sku, stock, cost: round2(g.price * 0.75), price: g.price,
    sold: 20 + ((h >>> 12) % 280), status: stock === 0 ? 'Agotado' : 'Disponible', tone: TONES[h % TONES.length],
    image: g.image, flavors: g.flavors, size: g.size, slug: g.slug, skus: g.skus, pv: round2(g.price * BASE.pvPerBs), visible: true, origin: 'catalog',
  }
}

/** Mezcla el catálogo en vivo con el inventario actual: conserva lo editado (stock, costo, visibilidad) y actualiza lo oficial. */
export function mergeCatalog(current: Product[], groups: CatalogGroup[]): Product[] {
  const existing = new Map(current.filter((p) => p.origin === 'catalog').map((p) => [p.name, p]))
  const live = groups.map((g) => {
    const ex = existing.get(g.name)
    if (!ex) return seedProduct(g)
    const price = g.price || ex.price
    return { ...ex, category: g.category, sku: g.sku, skus: g.skus, slug: g.slug, image: g.image, flavors: g.flavors, size: g.size, price, pv: round2(price * BASE.pvPerBs) }
  })
  return [...current.filter((p) => p.origin === 'local'), ...live]
}
