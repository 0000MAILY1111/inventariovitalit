import 'server-only'
import { db } from '@/lib/mongodb'

export async function esPrimerUsuario() {
  return (await db.collection('usuarios').countDocuments({}, { limit: 1 })) === 0
}

export async function crearFichaCliente(u: { id: string; name: string; email: string; apellidos?: string; celular?: string; ciudad?: string; direccion?: string; codigoPatrocinador?: string }) {
  await db.collection('clientes').updateOne(
    { userId: u.id },
    { $setOnInsert: { userId: u.id, nombre: u.name, apellidos: u.apellidos ?? '', email: u.email, celular: u.celular ?? '', ciudad: u.ciudad ?? '', direccion: u.direccion ?? '', codigoPatrocinador: u.codigoPatrocinador ?? '', nivel: 'Cliente Registrado', pedidos: 0, ultimoPedido: null, totalComprado: 0, creadoEn: new Date() } },
    { upsert: true },
  )
}

export async function registrarIngreso(s: { userId: string; ipAddress?: string | null; userAgent?: string | null }) {
  await db.collection('ingresos').insertOne({ userId: s.userId, fecha: new Date(), ip: s.ipAddress ?? null, navegador: s.userAgent ?? null })
}

let indices: Promise<void> | undefined

export function asegurarIndices() {
  indices ??= Promise.all([
    db.collection('clientes').createIndex({ userId: 1 }, { unique: true }),
    db.collection('ingresos').createIndex({ userId: 1, fecha: -1 }),
  ]).then(() => undefined).catch((e) => { indices = undefined; throw e })
  return indices
}
