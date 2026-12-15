'use client'

import { useCallback, useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { type ClienteClub, ClienteForm } from '@/components/admin/cliente-form'
import { card, initials, PageHeader } from '@/components/admin/ui'

export default function GestionClientesPage() {
  const [clientes, setClientes] = useState<ClienteClub[]>([])
  const [cargando, setCargando] = useState(true)

  const cargar = useCallback(async () => {
    try {
      const res = await fetch('/api/clientes-club', { cache: 'no-store' })
      const data = await res.json()
      if (res.ok) setClientes(data.clientes)
    } finally { setCargando(false) }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  async function eliminar(id: string) {
    const res = await fetch(`/api/clientes-club?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
    if (res.ok) setClientes((c) => c.filter((x) => x.id !== id))
  }

  return <>
    <PageHeader title="Gestión de Clientes" subtitle={clientes.length ? `${clientes.length} ${clientes.length === 1 ? 'cliente registrado' : 'clientes registrados'}.` : 'Administra la cartera de clientes.'} />
    <section className={`${card} mb-6 p-5`}>
      <ClienteForm onCreated={(c) => setClientes((l) => [c, ...l])} />
    </section>
    <section className={card}>
      {cargando ? <p className="px-5 py-12 text-center text-sm text-[#6b7f70]">Cargando clientes…</p> :
        clientes.length === 0 ? <p className="px-5 py-12 text-center text-sm text-[#6b7f70]">Aún no hay clientes registrados.</p> :
        <ul className="divide-y divide-[#edf2ee]">{clientes.map((c) => <li key={c.id} className="flex flex-wrap items-center gap-4 p-5">
          <i className="grid size-12 shrink-0 place-items-center rounded-full bg-hbl-soft text-sm font-bold not-italic text-hbl">{initials(c.nombre)}</i>
          <span className="min-w-0 flex-1"><b className="block text-hbl-deep">{c.nombre}</b><small className="text-xs text-[#6b7f70]">CI: {c.carnet || '—'}</small></span>
          <span className="text-sm font-semibold text-hbl-deep">{c.telefono}</span>
          <button onClick={() => eliminar(c.id)} aria-label={`Eliminar a ${c.nombre}`} className="grid size-9 place-items-center rounded-full text-[#b42318] hover:bg-red-50"><Trash2 size={16} /></button>
        </li>)}</ul>}
    </section>
  </>
}
