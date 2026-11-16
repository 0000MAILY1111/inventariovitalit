'use client'

import { usePathname, useRouter } from 'next/navigation'
import { Bell, ChevronDown, Menu, Plus, Search, User } from 'lucide-react'
import { ROUTES } from '@/config/routes'
import { useInventory } from '@/hooks/use-inventory'
import { ADMIN_NAV } from './sidebar'

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const router = useRouter()
  const pathname = usePathname()
  const { query, setQuery, openModal, announce } = useInventory()
  const section = ADMIN_NAV.find((n) => ('exact' in n && n.exact ? pathname === n.href : pathname.startsWith(n.href)))?.title ?? 'Resumen'

  return <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-[#e3ebe5] bg-white px-4 py-3 md:px-8">
    <button onClick={onMenu} aria-label="Abrir menú" className="grid size-9 place-items-center rounded-lg text-hbl hover:bg-hbl-soft lg:hidden"><Menu size={20} /></button>
    <nav aria-label="Ruta de navegación" className="hidden shrink-0 text-[13px] text-[#6b7f70] sm:block">Panel <span className="px-1.5 text-[#b4c3b8]">›</span> <b className="font-semibold text-hbl-deep">{section}</b></nav>
    <label className="ml-auto flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-[#f2f5f3] px-4 text-[#7c8f82] md:ml-4 md:max-w-md">
      <Search size={15} className="shrink-0" />
      <input aria-label="Buscar productos" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') router.push(ROUTES.adminProductos) }} placeholder="Buscar productos, SKU, órdenes..." className="w-full min-w-0 bg-transparent text-[13px] text-hbl-deep outline-none placeholder:text-[#8da093]" />
    </label>
    <button onClick={() => openModal('add')} className="hidden items-center gap-2 rounded-full bg-hbl px-5 py-2.5 text-[13px] font-bold text-white hover:bg-hbl-dark sm:flex"><Plus size={16} /> Nuevo Producto</button>
    <button onClick={() => openModal('add')} aria-label="Nuevo producto" className="grid size-10 place-items-center rounded-full bg-hbl text-white sm:hidden"><Plus size={18} /></button>
    <button aria-label="Notificaciones" onClick={() => announce('No tienes notificaciones nuevas.')} className="relative grid size-10 place-items-center rounded-full text-hbl hover:bg-hbl-soft"><Bell size={19} /><i className="absolute right-2.5 top-2.5 size-2 rounded-full bg-red-500 ring-2 ring-white" /></button>
    <button onClick={() => announce('Perfil próximamente.')} className="hidden items-center gap-3 md:flex">
      <span className="relative grid size-10 place-items-center rounded-full bg-hbl text-white"><User size={18} /><i className="absolute bottom-0 right-0 size-2.5 rounded-full bg-hbl-lime ring-2 ring-white" /></span>
      <span className="text-left leading-tight"><b className="block text-[13px] text-hbl-deep">Carlos M.</b><small className="text-[11px] text-[#6b7f70]">Distribuidor Senior</small></span>
      <ChevronDown size={15} className="text-[#7c8f82]" />
    </button>
  </header>
}
