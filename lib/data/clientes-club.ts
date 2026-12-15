import 'server-only'
import { ObjectId } from 'mongodb'
import { db } from '@/lib/mongodb'
import { checkRoles } from '@/lib/session'
import { clienteClubSchema } from '@/lib/validation'

type Falla = { ok: false; status: number; error: string }
export type ClienteClub = { id: string; nombre: string; telefono: string; carnet: string }

export async function getClientesClub(): Promise<{ ok: true; clientes: ClienteClub[] } | Falla> {
  const access = await checkRoles('admin')
  if (!access.ok) return access
  const docs = await db.collection('clientes_club').find({}).sort({ creadoEn: -1 }).toArray()
  return { ok: true, clientes: docs.map((d) => ({ id: String(d._id), nombre: String(d.nombre), telefono: String(d.telefono), carnet: typeof d.carnet === 'string' ? d.carnet : '' })) }
}

export async function crearClienteClub(entrada: unknown): Promise<{ ok: true; cliente: ClienteClub } | Falla> {
  const access = await checkRoles('admin')
  if (!access.ok) return access
  const parsed = clienteClubSchema.safeParse(entrada)
  if (!parsed.success) return { ok: false, status: 400, error: parsed.error.issues[0]?.message ?? 'Datos del cliente inválidos.' }
  const { nombre, telefono, carnet } = parsed.data
  const res = await db.collection('clientes_club').insertOne({ nombre, telefono, carnet: carnet ?? '', creadoEn: new Date() })
  return { ok: true, cliente: { id: String(res.insertedId), nombre, telefono, carnet: carnet ?? '' } }
}

export async function eliminarClienteClub(id: string): Promise<{ ok: true } | Falla> {
  const access = await checkRoles('admin')
  if (!access.ok) return access
  if (!ObjectId.isValid(id)) return { ok: false, status: 400, error: 'Identificador inválido.' }
  await db.collection('clientes_club').deleteOne({ _id: new ObjectId(id) })
  return { ok: true }
}
