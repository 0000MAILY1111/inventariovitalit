'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Bell, ChevronDown, ClipboardList, LogOut, Menu, PackageX, Plus, Search, TriangleAlert, User } from 'lucide-react'
import { STOCK_THRESHOLD } from '@/config/negocio'
import { ROUTES } from '@/config/routes'
import { useInventory } from '@/hooks/use-inventory'
import { authClient } from '@/lib/auth-client'
import { ADMIN_NAV, CLUB_NAV } from './sidebar'

const ACCIONES = [
  { href: ROUTES.admin, exact: true, label: 'Nuevo Producto', modal: 'add' },
  { href: ROUTES.adminProductos, label: 'Nuevo Producto', modal: 'add' },
  { href: ROUTES.adminInventario, label: 'Nuevo Producto', modal: 'add' },
  { href: ROUTES.adminPedidos, label: 'Venta Mostrador', modal: 'sale' },
] as const

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const router = useRouter()
  const pathname = usePathname()
  const { query, setQuery, openModal, products, orders } = useInventory()
  const { data: session } = authClient.useSession()
  const [montado, setMontado] = useState(false)
  useEffect(() => setMontado(true), [])
  const nombre = montado ? session?.user.name : undefined
  const [bell, setBell] = useState(false)
  async function logout() { await authClient.signOut(); router.push(ROUTES.login); router.refresh() }
  const section = [...ADMIN_NAV, ...CLUB_NAV].find((n) => ('exact' in n && n.exact ? pathname === n.href : pathname.startsWith(n.href)))?.title ?? 'Resumen'

  const accion = ACCIONES.find((a) => ('exact' in a && a.exact ? pathname === a.href : pathname.startsWith(a.href)))

  const out = products.filter((p) => p.stock === 0)
  const low = products.filter((p) => p.stock > 0 && p.stock <= STOCK_THRESHOLD)
  const pending = orders.filter((o) => o.status === 'Pendiente')
  const alerts = [
    ...(out.length ? [{ icon: PackageX, tone: 'bg-red-50 text-red-600', text: `${out.length} ${out.length === 1 ? 'producto agotado' : 'productos agotados'}`, href: ROUTES.adminInventario }] : []),
    ...(low.length ? [{ icon: TriangleAlert, tone: 'bg-amber-50 text-amber-600', text: `${low.length} con stock bajo (${STOCK_THRESHOLD} o menos)`, href: ROUTES.adminInventario }] : []),
    ...(pending.length ? [{ icon: ClipboardList, tone: 'bg-hbl-soft text-hbl', text: `${pending.length} ${pending.length === 1 ? 'pedido pendiente' : 'pedidos pendientes'} de despacho`, href: ROUTES.adminPedidos }] : []),
  ]

  return <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-[#e3ebe5] bg-white px-4 py-3 md:px-8">
    <button onClick={onMenu} aria-label="Abrir menú" className="grid size-9 place-items-center rounded-lg text-hbl hover:bg-hbl-soft lg:hidden"><Menu size={20} /></button>
    <nav aria-label="Ruta de navegación" className="hidden shrink-0 text-[13px] text-[#6b7f70] sm:block">Panel <span className="px-1.5 text-[#b4c3b8]">›</span> <b className="font-semibold text-hbl-deep">{section}</b></nav>
    <label className="ml-auto flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-[#f2f5f3] px-4 text-[#7c8f82] md:ml-4 md:max-w-md">
      <Search size={15} className="shrink-0" />
      <input aria-label="Buscar productos" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') router.push(ROUTES.adminProductos) }} placeholder="Buscar productos, SKU, órdenes..." className="w-full min-w-0 bg-transparent text-[13px] text-hbl-deep outline-none placeholder:text-[#8da093]" />
    </label>
    {accion && <>
      <button onClick={() => openModal(accion.modal)} className="hidden items-center gap-2 rounded-full bg-hbl px-5 py-2.5 text-[13px] font-bold text-white hover:bg-hbl-dark sm:flex"><Plus size={16} /> {accion.label}</button>
      <button onClick={() => openModal(accion.modal)} aria-label={accion.label} className="grid size-10 place-items-center rounded-full bg-hbl text-white sm:hidden"><Plus size={18} /></button>
    </>}

    <div className="relative">
      <button aria-label={`Notificaciones${alerts.length ? ` (${alerts.length})` : ''}`} aria-expanded={bell} onClick={() => setBell((b) => !b)} className="relative grid size-10 place-items-center rounded-full text-hbl hover:bg-hbl-soft"><Bell size={19} />{alerts.length > 0 && <i className="absolute right-2.5 top-2.5 size-2 rounded-full bg-red-500 ring-2 ring-white" />}</button>
      {bell && <>
        <div className="fixed inset-0 z-30" onClick={() => setBell(false)} aria-hidden />
        <div className="absolute right-0 top-12 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#e3ebe5] bg-white p-4 shadow-xl">
          <b className="text-sm text-hbl-deep">Notificaciones</b>
          {alerts.length === 0 ? <p className="py-6 text-center text-xs text-[#6b7f70]">No tienes notificaciones nuevas.</p> :
            <ul className="mt-3 space-y-2">{alerts.map(({ icon: Icon, tone, text, href }) => <li key={text}><Link href={href} onClick={() => setBell(false)} className="flex items-center gap-3 rounded-xl p-2.5 text-[13px] text-hbl-deep hover:bg-[#f6f9f7]"><span className={`grid size-9 shrink-0 place-items-center rounded-lg ${tone}`}><Icon size={16} /></span>{text}</Link></li>)}</ul>}
        </div>
      </>}
    </div>

    <Link href={ROUTES.perfil} aria-label="Ver mi perfil" className="hidden items-center gap-3 md:flex">
      <span className="relative grid size-10 place-items-center rounded-full bg-hbl text-white"><User size={18} /><i className="absolute bottom-0 right-0 size-2.5 rounded-full bg-hbl-lime ring-2 ring-white" /></span>
      <span className="text-left leading-tight"><b className="block text-[13px] text-hbl-deep">{nombre ?? 'Mi cuenta'}</b><small className="text-[11px] text-[#6b7f70]">Administrador</small></span>
      <ChevronDown size={15} className="text-[#7c8f82]" />
    </Link>
    <button onClick={logout} aria-label="Cerrar sesión" title="Cerrar sesión" className="grid size-10 place-items-center rounded-full text-hbl hover:bg-hbl-soft"><LogOut size={18} /></button>
  </header>
}
