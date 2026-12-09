import 'server-only'
import { NextResponse } from 'next/server'
import type { Rol } from '@/config/roles'
import { checkRoles, type Sesion, verifyRoles } from '@/lib/session'

export function Auth(...roles: Rol[]) {
  return {
    verify: (): Promise<Sesion> => verifyRoles(...roles),

    handler: <Args extends unknown[]>(fn: (session: Sesion, ...args: Args) => Response | Promise<Response>) =>
      async (...args: Args): Promise<Response> => {
        const access = await checkRoles(...roles)
        if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status })
        return fn(access.session, ...args)
      },

    action: <Args extends unknown[], Result>(fn: (session: Sesion, ...args: Args) => Result | Promise<Result>) =>
      async (...args: Args): Promise<Result> => fn(await verifyRoles(...roles), ...args),
  }
}
