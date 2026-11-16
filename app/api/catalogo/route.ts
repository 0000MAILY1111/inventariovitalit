import { NextResponse } from 'next/server'
import { categoriesOf, getCatalog } from '@/lib/herbalife/catalog'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  try {
    const { snap, stale } = await getCatalog()
    return NextResponse.json({ items: snap.items, categories: categoriesOf(snap.items), updatedAt: snap.updatedAt, stale })
  } catch {
    return NextResponse.json({ error: 'No se pudo leer el catálogo en este momento.' }, { status: 502 })
  }
}
