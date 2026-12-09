import 'server-only'
import nodemailer from 'nodemailer'

const user = process.env.SMTP_USER
const pass = process.env.SMTP_PASS

const transporter = user && pass
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 465),
      secure: Number(process.env.SMTP_PORT || 465) === 465,
      auth: { user, pass },
    })
  : null

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
const primerNombre = (nombre: string) => esc(nombre.trim().split(/\s+/)[0] || '')
const base = () => process.env.BETTER_AUTH_URL || 'http://localhost:3000'

const caja = (titulo: string, cuerpo: string) => `<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;border:1px solid #e3ebe5;border-radius:16px;overflow:hidden">
  <div style="background:#266431;color:#fff;padding:24px;text-align:center"><h1 style="margin:0;font-size:22px">${titulo}</h1></div>
  <div style="padding:24px;color:#26382e;font-size:15px;line-height:1.6">${cuerpo}</div>
</div>`

const boton = (href: string, texto: string) => `<p style="text-align:center;margin:0 0 20px"><a href="${esc(href)}" style="background:#266431;color:#fff;text-decoration:none;padding:12px 28px;border-radius:999px;font-weight:bold;display:inline-block">${texto}</a></p>`

async function enviar(message: { to: string; subject: string; text: string; html: string }, motivo: string) {
  if (!transporter) {
    console.warn(`[mailer] SMTP_USER / SMTP_PASS no configurados: no se envió el correo de ${motivo}.`)
    return false
  }
  await transporter.sendMail({ from: process.env.MAIL_FROM || `Herbalife Bolivia <${user}>`, ...message })
  return true
}

export function sendWelcomeEmail({ to, nombre }: { to: string; nombre: string }) {
  const first = primerNombre(nombre)
  return enviar({
    to,
    subject: '¡Felicidades! Registraste tu cuenta',
    text: `¡Felicidades${first ? `, ${first}` : ''}! Registraste tu cuenta correctamente. Ya puedes ingresar y conocer nuestros productos: ${base()}/tienda`,
    html: caja(`¡Felicidades${first ? `, ${first}` : ''}!`, `<p style="margin:0 0 12px"><b>Registraste tu cuenta correctamente.</b></p>
    <p style="margin:0 0 20px">Ya eres parte de nuestra comunidad. Ingresa para conocer los productos de nutrición, recibir asesoría personalizada y aprovechar tus beneficios.</p>
    ${boton(`${base()}/tienda`, 'Ir a la tienda')}
    <p style="margin:0;font-size:12px;color:#6b7f70">Si no creaste esta cuenta, ignora este mensaje.</p>`),
  }, 'bienvenida')
}

export function sendPasswordResetEmail({ to, nombre, url }: { to: string; nombre: string; url: string }) {
  const first = primerNombre(nombre)
  return enviar({
    to,
    subject: 'Restablece tu contraseña',
    text: `Hola${first ? ` ${first}` : ''}, recibimos una solicitud para restablecer tu contraseña. Abre este enlace (vale 1 hora): ${url}\n\nSi no fuiste tú, ignora este mensaje.`,
    html: caja('Restablece tu contraseña', `<p style="margin:0 0 12px">Hola${first ? ` <b>${first}</b>` : ''},</p>
    <p style="margin:0 0 20px">Recibimos una solicitud para restablecer la contraseña de tu cuenta. El enlace vale <b>1 hora</b> y solo se puede usar una vez.</p>
    ${boton(url, 'Crear nueva contraseña')}
    <p style="margin:0;font-size:12px;color:#6b7f70">Si no fuiste tú, ignora este mensaje: tu contraseña no cambiará.</p>`),
  }, 'recuperación de contraseña')
}
