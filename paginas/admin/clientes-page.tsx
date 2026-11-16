'use client'

import { useState } from 'react'
import { Search, UserPlus } from 'lucide-react'
import { btnPrimary, card, initials, PageHeader } from '@/components/admin/ui'
import { BASE, CUSTOMERS } from '@/config/demo-admin'
import { money } from '@/helpers/format'
import { useInventory } from '@/hooks/use-inventory'

export default function ClientesPage() {
  const { announce } = useInventory()
  const [q, setQ] = useState('')
  const list = CUSTOMERS.filter((c) => (c.name + c.tier).toLowerCase().includes(q.trim().toLowerCase()))

  return <>
    <PageHeader title="Clientes & Distribuidores" subtitle={`${BASE.preferred} clientes preferenciales activos · +${BASE.newThisWeek} nuevos esta semana`}
      actions={<button onClick={() => announce('El alta de clientes estará disponible pronto.')} className={btnPrimary}><UserPlus size={15} /> Nuevo cliente</button>} />
    <section className={`${card} overflow-hidden`}>
      <div className="border-b border-[#edf2ee] p-4"><label className="flex h-10 max-w-sm items-center gap-2 rounded-full bg-[#f2f5f3] px-4 text-[#7c8f82]"><Search size={15} /><input aria-label="Buscar clientes" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar cliente o nivel..." className="w-full bg-transparent text-[13px] text-hbl-deep outline-none" /></label></div>
      <div className="relative overflow-x-auto"><table className="w-full min-w-[640px] text-left">
        <thead><tr className="bg-[#f6f9f7] text-[10px] font-bold uppercase tracking-wider text-[#6b7f70]"><th className="px-6 py-3">Cliente</th><th className="px-3 py-3">Nivel</th><th className="px-3 py-3">Pedidos</th><th className="px-3 py-3">Último pedido</th><th className="px-6 py-3 text-right">Total comprado</th></tr></thead>
        <tbody className="divide-y divide-[#edf2ee]">{list.map((c) => <tr key={c.name} className="text-[13px]">
          <td className="px-6 py-3"><span className="flex items-center gap-3"><i className="grid size-9 place-items-center rounded-full bg-hbl-soft text-[11px] font-bold not-italic text-hbl">{initials(c.name)}</i><b className="text-hbl-deep">{c.name}</b></span></td>
          <td className="px-3 py-3 text-[#6b7f70]">{c.tier}</td><td className="px-3 py-3 font-semibold text-hbl-deep">{c.orders}</td><td className="px-3 py-3 text-[#6b7f70]">{c.lastOrder}</td><td className="px-6 py-3 text-right font-bold text-hbl-deep">{money(c.spent)}</td></tr>)}</tbody>
      </table>{list.length === 0 && <p className="px-6 py-10 text-center text-sm text-[#6b7f70]">No encontramos clientes con esa búsqueda.</p>}</div>
      <p className="border-t border-[#edf2ee] px-6 py-4 text-xs text-[#6b7f70]">Lista de demostración.</p>
    </section>
  </>
}
