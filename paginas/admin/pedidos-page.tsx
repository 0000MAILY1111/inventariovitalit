'use client'

import { useState } from 'react'
import { Download, Store } from 'lucide-react'
import { OrdersTable } from '@/components/admin/orders-table'
import { btnPrimary, btnSoft, card, PageHeader } from '@/components/admin/ui'
import { ORDER_STATUSES, type OrderStatus } from '@/config/negocio'
import { money } from '@/helpers/format'
import { exportOrders } from '@/helpers/spreadsheet'
import { useInventory } from '@/hooks/use-inventory'

export default function PedidosPage() {
  const { orders, openModal, advanceOrder, announce } = useInventory()
  const [status, setStatus] = useState<OrderStatus | 'Todos'>('Todos')
  const list = status === 'Todos' ? orders : orders.filter((o) => o.status === status)
  const counts = (s: OrderStatus) => orders.filter((o) => o.status === s).length

  return <>
    <PageHeader title="Pedidos & Ventas" subtitle="Seguimiento de pedidos y estados de despacho."
      actions={<><button onClick={() => { exportOrders(orders).then(() => announce('Reporte de pedidos descargado.')).catch(() => announce('No se pudo descargar el reporte.')) }} className={btnSoft}><Download size={15} /> Descargar reporte</button><button onClick={() => openModal('sale')} className={btnPrimary}><Store size={15} /> + Venta Mostrador</button></>} />

    <div className="mb-4 grid grid-cols-3 gap-3">
      {ORDER_STATUSES.map((s) => <button key={s} onClick={() => setStatus(status === s ? 'Todos' : s)} aria-pressed={status === s} className={`${card} p-4 text-left ${status === s ? 'ring-2 ring-hbl' : ''}`}><small className="text-[11px] font-bold uppercase tracking-wider text-[#6b7f70]">{s}</small><b className="mt-1 block text-2xl text-hbl-deep">{counts(s)}</b></button>)}
    </div>

    <section className={`${card} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf2ee] p-4">
        <label className="flex items-center gap-2 text-xs text-[#6b7f70]">Filtrar por
          <select value={status} onChange={(e) => setStatus(e.target.value as OrderStatus | 'Todos')} className="h-10 rounded-full border border-[#d5e3d9] bg-white px-3 text-[13px] font-semibold text-hbl-deep outline-none"><option>Todos</option>{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <span className="text-xs text-[#6b7f70]">Total de las {list.length} órdenes mostradas: <b className="text-hbl-deep">{money(list.reduce((n, o) => n + o.total, 0))}</b></span>
      </div>
      <OrdersTable orders={list} onAdvance={advanceOrder} showTotal vacio={orders.length ? 'No hay pedidos con ese estado.' : 'Aún no hay pedidos. Registra una venta de mostrador para empezar.'} />
      <p className="border-t border-[#edf2ee] px-6 py-4 text-xs text-[#6b7f70]">Mostrando {list.length} de {orders.length} pedidos. Por ahora los pedidos no se guardan al recargar la página.</p>
    </section>
  </>
}
