'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeft, MessageSquare, Search } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { AuthBackground } from '@/components/auth-background'
import { HerbalifeLogo } from '@/components/brand-logo'
import { ROUTES } from '@/config/routes'
import { useAdvisor } from '@/hooks/use-advisor'

export default function NoEncontradaPage() {
  const pathname = usePathname()
  const reduce = useReducedMotion()
  const contactarSupervisor = useAdvisor()

  return <AuthBackground>
    <motion.section initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }} className="relative w-full max-w-xl rounded-[2rem] border border-white/70 bg-white/45 p-8 text-center shadow-[0_30px_80px_rgba(31,90,48,.25)] backdrop-blur-xl sm:p-12">
      <HerbalifeLogo className="mx-auto h-12" />
      <p className="mt-6 text-8xl font-black leading-none tracking-tighter text-hbl-dark/90">404</p>
      <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-hbl-dark">No encontramos esta página</h1>
      <p className="mx-auto mt-3 max-w-sm text-[13px] leading-relaxed text-[#3d4f43]">Es posible que el enlace esté mal escrito o que la página ya no exista. Si crees que es un error, <b>contacta a tu supervisor</b> y cuéntale qué intentabas abrir.</p>
      {pathname && <p className="mx-auto mt-4 flex max-w-full items-center justify-center gap-2 rounded-full bg-white/60 px-4 py-1.5 text-[11px] text-[#6b7f70]"><Search size={12} className="shrink-0" /><span className="truncate">{pathname}</span></p>}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href={ROUTES.tienda} className="flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5cc84a] to-[#0f6b31] whitespace-nowrap px-6 text-sm font-bold text-white shadow-md transition hover:brightness-110"><ArrowLeft size={16} /> Volver al inicio</Link>
        <button onClick={() => contactarSupervisor(`Hola, intenté abrir la página ${pathname} y me salió el error 404. ¿Me puedes ayudar?`)} className="flex h-12 items-center justify-center gap-2 rounded-full border border-hbl-dark bg-white/70 whitespace-nowrap px-6 text-sm font-bold text-hbl-dark transition hover:bg-white"><MessageSquare size={16} /> Contactar a mi supervisor</button>
      </div>
    </motion.section>
  </AuthBackground>
}

