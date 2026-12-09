import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const countDocuments = vi.fn()
const updateOne = vi.fn()
const insertOne = vi.fn()
const createIndex = vi.fn()
const collection = vi.fn((name: string) => ({ countDocuments, updateOne, insertOne, createIndex, name }))
vi.mock('@/lib/mongodb', () => ({ db: { collection: (name: string) => collection(name) } }))

import { asegurarIndices, crearFichaCliente, esPrimerUsuario, registrarIngreso } from './sistema'

beforeEach(() => vi.clearAllMocks())

describe('esPrimerUsuario', () => {
  it('es verdadero cuando no hay usuarios', async () => {
    countDocuments.mockResolvedValue(0)

    expect(await esPrimerUsuario()).toBe(true)
  })

  it('es falso cuando ya existe al menos uno', async () => {
    countDocuments.mockResolvedValue(1)

    expect(await esPrimerUsuario()).toBe(false)
  })
})

describe('crearFichaCliente', () => {
  it('crea la ficha una sola vez por usuario', async () => {
    await crearFichaCliente({ id: 'u1', name: 'Ana Pérez', email: 'ana@x.com', ciudad: 'Oruro' })

    const [filtro, update, opciones] = updateOne.mock.calls[0]
    expect(collection).toHaveBeenCalledWith('clientes')
    expect(filtro).toEqual({ userId: 'u1' })
    expect(opciones).toEqual({ upsert: true })
    expect(update.$setOnInsert).toMatchObject({ userId: 'u1', ciudad: 'Oruro', nivel: 'Cliente Registrado', pedidos: 0, totalComprado: 0, ultimoPedido: null })
    expect(update.$set).toBeUndefined()
  })
})

describe('registrarIngreso', () => {
  it('anota usuario, ip y navegador', async () => {
    await registrarIngreso({ userId: 'u1', ipAddress: '1.2.3.4', userAgent: 'Edge' })

    const doc = insertOne.mock.calls[0][0]
    expect(collection).toHaveBeenCalledWith('ingresos')
    expect(doc).toMatchObject({ userId: 'u1', ip: '1.2.3.4', navegador: 'Edge' })
    expect(doc.fecha).toBeInstanceOf(Date)
  })

  it('guarda null si faltan la ip o el navegador', async () => {
    await registrarIngreso({ userId: 'u1' })

    expect(insertOne.mock.calls[0][0]).toMatchObject({ ip: null, navegador: null })
  })
})

describe('asegurarIndices', () => {
  it('crea el índice único de clientes por userId', async () => {
    await asegurarIndices()

    expect(createIndex).toHaveBeenCalledWith({ userId: 1 }, { unique: true })
    expect(createIndex).toHaveBeenCalledWith({ userId: 1, fecha: -1 })
  })

  it('no vuelve a crear los índices en llamadas posteriores', async () => {
    await asegurarIndices()
    await asegurarIndices()

    expect(createIndex).not.toHaveBeenCalled()
  })
})
