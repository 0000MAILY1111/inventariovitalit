'use client'

import Link from 'next/link'
import { ArrowRight, FlaskConical, Info, MessageSquare, ShieldCheck, Sprout, UserRound } from 'lucide-react'
import { ROUTES } from '@/config/routes'
import { ABOUT } from '@/config/about'
import { useInventory } from '@/hooks/use-inventory'

const ICONS = { flask: FlaskConical, sprout: Sprout, user: UserRound, shield: ShieldCheck }

export default function AcercaPage() {
  const { announce } = useInventory()

  return <>
    <nav aria-label="Ruta de navegación" className="pt-2 text-[11px] text-[#6a8777]">Inicio <span className="px-1.5">/</span> <b className="text-[#0a3d22]">Acerca de la marca</b></nav>

    <section className="mt-4 grid items-center gap-8 rounded-3xl bg-[#f7f7f7] p-6 md:grid-cols-[1.2fr_1fr] md:p-12">
      <div>
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#0a5b31]"><i className="size-1.5 rounded-full bg-[#2bb673]" /> {ABOUT.kicker}</span>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#0a5b31] md:text-5xl">{ABOUT.title}</h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#4f7a62] md:text-base">{ABOUT.lead}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={ROUTES.tienda} className="flex items-center gap-2 rounded-full bg-[#0a5b31] px-6 py-3 text-xs font-bold text-white">Ver catálogo <ArrowRight size={14} /></Link>
          <button onClick={() => announce('Un asesor te contactará pronto (demostración).')} className="flex items-center gap-2 rounded-full bg-[#d6f3e3] px-6 py-3 text-xs font-bold text-[#0a5b31]"><MessageSquare size={14} /> Hablar con un asesor</button>
        </div>
      </div>
      <div className="grid place-items-center rounded-3xl bg-white p-10" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/herbalife-logo.png" alt="" width={1280} height={354} className="h-auto w-56 md:w-72" />
        <small className="mt-5 text-[10px] font-semibold uppercase tracking-widest text-[#4f7a62]">Distribuidor Independiente</small>
      </div>
    </section>

    <section aria-label="Nuestros compromisos" className="mt-6 grid gap-3 sm:grid-cols-3">
      {ABOUT.highlights.map((h) => <div key={h.value} className="rounded-2xl border border-[#d9efe4] bg-white p-6 text-center"><b className="block text-3xl font-extrabold text-[#0a5b31]">{h.value}</b><span className="mt-1 block text-xs text-[#6a8777]">{h.label}</span></div>)}
    </section>

    <section className="mt-12">
      <span className="text-[10px] font-bold uppercase tracking-widest text-[#4f7a62]">Lo que nos define</span>
      <h2 className="mt-1 text-2xl font-extrabold text-[#0a3d22] md:text-3xl">Nuestros pilares</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ABOUT.pillars.map((p) => { const Icon = ICONS[p.icon]; return <article key={p.title} className="rounded-2xl border border-[#d9efe4] bg-white p-6">
          <span className="grid size-11 place-items-center rounded-xl bg-[#e3f6ec] text-[#0a5b31]"><Icon size={20} /></span>
          <h3 className="mt-4 text-sm font-bold text-[#0a3d22]">{p.title}</h3>
          <p className="mt-2 text-xs leading-relaxed text-[#6a8777]">{p.text}</p></article> })}
      </div>
    </section>

    <section className="mt-12 rounded-3xl bg-[#0a5b31] p-6 text-white md:p-10">
      <span className="text-[10px] font-bold uppercase tracking-widest text-[#b3f03b]">Cómo trabajamos</span>
      <h2 className="mt-1 text-2xl font-extrabold md:text-3xl">Tres pasos hacia tu bienestar</h2>
      <ol className="mt-7 grid gap-6 md:grid-cols-3">
        {ABOUT.steps.map((s, i) => <li key={s.title} className="flex gap-4"><b className="grid size-9 shrink-0 place-items-center rounded-full bg-[#b3f03b] text-sm text-[#0a5b31]">{i + 1}</b><span><b className="block text-sm">{s.title}</b><span className="mt-1.5 block text-xs leading-relaxed text-white/80">{s.text}</span></span></li>)}
      </ol>
    </section>

    <section className="mt-12 flex gap-4 rounded-2xl bg-[#f7f7f7] p-5 md:p-7" aria-label="Aviso legal">
      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-white text-[#0a5b31]"><Info size={17} /></span>
      <div className="space-y-2.5">
        <h2 className="text-sm font-bold text-[#0a3d22]">Distribuidor independiente</h2>
        {ABOUT.disclosure.map((t, i) => <p key={i} className="text-xs leading-relaxed text-[#6a8777]">{t}</p>)}
      </div>
    </section>
  </>
}
