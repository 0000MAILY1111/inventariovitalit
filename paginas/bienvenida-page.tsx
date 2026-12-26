import Link from 'next/link'
import { UserPlus, Users } from 'lucide-react'
import { HerbalifeLogo } from '@/components/brand-logo'
import { RegionSelector } from '@/components/region-selector'
import { Reveal } from '@/components/ui/animated'
import { ROUTES } from '@/config/routes'

const HERO_IMAGE: string | null = null

export default function BienvenidaPage() {
  return <div className="flex min-h-screen flex-col bg-white text-hbl-deep">
    <header className="flex min-h-[64px] flex-wrap items-center justify-between border-b border-[#edf2ee]">
      <Link href={ROUTES.tienda} aria-label="Herbalife — Distribuidor Independiente" className="flex flex-col gap-1 px-6 py-3">
        <HerbalifeLogo className="h-7" />
        <small className="text-[8px] font-semibold uppercase tracking-widest text-[#4f7a62]">Distribuidor Independiente</small>
      </Link>
      <div className="contents [&>div>button]:mr-6"><RegionSelector /></div>
    </header>

    <main>
      <section className="relative isolate flex min-h-[460px] items-center overflow-hidden bg-gradient-to-br from-[#143a1c] via-hbl to-[#5aa23a] px-6 py-12 md:px-12">
        {HERO_IMAGE && <>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={HERO_IMAGE} alt="" className="absolute inset-0 -z-10 size-full object-cover" /><div className="absolute inset-0 -z-10 bg-black/25" /></>}
        <div aria-hidden className="absolute -right-24 -top-24 -z-10 size-96 rounded-full bg-white/10" />
        <div aria-hidden className="absolute -bottom-32 left-1/3 -z-10 size-[28rem] rounded-full bg-hbl-lime/15" />

        <div className="mx-auto grid w-full max-w-6xl items-center gap-8 md:grid-cols-[1fr_340px]">
          <Reveal y={24}><h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight text-white drop-shadow md:text-6xl">Vive tu mejor vida</h1></Reveal>

          <Reveal delay={0.2} className="space-y-3">
            <section className="rounded-xl bg-white p-5 shadow-xl">
              <h2 className="flex items-center gap-2 text-[17px] font-bold text-hbl-dark"><Users size={18} /> Inicio de sesión</h2>
              <p className="mt-2 text-xs leading-relaxed text-[#6b7f70]">¿Tienes una cuenta? Inicia sesión para acceder a herramientas, entrenamientos y compras.</p>
              <Link href={ROUTES.login} className="mt-4 flex h-10 items-center justify-center rounded-md bg-hbl-dark text-xs font-bold text-white transition hover:bg-hbl-deep">Iniciar sesión</Link>
            </section>
            <section className="rounded-xl bg-white p-5 shadow-xl">
              <h2 className="flex items-center gap-2 text-[17px] font-bold text-hbl-dark"><UserPlus size={18} /> Únete</h2>
              <p className="mt-2 text-xs leading-relaxed text-[#6b7f70]">¿Nuevo? Crea tu cuenta y comienza hoy.</p>
              <Link href={ROUTES.registro} className="mt-4 flex h-10 items-center justify-center rounded-md border border-hbl-dark text-xs font-bold text-hbl-dark transition hover:bg-hbl-soft">Regístrate</Link>
            </section>
          </Reveal>
        </div>
      </section>
    </main>

    <footer className="mt-auto flex flex-col items-center gap-1 border-t border-[#edf2ee] py-8"><HerbalifeLogo className="h-8" /><small className="text-[9px] font-semibold uppercase tracking-widest text-[#4f7a62]">Distribuidor Independiente</small></footer>
  </div>
}



