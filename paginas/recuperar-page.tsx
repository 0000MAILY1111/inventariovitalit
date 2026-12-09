'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, CheckCircle2, Mail } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { AuthBackground } from '@/components/auth-background'
import { HerbalifeLogo } from '@/components/brand-logo'
import { ROUTES } from '@/config/routes'
import { authClient } from '@/lib/auth-client'

export default function RecuperarPage() {
  const reduce = useReducedMotion()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [enviado, setEnviado] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setError('Ingresa un correo válido.'); return }
    setError(''); setBusy(true)
    const { error: err } = await authClient.requestPasswordReset({ email: email.trim().toLowerCase(), redirectTo: ROUTES.restablecer })
    setBusy(false)
    if (err && err.status !== 400 && err.status !== 404) {
      setError(err.status === 429 ? 'Demasiadas solicitudes. Espera unos minutos e intenta de nuevo.' : err.code === 'INVALID_ORIGIN' ? 'Abre la página desde http://localhost:3000 e intenta de nuevo.' : 'No se pudo enviar la solicitud. Intenta de nuevo en un momento.')
      return
    }
    setEnviado(true)
  }

  return <AuthBackground>
    <motion.section initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }} className="relative w-full max-w-md rounded-[2rem] border border-white/70 bg-white/45 p-8 shadow-[0_30px_80px_rgba(31,90,48,.25)] backdrop-blur-xl sm:p-10">
      <div className="flex flex-col items-center text-center">
        <HerbalifeLogo className="h-12" />
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-hbl-dark">Recupera tu contraseña</h1>
      </div>

      {enviado ? <div role="status" className="mt-6 text-center">
        <CheckCircle2 size={44} className="mx-auto text-hbl" />
        <p className="mt-3 text-sm font-semibold text-hbl-deep">Revisa tu correo</p>
        <p className="mt-2 text-[13px] leading-relaxed text-[#3d4f43]">Si <b>{email.trim()}</b> está registrado, te enviamos un enlace para crear una nueva contraseña. Vale 1 hora. Si no lo ves, revisa la carpeta de spam.</p>
        <Link href={ROUTES.login} className="mt-6 flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5cc84a] to-[#0f6b31] text-sm font-bold text-white shadow-md transition hover:brightness-110"><ArrowLeft size={16} /> Volver a iniciar sesión</Link>
      </div> : <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        <p className="text-center text-[13px] leading-relaxed text-[#3d4f43]">Escribe el correo de tu cuenta y te enviaremos un enlace para crear una nueva contraseña.</p>
        <label className="flex h-14 items-center gap-3 rounded-full border border-white/70 bg-white/60 px-5 text-[#6b7f70] backdrop-blur transition focus-within:border-hbl focus-within:ring-4 focus-within:ring-hbl/15">
          <Mail size={20} />
          <input aria-label="Correo electrónico" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Correo electrónico" className="w-full bg-transparent text-[15px] text-hbl-deep outline-none placeholder:text-[#7c8f82]" />
        </label>
        {error && <p role="alert" className="px-3 text-center text-xs font-semibold text-red-700">{error}</p>}
        <button type="submit" disabled={busy} className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5cc84a] to-[#0f6b31] text-base font-bold text-white shadow-[0_8px_20px_rgba(15,107,49,.35)] transition hover:brightness-110 disabled:opacity-70">{busy ? 'Enviando…' : <>Enviar enlace <ArrowRight size={18} /></>}</button>
        <p className="text-center text-[13px]"><Link href={ROUTES.login} className="font-semibold text-hbl hover:underline">Volver a iniciar sesión</Link></p>
      </form>}
    </motion.section>
  </AuthBackground>
}

