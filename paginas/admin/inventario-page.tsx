'use client'

import { useEffect, useState } from 'react'
import { useAutoAnimate } from '@formkit/auto-animate/react'
import { ArrowDownToLine, Boxes, CircleDollarSign, Minus, PackageX, Plus, SlidersHorizontal, TriangleAlert, Upload } from 'lucide-react'
import { btnPrimary, btnSoft, card, PageHeader } from '@/components/admin/ui'
import { STOCK_THRESHOLD } from '@/config/negocio'
import type { Product } from '@/config/products'
import { money } from '@/helpers/format'
import { MAX_STOCK, parseCantidad } from '@/helpers/inventory'
import { useInventory } from '@/hooks/use-inventory'

type Orden = 'nombre' | 'stock'

function StockEditor({ producto, onSave }: { producto: Product; onSave: (quantity: unknown) => string | null }) {
  const [draft, setDraft] = useState(String(producto.stock))
  const [error, setError] = useState('')
  const crit = producto.stock <= STOCK_THRESHOLD
  const draftError = (() => { const r = parseCantidad(draft); return r.ok ? '' : r.error })()

  useEffect(() => {
    setDraft(String(producto.stock))
    setError('')
  }, [producto.stock])

  function confirmar() {
    if (draft === String(producto.stock)) { setError(''); return }
    const mensaje = onSave(draft)
    if (mensaje) { setError(mensaje); setDraft(String(producto.stock)); return }
    setError('')
  }

  function cambiarEn(delta: number) {
    setError(onSave(producto.stock + delta) ?? '')
  }

  return <span className="flex flex-col items-end gap-1">
    <span className="flex items-center gap-1">
      <button type="button" onClick={() => cambiarEn(-1)} disabled={producto.stock <= 0} aria-label={`Quitar una unidad de ${producto.name}`} className="grid size-8 place-items-center rounded-full border border-[#d5e3d9] text-hbl hover:bg-hbl-soft disabled:cursor-not-allowed disabled:opacity-40"><Minus size={14} /></button>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={MAX_STOCK}
        step={1}
        value={draft}
        aria-label={`Existencias de ${producto.name}`}
        aria-invalid={Boolean(draftError)}
        onChange={(e) => { setDraft(e.target.value); setError('') }}
        onKeyDown={(e) => {
          if ('-+eE.,'.includes(e.key)) e.preventDefault()
          if (e.key === 'Enter') { e.preventDefault(); confirmar() }
          if (e.key === 'Escape') { setDraft(String(producto.stock)); setError('') }
        }}
        onBlur={confirmar}
        className={`h-8 w-20 rounded-lg border bg-white px-2 text-center text-[13px] font-bold outline-none focus:ring-4 ${draftError ? 'border-red-400 text-red-600 focus:ring-red-100' : `border-[#d5e3d9] focus:border-hbl focus:ring-hbl/10 ${crit ? 'text-red-600' : 'text-hbl-deep'}`}`}
      />
      <button type="button" onClick={() => cambiarEn(1)} disabled={producto.stock >= MAX_STOCK} aria-label={`Agregar una unidad de ${producto.name}`} className="grid size-8 place-items-center rounded-full border border-[#d5e3d9] text-hbl hover:bg-hbl-soft disabled:cursor-not-allowed disabled:opacity-40"><Plus size={14} /></button>
    </span>
    {(draftError || error) && <small role="alert" className="max-w-[16rem] text-right text-[11px] font-semibold text-red-600">{error || draftError}</small>}
  </span>
}

export default function InventarioPage() {
  const [listRef] = useAutoAnimate<HTMLUListElement>()
  const [orden, setOrden] = useState<Orden>('nombre')
  const { products, totalUnits, inventoryValue, openModal, openBulk, exportFile, setStock } = useInventory()
  const out = products.filter((p) => p.stock === 0).length
  const low = products.filter((p) => p.stock > 0 && p.stock <= STOCK_THRESHOLD).length
  const sorted = [...products].sort((a, b) => orden === 'stock' ? a.stock - b.stock || a.name.localeCompare(b.name, 'es') : a.name.localeCompare(b.name, 'es'))
  const max = Math.max(...products.map((p) => p.stock), STOCK_THRESHOLD * 4)

  const kpis = [
    { label: 'Unidades en almacén', value: String(totalUnits), icon: Boxes, tone: 'bg-hbl-soft text-hbl' },
    { label: 'Valor del inventario', value: money(inventoryValue), icon: CircleDollarSign, tone: 'bg-hbl-soft text-hbl' },
    { label: 'Stock crítico', value: String(low), icon: TriangleAlert, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Agotados', value: String(out), icon: PackageX, tone: 'bg-red-50 text-red-600' },
  ]

  return <>
    <PageHeader title="Inventario & Stock" subtitle="Existencias por producto frente al umbral de seguridad. Edita la cantidad directamente; no puede ser negativa."
      actions={<><button onClick={() => exportFile('xlsx')} className={btnSoft}><ArrowDownToLine size={15} /> Exportar Excel</button><button onClick={() => openModal('add')} className={btnSoft}><Plus size={15} /> Nuevo producto</button><button onClick={() => openModal('import')} className={btnPrimary}><Upload size={15} /> Importar / Ingreso</button></>} />

    <section className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label="Resumen de inventario">
      {kpis.map(({ label, value, icon: Icon, tone }) => <article key={label} className={`${card} p-5`}><span className={`grid size-10 place-items-center rounded-xl ${tone}`}><Icon size={18} /></span><small className="mt-3 block text-[11px] font-bold uppercase tracking-wider text-[#6b7f70]">{label}</small><b className="mt-1 block text-2xl tracking-tight text-hbl-deep">{value}</b></article>)}
    </section>

    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf2ee] px-5 py-3">
        <span className="text-xs text-[#6b7f70]">{products.length} productos</span>
        <label className="flex items-center gap-2 text-xs text-[#6b7f70]">Ordenar por
          <select value={orden} onChange={(e) => setOrden(e.target.value as Orden)} className="h-9 rounded-full bg-[#f2f5f3] px-3 text-xs font-semibold text-hbl-deep outline-none">
            <option value="nombre">Nombre</option>
            <option value="stock">Menor stock primero</option>
          </select>
        </label>
      </div>
      <ul ref={listRef} className="divide-y divide-[#edf2ee]">
        {sorted.map((p) => { const pct = Math.min(100, (p.stock / max) * 100)
          return <li key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-4 md:flex-nowrap">
            <span className="min-w-0 flex-1 basis-full md:basis-auto"><b className="block truncate text-[13px] text-hbl-deep">{p.name}</b><small className="text-[11px] text-[#6b7f70]">{p.sku} · {p.category}</small></span>
            <span className="flex flex-1 items-center gap-3 md:max-w-[12rem]">
              <span role="progressbar" aria-label={`Stock de ${p.name}`} aria-valuenow={p.stock} aria-valuemin={0} aria-valuemax={max} className="relative h-2 flex-1 overflow-hidden rounded-full bg-[#e3ebe5]"><span className={`block h-full rounded-full ${p.stock === 0 ? 'bg-red-500' : p.stock <= STOCK_THRESHOLD ? 'bg-amber-500' : 'bg-hbl'}`} style={{ width: `${pct}%` }} /></span>
            </span>
            <StockEditor producto={p} onSave={(quantity) => setStock(p.id, quantity)} />
            <button onClick={() => openBulk([p.id], 'stock')} className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#d5e3d9] px-3 py-1.5 text-[11px] font-bold text-hbl hover:bg-hbl-soft"><SlidersHorizontal size={11} /> Ajustar</button>
          </li> })}
      </ul>
    </section>
  </>
}

