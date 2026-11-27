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

export async function sendWelcomeEmail({ to, nombre }: { to: string; nombre: string }) {
  if (!transporter) {
    console.warn('[mailer] SMTP_USER / SMTP_PASS no configurados: no se envió el correo de bienvenida.')
    return false
  }
  const base = process.env.BETTER_AUTH_URL || 'http://localhost:3000'
  const first = esc(nombre.trim().split(/\s+/)[0] || '')
  await transporter.sendMail({
    from: process.env.MAIL_FROM || `Herbalife Bolivia <${user}>`,
    to,
    subject: '¡Felicidades! Registraste tu cuenta',
    text: `¡Felicidades${first ? `, ${first}` : ''}! Registraste tu cuenta correctamente. Ya puedes ingresar y conocer nuestros productos: ${base}/tienda`,
    html: `<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;border:1px solid #e3ebe5;border-radius:16px;overflow:hidden">
  <div style="background:#266431;color:#fff;padding:24px;text-align:center"><h1 style="margin:0;font-size:22px">¡Felicidades${first ? `, ${first}` : ''}!</h1></div>
  <div style="padding:24px;color:#26382e;font-size:15px;line-height:1.6">
    <p style="margin:0 0 12px"><b>Registraste tu cuenta correctamente.</b></p>
    <p style="margin:0 0 20px">Ya eres parte de nuestra comunidad. Ingresa para conocer los productos de nutrición, recibir asesoría personalizada y aprovechar tus beneficios.</p>
    <p style="text-align:center;margin:0 0 20px"><a href="${base}/tienda" style="background:#266431;color:#fff;text-decoration:none;padding:12px 28px;border-radius:999px;font-weight:bold;display:inline-block">Ir a la tienda</a></p>
    <p style="margin:0;font-size:12px;color:#6b7f70">Si no creaste esta cuenta, ignora este mensaje.</p>
  </div>
</div>`,
  })
  return true
}
