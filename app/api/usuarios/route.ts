import { NextResponse } from 'next/server'
import { Auth } from '@/lib/auth-guard'
import { getUsuarios } from '@/lib/data/usuarios'

export const dynamic = 'force-dynamic'

export const GET = Auth('admin').handler(async () => {
  const result = await getUsuarios()
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status })
  return NextResponse.json({ usuarios: result.usuarios })
})
