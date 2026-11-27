import 'server-only'
import { betterAuth } from 'better-auth'
import { mongodbAdapter } from 'better-auth/adapters/mongodb'
import { APIError } from 'better-auth/api'
import { nextCookies } from 'better-auth/next-js'
import { asegurarIndices, crearFichaCliente, esPrimerUsuario, registrarIngreso } from '@/lib/data/sistema'
import { sendWelcomeEmail } from '@/lib/mailer'
import { db } from '@/lib/mongodb'
import { registroSchema } from '@/lib/validation'

void asegurarIndices().catch((e) => console.error('[mongo] No se pudieron crear los índices:', e))

export const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: ['http://localhost:3000', 'http://127.0.0.1:3000', ...(process.env.TRUSTED_ORIGINS?.split(',').map((o) => o.trim()).filter(Boolean) ?? [])],
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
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
