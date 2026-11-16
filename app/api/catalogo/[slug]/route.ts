import { NextResponse } from 'next/server'
import { getCatalog } from '@/lib/herbalife/catalog'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  try {
    const { snap, stale } = await getCatalog()
    const detail = snap.details[slug]
    if (!detail) return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 })
    return NextResponse.json({ product: detail, updatedAt: snap.updatedAt, stale })
  } catch {
    return NextResponse.json({ error: 'No se pudo leer el catálogo en este momento.' }, { status: 502 })
  }
}
