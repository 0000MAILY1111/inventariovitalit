import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const checkRoles = vi.fn(async (..._roles: string[]): Promise<unknown> => ({ ok: true }))
vi.mock('@/lib/session', () => ({ checkRoles: (...roles: string[]) => checkRoles(...roles) }))

const toArray = vi.fn()
const find = vi.fn(() => ({ toArray }))
const bulkWrite = vi.fn()
const collection = vi.fn((_name: string) => ({ find, bulkWrite }))
vi.mock('@/lib/mongodb', () => ({ db: { collection: (name: string) => collection(name) } }))

import { getInventario, guardarInventario } from './inventario'

const item = { sku: '0001', nombre: 'Batido', stock: 12, costo: 240, precio: 320 }

beforeEach(() => {
  vi.clearAllMocks()
  checkRoles.mockResolvedValue({ ok: true })
  bulkWrite.mockResolvedValue({})
})

describe('getInventario', () => {
  it('exige el rol admin y no toca la base si no hay permiso', async () => {
    checkRoles.mockResolvedValue({ ok: false, status: 403, error: 'Sin permiso' })

    const r = await getInventario()

    expect(checkRoles).toHaveBeenCalledWith('admin')
    expect(r).toEqual({ ok: false, status: 403, error: 'Sin permiso' })
    expect(collection).not.toHaveBeenCalled()
  })

  it('convierte los documentos al formato del inventario', async () => {
    toArray.mockResolvedValue([{ sku: '0001', nombre: 'Batido', stock: 12, precio_compra: 240, precio_venta: 320, categoria: 'Control de Peso', origen: 'catalog' }, { sku: '9', nombre: 'X', stock: 0, precio_compra: 0, precio_venta: 1 }])

    const r = await getInventario()

    expect(r.ok && r.items).toEqual([
      { sku: '0001', nombre: 'Batido', stock: 12, costo: 240, precio: 320, categoria: 'Control de Peso', origen: 'catalog' },
      { sku: '9', nombre: 'X', stock: 0, costo: 0, precio: 1, categoria: undefined, origen: undefined },
    ])
  })

  it('nunca devuelve el _id interno de Mongo', async () => {
    toArray.mockResolvedValue([])

    await getInventario()

    expect(find).toHaveBeenCalledWith({}, { projection: { _id: 0 } })
  })
})

describe('guardarInventario', () => {
  it('no guarda nada si el usuario no es administrador', async () => {
    checkRoles.mockResolvedValue({ ok: false, status: 401, error: 'No autenticado' })

    const r = await guardarInventario([item])

    expect(r).toEqual({ ok: false, status: 401, error: 'No autenticado' })
    expect(bulkWrite).not.toHaveBeenCalled()
  })

  it('guarda cada producto por SKU, sin duplicarlo', async () => {
    const r = await guardarInventario([item, { ...item, sku: '0002', nombre: 'Té', stock: 0 }])

    expect(r).toEqual({ ok: true, guardados: 2 })
    const [operaciones, opciones] = bulkWrite.mock.calls[0]
    expect(operaciones).toHaveLength(2)
    expect(operaciones[0].updateOne.filter).toEqual({ sku: '0001' })
    expect(operaciones[0].updateOne.upsert).toBe(true)
    expect(operaciones[0].updateOne.update.$set).toMatchObject({ nombre: 'Batido', stock: 12, precio_compra: 240, precio_venta: 320 })
    expect(opciones).toEqual({ ordered: false })
  })

  it.each([
    ['stock negativo', { ...item, stock: -1 }, 'El stock no puede ser negativo.'],
    ['stock con decimales', { ...item, stock: 1.5 }, 'El stock debe ser un número entero.'],
    ['costo negativo', { ...item, costo: -5 }, 'El costo no puede ser negativo.'],
    ['precio negativo', { ...item, precio: -0.01 }, 'El precio no puede ser negativo.'],
    ['sku vacío', { ...item, sku: '  ' }, 'Falta el SKU.'],
    ['nombre vacío', { ...item, nombre: '' }, 'Falta el nombre del producto.'],
  ])('rechaza %s y no escribe en la base', async (_motivo, malo, mensaje) => {
    const r = await guardarInventario([item, malo])

    expect(r).toEqual({ ok: false, status: 400, error: mensaje })
    expect(bulkWrite).not.toHaveBeenCalled()
  })

  it.each([
    ['stock como texto', { ...item, stock: '5' }],
    ['sku como objeto (inyección NoSQL)', { ...item, sku: { $ne: null } }],
    ['stock como objeto', { ...item, stock: { $gt: 0 } }],
    ['origen desconocido', { ...item, origen: 'otro' }],
  ])('rechaza %s', async (_motivo, malo) => {
    const r = await guardarInventario([malo])

    expect(r.ok).toBe(false)
    expect(bulkWrite).not.toHaveBeenCalled()
  })

  it.each([[undefined], [null], ['texto'], [{}], [[]]])('rechaza la entrada %j', async (entrada) => {
    expect((await guardarInventario(entrada)).ok).toBe(false)
  })

  it('rechaza más de 500 productos por solicitud', async () => {
    const r = await guardarInventario(Array.from({ length: 501 }, (_, i) => ({ ...item, sku: `S${i}` })))

    expect(r.ok).toBe(false)
  })
})
