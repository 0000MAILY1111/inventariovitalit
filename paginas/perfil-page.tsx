'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, CalendarDays, LayoutDashboard, LogOut, Mail, MapPin, Phone, ShieldCheck, ShoppingBag, UserRound, Users } from 'lucide-react'
import { Reveal } from '@/components/ui/animated'
import { ROUTES } from '@/config/routes'
import { fechaHora, fechaLarga, money } from '@/helpers/format'
import { authClient } from '@/lib/auth-client'
import type { Perfil } from '@/lib/data/perfil'

const iniciales = (name: string) => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

export default function PerfilPage({ perfil }: { perfil: Perfil }) {
  const router = useRouter()
  const [saliendo, setSaliendo] = useState(false)
  const esAdmin = perfil.role === 'admin'

  async function cerrarSesion() {
    setSaliendo(true)
    await authClient.signOut()
    router.push(ROUTES.tienda)
    router.refresh()
  }

  const datos = [
    { icon: Mail, label: 'Correo', value: perfil.email },
    { icon: Phone, label: 'Celular / WhatsApp', value: perfil.celular || '—' },
    { icon: MapPin, label: 'Ciudad', value: perfil.ciudad || '—' },
    { icon: MapPin, label: 'Dirección', value: perfil.direccion || '—' },
    { icon: Users, label: 'Código de patrocinador', value: perfil.codigoPatrocinador || '—' },
    { icon: CalendarDays, label: 'Miembro desde', value: fechaLarga(perfil.creadoEn) },
  ]

  return <>
    <nav aria-label="Ruta de navegación" className="pt-2 text-[11px] text-[#6a8777]">Inicio <span className="px-1.5">/</span> <b className="text-[#0a3d22]">Mi perfil</b></nav>

    <Reveal className="mt-4 flex flex-wrap items-center gap-5 rounded-3xl bg-gradient-to-br from-[#0a3d22] via-[#0a5b31] to-[#3f8f2e] p-6 text-white md:p-8">
      <span className="grid size-20 shrink-0 place-items-center rounded-full bg-white/15 text-2xl font-extrabold ring-4 ring-white/20">{iniciales(perfil.nombre)}</span>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-2xl font-extrabold tracking-tight md:text-3xl">{perfil.nombre}</h1>
        <p className="mt-1 truncate text-sm text-white/80">{perfil.email}</p>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#b3f03b] px-3 py-1 text-[11px] font-bold text-[#0a3d22]"><ShieldCheck size={12} /> {esAdmin ? 'Administrador' : perfil.nivel}</span>
      </div>
      <div className="flex flex-wrap gap-3">
        {esAdmin && <Link href={ROUTES.admin} className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#0a3d22]"><LayoutDashboard size={14} /> Ir al panel</Link>}
        <button onClick={() => void cerrarSesion()} disabled={saliendo} className="flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/25 disabled:opacity-60"><LogOut size={14} /> {saliendo ? 'Saliendo…' : 'Cerrar sesión'}</button>
      </div>
    </Reveal>

    <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Reveal delay={0.08}>
        <section className="rounded-3xl border border-[#d9efe4] bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0a3d22]"><UserRound size={18} /> Mis datos</h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            {datos.map(({ icon: Icon, label, value }) => <div key={label} className="flex items-start gap-3 rounded-2xl bg-[#f7f7f7] p-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-[#0a5b31]"><Icon size={16} /></span>
              <div className="min-w-0"><dt className="text-[10px] font-bold uppercase tracking-wider text-[#6a8777]">{label}</dt><dd className="mt-0.5 break-words text-sm font-semibold text-[#0a3d22]">{value}</dd></div>
            </div>)}
          </dl>
        </section>
      </Reveal>

      <Reveal delay={0.16}>
        <section className="rounded-3xl border border-[#d9efe4] bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0a3d22]"><ShoppingBag size={18} /> Mi actividad</h2>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#e3f6ec] p-4"><b className="block text-2xl font-extrabold text-[#0a5b31]">{perfil.pedidos}</b><span className="text-[11px] font-semibold text-[#4f7a62]">Pedidos</span></div>
            <div className="rounded-2xl bg-[#e3f6ec] p-4"><b className="block text-2xl font-extrabold text-[#0a5b31]">{money(perfil.totalComprado)}</b><span className="text-[11px] font-semibold text-[#4f7a62]">Total comprado</span></div>
          </div>
          <ul className="mt-5 space-y-3 text-xs text-[#4f7a62]">
            <li className="flex justify-between gap-3"><span>Último ingreso</span><b className="text-[#0a3d22]">{perfil.ultimoIngreso ? fechaHora(perfil.ultimoIngreso) : '—'}</b></li>
            <li className="flex justify-between gap-3"><span>Veces que ingresaste</span><b className="text-[#0a3d22]">{perfil.ingresos}</b></li>
          </ul>
          <Link href={ROUTES.tienda} className="mt-6 flex items-center justify-center gap-2 rounded-full bg-[#0a5b31] px-6 py-3 text-xs font-bold text-white">Seguir comprando <ArrowRight size={14} /></Link>
        </section>
      </Reveal>
    </div>
  </>
}
