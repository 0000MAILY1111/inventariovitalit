import { beforeEach, describe, expect, it, vi } from 'vitest'

const getCatalog = vi.fn()
vi.mock('@/lib/herbalife/catalog', () => ({ getCatalog: () => getCatalog() }))

import { GET } from './route'

const producto = { slug: 'batido-1', name: 'Batido' }
const pedir = async (slug: string) => {
  const res = await GET(new Request('http://localhost/api/catalogo/x'), { params: Promise.resolve({ slug }) })
  return { status: res.status, body: await res.json() }
}

beforeEach(() => {
  vi.clearAllMocks()
  getCatalog.mockResolvedValue({ snap: { details: { 'batido-1': producto, 'golden-beverage-pina,-limon-45g': { slug: 'golden-beverage-pina,-limon-45g' } }, updatedAt: 1 }, stale: false })
})

describe('GET /api/catalogo/[slug]', () => {
  it('devuelve el producto que existe', async () => {
    const { status, body } = await pedir('batido-1')

    expect(status).toBe(200)
    expect(body.product).toEqual(producto)
  })

  it('acepta slugs reales con coma', async () => {
    expect((await pedir('golden-beverage-pina,-limon-45g')).status).toBe(200)
  })

  it('responde 404 si el producto no existe', async () => {
    expect((await pedir('no-existe')).status).toBe(404)
  })

  it.each(['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'valueOf'])('responde 404 para la clave interna de JavaScript %s', async (slug) => {
    const { status, body } = await pedir(slug)

    expect(status).toBe(404)
    expect(body).toEqual({ error: 'Producto no encontrado' })
  })

  it.each(['', 'a b', '../etc/passwd', 'x'.repeat(121), 'ÁÉ', '<script>'])('responde 404 para el slug inválido %j', async (slug) => {
    expect((await pedir(slug)).status).toBe(404)
  })

  it('responde 502 si el catálogo no se puede leer', async () => {
    getCatalog.mockRejectedValue(new Error('caído'))

    expect((await pedir('batido-1')).status).toBe(502)
  })
})
