'use client'

import { useAutoAnimate } from '@formkit/auto-animate/react'
import { ChevronRight } from 'lucide-react'
import { ORDER_STATUSES, type Order } from '@/config/demo-admin'
import { money } from '@/helpers/format'
import { StatusPill } from './ui'

export function OrdersTable({ orders, onAdvance, showTotal }: { orders: Order[]; onAdvance?: (id: string) => void; showTotal?: boolean }) {
  const [bodyRef] = useAutoAnimate<HTMLTableSectionElement>()
  if (!orders.length) return <p className="px-6 py-10 text-center text-sm text-[#6b7f70]">No hay pedidos con ese estado.</p>
  return <div className="relative overflow-x-auto">
    <table className="w-full min-w-[600px] text-left">
      <thead><tr className="bg-[#f6f9f7] text-[10px] font-bold uppercase tracking-wider text-[#6b7f70]">
        <th className="px-4 py-3 md:px-6">Orden &amp; Fecha</th><th className="px-3 py-3">Cliente / Distribuidor</th><th className="px-3 py-3">Productos principales</th><th className="px-3 py-3">Estado</th><th className="px-3 py-3">PV</th>
        {showTotal && <th className="px-3 py-3 text-right">Total</th>}{onAdvance && <th className="px-6 py-3"><span className="sr-only">Acción</span></th>}
      </tr></thead>
      <tbody ref={bodyRef} className="divide-y divide-[#edf2ee]">
        {orders.map((o) => <tr key={o.id} className="align-middle text-[13px]">
          <td className="px-4 py-4 md:px-6"><b className="block whitespace-nowrap text-[15px] text-hbl-deep">#{o.id}</b><small className="text-[11px] text-[#6b7f70]">{o.when}</small></td>
          <td className="px-3 py-4"><b className="block text-hbl-deep">{o.client}</b><small className="text-[11px] text-[#6b7f70]">{o.tier}</small></td>
          <td className="px-3 py-4 text-hbl-deep">{o.items}{o.extra && <small className="block text-[11px] text-[#6b7f70]">{o.extra}</small>}</td>
          <td className="px-3 py-4"><StatusPill status={o.status} /></td>
          <td className="whitespace-nowrap px-3 py-4 font-semibold text-hbl-deep">{o.pv} <small className="font-normal text-[#6b7f70]">PV</small></td>
          {showTotal && <td className="whitespace-nowrap px-3 py-4 text-right font-semibold text-hbl-deep">{money(o.total)}</td>}
          {onAdvance && <td className="px-6 py-4 text-right">{o.status !== ORDER_STATUSES[ORDER_STATUSES.length - 1]
            ? <button onClick={() => onAdvance(o.id)} className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#d5e3d9] px-3 py-1.5 text-[11px] font-bold text-hbl hover:bg-hbl-soft">{o.status === 'Pendiente' ? 'Procesar' : 'Marcar entregado'} <ChevronRight size={12} /></button>
            : <span className="text-[11px] text-[#9bb0a1]">Completado</span>}</td>}
        </tr>)}
      </tbody>
    </table>
  </div>
}
