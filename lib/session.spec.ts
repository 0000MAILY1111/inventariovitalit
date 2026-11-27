import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
vi.mock('react', () => ({ cache: <T,>(fn: T) => fn }))
vi.mock('next/headers', () => ({ headers: async () => new Headers() }))

const redirect = vi.fn((url: string) => { throw new Error(`REDIRECT:${url}`) })
vi.mock('next/navigation', () => ({ redirect: (url: string) => redirect(url) }))

const getSession = vi.fn()
vi.mock('@/lib/auth', () => ({ auth: { api: { getSession: (...args: unknown[]) => getSession(...args) } } }))

import { checkAdmin, verifyAdmin, verifySession } from './session'

const sesionDe = (role: string) => ({ session: { id: 's1' }, user: { id: 'u1', role } })

beforeEach(() => {
  getSession.mockReset()
  redirect.mockClear()
})

describe('checkAdmin', () => {
  it('responde 401 si no hay sesión', async () => {
    getSession.mockResolvedValue(null)

    const result = await checkAdmin()

    expect(result).toEqual({ ok: false, status: 401, error: 'No autenticado' })
  })

  it('responde 403 si el usuario no es administrador', async () => {
    getSession.mockResolvedValue(sesionDe('cliente'))

    const result = await checkAdmin()

    expect(result).toEqual({ ok: false, status: 403, error: 'Sin permiso' })
  })

  it('deja pasar al administrador', async () => {
    getSession.mockResolvedValue(sesionDe('admin'))

    const result = await checkAdmin()

    expect(result.ok).toBe(true)
  })
})

describe('verifySession', () => {
  it('manda a /login si no hay sesión', async () => {
    getSession.mockResolvedValue(null)

    await expect(verifySession()).rejects.toThrow('REDIRECT:/login')
  })

  it('devuelve la sesión cuando existe', async () => {
    getSession.mockResolvedValue(sesionDe('cliente'))

    const session = await verifySession()

    expect(session.user.id).toBe('u1')
  })
})

describe('verifyAdmin', () => {
  it('manda a la tienda a quien no es administrador', async () => {
    getSession.mockResolvedValue(sesionDe('cliente'))

    await expect(verifyAdmin()).rejects.toThrow('REDIRECT:/tienda')
  })

  it('manda a /login si no hay sesión', async () => {
    getSession.mockResolvedValue(null)

    await expect(verifyAdmin()).rejects.toThrow('REDIRECT:/login')
  })

  it('deja pasar al administrador', async () => {
    getSession.mockResolvedValue(sesionDe('admin'))

    const session = await verifyAdmin()

    expect(session.user.role).toBe('admin')
    expect(redirect).not.toHaveBeenCalled()
  })
})
