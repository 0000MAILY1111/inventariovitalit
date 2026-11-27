'use client'

import { useAutoAnimate } from '@formkit/auto-animate/react'
import { ArrowDownToLine, Boxes, CircleDollarSign, PackageX, RotateCw, TriangleAlert, Upload } from 'lucide-react'
import { btnPrimary, btnSoft, card, PageHeader } from '@/components/admin/ui'
import { STOCK_THRESHOLD } from '@/config/demo-admin'
import { money } from '@/helpers/format'
import { useInventory } from '@/hooks/use-inventory'

export default function InventarioPage() {
  const [listRef] = useAutoAnimate<HTMLUListElement>()
  const { products, totalUnits, inventoryValue, openModal, openBulk, exportFile } = useInventory()
  const out = products.filter((p) => p.stock === 0).length
  const low = products.filter((p) => p.stock > 0 && p.stock <= STOCK_THRESHOLD).length
  const sorted = [...products].sort((a, b) => a.stock - b.stock)
  const max = Math.max(...products.map((p) => p.stock), STOCK_THRESHOLD * 4)

  const kpis = [
    { label: 'Unidades en almacén', value: String(totalUnits), icon: Boxes, tone: 'bg-hbl-soft text-hbl' },
    { label: 'Valor del inventario', value: money(inventoryValue), icon: CircleDollarSign, tone: 'bg-hbl-soft text-hbl' },
    { label: 'Stock crítico', value: String(low), icon: TriangleAlert, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Agotados', value: String(out), icon: PackageX, tone: 'bg-red-50 text-red-600' },
  ]

  return <>
    <PageHeader title="Inventario & Stock" subtitle="Existencias por producto frente al umbral de seguridad."
      actions={<><button onClick={() => exportFile('xlsx')} className={btnSoft}><ArrowDownToLine size={15} /> Exportar Excel</button><button onClick={() => openModal('import')} className={btnPrimary}><Upload size={15} /> Importar / Ingreso</button></>} />

    <section className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label="Resumen de inventario">
      {kpis.map(({ label, value, icon: Icon, tone }) => <article key={label} className={`${card} p-5`}><span className={`grid size-10 place-items-center rounded-xl ${tone}`}><Icon size={18} /></span><small className="mt-3 block text-[11px] font-bold uppercase tracking-wider text-[#6b7f70]">{label}</small><b className="mt-1 block text-2xl tracking-tight text-hbl-deep">{value}</b></article>)}
    </section>

    <section className={card}>
      <ul ref={listRef} className="divide-y divide-[#edf2ee]">
        {sorted.map((p) => { const pct = Math.min(100, (p.stock / max) * 100); const crit = p.stock <= STOCK_THRESHOLD
          return <li key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-4 md:flex-nowrap">
            <span className="min-w-0 flex-1 basis-full md:basis-auto"><b className="block truncate text-[13px] text-hbl-deep">{p.name}</b><small className="text-[11px] text-[#6b7f70]">{p.sku} · {p.category}</small></span>
            <span className="flex flex-1 items-center gap-3 md:max-w-xs">
              <span role="progressbar" aria-label={`Stock de ${p.name}`} aria-valuenow={p.stock} aria-valuemin={0} aria-valuemax={max} className="relative h-2 flex-1 overflow-hidden rounded-full bg-[#e3ebe5]"><span className={`block h-full rounded-full ${p.stock === 0 ? 'bg-red-500' : crit ? 'bg-amber-500' : 'bg-hbl'}`} style={{ width: `${pct}%` }} /></span>
              <b className={`w-16 text-right text-[13px] ${crit ? 'text-red-600' : 'text-hbl-deep'}`}>{p.stock} uds.</b>
            </span>
            <button onClick={() => openBulk([p.id], 'stock')} disabled={!crit} className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#d5e3d9] px-3 py-1.5 text-[11px] font-bold text-hbl hover:bg-hbl-soft disabled:cursor-not-allowed disabled:opacity-40"><RotateCw size={11} /> Reordenar</button>
          </li> })}
      </ul>
    </section>
  </>
}
