import { NextResponse } from 'next/server'
import { Auth } from '@/lib/auth-guard'
import { getInventario, guardarInventario } from '@/lib/data/inventario'

export const dynamic = 'force-dynamic'

const MAX_BYTES = 1_000_000

export const GET = Auth('admin').handler(async () => {
  const result = await getInventario()
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status })
  return NextResponse.json({ items: result.items })
})

export const PUT = Auth('admin').handler(async (_session, req: Request) => {
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BYTES) return NextResponse.json({ error: 'La solicitud es demasiado grande.' }, { status: 413 })
  let cuerpo: unknown
  try { cuerpo = await req.json() } catch { return NextResponse.json({ error: 'El cuerpo debe ser JSON válido.' }, { status: 400 }) }

  const result = await guardarInventario((cuerpo as { items?: unknown } | null)?.items)
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status })
  return NextResponse.json({ guardados: result.guardados })
})
