import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const sendMail = vi.fn()
const createTransport = vi.fn(() => ({ sendMail }))
vi.mock('nodemailer', () => ({ default: { createTransport } }))

const cargar = async () => import('./mailer')
const enlace = 'http://localhost:3000/api/auth/reset-password/abc123?callbackURL=%2Frestablecer'

beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  vi.stubEnv('SMTP_USER', '')
  vi.stubEnv('SMTP_PASS', '')
  vi.stubEnv('MAIL_FROM', '')
  vi.stubEnv('BETTER_AUTH_URL', 'http://localhost:3000')
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('sendPasswordResetEmail', () => {
  it('sin SMTP configurado no envía nada, avisa y devuelve falso', async () => {
    const { sendPasswordResetEmail } = await cargar()

    const enviado = await sendPasswordResetEmail({ to: 'ana@x.com', nombre: 'Ana Pérez', url: enlace })

    expect(enviado).toBe(false)
    expect(createTransport).not.toHaveBeenCalled()
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('recuperación de contraseña'))
  })

  it('con SMTP configurado envía el correo al destinatario con el enlace', async () => {
    vi.stubEnv('SMTP_USER', 'tienda@gmail.com')
    vi.stubEnv('SMTP_PASS', 'clave-de-aplicacion')
    const { sendPasswordResetEmail } = await cargar()

    const enviado = await sendPasswordResetEmail({ to: 'ana@x.com', nombre: 'Ana Pérez', url: enlace })

    expect(enviado).toBe(true)
    const mensaje = sendMail.mock.calls[0][0]
    expect(mensaje.to).toBe('ana@x.com')
    expect(mensaje.from).toBe('Herbalife Bolivia <tienda@gmail.com>')
    expect(mensaje.subject).toBe('Restablece tu contraseña')
    expect(mensaje.text).toContain(enlace)
    expect(mensaje.html).toContain('<b>Ana</b>')
    expect(mensaje.html).toContain('1 hora')
  })

  it('escapa el HTML del nombre y de la dirección del enlace', async () => {
    vi.stubEnv('SMTP_USER', 'tienda@gmail.com')
    vi.stubEnv('SMTP_PASS', 'clave-de-aplicacion')
    const { sendPasswordResetEmail } = await cargar()

    await sendPasswordResetEmail({ to: 'x@x.com', nombre: '<script>alert(1)</script> Mal', url: 'http://x.com/?a=1&b="2"' })

    const html = sendMail.mock.calls[0][0].html as string
    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;')
    expect(html).toContain('href="http://x.com/?a=1&amp;b=&quot;2&quot;"')
  })

  it('usa MAIL_FROM si está definido', async () => {
    vi.stubEnv('SMTP_USER', 'tienda@gmail.com')
    vi.stubEnv('SMTP_PASS', 'clave-de-aplicacion')
    vi.stubEnv('MAIL_FROM', 'Soporte <soporte@tienda.bo>')
    const { sendPasswordResetEmail } = await cargar()

    await sendPasswordResetEmail({ to: 'ana@x.com', nombre: 'Ana', url: enlace })

    expect(sendMail.mock.calls[0][0].from).toBe('Soporte <soporte@tienda.bo>')
  })
})

describe('sendWelcomeEmail', () => {
  it('sin SMTP configurado no envía y avisa de la bienvenida', async () => {
    const { sendWelcomeEmail } = await cargar()

    expect(await sendWelcomeEmail({ to: 'ana@x.com', nombre: 'Ana' })).toBe(false)
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('bienvenida'))
  })

  it('con SMTP configurado envía el correo de felicitaciones', async () => {
    vi.stubEnv('SMTP_USER', 'tienda@gmail.com')
    vi.stubEnv('SMTP_PASS', 'clave-de-aplicacion')
    const { sendWelcomeEmail } = await cargar()

    expect(await sendWelcomeEmail({ to: 'ana@x.com', nombre: 'Ana Pérez' })).toBe(true)

    expect(sendMail.mock.calls[0][0]).toMatchObject({ to: 'ana@x.com', subject: '¡Felicidades! Registraste tu cuenta' })
  })
})
