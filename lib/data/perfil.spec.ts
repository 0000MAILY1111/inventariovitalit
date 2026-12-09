import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const verifySession = vi.fn()
vi.mock('@/lib/session', () => ({ verifySession: () => verifySession() }))

const next = vi.fn()
const limit = vi.fn(() => ({ next }))
const sort = vi.fn(() => ({ limit }))
const find = vi.fn(() => ({ sort }))
const countDocuments = vi.fn()
const findOne = vi.fn()
const collection = vi.fn((name: string) => (name === 'ingresos' ? { find, countDocuments } : { findOne }))
vi.mock('@/lib/mongodb', () => ({ db: { collection: (name: string) => collection(name) } }))

import { getPerfil } from './perfil'

const sesion = {
  user: { id: 'u1', name: 'Ana Pérez', email: 'ana@x.com', celular: '+59171234567', ciudad: 'Sucre', direccion: 'Calle 1', codigoPatrocinador: 'BOL-1', role: 'cliente', createdAt: new Date('2026-11-01T10:00:00Z') },
}

beforeEach(() => {
  vi.clearAllMocks()
  verifySession.mockResolvedValue(sesion)
  next.mockResolvedValue({ fecha: new Date('2026-11-20T15:00:00Z') })
  countDocuments.mockResolvedValue(4)
  findOne.mockResolvedValue({ nivel: 'Cliente Registrado', pedidos: 2, totalComprado: 350 })
})

describe('getPerfil', () => {
  it('exige sesión antes de leer nada', async () => {
    verifySession.mockRejectedValue(new Error('REDIRECT:/login'))

    await expect(getPerfil()).rejects.toThrow('REDIRECT:/login')

    expect(collection).not.toHaveBeenCalled()
  })

  it('consulta solo los datos del usuario de la sesión', async () => {
    await getPerfil()

    expect(find).toHaveBeenCalledWith({ userId: 'u1' })
    expect(countDocuments).toHaveBeenCalledWith({ userId: 'u1' })
    expect(findOne).toHaveBeenCalledWith({ userId: 'u1' })
  })

  it('arma el perfil con los datos de la cuenta y su actividad', async () => {
    const perfil = await getPerfil()

    expect(perfil).toMatchObject({
      nombre: 'Ana Pérez',
      email: 'ana@x.com',
      celular: '+59171234567',
      ciudad: 'Sucre',
      direccion: 'Calle 1',
      codigoPatrocinador: 'BOL-1',
      role: 'cliente',
      ingresos: 4,
      ultimoIngreso: '2026-11-20T15:00:00.000Z',
      nivel: 'Cliente Registrado',
      pedidos: 2,
      totalComprado: 350,
    })
    expect(perfil.creadoEn).toBe('2026-11-01T10:00:00.000Z')
  })

  it('usa valores por defecto cuando faltan datos opcionales o la ficha', async () => {
    verifySession.mockResolvedValue({ user: { id: 'u2', name: 'Beto', email: 'beto@x.com', createdAt: new Date('2026-11-02T10:00:00Z') } })
    next.mockResolvedValue(null)
    countDocuments.mockResolvedValue(0)
    findOne.mockResolvedValue(null)

    const perfil = await getPerfil()

    expect(perfil).toMatchObject({ celular: '', ciudad: '', direccion: '', codigoPatrocinador: '', role: 'cliente', ultimoIngreso: null, ingresos: 0, nivel: 'Cliente Registrado', pedidos: 0, totalComprado: 0 })
  })
})
