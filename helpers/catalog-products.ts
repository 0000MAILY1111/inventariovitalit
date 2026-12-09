import type { Product } from '@/config/products'
import type { CatalogItem } from '@/lib/herbalife/types'
import { estadoTrasStock, type ItemInventario } from './inventory'

export type CatalogGroup = { name: string; category: string; sku: string; skus: string[]; slug: string; price: number; image?: string; flavors: string[]; size?: string }

const TONES = ['rose', 'sage', 'lime', 'mint', 'orange', 'purple']

export function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
  return h >>> 0
}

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

const guardadoDe = (g: CatalogGroup, inventario: Map<string, ItemInventario>) => g.skus.map((sku) => inventario.get(sku)).find(Boolean)

function productoDeCatalogo(g: CatalogGroup, inventario: Map<string, ItemInventario>): Product {
  const guardado = guardadoDe(g, inventario)
  const stock = guardado?.stock ?? 0
  return {
    id: hash(g.name) || 1, name: g.name, category: g.category, sku: g.sku, stock, cost: guardado?.costo ?? 0, price: g.price,
    sold: 0, status: estadoTrasStock('Disponible', stock), tone: TONES[hash(g.name + g.sku) % TONES.length],
    image: g.image, flavors: g.flavors, size: g.size, slug: g.slug, skus: g.skus, visible: true, origin: 'catalog',
  }
}

function productoLocal(item: ItemInventario): Product {
  return {
    id: hash(item.nombre + item.sku) || 1, name: item.nombre, category: item.categoria || 'General', sku: item.sku, stock: item.stock, cost: item.costo, price: item.precio,
    sold: 0, status: estadoTrasStock('Disponible', item.stock), tone: 'sage', visible: true, origin: 'local',
  }
}

export function mergeCatalog(current: Product[], groups: CatalogGroup[], inventario: ItemInventario[] = []): Product[] {
  const guardados = new Map(inventario.map((i) => [i.sku, i]))
  const existing = new Map(current.filter((p) => p.origin === 'catalog').map((p) => [p.name, p]))
  const live = groups.map((g) => {
    const ex = existing.get(g.name)
    if (!ex) return productoDeCatalogo(g, guardados)
    return { ...ex, category: g.category, sku: g.sku, skus: g.skus, slug: g.slug, image: g.image, flavors: g.flavors, size: g.size, price: g.price || ex.price }
  })
  const skusDelCatalogo = new Set(groups.flatMap((g) => g.skus))
  const locales = current.filter((p) => p.origin === 'local')
  const skusLocales = new Set(locales.map((p) => p.sku))
  const guardadosLocales = inventario.filter((i) => !skusDelCatalogo.has(i.sku) && !skusLocales.has(i.sku)).map(productoLocal)
  return [...locales, ...guardadosLocales, ...live]
}

export function aplicarInventario(current: Product[], inventario: ItemInventario[]): Product[] {
  if (!inventario.length) return current
  const guardados = new Map(inventario.map((i) => [i.sku, i]))
  const conocidos = new Set<string>()
  const actualizados = current.map((p) => {
    const guardado = [p.sku, ...(p.skus ?? [])].map((sku) => guardados.get(sku)).find(Boolean)
    ;[p.sku, ...(p.skus ?? [])].forEach((sku) => conocidos.add(sku))
    if (!guardado) return p
    return { ...p, stock: guardado.stock, cost: guardado.costo, status: estadoTrasStock(p.status === 'Agotado' ? 'Disponible' : p.status, guardado.stock) }
  })
  const nuevos = inventario.filter((i) => !conocidos.has(i.sku)).map(productoLocal)
  return [...nuevos, ...actualizados]
}
