import { NextResponse } from 'next/server'
import { Auth } from '@/lib/auth-guard'
import { crearClienteClub, eliminarClienteClub, getClientesClub } from '@/lib/data/clientes-club'

export const dynamic = 'force-dynamic'

export const GET = Auth('admin').handler(async () => {
  const r = await getClientesClub()
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status })
  return NextResponse.json({ clientes: r.clientes })
})

export const POST = Auth('admin').handler(async (_s, req: Request) => {
  let cuerpo: unknown
  try { cuerpo = await req.json() } catch { return NextResponse.json({ error: 'El cuerpo debe ser JSON válido.' }, { status: 400 }) }
  const r = await crearClienteClub(cuerpo)
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status })
  return NextResponse.json({ cliente: r.cliente }, { status: 201 })
})

export const DELETE = Auth('admin').handler(async (_s, req: Request) => {
  const id = new URL(req.url).searchParams.get('id') ?? ''
  const r = await eliminarClienteClub(id)
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status })
  return NextResponse.json({ ok: true })
})
