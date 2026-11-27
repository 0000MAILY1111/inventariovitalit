import 'server-only'
import { cache } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { ROUTES } from '@/config/routes'
import { auth } from '@/lib/auth'

export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }))

export const verifySession = cache(async () => {
  const session = await getSession()
  if (!session) redirect(ROUTES.login)
  return session
})

export async function verifyAdmin() {
  const session = await verifySession()
  if (session.user.role !== 'admin') redirect(ROUTES.tienda)
  return session
}

export async function checkAdmin() {
  const session = await getSession()
  if (!session) return { ok: false, status: 401, error: 'No autenticado' } as const
  if (session.user.role !== 'admin') return { ok: false, status: 403, error: 'Sin permiso' } as const
  return { ok: true, session } as const
}
