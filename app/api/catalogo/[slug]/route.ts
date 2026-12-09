import { NextResponse } from 'next/server'
import { getCatalog } from '@/lib/herbalife/catalog'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const SLUG = /^[a-z0-9][a-z0-9,._-]{0,119}$/

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  try {
    const { snap, stale } = await getCatalog()
    if (!SLUG.test(slug) || !Object.hasOwn(snap.details, slug)) return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 })
    return NextResponse.json({ product: snap.details[slug], updatedAt: snap.updatedAt, stale })
  } catch {
    return NextResponse.json({ error: 'No se pudo leer el catálogo en este momento.' }, { status: 502 })
  }
}
