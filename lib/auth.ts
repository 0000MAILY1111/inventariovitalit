import 'server-only'
import { betterAuth } from 'better-auth'
import { mongodbAdapter } from 'better-auth/adapters/mongodb'
import { APIError, createAuthMiddleware } from 'better-auth/api'
import { nextCookies } from 'better-auth/next-js'
import { asegurarIndices, crearFichaCliente, esPrimerUsuario, registrarIngreso } from '@/lib/data/sistema'
import { sendPasswordResetEmail, sendWelcomeEmail } from '@/lib/mailer'
import { contrasenaValida, MENSAJE_CONTRASENA } from '@/lib/password'
import { db } from '@/lib/mongodb'
import { registroSchema } from '@/lib/validation'

export const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [
    ...(process.env.NODE_ENV === 'production' ? [] : ['http://localhost:3000', 'http://127.0.0.1:3000']),
    ...(process.env.TRUSTED_ORIGINS?.split(',').map((o) => o.trim()).filter(Boolean) ?? []),
  ],
  rateLimit: {
    enabled: true,
    storage: 'database',
    modelName: 'limites',
    window: 60,
    max: 100,
    customRules: {
      '/sign-in/email': { window: 60, max: 5 },
      '/sign-up/email': { window: 300, max: 5 },
      '/request-password-reset': { window: 300, max: 3 },
      '/reset-password': { window: 300, max: 5 },
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    resetPasswordTokenExpiresIn: 3600,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      const enviado = await sendPasswordResetEmail({ to: user.email, nombre: user.name, url }).catch((e) => {
        console.error('[mailer] No se pudo enviar el correo de recuperación:', e)
        return false
      })
      if (!enviado && process.env.NODE_ENV !== 'production') console.warn('[auth] Enlace para restablecer la contraseña (solo en desarrollo):', url)
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const body = (ctx.body ?? {}) as { password?: unknown; newPassword?: unknown }
      const password = ctx.path === '/sign-up/email' ? body.password : ctx.path === '/reset-password' ? body.newPassword : undefined
      if (typeof password === 'string' && !contrasenaValida(password)) throw new APIError('BAD_REQUEST', { message: MENSAJE_CONTRASENA })
    }),
  },
  user: {
    modelName: 'usuarios',
    additionalFields: {
      apellidos: { type: 'string', required: true },
      celular: { type: 'string', required: true },
      ciudad: { type: 'string', required: true },
      direccion: { type: 'string', required: false },
      codigoPatrocinador: { type: 'string', required: false },
      recibirPromos: { type: 'boolean', required: false, defaultValue: false },
      aceptoTerminos: { type: 'boolean', required: true },
      role: { type: 'string', required: false, defaultValue: 'cliente', input: false },
    },
  },
  session: { modelName: 'sesiones' },
  account: { modelName: 'cuentas' },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          await asegurarIndices().catch((e) => console.error('[mongo] No se pudieron crear los índices:', e))
          const parsed = registroSchema.safeParse(user)
          if (!parsed.success) throw new APIError('BAD_REQUEST', { message: parsed.error.issues[0]?.message ?? 'Datos de registro inválidos.' })
          return { data: { ...user, role: (await esPrimerUsuario()) ? 'admin' : 'cliente' } }
        },
        after: async (user) => {
          const u = user as typeof user & { apellidos?: string; celular?: string; ciudad?: string; direccion?: string; codigoPatrocinador?: string }
          try { await crearFichaCliente(u) } catch (e) { console.error('[mongo] No se pudo crear la ficha del cliente:', e) }
          try { await sendWelcomeEmail({ to: u.email, nombre: u.name }) } catch (e) { console.error('[mailer] No se pudo enviar el correo de bienvenida:', e) }
        },
      },
    },
    session: {
      create: {
        after: async (session) => {
          try { await registrarIngreso(session) } catch (e) { console.error('[mongo] No se pudo anotar el ingreso:', e) }
        },
      },
    },
  },
  plugins: [nextCookies()],
})
