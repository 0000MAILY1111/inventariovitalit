import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
vi.mock('react', () => ({ cache: <T,>(fn: T) => fn }))
vi.mock('next/headers', () => ({ headers: async () => new Headers() }))

const redirect = vi.fn((url: string) => { throw new Error(`REDIRECT:${url}`) })
vi.mock('next/navigation', () => ({ redirect: (url: string) => redirect(url) }))

const getSession = vi.fn()
vi.mock('@/lib/auth', () => ({ auth: { api: { getSession: (...args: unknown[]) => getSession(...args) } } }))

import { Auth } from './auth-guard'

const sesion = (role: unknown) => ({ session: { id: 's1' }, user: { id: 'u1', role } })
const sinSesion = () => getSession.mockResolvedValue(null)
const conRol = (role: unknown) => getSession.mockResolvedValue(sesion(role))

beforeEach(() => {
  getSession.mockReset()
  redirect.mockClear()
})

describe('Auth(...roles).verify() — páginas, layouts', () => {
  it('manda a /login si no hay sesión', async () => {
    sinSesion()

    await expect(Auth('admin').verify()).rejects.toThrow('REDIRECT:/login')
  })

  it('manda a la tienda si el rol no está permitido', async () => {
    conRol('cliente')

    await expect(Auth('admin').verify()).rejects.toThrow('REDIRECT:/tienda')
  })

  it('deja pasar a un rol permitido y devuelve la sesión', async () => {
    conRol('admin')

    const session = await Auth('admin').verify()

    expect(session.user.id).toBe('u1')
    expect(redirect).not.toHaveBeenCalled()
  })

  it('acepta varios roles a la vez', async () => {
    conRol('cliente')

    await expect(Auth('admin', 'cliente').verify()).resolves.toBeDefined()
  })

  it('sin roles, basta con tener sesión', async () => {
    conRol('cliente')

    await expect(Auth().verify()).resolves.toBeDefined()
  })

  it('sin roles y sin sesión, manda a /login', async () => {
    sinSesion()

    await expect(Auth().verify()).rejects.toThrow('REDIRECT:/login')
  })

  it.each([undefined, null, '', 'superadmin', 'ADMIN', 42])('trata el rol desconocido %j como cliente, nunca como admin', async (rol) => {
    conRol(rol)

    await expect(Auth('admin').verify()).rejects.toThrow('REDIRECT:/tienda')
    await expect(Auth('cliente').verify()).resolves.toBeDefined()
  })
})

describe('Auth(...roles).handler() — rutas de API', () => {
  it('responde 401 sin sesión y no ejecuta la función', async () => {
    sinSesion()
    const fn = vi.fn(async (_session: unknown, _req: Request) => Response.json({}))

    const res = await Auth('admin').handler(fn)(new Request('http://x/api'))

    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ error: 'No autenticado' })
    expect(fn).not.toHaveBeenCalled()
  })

  it('responde 403 con un rol no permitido y no ejecuta la función', async () => {
    conRol('cliente')
    const fn = vi.fn(async (_session: unknown, _req: Request) => Response.json({}))

    const res = await Auth('admin').handler(fn)(new Request('http://x/api'))

    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({ error: 'Sin permiso' })
    expect(fn).not.toHaveBeenCalled()
  })

  it('con permiso ejecuta la función con la sesión y los argumentos originales', async () => {
    conRol('admin')
    const peticion = new Request('http://x/api')
    const contexto = { params: Promise.resolve({ id: '7' }) }
    const fn = vi.fn(async (_session: unknown, _req: Request, _ctx: unknown) => Response.json({ ok: true }))

    const res = await Auth('admin').handler(fn)(peticion, contexto)

    expect(res.status).toBe(200)
    expect(fn).toHaveBeenCalledWith(expect.objectContaining({ user: expect.objectContaining({ id: 'u1' }) }), peticion, contexto)
  })

  it('un cliente puede usar una ruta abierta a ambos roles', async () => {
    conRol('cliente')

    const res = await Auth('admin', 'cliente').handler(async (_session: unknown, _req: Request) => Response.json({ ok: true }))(new Request('http://x/api'))

    expect(res.status).toBe(200)
  })

  it('no captura los errores de la función: se propagan', async () => {
    conRol('admin')

    await expect(Auth('admin').handler(async (_session: unknown, _req: Request): Promise<Response> => { throw new Error('falló') })(new Request('http://x/api'))).rejects.toThrow('falló')
  })
})

describe('Auth(...roles).action() — server actions', () => {
  it('no ejecuta la acción sin permiso y redirige', async () => {
    conRol('cliente')
    const fn = vi.fn(async (_session: unknown, _dato: string) => 'hecho')

    await expect(Auth('admin').action(fn)('dato')).rejects.toThrow('REDIRECT:/tienda')

    expect(fn).not.toHaveBeenCalled()
  })

  it('no ejecuta la acción sin sesión y manda a /login', async () => {
    sinSesion()
    const fn = vi.fn(async (_session: unknown, _dato: string) => 'hecho')

    await expect(Auth('admin').action(fn)('dato')).rejects.toThrow('REDIRECT:/login')

    expect(fn).not.toHaveBeenCalled()
  })

  it('con permiso ejecuta la acción con la sesión y devuelve su resultado', async () => {
    conRol('admin')
    const fn = vi.fn(async (_session: unknown, a: number, b: number) => a + b)

    const resultado = await Auth('admin').action(fn)(2, 3)

    expect(resultado).toBe(5)
    expect(fn.mock.calls[0][1]).toBe(2)
  })
})
