import { NextResponse } from 'next/server'
import { getUsuarios } from '@/lib/data/usuarios'

export const dynamic = 'force-dynamic'

export async function GET() {
  const result = await getUsuarios()
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status })
  return NextResponse.json({ usuarios: result.usuarios })
}
