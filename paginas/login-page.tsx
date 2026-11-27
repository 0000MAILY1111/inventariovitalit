'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Eye, EyeOff, Lock, Network, User } from 'lucide-react'
import { HerbalifeLogo } from '@/components/brand-logo'
import { motion, useReducedMotion } from 'motion/react'
import { ROUTES } from '@/config/routes'
import { authClient } from '@/lib/auth-client'

const field = 'flex h-14 items-center gap-3 rounded-full border border-white/70 bg-white/45 px-5 text-[#6b7f70] shadow-[inset_0_1px_2px_rgba(255,255,255,.7)] backdrop-blur transition focus-within:border-hbl focus-within:bg-white/70 focus-within:ring-4 focus-within:ring-hbl/15'
const social = 'flex h-12 flex-1 items-center justify-center gap-2.5 rounded-full border border-white/80 bg-white/60 text-sm font-semibold text-[#3d4f43] shadow-sm backdrop-blur transition hover:bg-white/90 disabled:opacity-60'

function Leaf({ className, style }: { className: string; style?: React.CSSProperties }) {
  return <svg aria-hidden viewBox="0 0 200 260" className={`pointer-events-none absolute ${className}`} style={style}><defs><linearGradient id="lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7ccf4a" /><stop offset="1" stopColor="#1f7a35" /></linearGradient></defs><path d="M100 4C170 60 196 140 100 256 4 140 30 60 100 4Z" fill="url(#lf)" /><path d="M100 30V240" stroke="#ffffff55" strokeWidth="3" /></svg>
}

function GoogleIcon() {
  return <svg aria-hidden width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" /><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" /></svg>
}

function Field({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return <label className={field}>{icon}{children}</label>
}

export default function LoginPage() {
  const router = useRouter()
  const reduce = useReducedMotion()
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    if (!user.trim() || !pass) { setError('Ingresa tu correo y contraseña.'); return }
    setError(''); setBusy(true)
    const { data, error: err } = await authClient.signIn.email({ email: user.trim().toLowerCase(), password: pass, rememberMe: remember })
    if (err || !data) { setBusy(false); setError(err?.code === 'INVALID_ORIGIN' ? 'Abre la página desde http://localhost:3000 e intenta de nuevo.' : 'Correo o contraseña incorrectos.'); return }
    router.push(data.user.role === 'admin' ? ROUTES.admin : ROUTES.tienda)
    router.refresh()
  }

  return <main className="relative grid min-h-screen place-items-center overflow-hidden bg-gradient-to-br from-[#f4faf3] via-[#d7efd4] to-[#9fdc8b] p-4">
    <Leaf className="-left-10 top-10 h-72 rotate-[-35deg] opacity-80 blur-[6px]" />
    <Leaf className="-left-6 top-[55%] h-80 rotate-[20deg] opacity-90 blur-[2px]" />
    <Leaf className="-right-4 -top-6 h-64 rotate-[35deg] opacity-90 blur-[1px]" />
    <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-20 h-[28rem] w-[80%] rounded-[50%] bg-gradient-to-r from-[#2f8f4e] to-[#8fd57a] opacity-80" />
    <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-32 h-80 w-[60%] rounded-[50%] bg-[#b6e8a4]/70" />

    <motion.section initial={reduce ? false : { opacity: 0, scale: 0.94, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.55, ease: 'easeOut' }} className="relative w-full max-w-[660px] rounded-[3rem] border border-white/70 bg-white/35 px-6 py-10 shadow-[0_30px_80px_rgba(31,90,48,.25)] backdrop-blur-xl sm:aspect-square sm:rounded-full sm:px-24 sm:py-0">
      <div className="mx-auto flex h-full max-w-[420px] flex-col justify-center sm:py-16">
        <div className="flex flex-col items-center text-center">
          <HerbalifeLogo className="h-14" />
          <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#6b7f70]">Nutrition &amp; Wellness</p>
        </div>

        <form onSubmit={submit} noValidate className="mt-6 space-y-3.5">
          <Field icon={<User size={20} />}><input aria-label="Correo electrónico"type="email" autoComplete="email" value={user} onChange={(e) => setUser(e.target.value)} placeholder="Correo electrónico" className="w-full bg-transparent text-[15px] text-hbl-deep outline-none placeholder:text-[#7c8f82]" /></Field>
          <Field icon={<Lock size={20} />}>
            <input aria-label="Contraseña" type={show ? 'text' : 'password'} autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Contraseña" className="w-full bg-transparent text-[15px] text-hbl-deep outline-none placeholder:text-[#7c8f82]" />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'} className="text-[#6b7f70] hover:text-hbl-dark">{show ? <EyeOff size={20} /> : <Eye size={20} />}</button>
          </Field>
          {error && <p role="alert" className="px-3 text-center text-xs font-semibold text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5cc84a] to-[#0f6b31] text-base font-bold text-white shadow-[0_8px_20px_rgba(15,107,49,.35)] transition hover:brightness-110 disabled:opacity-70">{busy ? 'Ingresando…' : <>Iniciar Sesión <ArrowRight size={18} /></>}</button>
        </form>

        <div className="mt-4 flex items-center justify-between gap-3 px-1 text-[13px]">
          <label className="flex cursor-pointer items-center gap-2 text-[#3d4f43]"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-5 rounded border-white/80 accent-hbl" /> Recordar mi sesión</label>
          <Link href="#" className="font-semibold text-hbl hover:underline">¿Olvidaste tu contraseña?</Link>
        </div>

        <div className="my-4 flex items-center gap-3 text-xs text-[#6b7f70]"><i className="h-px flex-1 bg-[#6b7f70]/30" />o<i className="h-px flex-1 bg-[#6b7f70]/30" /></div>
        <div className="mx-auto flex w-full max-w-[330px] gap-3">
          <button type="button" className={social}><GoogleIcon /> Google</button>
          <button type="button" className={social}><Network size={20} className="text-hbl" /> Herbalife</button>
        </div>
        <p className="mt-4 text-center text-[13px] text-[#3d4f43]">¿Nuevo? <Link href={ROUTES.registro} className="font-bold text-hbl hover:underline">Regístrate</Link></p>
      </div>
    </motion.section>
  </main>
}



