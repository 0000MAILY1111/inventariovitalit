import { describe, expect, it } from 'vitest'
import type { Product } from '@/config/products'
import type { CatalogItem } from '@/lib/herbalife/types'
import { aplicarInventario, groupCatalog, mergeCatalog } from './catalog-products'

const item = (over: Partial<CatalogItem>): CatalogItem => ({ slug: 's', sku: '0001', name: 'Batido', category: 'Control de Peso', price: 320, available: true, ...over }) as CatalogItem
const grupos = () => groupCatalog([item({ sku: '0001', slug: 'batido-vainilla', flavor: 'Vainilla' }), item({ sku: '0100', name: 'Té', slug: 'te', price: 195 })])

describe('groupCatalog', () => {
  it('pone cada sabor y presentación en su propia fila, con su precio', () => {
    const tes = groupCatalog([
      item({ sku: '1638', name: 'Té', flavor: 'Chai', size: '51 g', price: 305 }),
      item({ sku: '0106', name: 'Té', flavor: 'Original', size: '102 g', price: 533 }),
      item({ sku: '0188', name: 'Té', flavor: 'Limón', size: '102 g', price: 533 }),
    ])

    expect(tes.map((g) => [g.name, g.price, g.skus])).toEqual([['Té · Chai · 51 g', 305, ['1638']], ['Té · Original · 102 g', 533, ['0106']], ['Té · Limón · 102 g', 533, ['0188']]])
  })

  it('no repite un código y deja el nombre tal cual si solo hay una presentación', () => {
    expect(groupCatalog([item({ flavor: 'Vainilla' }), item({ flavor: 'Vainilla' })]).map((g) => g.name)).toEqual(['Batido'])
  })
})

describe('mergeCatalog — inventario que empieza en 0', () => {
  it('sin datos guardados todos los productos salen con stock 0, costo 0 y agotados', () => {
    const productos = mergeCatalog([], grupos())

    expect(productos).toHaveLength(2)
    productos.forEach((p) => expect(p).toMatchObject({ stock: 0, cost: 0, sold: 0, status: 'Agotado' }))
  })

  it('el precio y los datos del catálogo oficial se conservan', () => {
    const [batido] = mergeCatalog([], grupos())

    expect(batido).toMatchObject({ name: 'Batido', price: 320, category: 'Control de Peso', origin: 'catalog' })
  })

  it('aplica el stock y el costo guardados por código', () => {
    const productos = mergeCatalog([], grupos(), [{ sku: '0001', nombre: 'Batido', stock: 12, costo: 240, precio: 320 }])

    expect(productos.find((p) => p.name === 'Batido')).toMatchObject({ stock: 12, cost: 240, status: 'Disponible' })
    expect(productos.find((p) => p.name === 'Té')).toMatchObject({ stock: 0 })
  })

  it('no inventa ventas', () => {
    const [batido] = mergeCatalog([], grupos())

    expect(batido.sold).toBe(0)
  })

  it('un refresco del catálogo no pisa las ediciones hechas en pantalla', () => {
    const primera = mergeCatalog([], grupos())
    const editada: Product[] = primera.map((p) => p.name === 'Té' ? { ...p, stock: 9 } : p)

    const segunda = mergeCatalog(editada, grupos())

    expect(segunda.find((p) => p.name === 'Té')?.stock).toBe(9)
  })

  it('recupera los productos propios guardados que no están en el catálogo', () => {
    const productos = mergeCatalog([], grupos(), [{ sku: 'MIO-1', nombre: 'Producto propio', stock: 4, costo: 10, precio: 15, categoria: 'Otros' }])

    expect(productos.find((p) => p.sku === 'MIO-1')).toMatchObject({ name: 'Producto propio', stock: 4, cost: 10, price: 15, category: 'Otros', origin: 'local', status: 'Disponible' })
  })

  it('no duplica un producto propio que ya está en pantalla', () => {
    const local = mergeCatalog([], grupos(), [{ sku: 'MIO-1', nombre: 'Propio', stock: 4, costo: 1, precio: 2 }])

    const otra = mergeCatalog(local, grupos(), [{ sku: 'MIO-1', nombre: 'Propio', stock: 4, costo: 1, precio: 2 }])

    expect(otra.filter((p) => p.sku === 'MIO-1')).toHaveLength(1)
  })
})

describe('aplicarInventario', () => {
  it('pone el stock y el costo guardados sobre los productos ya cargados', () => {
    const base = mergeCatalog([], grupos())

    const productos = aplicarInventario(base, [{ sku: '0100', nombre: 'Té', stock: 30, costo: 140, precio: 195 }])

    expect(productos.find((p) => p.name === 'Té')).toMatchObject({ stock: 30, cost: 140, status: 'Disponible' })
    expect(productos.find((p) => p.name === 'Batido')).toMatchObject({ stock: 0, status: 'Agotado' })
  })

  it('un stock guardado en 0 deja el producto agotado', () => {
    const base = mergeCatalog([], grupos(), [{ sku: '0100', nombre: 'Té', stock: 5, costo: 1, precio: 2 }])

    const productos = aplicarInventario(base, [{ sku: '0100', nombre: 'Té', stock: 0, costo: 1, precio: 2 }])

    expect(productos.find((p) => p.name === 'Té')?.status).toBe('Agotado')
  })

  it('agrega los productos propios que todavía no estaban en pantalla', () => {
    const productos = aplicarInventario(mergeCatalog([], grupos()), [{ sku: 'MIO-9', nombre: 'Mío', stock: 2, costo: 3, precio: 4 }])

    expect(productos.find((p) => p.sku === 'MIO-9')).toMatchObject({ origin: 'local', stock: 2 })
  })

  it('sin inventario guardado no cambia nada', () => {
    const base = mergeCatalog([], grupos())

    expect(aplicarInventario(base, [])).toBe(base)
  })

  it('no duplica productos al aplicarlo dos veces', () => {
    const inv = [{ sku: 'MIO-9', nombre: 'Mío', stock: 2, costo: 3, precio: 4 }]
    const una = aplicarInventario(mergeCatalog([], grupos()), inv)

    const dos = aplicarInventario(una, inv)

    expect(dos.filter((p) => p.sku === 'MIO-9')).toHaveLength(1)
  })
})

describe('mergeCatalog — el inventario guardado llega antes que el catálogo', () => {
  it('no duplica los productos del catálogo', () => {
    const guardado = [{ sku: '0001', nombre: 'Batido', stock: 5, costo: 200, precio: 320, origen: 'catalog' as const }]
    const productos = mergeCatalog(aplicarInventario([], guardado), grupos(), guardado)

    expect(productos).toHaveLength(2)
    expect(productos.find((p) => p.name === 'Batido')).toMatchObject({ stock: 5, cost: 200, origin: 'catalog' })
  })
})
