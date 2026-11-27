import 'server-only'
import { db } from '@/lib/mongodb'
import { checkAdmin } from '@/lib/session'

export type UsuarioRegistrado = {
  id: string
  name: string
  email: string
  celular: string
  ciudad: string
  direccion: string
  role: string
  codigoPatrocinador: string
  recibirPromos: boolean
  createdAt: string
  ultimoIngreso: string | null
  ingresos: number
}

export async function getUsuarios(): Promise<{ ok: true; usuarios: UsuarioRegistrado[] } | { ok: false; status: number; error: string }> {
  const access = await checkAdmin()
  if (!access.ok) return access

  const docs = await db.collection('usuarios')
    .find({}, { projection: { name: 1, email: 1, celular: 1, ciudad: 1, direccion: 1, role: 1, codigoPatrocinador: 1, recibirPromos: 1, createdAt: 1 } })
    .sort({ createdAt: -1 })
    .toArray()

  const ing = await db.collection('ingresos').aggregate<{ _id: string; ultimo: Date; total: number }>([
    { $group: { _id: '$userId', ultimo: { $max: '$fecha' }, total: { $sum: 1 } } },
  ]).toArray()
  const byUser = new Map(ing.map((i) => [i._id, i]))

  return {
    ok: true,
    usuarios: docs.map((d) => {
      const id = String(d._id)
      return {
        id,
        name: d.name as string,
        email: d.email as string,
        celular: (d.celular as string) ?? '',
        ciudad: (d.ciudad as string) ?? '',
        direccion: (d.direccion as string) ?? '',
        role: (d.role as string) ?? 'cliente',
        codigoPatrocinador: (d.codigoPatrocinador as string) ?? '',
        recibirPromos: Boolean(d.recibirPromos),
        createdAt: d.createdAt instanceof Date ? d.createdAt.toISOString() : String(d.createdAt ?? ''),
        ultimoIngreso: byUser.get(id)?.ultimo?.toISOString() ?? null,
        ingresos: byUser.get(id)?.total ?? 0,
      }
    }),
  }
}
