'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Search, ShoppingBag, Trash2, Truck, User, Headphones, X } from 'lucide-react'
import { ROUTES } from '@/config/routes'
import { useCart } from '@/context/cart-context'
import { money } from '@/helpers/format'
import { useAdvisor } from '@/hooks/use-advisor'
import { useInventory } from '@/hooks/use-inventory'
import { authClient } from '@/lib/auth-client'

const NAV: { label: string; href?: string; match?: string }[] = [
  { label: 'Alcanza tus metas' },
  { label: 'Productos', href: ROUTES.tienda, match: ROUTES.tienda },
  { label: 'Recursos de Bienestar' },
  { label: 'Oportunidad de Negocio', href: ROUTES.oportunidad, match: ROUTES.oportunidad },
  { label: 'Acerca de la marca', href: ROUTES.acerca, match: ROUTES.acerca },
]

const CONFETI = ['#0a5b31', '#b3f03b', '#5cc84a', '#ffc83d', '#ff6f61', '#4db6ff']

export function StoreHeader() {
  const router = useRouter()
  const pathname = usePathname()
  const contactAdvisor = useAdvisor()
  const { query, setQuery, announce } = useInventory()
  const { items, count, total, remove, clear } = useCart()
  const [open, setOpen] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [segundos, setSegundos] = useState(5)
  const { data: session } = authClient.useSession()
  const [montado, setMontado] = useState(false)
  useEffect(() => setMontado(true), [])
  const sesion = montado ? session : null
  const nombre = sesion?.user.name.split(' ')[0]

  function enviarPedido(mismaPestana = false) {
    contactAdvisor([
      'Hola, quisiera realizar el siguiente pedido:',
      ...(sesion ? [`Cliente: ${sesion.user.name}`] : []),
      '',
      ...items.map((it) => `• ${it.name}${[it.flavor, it.size].filter(Boolean).length ? ` (${[it.flavor, it.size].filter(Boolean).join(' · ')})` : ''} x${it.qty} — ${money(it.price * it.qty)}`),
      '',
      `Total: ${money(total)}`,
    ].join('\n'), mismaPestana)
    setConfirmando(false)
  }

  useEffect(() => {
    if (!confirmando) return
    const temporizador = window.setTimeout(() => {
      if (segundos > 1) setSegundos(segundos - 1)
      else enviarPedido(true)
    }, 1000)
    return () => window.clearTimeout(temporizador)
  }, [confirmando, segundos])

  return <header className="bg-white">
    <div className="flex items-center justify-between gap-3 bg-[#0a5b31] px-4 py-2 text-[10px] font-semibold text-white md:px-8">
      <span className="flex items-center gap-2"><Truck size={13} /> Envíos a todo el país <span className="hidden sm:inline">| Consulta con tu Asesor Nutricional Certificado</span></span>
      <span className="flex items-center gap-4"><button onClick={() => contactAdvisor()} className="flex items-center gap-1.5"><Headphones size={12} /> Contactar Asesor</button></span>
    </div>

    <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-4 py-3 md:px-8">
      <Link href={ROUTES.tienda} aria-label="Herbalife — Distribuidor Independiente, ir al catálogo" className="flex shrink-0 flex-col gap-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/herbalife-logo.png" alt="Herbalife" width={1280} height={354} className="h-8 w-auto md:h-9" />
        <small className="text-[8px] font-semibold uppercase tracking-widest text-[#4f7a62]">Distribuidor Independiente</small>
      </Link>
      <label className="mx-2 hidden h-9 max-w-md flex-1 items-center gap-2 rounded-full border border-[#cfe9db] bg-white px-4 text-[#7aa08b] md:flex">
        <Search size={15} />
        <input aria-label="Buscar productos" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') router.push(ROUTES.tienda) }} placeholder="Buscar batidos, proteínas, té concentrado..." className="w-full bg-transparent text-xs text-[#123a27] outline-none placeholder:text-[#8fb09f]" />
      </label>
      <div className="relative ml-auto flex items-center gap-3">
        <Link href={sesion ? ROUTES.perfil : ROUTES.login} className="hidden items-center gap-2 text-xs font-semibold text-[#0a5b31] sm:flex"><span className="grid size-7 place-items-center rounded-full bg-[#0a5b31] text-white"><User size={14} /></span> {nombre ?? 'Mi Cuenta'}</Link>
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex items-center gap-2 rounded-full bg-[#b3f03b] px-4 py-2 text-xs font-bold text-[#0a5b31]"><ShoppingBag size={14} /> Carrito <span className="grid size-5 place-items-center rounded-full bg-[#0a5b31] text-[10px] text-white">{count}</span></button>
        {open && <div className="absolute right-0 top-12 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#d3ecdf] bg-white p-4 shadow-xl">
          <b className="text-sm text-[#0a5b31]">Mi Orden</b>
          {items.length === 0 ? <p className="py-6 text-center text-xs text-[#6a8777]">Tu carrito está vacío.</p> : <>
            <ul className="my-3 max-h-64 divide-y divide-[#e6f3ec] overflow-auto">{items.map((it, i) => <li key={i} className="flex items-center gap-3 py-2.5 text-xs">
              <span className="flex-1"><b className="block text-[#123a27]">{it.name}</b><small className="text-[#6a8777]">{[it.flavor, it.size].filter(Boolean).join(' · ')} · x{it.qty}</small></span>
              <b className="text-[#0a5b31]">{money(it.price * it.qty)}</b>
              <button aria-label="Quitar" onClick={() => remove(i)} className="text-[#a5bdb0] hover:text-red-500"><Trash2 size={14} /></button></li>)}</ul>
            <div className="flex items-center justify-between border-t border-[#e6f3ec] pt-3 text-sm"><span className="text-[#4f7a62]">Total</span><b className="text-[#0a5b31]">{money(total)}</b></div>
            <div className="mt-3 flex gap-2"><button onClick={clear} className="flex-1 rounded-full border border-[#cfe9db] py-2 text-xs font-semibold text-[#4f7a62]">Vaciar</button><button onClick={() => { setOpen(false); setSegundos(5); setConfirmando(true) }} className="flex-1 rounded-full bg-[#0a5b31] py-2 text-xs font-bold text-white">Finalizar orden</button></div>
          </>}
        </div>}
      </div>
    </div>

    <div className="px-4 pb-3 md:hidden"><label className="flex h-9 items-center gap-2 rounded-full border border-[#cfe9db] bg-white px-4 text-[#7aa08b]"><Search size={15} /><input aria-label="Buscar productos" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') router.push(ROUTES.tienda) }} placeholder="Buscar productos..." className="w-full bg-transparent text-xs outline-none" /></label></div>
    <nav aria-label="Navegación de la tienda" className="mx-auto flex max-w-[1400px] gap-2 overflow-x-auto px-4 pb-3 md:px-8">
      {NAV.map(({ label, href, match }) => {
        if (!href) return <button key={label} onClick={() => announce('Sección próximamente.')} className="shrink-0 rounded-full px-4 py-2 text-xs font-medium text-[#315c45] hover:bg-[#f7f7f7]">{label}</button>
        const on = pathname.startsWith(match!)
        return <Link key={label} href={href} aria-current={on ? 'page' : undefined} className={`shrink-0 rounded-full px-5 py-2 text-xs ${on ? 'bg-[#0a5b31] font-bold text-white' : 'font-medium text-[#315c45] hover:bg-[#f7f7f7]'}`}>{label}</Link>
      })}
    </nav>
    {confirmando && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={() => setConfirmando(false)} onKeyDown={(e) => { if (e.key === 'Escape') setConfirmando(false) }}>
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 70 }, (_, i) => <i key={i} className="confeti" style={{ left: `${(i * 37) % 100}%`, background: CONFETI[i % CONFETI.length], animationDelay: `${(i % 14) * 0.15}s`, animationDuration: `${2.4 + (i % 5) * 0.35}s` }} />)}
      </div>
      <div role="alertdialog" aria-modal="true" aria-labelledby="pedido-titulo" aria-describedby="pedido-texto" onClick={(e) => e.stopPropagation()} className="celebracion relative w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
        <button onClick={() => setConfirmando(false)} aria-label="Cerrar" className="absolute right-3 top-3 text-[#a5bdb0] hover:text-[#0a5b31]"><X size={18} /></button>
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#b3f03b] text-[#0a5b31]"><Truck size={26} /></span>
        <h2 id="pedido-titulo" className="mt-4 text-lg font-extrabold text-[#0a5b31]">¡Tu pedido está en camino!</h2>
        <p id="pedido-texto" className="mt-2 text-xs leading-relaxed text-[#4f7a62]">No olvides enviar tu pedido por WhatsApp para finalizar tu orden, conectarte con un asesor nutricional y completar tu compra.</p>
        <button autoFocus onClick={() => enviarPedido()} className="mt-5 w-full rounded-full bg-[#0a5b31] py-3 text-xs font-bold text-white">Enviar pedido por WhatsApp</button>
        <p className="mt-2 text-[11px] text-[#6a8777]">Te llevaremos a WhatsApp en {segundos} s</p>
      </div>
    </div>}
  </header>
}
