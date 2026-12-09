'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, TriangleAlert } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { AuthBackground } from '@/components/auth-background'
import { HerbalifeLogo } from '@/components/brand-logo'
import { ROUTES } from '@/config/routes'
import { authClient } from '@/lib/auth-client'
import { contrasenaValida, MENSAJE_CONTRASENA } from '@/lib/password'

const campo = 'flex h-14 items-center gap-3 rounded-full border border-white/70 bg-white/60 px-5 text-[#6b7f70] backdrop-blur transition focus-within:border-hbl focus-within:ring-4 focus-within:ring-hbl/15'
const entrada = 'w-full bg-transparent text-[15px] text-hbl-deep outline-none placeholder:text-[#7c8f82]'

export default function RestablecerPage({ token }: { token: string | null }) {
  const router = useRouter()
  const reduce = useReducedMotion()
  const [pass, setPass] = useState('')
  const [pass2, setPass2] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [listo, setListo] = useState(false)
  const [vencido, setVencido] = useState(!token)

  useEffect(() => {
    if (!listo) return
    const t = setTimeout(() => router.push(ROUTES.login), 2500)
    return () => clearTimeout(t)
  }, [listo, router])

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy || !token) return
    if (!contrasenaValida(pass)) { setError(MENSAJE_CONTRASENA); return }
    if (pass !== pass2) { setError('Las contraseñas no coinciden.'); return }
    setError(''); setBusy(true)
    const { error: err } = await authClient.resetPassword({ newPassword: pass, token })
    setBusy(false)
    if (err) {
      if (err.code === 'INVALID_TOKEN') { setVencido(true); return }
      if (err.status === 429) { setError('Demasiados intentos. Espera unos minutos e intenta de nuevo.'); return }
      setError(err.message || 'No se pudo cambiar la contraseña. Intenta de nuevo.')
      return
    }
    setListo(true)
  }

  return <AuthBackground>
    <motion.section initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }} className="relative w-full max-w-md rounded-[2rem] border border-white/70 bg-white/45 p-8 shadow-[0_30px_80px_rgba(31,90,48,.25)] backdrop-blur-xl sm:p-10">
      <div className="flex flex-col items-center text-center">
        <HerbalifeLogo className="h-12" />
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-hbl-dark">Crea tu nueva contraseña</h1>
      </div>

      {listo ? <div role="status" className="mt-6 text-center">
        <CheckCircle2 size={44} className="mx-auto text-hbl" />
        <p className="mt-3 text-sm font-semibold text-hbl-deep">¡Contraseña actualizada!</p>
        <p className="mt-2 text-[13px] text-[#3d4f43]">Te llevamos a iniciar sesión…</p>
        <Link href={ROUTES.login} className="mt-5 inline-block text-[13px] font-semibold text-hbl hover:underline">Ir ahora</Link>
      </div> : vencido ? <div role="alert" className="mt-6 text-center">
        <TriangleAlert size={44} className="mx-auto text-amber-600" />
        <p className="mt-3 text-sm font-semibold text-hbl-deep">El enlace no es válido o ya venció</p>
        <p className="mt-2 text-[13px] leading-relaxed text-[#3d4f43]">Los enlaces valen 1 hora y solo se pueden usar una vez. Pide uno nuevo.</p>
        <Link href={ROUTES.recuperar} className="mt-6 flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5cc84a] to-[#0f6b31] text-sm font-bold text-white shadow-md transition hover:brightness-110">Pedir un enlace nuevo <ArrowRight size={16} /></Link>
      </div> : <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        <p className="text-center text-[13px] leading-relaxed text-[#3d4f43]">Elige una contraseña de al menos 8 caracteres, con letras y números.</p>
        <label className={campo}>
          <Lock size={20} />
          <input aria-label="Nueva contraseña" type={show ? 'text' : 'password'} autoComplete="new-password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Nueva contraseña" className={entrada} />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'} className="text-[#6b7f70] hover:text-hbl-dark">{show ? <EyeOff size={20} /> : <Eye size={20} />}</button>
        </label>
        <label className={campo}>
          <Lock size={20} />
          <input aria-label="Confirmar contraseña" type={show ? 'text' : 'password'} autoComplete="new-password" value={pass2} onChange={(e) => setPass2(e.target.value)} placeholder="Confirmar contraseña" className={entrada} />
        </label>
        {error && <p role="alert" className="px-3 text-center text-xs font-semibold text-red-700">{error}</p>}
        <button type="submit" disabled={busy} className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5cc84a] to-[#0f6b31] text-base font-bold text-white shadow-[0_8px_20px_rgba(15,107,49,.35)] transition hover:brightness-110 disabled:opacity-70">{busy ? 'Guardando…' : <>Guardar contraseña <ArrowRight size={18} /></>}</button>
      </form>}
    </motion.section>
  </AuthBackground>
}

