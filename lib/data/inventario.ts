import 'server-only'
import type { ItemInventario } from '@/helpers/inventory'
import { db } from '@/lib/mongodb'
import { checkRoles } from '@/lib/session'
import { inventarioSchema } from '@/lib/validation'

type Falla = { ok: false; status: number; error: string }

export async function getInventario(): Promise<{ ok: true; items: ItemInventario[] } | Falla> {
  const access = await checkRoles('admin')
  if (!access.ok) return access

  const docs = await db.collection('productos').find({}, { projection: { _id: 0 } }).toArray()
  return {
    ok: true,
    items: docs.map((d) => ({
      sku: String(d.sku),
      nombre: String(d.nombre),
      stock: Number(d.stock),
      costo: Number(d.precio_compra),
      precio: Number(d.precio_venta),
      categoria: typeof d.categoria === 'string' ? d.categoria : undefined,
      origen: d.origen === 'local' || d.origen === 'catalog' ? d.origen : undefined,
    })),
  }
}

export async function guardarInventario(entrada: unknown): Promise<{ ok: true; guardados: number } | Falla> {
  const access = await checkRoles('admin')
  if (!access.ok) return access

  const parsed = inventarioSchema.safeParse(entrada)
  if (!parsed.success) return { ok: false, status: 400, error: parsed.error.issues[0]?.message ?? 'Datos de inventario inválidos.' }

  const ahora = new Date()
  await db.collection('productos').bulkWrite(
    parsed.data.map((i) => ({
      updateOne: {
        filter: { sku: i.sku },
        update: {
          $set: { nombre: i.nombre, stock: i.stock, precio_compra: i.costo, precio_venta: i.precio, ...(i.categoria ? { categoria: i.categoria } : {}), ...(i.origen ? { origen: i.origen } : {}), actualizadoEn: ahora },
          $setOnInsert: { creadoEn: ahora },
        },
        upsert: true,
      },
    })),
    { ordered: false },
  )
  return { ok: true, guardados: parsed.data.length }
}
