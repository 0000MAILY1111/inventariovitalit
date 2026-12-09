'use client'

import { useEffect, useMemo, useState } from 'react'
import { useAutoAnimate } from '@formkit/auto-animate/react'
import Link from 'next/link'
import { ArrowRight, Boxes, Calendar, CircleDollarSign, Download, Hand, Import, MessageSquare, Package, Plus, QrCode, RotateCw, Store, Truck, UserPlus, Users, Video, Zap } from 'lucide-react'
import { TrendChart } from '@/components/admin/trend-chart'
import { OrdersTable } from '@/components/admin/orders-table'
import { btnPrimary, card, initials } from '@/components/admin/ui'
import { Count, Reveal } from '@/components/ui/animated'
import { STOCK_THRESHOLD, type TrendRange } from '@/config/negocio'
import { ROUTES } from '@/config/routes'
import { money } from '@/helpers/format'
import { exportOrders } from '@/helpers/spreadsheet'
import { hayVentas, serieDeVentas } from '@/helpers/ventas'
import { useInventory } from '@/hooks/use-inventory'

const RANGES: TrendRange[] = ['7 días', 'Este mes', 'Trimestre']
const avg = (a: number[]) => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0
const SEMANA_MS = 7 * 24 * 60 * 60 * 1000

function useUsuariosRegistrados() {
  const [datos, setDatos] = useState<{ total: number; nuevos: number } | null>(null)
  useEffect(() => {
    let activo = true
    fetch('/api/usuarios', { cache: 'no-store' })
      .then(async (res) => { if (!res.ok) throw new Error(); return res.json() as Promise<{ usuarios: { createdAt: string }[] }> })
      .then(({ usuarios }) => { if (activo) setDatos({ total: usuarios.length, nuevos: usuarios.filter((u) => Date.now() - Date.parse(u.createdAt) < SEMANA_MS).length }) })
      .catch(() => undefined)
    return () => { activo = false }
  }, [])
  return datos
}

export default function DashboardPage() {
  const { products, orders, advisories, salesMonth, totalUnits, inventoryValue, openModal, openBulk, announce } = useInventory()
  const usuarios = useUsuariosRegistrados()
  const [range, setRange] = useState<TrendRange>('Este mes')
  const [criticalRef] = useAutoAnimate<HTMLUListElement>()
  const [advisoryRef] = useAutoAnimate<HTMLUListElement>()

  const pending = orders.filter((o) => o.status !== 'Entregado').length
  const critical = products.filter((p) => p.stock <= STOCK_THRESHOLD).sort((a, b) => a.stock - b.stock)
  const running = critical.filter((p) => p.stock > 0).length
  const trend = useMemo(() => serieDeVentas(orders, range), [orders, range])
  const period = new Date().toLocaleDateString('es-BO', { month: 'long', year: 'numeric' }).toUpperCase()

  return <div className="min-w-0 space-y-6">
    <section className="grid gap-6 rounded-3xl bg-gradient-to-r from-hbl-dark via-hbl to-[#4f8a1e] p-6 text-white md:p-8 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-center">
      <div className="min-w-0 max-w-2xl">
        <span suppressHydrationWarning className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest"><i className="size-1.5 rounded-full bg-hbl-lime" /> Período activo: {period}</span>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight md:text-4xl">Rendimiento Operativo &amp; Red Herbalife</h1>
        <p className="mt-3 text-sm leading-relaxed text-white/85">Tienes {pending} {pending === 1 ? 'pedido pendiente' : 'pedidos pendientes'} de despacho y {critical.length} {critical.length === 1 ? 'producto' : 'productos'} con stock crítico o agotado.</p>
      </div>
      <div className="flex flex-col gap-3">
        <button onClick={() => openModal('sale')} className="flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-[13px] font-bold text-hbl-deep hover:bg-hbl-soft"><Store size={16} /> + Venta Mostrador</button>
        <button onClick={() => { exportOrders(orders).then(() => announce('Reporte de pedidos descargado.')).catch(() => announce('No se pudo descargar el reporte.')) }} className="flex items-center justify-center gap-2 rounded-full bg-hbl-lime px-6 py-3 text-[13px] font-bold text-hbl-deep hover:brightness-95"><Download size={16} /> Descargar reporte</button>
      </div>
    </section>

    <section aria-label="Indicadores del mes" className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      <Reveal delay={0.00} className="h-full"><article className={`${card} p-5`}>
        <div className="flex items-start justify-between"><span className="text-[11px] font-bold uppercase tracking-wider text-[#6b7f70]">Ventas del mes</span><span className="grid size-10 place-items-center rounded-xl bg-hbl-soft text-hbl"><CircleDollarSign size={18} /></span></div>
        <p className="mt-3 text-2xl font-extrabold tracking-tight text-hbl-deep md:text-3xl"><Count end={salesMonth} decimals={2} prefix="Bs " /></p>
        <div className="mt-4 text-[11px] text-[#6b7f70]"><span className="rounded-full bg-hbl-soft px-2.5 py-1 font-bold text-hbl">{orders.length} {orders.length === 1 ? 'venta registrada' : 'ventas registradas'}</span></div>
      </article></Reveal>
      <Reveal delay={0.08} className="h-full"><article className={`${card} p-5`}>
        <div className="flex items-start justify-between"><span className="text-[11px] font-bold uppercase tracking-wider text-[#6b7f70]">Unidades en almacén</span><span className="grid size-10 place-items-center rounded-xl bg-hbl-soft text-hbl"><Boxes size={18} /></span></div>
        <p className="mt-3 text-2xl font-extrabold tracking-tight text-hbl-deep md:text-3xl"><Count end={totalUnits} /> <span className="text-sm font-medium text-[#6b7f70]">uds.</span></p>
        <div className="mt-4 text-[11px] text-[#6b7f70]">Valor del inventario: <b className="text-hbl-deep">{money(inventoryValue)}</b></div>
      </article></Reveal>
      <Reveal delay={0.16} className="h-full"><article className={`${card} p-5`}>
        <div className="flex items-start justify-between"><span className="text-[11px] font-bold uppercase tracking-wider text-[#6b7f70]">Pedidos registrados</span><span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-600"><Truck size={18} /></span></div>
        <p className="mt-3 text-2xl font-extrabold tracking-tight text-hbl-deep md:text-3xl"><Count end={orders.length} /> <span className="text-sm font-medium text-[#6b7f70]">órdenes</span></p>
        <div className="mt-4 text-[11px]"><span className="rounded-full bg-amber-50 px-2.5 py-1 font-bold text-amber-700">{pending} pendientes de despacho</span></div>
      </article></Reveal>
      <Reveal delay={0.24} className="h-full"><article className={`${card} p-5`}>
        <div className="flex items-start justify-between"><span className="text-[11px] font-bold uppercase tracking-wider text-[#6b7f70]">Usuarios registrados</span><span className="grid size-10 place-items-center rounded-xl bg-hbl-soft text-hbl"><Users size={18} /></span></div>
        <p className="mt-3 text-2xl font-extrabold tracking-tight text-hbl-deep md:text-3xl">{usuarios ? <Count end={usuarios.total} /> : '—'} <span className="text-sm font-medium text-[#6b7f70]">cuentas</span></p>
        <div className="mt-4 text-[11px]"><span className="flex w-fit items-center gap-1 rounded-full bg-hbl-soft px-2.5 py-1 font-bold text-hbl"><UserPlus size={12} /> {usuarios ? `${usuarios.nuevos} nuevos esta semana` : 'Cargando…'}</span></div>
      </article></Reveal>
    </section>

    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
      <section className={`${card} min-w-0 p-5 md:p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h2 className="flex items-center gap-2 text-lg font-bold text-hbl-deep"><i className="size-2.5 rounded-full bg-hbl" /> Tendencia de Rendimiento Comercial</h2><p className="mt-1 text-xs text-[#6b7f70]">Ingresos por ventas registradas, en Bolivianos.</p></div>
          <div role="tablist" aria-label="Período" className="flex rounded-full bg-[#f2f5f3] p-1">{RANGES.map((r) => <button key={r} role="tab" aria-selected={range === r} onClick={() => setRange(r)} className={`rounded-full px-4 py-1.5 text-xs font-semibold ${range === r ? 'bg-hbl text-white' : 'text-[#6b7f70]'}`}>{r}</button>)}</div>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#6b7f70]">
          <span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-hbl" /> Ingresos (Bs) <b className="text-hbl-deep">Prom: {money(avg(trend.revenue))}</b></span>
        </div>
        {hayVentas(trend) ? <div className="mt-4"><TrendChart {...trend} /></div> : <p className="mt-4 rounded-2xl bg-[#f6f9f7] px-6 py-16 text-center text-sm text-[#6b7f70]">Aún no hay ventas en este período. Registra una venta de mostrador y aparecerá aquí.</p>}
      </section>

      <div className="min-w-0 space-y-6">
        <section className={`${card} p-5`}>
          <h2 className="flex items-center gap-2 text-lg font-bold text-hbl-deep"><Zap size={18} /> Acciones Rápidas</h2>
          <div className="mt-4 space-y-3">
            <button onClick={() => openModal('sale')} className={`${btnPrimary} w-full justify-between !rounded-xl !px-4 !py-3`}><span className="flex items-center gap-2"><Plus size={16} /> Registrar Venta Directa</span><ArrowRight size={14} /></button>
            <button onClick={() => openModal('import')} className="flex w-full items-center justify-between rounded-xl bg-hbl-soft px-4 py-3 text-[13px] font-bold text-hbl hover:brightness-95"><span className="flex items-center gap-2"><Import size={16} /> Importar / Exportar Inventario</span><ArrowRight size={14} /></button>
            <button onClick={() => openModal('scan')} className="flex w-full items-center justify-between rounded-xl bg-[#f2f5f3] px-4 py-3 text-[13px] font-semibold text-hbl-deep hover:brightness-95"><span className="flex items-center gap-2"><QrCode size={16} /> Escanear Código Producto</span><ArrowRight size={14} /></button>
          </div>
        </section>

        <section className={`${card} p-5`}>
          <div className="flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 text-lg font-bold text-hbl-deep"><i className="size-2.5 rounded-full bg-red-500" /> Stock Crítico</h2>{running > 0 && <span className="rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600">{running} agotándose</span>}</div>
          <p className="mt-2 text-xs text-[#6b7f70]">Artículos con nivel inferior al umbral de seguridad de {STOCK_THRESHOLD} unidades.</p>
          <ul ref={criticalRef} className="mt-3 space-y-2.5">
            {critical.length === 0 && <li className="rounded-xl bg-hbl-soft p-4 text-center text-xs font-semibold text-hbl">Todo el inventario está sobre el umbral.</li>}
            {critical.slice(0, 3).map((p) => <li key={p.id} className="flex items-center gap-3 rounded-xl bg-[#f6f9f7] p-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-hbl"><Package size={18} /></span>
              <span className="min-w-0 flex-1"><b className="block truncate text-[13px] text-hbl-deep">{p.name}</b><small className="text-[11px] font-semibold text-red-600">{p.stock === 0 ? 'Agotado' : `¡Solo ${p.stock} restantes!`}</small></span>
              <button onClick={() => openBulk([p.id], 'stock')} className="flex shrink-0 items-center gap-1.5 rounded-full bg-hbl px-3 py-1.5 text-[11px] font-bold text-white hover:bg-hbl-dark"><RotateCw size={11} /> Reordenar</button>
            </li>)}
          </ul>
          <Link href={ROUTES.adminInventario} className="mt-4 block text-center text-xs font-semibold text-hbl hover:underline">Ver Todo el Inventario en Almacén</Link>
        </section>
      </div>
    </div>

    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)] xl:items-start">
      <section className={`${card} overflow-hidden`}>
        <div className="flex flex-wrap items-start justify-between gap-3 p-5 md:p-6"><div><h2 className="text-lg font-bold text-hbl-deep">Últimos Pedidos Recientes</h2><p className="mt-1 text-xs text-[#6b7f70]">Monitoreo de flujo comercial y entrega de productos Herbalife.</p></div></div>
        <OrdersTable orders={orders.slice(0, 4)} />
        <div className="flex items-center justify-between gap-3 border-t border-[#edf2ee] px-6 py-4 text-xs text-[#6b7f70]"><span>Mostrando {Math.min(4, orders.length)} de {orders.length} pedidos</span><Link href={ROUTES.adminPedidos} className="flex items-center gap-1.5 font-bold text-hbl hover:underline">Ir al Gestor Completo de Pedidos <ArrowRight size={13} /></Link></div>
      </section>

      <section className={`${card} p-5`}>
        <div className="flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 text-lg font-bold text-hbl-deep"><Calendar size={18} /> Asesorías Hoy</h2><span className="rounded-full bg-hbl-soft px-2.5 py-1 text-[11px] font-bold text-hbl">{advisories.length} Agendadas</span></div>
        <ul ref={advisoryRef} className="mt-4 space-y-3">{advisories.length === 0 && <li className="rounded-xl bg-[#f6f9f7] p-4 text-center text-xs text-[#6b7f70]">No hay asesorías agendadas.</li>}{advisories.map((a) => { const Mode = a.mode === 'video' ? Video : a.mode === 'chat' ? MessageSquare : Hand; return <li key={a.id} className="flex items-center gap-3 rounded-xl bg-[#f6f9f7] p-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-hbl-soft text-xs font-bold text-hbl">{initials(a.name)}</span>
          <span className="min-w-0 flex-1"><b className="block text-[13px] text-hbl-deep">{a.name}</b><small className="text-[11px] text-[#6b7f70]">{a.time} ({a.topic})</small></span>
          <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-full ${a.mode === 'video' ? 'bg-hbl text-white' : a.mode === 'chat' ? 'bg-hbl-lime text-hbl-deep' : 'bg-[#e3ebe5] text-hbl'}`}><Mode size={15} /></span></li> })}</ul>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#edf2ee] pt-4 text-xs text-[#6b7f70]"><span>Las asesorías no se guardan al recargar.</span><Link href={ROUTES.adminAsesorias} className="flex items-center gap-1 font-bold text-hbl hover:underline"><Plus size={13} /> Agendar</Link></div>
      </section>
    </div>
  </div>
}

