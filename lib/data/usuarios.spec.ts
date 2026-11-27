import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const checkAdmin = vi.fn()
vi.mock('@/lib/session', () => ({ checkAdmin: () => checkAdmin() }))

const toArrayUsuarios = vi.fn()
const toArrayIngresos = vi.fn()
const find = vi.fn()
const aggregate = vi.fn()
const collection = vi.fn((name: string) => (name === 'usuarios' ? { find } : { aggregate }))
vi.mock('@/lib/mongodb', () => ({ db: { collection: (name: string) => collection(name) } }))

import { getUsuarios } from './usuarios'

beforeEach(() => {
  vi.clearAllMocks()
  find.mockReturnValue({ sort: () => ({ toArray: toArrayUsuarios }) })
  aggregate.mockReturnValue({ toArray: toArrayIngresos })
})

describe('getUsuarios', () => {
  it('no toca la base de datos si no hay sesión', async () => {
    checkAdmin.mockResolvedValue({ ok: false, status: 401, error: 'No autenticado' })

    const result = await getUsuarios()

    expect(result).toEqual({ ok: false, status: 401, error: 'No autenticado' })
    expect(collection).not.toHaveBeenCalled()
  })

  it('no toca la base de datos si el usuario no es administrador', async () => {
    checkAdmin.mockResolvedValue({ ok: false, status: 403, error: 'Sin permiso' })

    const result = await getUsuarios()

    expect(result).toEqual({ ok: false, status: 403, error: 'Sin permiso' })
    expect(collection).not.toHaveBeenCalled()
  })

  it('nunca pide la contraseña ni datos de sesión de los usuarios', async () => {
    checkAdmin.mockResolvedValue({ ok: true })
    toArrayUsuarios.mockResolvedValue([])
    toArrayIngresos.mockResolvedValue([])

    await getUsuarios()

    const projection = find.mock.calls[0][1].projection
    expect(Object.keys(projection)).not.toContain('password')
    expect(Object.keys(projection)).not.toContain('token')
  })

  it('une cada usuario con su último ingreso y cuántas veces entró', async () => {
    const ultimo = new Date('2026-11-22T20:00:00Z')
    checkAdmin.mockResolvedValue({ ok: true })
    toArrayUsuarios.mockResolvedValue([
      { _id: 'u1', name: 'Ana Pérez', email: 'ana@x.com', celular: '+59171234567', ciudad: 'Sucre', role: 'admin', createdAt: new Date('2026-11-01T10:00:00Z') },
      { _id: 'u2', name: 'Beto Ruiz', email: 'beto@x.com', createdAt: new Date('2026-11-02T10:00:00Z') },
    ])
    toArrayIngresos.mockResolvedValue([{ _id: 'u1', ultimo, total: 3 }])

    const result = await getUsuarios()

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.usuarios[0]).toMatchObject({ id: 'u1', ciudad: 'Sucre', role: 'admin', ingresos: 3, ultimoIngreso: ultimo.toISOString() })
    expect(result.usuarios[1]).toMatchObject({ id: 'u2', role: 'cliente', celular: '', ciudad: '', ingresos: 0, ultimoIngreso: null })
  })
})
