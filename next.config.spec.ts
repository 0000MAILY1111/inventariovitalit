import { describe, expect, it } from 'vitest'
import config from './next.config.mjs'

const cabecerasDe = async (ruta: string) => {
  const reglas = await config.headers!()
  return reglas.filter((r) => r.source === ruta).flatMap((r) => r.headers)
}

describe('cabeceras de seguridad', () => {
  it('no anuncia que usa Next.js', () => {
    expect(config.poweredByHeader).toBe(false)
  })

  it('aplica a todas las rutas las cabeceras básicas', async () => {
    const claves = (await cabecerasDe('/:path*')).map((h) => h.key)

    expect(claves).toEqual(expect.arrayContaining(['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy', 'Strict-Transport-Security', 'Content-Security-Policy']))
  })

  it('impide que el sitio se muestre dentro de otro (clickjacking)', async () => {
    const cabeceras = await cabecerasDe('/:path*')

    expect(cabeceras.find((h) => h.key === 'X-Frame-Options')?.value).toBe('DENY')
    expect(cabeceras.find((h) => h.key === 'Content-Security-Policy')?.value).toContain("frame-ancestors 'none'")
  })

  it('bloquea cámara, micrófono y ubicación', async () => {
    const permisos = (await cabecerasDe('/:path*')).find((h) => h.key === 'Permissions-Policy')?.value

    expect(permisos).toContain('camera=()')
    expect(permisos).toContain('microphone=()')
    expect(permisos).toContain('geolocation=()')
  })

  it.each(['/admin/:path*', '/perfil/:path*', '/restablecer', '/api/auth/:path*', '/api/usuarios'])('no guarda en caché la ruta privada %s', async (ruta) => {
    const cabeceras = await cabecerasDe(ruta)

    expect(cabeceras.find((h) => h.key === 'Cache-Control')?.value).toContain('no-store')
  })

  it('conserva la configuración previa del proyecto', () => {
    expect(config.images).toEqual({ unoptimized: true })
  })
})
