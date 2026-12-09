import { describe, expect, it } from 'vitest'
import type { Product } from '@/config/products'
import { ajustarCosto, ajustarStock, estadoTrasStock, fijarStock, MAX_STOCK, parseCantidad, parseMonto } from './inventory'

const producto = (id: number, stock: number, extra: Partial<Product> = {}): Product => ({ id, name: `Producto ${id}`, category: 'General', sku: `S${id}`, stock, cost: 100, price: 150, sold: 0, status: stock ? 'Disponible' : 'Agotado', tone: 'sage', ...extra })

describe('parseCantidad', () => {
  it.each([[0, 0], [7, 7], ['12', 12], [' 5 ', 5], [MAX_STOCK, MAX_STOCK]])('acepta %j', (entrada, esperado) => {
    expect(parseCantidad(entrada)).toEqual({ ok: true, value: esperado })
  })

  it.each([-1, '-1', -0.5, '-100'])('rechaza el negativo %j', (entrada) => {
    expect(parseCantidad(entrada)).toEqual({ ok: false, error: 'La cantidad no puede ser negativa.' })
  })

  it.each([1.5, '2.5', '0.1'])('rechaza el decimal %j', (entrada) => {
    expect(parseCantidad(entrada)).toEqual({ ok: false, error: 'La cantidad debe ser un número entero.' })
  })

  it.each(['', '   ', null, undefined])('rechaza el vacío %j', (entrada) => {
    expect(parseCantidad(entrada)).toEqual({ ok: false, error: 'Ingresa una cantidad.' })
  })

  it.each(['abc', 'NaN', Number.NaN, Infinity, '1e999', {}, []])('rechaza lo que no es número %j', (entrada) => {
    expect(parseCantidad(entrada).ok).toBe(false)
  })

  it('rechaza cantidades por encima del máximo', () => {
    expect(parseCantidad(MAX_STOCK + 1).ok).toBe(false)
  })
})

describe('parseMonto', () => {
  it('acepta montos válidos y los redondea a 2 decimales', () => {
    expect(parseMonto('10.456')).toEqual({ ok: true, value: 10.46 })
    expect(parseMonto(0)).toEqual({ ok: true, value: 0 })
  })

  it.each([-1, '-0.01'])('rechaza el negativo %j', (entrada) => {
    expect(parseMonto(entrada, 'El costo')).toEqual({ ok: false, error: 'El costo no puede ser negativo.' })
  })

  it.each(['', null, undefined, 'abc'])('rechaza %j', (entrada) => {
    expect(parseMonto(entrada).ok).toBe(false)
  })

  it('rechaza montos descomunales', () => {
    expect(parseMonto(99_999_999).ok).toBe(false)
  })
})

describe('estadoTrasStock', () => {
  it('pasa a Agotado en 0 y a Disponible con stock', () => {
    expect(estadoTrasStock('Disponible', 0)).toBe('Agotado')
    expect(estadoTrasStock('Agotado', 3)).toBe('Disponible')
  })

  it('respeta los productos no disponibles en Bolivia', () => {
    expect(estadoTrasStock('No disponible en Bolivia', 0)).toBe('No disponible en Bolivia')
    expect(estadoTrasStock('No disponible en Bolivia', 9)).toBe('No disponible en Bolivia')
  })
})

describe('fijarStock', () => {
  it('cambia solo el producto indicado y actualiza su estado', () => {
    const lista = [producto(1, 5), producto(2, 8)]

    const nueva = fijarStock(lista, 1, 0)

    expect(nueva[0]).toMatchObject({ stock: 0, status: 'Agotado' })
    expect(nueva[1]).toBe(lista[1])
  })

  it('no modifica la lista original', () => {
    const lista = [producto(1, 5)]

    fijarStock(lista, 1, 99)

    expect(lista[0].stock).toBe(5)
  })
})

describe('ajustarStock', () => {
  it('suma y resta unidades', () => {
    const lista = [producto(1, 5), producto(2, 8)]

    const sumar = ajustarStock(lista, [1], 10)
    const restar = ajustarStock(lista, [2], -3)

    expect(sumar.ok && sumar.value[0].stock).toBe(15)
    expect(restar.ok && restar.value[1].stock).toBe(5)
  })

  it('rechaza un ajuste que dejaría el stock en negativo y no cambia nada', () => {
    const lista = [producto(1, 5)]

    const r = ajustarStock(lista, [1], -6)

    expect(r.ok).toBe(false)
    expect(!r.ok && r.error).toContain('no puede quedar negativo')
    expect(lista[0].stock).toBe(5)
  })

  it('permite dejar el stock exactamente en 0 y marca Agotado', () => {
    const r = ajustarStock([producto(1, 5)], [1], -5)

    expect(r.ok && r.value[0]).toMatchObject({ stock: 0, status: 'Agotado' })
  })

  it('con varios productos, basta que uno quede negativo para rechazar todo', () => {
    const lista = [producto(1, 10), producto(2, 2), producto(3, 1)]

    const r = ajustarStock(lista, [1, 2, 3], -5)

    expect(r.ok).toBe(false)
    expect(!r.ok && r.error).toContain('y 1 más')
  })

  it('un producto fuera de la selección no cuenta para la validación', () => {
    const lista = [producto(1, 10), producto(2, 0)]

    expect(ajustarStock(lista, [1], -5).ok).toBe(true)
  })

  it.each([0, 1.5, 'abc', Number.NaN, MAX_STOCK + 1])('rechaza el ajuste inválido %j', (delta) => {
    expect(ajustarStock([producto(1, 5)], [1], delta).ok).toBe(false)
  })

  it('rechaza pasar del stock máximo', () => {
    expect(ajustarStock([producto(1, MAX_STOCK)], [1], 1).ok).toBe(false)
  })
})

describe('ajustarCosto', () => {
  it('sube y baja el costo por porcentaje con 2 decimales', () => {
    const lista = [producto(1, 5, { cost: 100 })]

    const sube = ajustarCosto(lista, [1], 10)
    const baja = ajustarCosto(lista, [1], -25)

    expect(sube.ok && sube.value[0].cost).toBe(110)
    expect(baja.ok && baja.value[0].cost).toBe(75)
  })

  it('rechaza bajar más de 100% porque el costo quedaría negativo', () => {
    expect(ajustarCosto([producto(1, 5)], [1], -101).ok).toBe(false)
  })

  it('permite bajar exactamente 100% (costo 0)', () => {
    const r = ajustarCosto([producto(1, 5, { cost: 80 })], [1], -100)

    expect(r.ok && r.value[0].cost).toBe(0)
  })

  it.each([0, 'abc', Number.NaN, 5000])('rechaza el porcentaje inválido %j', (pct) => {
    expect(ajustarCosto([producto(1, 5)], [1], pct).ok).toBe(false)
  })
})
