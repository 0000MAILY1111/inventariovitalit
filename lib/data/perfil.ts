import 'server-only'
import { db } from '@/lib/mongodb'
import { verifySession } from '@/lib/session'

export type Perfil = {
  nombre: string
  email: string
  celular: string
  ciudad: string
  direccion: string
  codigoPatrocinador: string
  role: string
  creadoEn: string
  ultimoIngreso: string | null
  ingresos: number
  nivel: string
  pedidos: number
  totalComprado: number
}

export async function getPerfil(): Promise<Perfil> {
  const { user } = await verifySession()
  const [ultimo, ingresos, ficha] = await Promise.all([
    db.collection('ingresos').find({ userId: user.id }).sort({ fecha: -1 }).limit(1).next(),
    db.collection('ingresos').countDocuments({ userId: user.id }),
    db.collection('clientes').findOne({ userId: user.id }),
  ])

  return {
    nombre: user.name,
    email: user.email,
    celular: user.celular ?? '',
    ciudad: user.ciudad ?? '',
    direccion: user.direccion ?? '',
    codigoPatrocinador: user.codigoPatrocinador ?? '',
    role: user.role ?? 'cliente',
    creadoEn: new Date(user.createdAt).toISOString(),
    ultimoIngreso: ultimo?.fecha instanceof Date ? ultimo.fecha.toISOString() : null,
    ingresos,
    nivel: (ficha?.nivel as string) ?? 'Cliente Registrado',
    pedidos: (ficha?.pedidos as number) ?? 0,
    totalComprado: (ficha?.totalComprado as number) ?? 0,
  }
}
