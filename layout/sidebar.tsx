'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Boxes, ClipboardList, Headset, LayoutGrid, Package, Settings, Store, UserCog, Users, UtensilsCrossed, Building2, X } from 'lucide-react'
import { ROUTES } from '@/config/routes'
import { DISTRIBUTOR_LEVELS } from '@/config/niveles'
import { useCatalog } from '@/hooks/use-catalog'

export const ADMIN_NAV = [
  { label: 'Dashboard / Resumen', title: 'Resumen', href: ROUTES.admin, icon: LayoutGrid, exact: true },
  { label: 'Gestión de Productos', title: 'Gestión de Productos', href: ROUTES.adminProductos, icon: Package },
  { label: 'Pedidos & Ventas', title: 'Pedidos & Ventas', href: ROUTES.adminPedidos, icon: ClipboardList },
  { label: 'Asociados', title: 'Asociados', href: ROUTES.adminClientes, icon: Users },
  { label: 'Inventario & Stock', title: 'Inventario & Stock', href: ROUTES.adminInventario, icon: Boxes },
  { label: 'Asesorías & Mensajes', title: 'Asesorías & Mensajes', href: ROUTES.adminAsesorias, icon: Headset },
  { label: 'Configuración', title: 'Configuración', href: ROUTES.adminConfiguracion, icon: Settings },
] as const

export const CLUB_NAV = [
  { section: 'Club', label: 'Gestión de Clubes', title: 'Gestión de Clubes', href: ROUTES.adminClubes, icon: Building2 },
  { section: 'Clientes', label: 'Gestión de Clientes', title: 'Gestión de Clientes', href: ROUTES.adminGestionClientes, icon: UserCog },
  { section: 'Consumos', label: 'Gestión de Consumos', title: 'Gestión de Consumos', href: ROUTES.adminConsumos, icon: UtensilsCrossed },
] as const

const CLIENT_SUBNAV = [
  { label: 'Clientes', href: ROUTES.adminClientes },
  ...DISTRIBUTOR_LEVELS.map((l) => ({ label: l.nav, href: `${ROUTES.adminClientes}/${l.slug}` })),
]

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname()
  const { items, loading, error, updatedAt } = useCatalog()
  const synced = !error && items.length > 0

  const clubGroups = CLUB_NAV.map(({ section, label, href, icon: Icon }) => {
    const on = pathname.startsWith(href)
    return <div key={href}>
      <div className="px-2 pb-1 pt-5 text-[10px] font-bold uppercase tracking-widest text-white/55">{section}</div>
      <Link href={href} onClick={onClose} aria-current={on ? 'page' : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${on ? 'bg-white/15 text-white' : 'text-white/85 hover:bg-white/10'}`}><Icon size={18} className={on ? 'text-hbl-lime' : ''} /> {label}</Link>
    </div>
  })

  return <>
    {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} aria-hidden />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-hbl text-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex items-center justify-between px-5 py-5">
        <Link href={ROUTES.admin} onClick={onClose} aria-label="Herbalife — Panel Distribuidor" className="flex flex-col gap-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/herbalife-logo.png" alt="Herbalife" width={1280} height={354} className="h-8 w-auto" style={{ filter: 'brightness(0) invert(1)' }} />
          <small className="text-[10px] font-semibold uppercase tracking-widest text-white/70">Panel Distribuidor</small>
        </Link>
        <button onClick={onClose} aria-label="Cerrar menú" className="grid size-8 place-items-center rounded-lg text-white/70 hover:bg-white/10 lg:hidden"><X size={18} /></button>
      </div>

      <div className="px-5 pb-2 pt-3 text-[10px] font-bold uppercase tracking-widest text-white/55">Operaciones</div>
      <nav aria-label="Navegación del panel" className="flex-1 space-y-1 overflow-y-auto px-3">
        {ADMIN_NAV.map(({ label, href, icon: Icon, ...rest }) => {
          const exact = 'exact' in rest && rest.exact
          const on = exact ? pathname === href : pathname.startsWith(href)
          const link = <Link key={href} href={href} onClick={onClose} aria-current={on && href !== ROUTES.adminClientes ? 'page' : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${on ? 'bg-white/15 text-white' : 'text-white/85 hover:bg-white/10'}`}><Icon size={18} className={on ? 'text-hbl-lime' : ''} /> {label}</Link>
          if (href !== ROUTES.adminClientes) return link
          return <div key={href}>{link}{on && <div className="ml-6 mt-1 space-y-0.5 border-l border-white/20 pl-3">{CLIENT_SUBNAV.map((c) => { const active = pathname === c.href; return <Link key={c.href} href={c.href} onClick={onClose} aria-current={active ? 'page' : undefined} className={`block rounded-lg px-3 py-2 text-[12.5px] font-medium transition ${active ? 'bg-white/15 text-hbl-lime' : 'text-white/75 hover:bg-white/10'}`}>{c.label}</Link> })}</div>}</div>
        })}
        {clubGroups}
        <div className="px-2 pb-1 pt-5 text-[10px] font-bold uppercase tracking-widest text-white/55">Tienda</div>
        <Link href={ROUTES.tienda} onClick={onClose} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-white/85 hover:bg-white/10"><Store size={18} /> Ver tienda en línea</Link>
      </nav>

      <div className="m-4 rounded-2xl bg-black/15 p-4 text-xs leading-relaxed text-white/85">
        <b className="flex items-center gap-2 text-hbl-lime"><i className={`size-2 rounded-full ${synced ? 'bg-hbl-lime' : loading ? 'animate-pulse bg-white/60' : 'bg-orange-300'}`} /> Red Herbalife Sync</b>
        <p className="mt-1.5">{synced ? `Catálogo global activo: ${items.length} productos sincronizados${updatedAt ? ` (${new Date(updatedAt).toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })})` : ''}.` : loading ? 'Sincronizando catálogo…' : 'No se pudo sincronizar el catálogo.'}</p>
      </div>
    </aside>
  </>
}
