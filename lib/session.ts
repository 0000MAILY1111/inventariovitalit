import 'server-only'
import { cache } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { type Rol, rolDe } from '@/config/roles'
import { ROUTES } from '@/config/routes'
import { auth } from '@/lib/auth'

export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }))

export type Sesion = NonNullable<Awaited<ReturnType<typeof getSession>>>

const permite = (session: Sesion, roles: Rol[]) => roles.length === 0 || roles.includes(rolDe(session.user.role))

export const verifySession = cache(async () => {
  const session = await getSession()
  if (!session) redirect(ROUTES.login)
  return session
})

export async function verifyRoles(...roles: Rol[]): Promise<Sesion> {
  const session = await verifySession()
  if (!permite(session, roles)) redirect(ROUTES.tienda)
  return session
}

export async function checkRoles(...roles: Rol[]) {
  const session = await getSession()
  if (!session) return { ok: false, status: 401, error: 'No autenticado' } as const
  if (!permite(session, roles)) return { ok: false, status: 403, error: 'Sin permiso' } as const
  return { ok: true, session } as const
}

export const verifyAdmin = () => verifyRoles('admin')

export const checkAdmin = () => checkRoles('admin')
