'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { type ClienteClub, ClienteForm, inputCls } from '@/components/admin/cliente-form'
import { btnPrimary, card, initials, PageHeader } from '@/components/admin/ui'
import { LISTA_PRECIOS_CLUB } from '@/config/lista-precios'

type Consumo = { id: string; cliente: string; producto: string; medida: string; cantidad: number; total: number; fecha: string }

const NUEVO = '__nuevo'
const bs = (n: number) => `Bs. ${n.toFixed(2).replace('.', ',')}`

export default function ConsumosPage() {
  const [clientes, setClientes] = useState<ClienteClub[]>([])
  const [consumos, setConsumos] = useState<Consumo[]>([])
  const [cargando, setCargando] = useState(true)
  const [clienteId, setClienteId] = useState('')
  const [productoId, setProductoId] = useState('')
  const [cantidad, setCantidad] = useState(1)
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  const cargar = useCallback(async () => {
    try {
      const [c, k] = await Promise.all([fetch('/api/clientes-club', { cache: 'no-store' }), fetch('/api/consumos', { cache: 'no-store' })])
      if (c.ok) setClientes((await c.json()).clientes)
      if (k.ok) setConsumos((await k.json()).consumos)
    } finally { setCargando(false) }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  const producto = LISTA_PRECIOS_CLUB.find((p) => p.id === productoId)
  const total = producto ? producto.precio * (Number.isFinite(cantidad) ? cantidad : 0) : 0

  async function registrar(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!clienteId || clienteId === NUEVO) { setError('Selecciona un cliente.'); return }
    setGuardando(true)
    try {
      const res = await fetch('/api/consumos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clienteId, productoId, cantidad }) })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'No se pudo registrar el consumo.'); return }
      setConsumos((l) => [data.consumo, ...l])
      setProductoId(''); setCantidad(1)
    } catch { setError('No se pudo conectar con el servidor.') } finally { setGuardando(false) }
  }

  async function eliminar(id: string) {
    const res = await fetch(`/api/consumos?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
    if (res.ok) setConsumos((l) => l.filter((x) => x.id !== id))
  }

  return <>
    <PageHeader title="Gestión de Consumos" subtitle={consumos.length ? `${consumos.length} ${consumos.length === 1 ? 'consumo registrado' : 'consumos registrados'}.` : 'Registra los consumos de tus clientes.'} />
    <section className={`${card} mb-6 p-5`}>
      <form noValidate onSubmit={registrar} className="grid gap-4 md:grid-cols-[1.2fr_2fr_90px_auto] md:items-end">
        <label className="text-xs font-semibold text-[#6b7f70]">Cliente
          <select value={clienteId} onChange={(e) => setClienteId(e.target.value)} className={`${inputCls} mt-1.5`}>
            <option value="">Selecciona un cliente</option>
            {clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            <option value={NUEVO}>＋ Nuevo cliente</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-[#6b7f70]">Producto
          <select value={productoId} onChange={(e) => setProductoId(e.target.value)} className={`${inputCls} mt-1.5`}>
            <option value="">Selecciona un producto</option>
            {LISTA_PRECIOS_CLUB.map((p) => <option key={p.id} value={p.id}>{p.nombre} · {p.medida} · {bs(p.precio)}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-[#6b7f70]">Cantidad<input type="number" min={1} max={99} step={1} value={cantidad} onChange={(e) => setCantidad(Number(e.target.value))} className={`${inputCls} mt-1.5`} /></label>
        <button type="submit" disabled={guardando || !productoId} className={`${btnPrimary} h-11`}><Plus size={15} /> Registrar{producto ? ` · ${bs(total)}` : ''}</button>
      </form>
      {error && <p role="alert" className="mt-3 text-sm text-[#b42318]">{error}</p>}
      {clienteId === NUEVO && <div className="mt-5 border-t border-[#edf2ee] pt-5">
        <b className="mb-3 block text-sm text-hbl-deep">Registrar nuevo cliente</b>
        <ClienteForm onCreated={(c) => { setClientes((l) => [c, ...l]); setClienteId(c.id) }} />
      </div>}
    </section>
    <section className={card}>
      {cargando ? <p className="px-5 py-12 text-center text-sm text-[#6b7f70]">Cargando consumos…</p> :
        consumos.length === 0 ? <p className="px-5 py-12 text-center text-sm text-[#6b7f70]">Aún no hay consumos registrados.</p> :
        <ul className="divide-y divide-[#edf2ee]">{consumos.map((c) => <li key={c.id} className="flex flex-wrap items-center gap-4 p-5">
          <i className="grid size-12 shrink-0 place-items-center rounded-full bg-hbl-soft text-sm font-bold not-italic text-hbl">{initials(c.cliente)}</i>
          <span className="min-w-0 flex-1"><b className="block text-hbl-deep">{c.cliente}</b><small className="text-xs text-[#6b7f70]">{c.cantidad} × {c.producto} ({c.medida}) · {new Date(c.fecha).toLocaleDateString('es-BO')}</small></span>
          <span className="text-sm font-bold text-hbl-deep">{bs(c.total)}</span>
          <button onClick={() => eliminar(c.id)} aria-label={`Eliminar consumo de ${c.cliente}`} className="grid size-9 place-items-center rounded-full text-[#b42318] hover:bg-red-50"><Trash2 size={16} /></button>
        </li>)}</ul>}
    </section>
  </>
}
