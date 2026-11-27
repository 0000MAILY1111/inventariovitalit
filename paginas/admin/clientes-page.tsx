'use client'

import { useAutoAnimate } from '@formkit/auto-animate/react'
import { useCallback, useEffect, useState } from 'react'
import { RefreshCw, Search, UserPlus } from 'lucide-react'
import { btnPrimary, card, initials, PageHeader } from '@/components/admin/ui'
import { BASE, DISTRIBUTORS, type DistributorLevel } from '@/config/demo-admin'
import { money } from '@/helpers/format'
import { useInventory } from '@/hooks/use-inventory'

const th = 'px-3 py-3'
const thead = 'bg-[#f6f9f7] text-[10px] font-bold uppercase tracking-wider text-[#6b7f70]'

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return <label className="flex h-10 max-w-sm items-center gap-2 rounded-full bg-[#f2f5f3] px-4 text-[#7c8f82]"><Search size={15} /><input aria-label="Buscar" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full bg-transparent text-[13px] text-hbl-deep outline-none" /></label>
}

function Avatar({ name }: { name: string }) {
  return <span className="flex items-center gap-3"><i className="grid size-9 place-items-center rounded-full bg-hbl-soft text-[11px] font-bold not-italic text-hbl">{initials(name)}</i><b className="text-hbl-deep">{name}</b></span>
}

type Registrado = { id: string; name: string; email: string; celular: string; ciudad: string; direccion: string; ultimoIngreso: string | null; ingresos: number; role: string; codigoPatrocinador: string; recibirPromos: boolean; createdAt: string }

function UsuariosRegistrados({ q }: { q: string }) {
  const [users, setUsers] = useState<Registrado[] | null>(null)
  const [error, setError] = useState('')
  const [bodyRef] = useAutoAnimate<HTMLTableSectionElement>()

  const load = useCallback(async () => {
    setError('')
    try {
      const res = await fetch('/api/usuarios', { cache: 'no-store' })
      if (!res.ok) throw new Error()
      setUsers((await res.json()).usuarios)
    } catch { setError('No se pudieron cargar los usuarios registrados.') }
  }, [])
  useEffect(() => { void load() }, [load])

  const list = (users ?? []).filter((u) => `${u.name} ${u.email} ${u.celular} ${u.ciudad}`.toLowerCase().includes(q))
  return <section className={`${card} overflow-hidden`}>
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf2ee] p-4 px-6">
      <div><h2 className="text-[15px] font-bold text-hbl-deep">Usuarios registrados</h2><p className="mt-1 text-xs text-[#6b7f70]">Personas que crearon su cuenta desde el formulario de registro{users ? ` · ${users.length} en total` : ''}.</p></div>
      <button onClick={() => void load()} className="flex items-center gap-1.5 rounded-full bg-hbl-soft px-3 py-1.5 text-xs font-bold text-hbl hover:brightness-95"><RefreshCw size={12} /> Actualizar</button>
    </div>
    <div className="relative overflow-x-auto"><table className="w-full min-w-[900px] text-left">
      <thead><tr className={thead}><th className="px-6 py-3">Usuario</th><th className={th}>Contacto</th><th className={th}>Ciudad</th><th className={th}>Patrocinador</th><th className={th}>Rol</th><th className={th}>Último ingreso</th><th className="px-6 py-3 text-right">Registro</th></tr></thead>
      <tbody ref={bodyRef} className="divide-y divide-[#edf2ee]">{list.map((u) => <tr key={u.id} className="text-[13px]">
        <td className="px-6 py-3"><Avatar name={u.name} /></td>
        <td className={`${th} text-[#6b7f70]`}>{u.email}<br /><small>{u.celular || '—'}</small></td><td className={`${th} text-[#6b7f70]`}>{u.ciudad || '—'}{u.direccion && <><br /><small>{u.direccion}</small></>}</td><td className={`${th} text-[#6b7f70]`}>{u.codigoPatrocinador || '—'}</td>
        <td className={th}><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${u.role === 'admin' ? 'bg-hbl text-white' : 'bg-hbl-soft text-hbl'}`}>{u.role === 'admin' ? 'Administrador' : 'Cliente'}</span></td>
        <td className={`${th} text-[#6b7f70]`}>{u.ultimoIngreso ? <>{new Date(u.ultimoIngreso).toLocaleString('es-BO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}<br /><small>{u.ingresos} {u.ingresos === 1 ? 'ingreso' : 'ingresos'}</small></> : '—'}</td>
        <td className="px-6 py-3 text-right text-[#6b7f70]">{new Date(u.createdAt).toLocaleDateString('es-BO', { day: '2-digit', month: 'short', year: 'numeric' })}</td></tr>)}</tbody>
    </table>
      {users === null && !error && <p className="px-6 py-8 text-center text-sm text-[#6b7f70]">Cargando usuarios…</p>}
      {error && <p role="alert" className="px-6 py-8 text-center text-sm font-semibold text-red-700">{error}</p>}
      {users !== null && list.length === 0 && <p className="px-6 py-8 text-center text-sm text-[#6b7f70]">{q ? 'Sin resultados para esa búsqueda.' : 'Aún no hay usuarios registrados.'}</p>}
    </div>
  </section>
}

export function DistribuidoresView({ level }: { level: DistributorLevel }) {
  const [search, setSearch] = useState('')
  const q = search.trim().toLowerCase()
  const [bodyRef] = useAutoAnimate<HTMLTableSectionElement>()
  const list = DISTRIBUTORS.filter((d) => d.level === level.key && d.name.toLowerCase().includes(q))
  return <div className="space-y-6">
    <PageHeader title={level.title} subtitle={`${level.discount}% de descuento · ${DISTRIBUTORS.filter((d) => d.level === level.key).length} distribuidores`} />
    <SearchBox value={search} onChange={setSearch} placeholder="Buscar distribuidor..." />
    <section className={`${card} overflow-hidden`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#edf2ee] p-4 px-6">
        <div className="max-w-2xl">
          <h2 className="text-[15px] font-bold text-hbl-deep">{level.title}</h2>
          <p className="mt-1 text-xs text-[#6b7f70]"><b className="text-hbl-deep">Requisito:</b> {level.requirement}</p>
        </div>
        <span className="rounded-full bg-hbl-soft px-3 py-1 text-xs font-bold text-hbl">{level.discount}% descuento</span>
      </div>
      <div className="relative overflow-x-auto"><table className="w-full min-w-[640px] text-left">
        <thead><tr className={thead}><th className="px-6 py-3">Distribuidor</th><th className={th}>PV</th><th className={th}>Pedidos</th><th className={th}>Último pedido</th><th className="px-6 py-3 text-right">Total comprado</th></tr></thead>
        <tbody ref={bodyRef} className="divide-y divide-[#edf2ee]">{list.map((d) => <tr key={d.name} className="text-[13px]">
          <td className="px-6 py-3"><Avatar name={d.name} /></td>
          <td className={`${th} font-semibold text-hbl-deep`}>{d.pv.toLocaleString('es-BO')}</td><td className={`${th} text-[#6b7f70]`}>{d.orders}</td><td className={`${th} text-[#6b7f70]`}>{d.lastOrder}</td><td className="px-6 py-3 text-right font-bold text-hbl-deep">{money(d.spent)}</td></tr>)}</tbody>
      </table>{list.length === 0 && <p className="px-6 py-8 text-center text-sm text-[#6b7f70]">Sin distribuidores en este nivel.</p>}</div>
    </section>
  </div>
}

export default function ClientesPage() {
  const { customers, openModal } = useInventory()
  const [search, setSearch] = useState('')
  const q = search.trim().toLowerCase()
  const [bodyRef] = useAutoAnimate<HTMLTableSectionElement>()
  const list = customers.filter((c) => (c.name + c.tier).toLowerCase().includes(q))

  return <div className="space-y-6">
    <PageHeader title="Clientes" subtitle={`${BASE.preferred} clientes preferenciales activos · +${BASE.newThisWeek} nuevos esta semana`}
      actions={<button onClick={() => openModal('customer')} className={btnPrimary}><UserPlus size={15} /> Nuevo cliente</button>} />
    <SearchBox value={search} onChange={setSearch} placeholder="Buscar cliente, usuario o nivel..." />
    <UsuariosRegistrados q={q} />
    <section className={`${card} overflow-hidden`}>
      <div className="border-b border-[#edf2ee] p-4 px-6"><h2 className="text-[15px] font-bold text-hbl-deep">Clientes de demostración</h2></div>
      <div className="relative overflow-x-auto"><table className="w-full min-w-[640px] text-left">
        <thead><tr className={thead}><th className="px-6 py-3">Cliente</th><th className={th}>Nivel</th><th className={th}>Pedidos</th><th className={th}>Último pedido</th><th className="px-6 py-3 text-right">Total comprado</th></tr></thead>
        <tbody ref={bodyRef} className="divide-y divide-[#edf2ee]">{list.map((c) => <tr key={c.name} className="text-[13px]">
          <td className="px-6 py-3"><Avatar name={c.name} /></td>
          <td className={`${th} text-[#6b7f70]`}>{c.tier}</td><td className={`${th} font-semibold text-hbl-deep`}>{c.orders}</td><td className={`${th} text-[#6b7f70]`}>{c.lastOrder}</td><td className="px-6 py-3 text-right font-bold text-hbl-deep">{money(c.spent)}</td></tr>)}</tbody>
      </table>{list.length === 0 && <p className="px-6 py-10 text-center text-sm text-[#6b7f70]">No encontramos clientes con esa búsqueda.</p>}</div>
      <p className="border-t border-[#edf2ee] px-6 py-4 text-xs text-[#6b7f70]">Lista de demostración.</p>
    </section>
  </div>
}
