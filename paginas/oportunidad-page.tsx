'use client'

import Link from 'next/link'
import { ArrowRight, BadgeCheck, Calculator, GraduationCap, Headset, Info, MessageSquare, Package, ShieldCheck, TrendingUp, Truck, UserPlus } from 'lucide-react'
import { Reveal } from '@/components/ui/animated'
import { DISTRIBUTOR_LEVELS } from '@/config/demo-admin'
import { ROUTES } from '@/config/routes'
import { useAdvisor } from '@/hooks/use-advisor'

const STEPS = [
  { icon: UserPlus, title: 'Regístrate', text: 'Crea tu cuenta y adquiere el Kit de Registro para comenzar como Distribuidor Independiente.' },
  { icon: Package, title: 'Compra con descuento', text: 'Accede a los productos con precio de distribuidor desde tu primer pedido.' },
  { icon: Calculator, title: 'Acumula puntos', text: 'Cada compra suma Puntos de Volumen (PV) que miden tu avance mes a mes.' },
  { icon: TrendingUp, title: 'Sube de nivel', text: 'Con más PV desbloqueas descuentos mayores, hasta el nivel Supervisor.' },
]

const BENEFITS = [
  { icon: Headset, title: 'Asesoría 1 a 1', text: 'Acompañamiento personalizado para ti y para tus clientes.' },
  { icon: GraduationCap, title: 'Herramientas y entrenamientos', text: 'Material para aprender a recomendar y atender mejor.' },
  { icon: Truck, title: 'Envíos a todo el país', text: 'Tus pedidos llegan a La Paz, Santa Cruz, Cochabamba y provincias.' },
  { icon: ShieldCheck, title: 'Productos originales', text: 'Catálogo oficial con respaldo y registro sanitario vigente.' },
]

export default function OportunidadPage() {
  const contactAdvisor = useAdvisor()

  return <>
    <nav aria-label="Ruta de navegación" className="pt-2 text-[11px] text-[#6a8777]">Inicio <span className="px-1.5">/</span> <b className="text-[#0a3d22]">Oportunidad de Negocio</b></nav>

    <section className="relative mt-4 overflow-hidden rounded-3xl bg-gradient-to-br from-[#0a3d22] via-[#0a5b31] to-[#3f8f2e] p-6 text-white md:p-14">
      <div aria-hidden className="absolute -right-20 -top-20 size-80 rounded-full bg-white/10" />
      <div aria-hidden className="absolute -bottom-24 right-1/4 size-72 rounded-full bg-[#b3f03b]/15" />
      <Reveal className="relative max-w-2xl">
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#b3f03b]"><i className="size-1.5 rounded-full bg-[#b3f03b]" /> Oportunidad de negocio</span>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">Construye tu propio negocio de bienestar</h1>
        <p className="mt-5 text-sm leading-relaxed text-white/85 md:text-base">Conviértete en Distribuidor Independiente: compra con descuento, recomienda productos que conoces y crece con el respaldo de una comunidad y asesoría cercana.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={ROUTES.registro} className="flex items-center gap-2 rounded-full bg-[#b3f03b] px-6 py-3 text-xs font-bold text-[#0a3d22] transition hover:brightness-95">Quiero ser distribuidor <ArrowRight size={14} /></Link>
          <button onClick={() => contactAdvisor('Hola, quiero información sobre la oportunidad de negocio.')} className="flex items-center gap-2 rounded-full bg-white/15 px-6 py-3 text-xs font-bold text-white transition hover:bg-white/25"><MessageSquare size={14} /> Hablar con un asesor</button>
        </div>
      </Reveal>
    </section>

    <section className="mt-12" aria-labelledby="como-funciona">
      <span className="text-[10px] font-bold uppercase tracking-widest text-[#4f7a62]">Paso a paso</span>
      <h2 id="como-funciona" className="mt-1 text-2xl font-extrabold text-[#0a3d22] md:text-3xl">Cómo funciona</h2>
      <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(({ icon: Icon, title, text }, i) => <Reveal key={title} delay={i * 0.08}>
          <li className="relative h-full list-none rounded-2xl border border-[#d9efe4] bg-white p-6">
            <span className="absolute right-5 top-4 text-4xl font-extrabold text-[#e3f6ec]">{i + 1}</span>
            <span className="grid size-11 place-items-center rounded-xl bg-[#e3f6ec] text-[#0a5b31]"><Icon size={20} /></span>
            <b className="mt-4 block text-sm text-[#0a3d22]">{title}</b>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6a8777]">{text}</p>
          </li>
        </Reveal>)}
      </ol>
    </section>

    <section className="mt-12" aria-labelledby="niveles">
      <span className="text-[10px] font-bold uppercase tracking-widest text-[#4f7a62]">Crece a tu ritmo</span>
      <h2 id="niveles" className="mt-1 text-2xl font-extrabold text-[#0a3d22] md:text-3xl">Niveles de distribuidor</h2>
      <p className="mt-2 max-w-2xl text-sm text-[#6a8777]">Mientras más puntos de volumen acumulas, mayor es tu descuento en cada pedido.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {DISTRIBUTOR_LEVELS.map((level, i) => <Reveal key={level.key} delay={i * 0.08}>
          <article className={`flex h-full flex-col rounded-2xl border p-6 ${i === DISTRIBUTOR_LEVELS.length - 1 ? 'border-[#0a5b31] bg-[#0a5b31] text-white' : 'border-[#d9efe4] bg-white text-[#0a3d22]'}`}>
            <span className={`text-[10px] font-bold uppercase tracking-widest ${i === DISTRIBUTOR_LEVELS.length - 1 ? 'text-[#b3f03b]' : 'text-[#4f7a62]'}`}>Nivel {i + 1}</span>
            <b className="mt-2 block text-sm leading-snug">{level.title}</b>
            <p className="mt-4 text-5xl font-extrabold leading-none tracking-tight">{level.discount}<span className="text-2xl">%</span></p>
            <span className={`mt-1 text-[11px] font-semibold ${i === DISTRIBUTOR_LEVELS.length - 1 ? 'text-white/80' : 'text-[#4f7a62]'}`}>de descuento</span>
            <p className={`mt-4 border-t pt-4 text-xs leading-relaxed ${i === DISTRIBUTOR_LEVELS.length - 1 ? 'border-white/20 text-white/85' : 'border-[#e6f3ec] text-[#6a8777]'}`}>{level.requirement}</p>
          </article>
        </Reveal>)}
      </div>
      <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-[#8aa395]"><Info size={13} className="mt-0.5 shrink-0" /> Los descuentos y requisitos de volumen son aproximados y pueden variar según las políticas vigentes. Los resultados dependen del esfuerzo de cada distribuidor y no se garantizan ingresos.</p>
    </section>

    <section className="mt-12" aria-labelledby="beneficios">
      <span className="text-[10px] font-bold uppercase tracking-widest text-[#4f7a62]">Respaldo</span>
      <h2 id="beneficios" className="mt-1 text-2xl font-extrabold text-[#0a3d22] md:text-3xl">Lo que recibes al unirte</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {BENEFITS.map(({ icon: Icon, title, text }) => <div key={title} className="flex items-start gap-4 rounded-2xl bg-[#f7f7f7] p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-[#0a5b31]"><Icon size={20} /></span>
          <span><b className="block text-sm text-[#0a3d22]">{title}</b><span className="mt-1 block text-xs leading-relaxed text-[#6a8777]">{text}</span></span>
        </div>)}
      </div>
    </section>

    <section className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#e3f6ec] p-8 md:flex-row md:items-center md:p-10">
      <div>
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#0a5b31]"><BadgeCheck size={13} /> Empieza hoy</span>
        <h2 className="mt-2 text-2xl font-extrabold text-[#0a3d22]">¿Listo para dar el primer paso?</h2>
        <p className="mt-1.5 max-w-xl text-sm text-[#4f7a62]">Crea tu cuenta o conversa con un asesor para resolver tus dudas antes de decidir.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href={ROUTES.registro} className="flex items-center gap-2 rounded-full bg-[#0a5b31] px-6 py-3 text-xs font-bold text-white">Crear mi cuenta <ArrowRight size={14} /></Link>
        <button onClick={() => contactAdvisor('Hola, quiero información sobre la oportunidad de negocio.')} className="flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold text-[#0a5b31]"><MessageSquare size={14} /> Hablar con un asesor</button>
      </div>
    </section>
  </>
}

