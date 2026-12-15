import 'server-only'
import { ObjectId } from 'mongodb'
import { LISTA_PRECIOS_CLUB } from '@/config/lista-precios'
import { db } from '@/lib/mongodb'
import { checkRoles } from '@/lib/session'
import { consumoSchema } from '@/lib/validation'

type Falla = { ok: false; status: number; error: string }
export type Consumo = { id: string; clienteId: string; cliente: string; producto: string; medida: string; cantidad: number; precio: number; total: number; fecha: string }

function aConsumo(d: Record<string, unknown>): Consumo {
  return {
    id: String(d._id), clienteId: String(d.clienteId), cliente: String(d.cliente), producto: String(d.producto), medida: String(d.medida),
    cantidad: Number(d.cantidad), precio: Number(d.precio), total: Number(d.total), fecha: (d.creadoEn as Date).toISOString(),
  }
}

export async function getConsumos(): Promise<{ ok: true; consumos: Consumo[] } | Falla> {
  const access = await checkRoles('admin')
  if (!access.ok) return access
  const docs = await db.collection('consumos').find({}).sort({ creadoEn: -1 }).limit(200).toArray()
  return { ok: true, consumos: docs.map(aConsumo) }
}

export async function crearConsumo(entrada: unknown): Promise<{ ok: true; consumo: Consumo } | Falla> {
  const access = await checkRoles('admin')
  if (!access.ok) return access
  const parsed = consumoSchema.safeParse(entrada)
  if (!parsed.success) return { ok: false, status: 400, error: parsed.error.issues[0]?.message ?? 'Datos del consumo inválidos.' }
  const { clienteId, productoId, cantidad } = parsed.data
  const producto = LISTA_PRECIOS_CLUB.find((p) => p.id === productoId)
  if (!producto) return { ok: false, status: 400, error: 'Producto no válido.' }
  if (!ObjectId.isValid(clienteId)) return { ok: false, status: 400, error: 'Cliente no válido.' }
  const cliente = await db.collection('clientes_club').findOne({ _id: new ObjectId(clienteId) })
  if (!cliente) return { ok: false, status: 404, error: 'El cliente no existe.' }
  const doc = { clienteId, cliente: String(cliente.nombre), productoId, producto: producto.nombre, medida: producto.medida, cantidad, precio: producto.precio, total: producto.precio * cantidad, creadoEn: new Date() }
  const res = await db.collection('consumos').insertOne(doc)
  return { ok: true, consumo: aConsumo({ ...doc, _id: res.insertedId }) }
}

export async function eliminarConsumo(id: string): Promise<{ ok: true } | Falla> {
  const access = await checkRoles('admin')
  if (!access.ok) return access
  if (!ObjectId.isValid(id)) return { ok: false, status: 400, error: 'Identificador inválido.' }
  await db.collection('consumos').deleteOne({ _id: new ObjectId(id) })
  return { ok: true }
}
