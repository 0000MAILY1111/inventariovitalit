'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, BadgeCheck, CalendarCheck, Clock, MapPin, CheckCircle2, ChevronDown, Eye, EyeOff, Headset, Lock, Mail, Network, Phone, Quote, ShieldCheck, Tag, TrendingUp, Truck, User, UserPlus, Users } from 'lucide-react'
import { HerbalifeLogo } from '@/components/brand-logo'
import { ROUTES } from '@/config/routes'
import { CIUDADES } from '@/config/ciudades'
import { authClient } from '@/lib/auth-client'

const input = 'h-11 w-full rounded-lg border border-[#dfe7e1] bg-white pl-10 pr-3 text-[13px] text-hbl-deep outline-none transition placeholder:text-[#a3b0a7] focus:border-hbl focus:ring-4 focus:ring-hbl/10'
const label = 'mb-1.5 block text-[12px] font-semibold text-[#3d4f43]'

function strength(p: string) {
  const ok = p.length >= 8 && /[a-zA-Z]/.test(p) && /\d/.test(p)
  const score = (p.length >= 8 ? 1 : 0) + (/[a-z]/.test(p) && /[A-Z]/.test(p) ? 1 : 0) + (/\d/.test(p) ? 1 : 0) + (/[^a-zA-Z0-9]/.test(p) ? 1 : 0)
  return { ok, text: !p ? '—' : score <= 1 ? 'Baja' : score <= 3 ? 'Media' : 'Alta', color: !p ? 'text-[#7c8f82]' : score <= 1 ? 'text-red-600' : score <= 3 ? 'text-amber-600' : 'text-hbl' }
}

function Field({ id, title, icon, error, children }: { id: string; title: string; icon: ReactNode; error?: string; children: ReactNode }) {
  return <div>
    <label htmlFor={id} className={label}>{title}</label>
    <div className="relative"><span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c8f82]">{icon}</span>{children}</div>
    {error && <p role="alert" className="mt-1 text-[11px] font-semibold text-red-700">{error}</p>}
  </div>
}

function Eyes({ show, toggle }: { show: boolean; toggle: () => void }) {
  return <button type="button" onClick={toggle} aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7c8f82]">{show ? <EyeOff size={15} /> : <Eye size={15} />}</button>
}

const OFFICE = { address: 'Dirección de la oficina (por confirmar)', city: 'Bolivia', hours: 'Lun a Vie 9:00–18:00 · Sáb 9:00–13:00', whatsapp: '' }

const BENEFITS = [
  { icon: Truck, title: 'Envíos a toda Bolivia', text: 'La Paz, Santa Cruz, Cochabamba y todas las provincias.' },
  { icon: Headset, title: 'Asesoría 1 a 1', text: 'Guía nutricional y de suplementación sin costo extra.' },
  { icon: Tag, title: 'Descuentos crecientes', text: 'Desde 25% hasta 50% según nivel de puntos de volumen.' },
  { icon: ShieldCheck, title: 'Garantía & SSL', text: 'Protocolos cifrados y registro sanitario SENASAG vigente.' },
]

export default function RegistroPage() {
  const [f, setF] = useState({ nombre: '', apellidos: '', correo: '', celular: '', ciudad: '', direccion: '', pass: '', pass2: '', codigo: '' })
  const [terms, setTerms] = useState(false)
  const [promos, setPromos] = useState(true)
  const [show, setShow] = useState(false)
  const [show2, setShow2] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const router = useRouter()
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((c) => ({ ...c, [k]: e.target.value }))
  const st = strength(f.pass)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    const er: Record<string, string> = {}
    if (!f.nombre.trim()) er.nombre = 'Ingresa tu nombre.'
    if (!f.apellidos.trim()) er.apellidos = 'Ingresa tus apellidos.'
    if (!/^\S+@\S+\.\S+$/.test(f.correo)) er.correo = 'Ingresa un correo válido.'
    if (!/^[67]\d{7}$/.test(f.celular.replace(/\s/g, ''))) er.celular = 'Ingresa un celular boliviano de 8 dígitos.'
    if (!f.ciudad) er.ciudad = 'Selecciona tu ciudad.'
    if (!st.ok) er.pass = 'Mínimo 8 caracteres, con números y letras.'
    if (!f.pass2 || f.pass2 !== f.pass) er.pass2 = 'Las contraseñas no coinciden.'
    if (!terms) er.terms = 'Debes aceptar los Términos y la Política de Privacidad.'
    setErrors(er)
    if (Object.keys(er).length > 0) return

    setBusy(true)
    const { error } = await authClient.signUp.email({
      email: f.correo.trim().toLowerCase(),
      password: f.pass,
      name: `${f.nombre.trim()} ${f.apellidos.trim()}`,
      apellidos: f.apellidos.trim(),
      celular: `+591${f.celular.replace(/\s/g, '')}`,
      ciudad: f.ciudad,
      direccion: f.direccion.trim() || undefined,
      codigoPatrocinador: f.codigo.trim() || undefined,
      recibirPromos: promos,
      aceptoTerminos: terms,
    })
    setBusy(false)
    if (error) {
      if (error.status === 429) { setErrors({ form: 'Demasiados intentos. Espera unos minutos e intenta de nuevo.' }); return }
      const exists = /exist|already|registrad/i.test(`${error.code ?? ''} ${error.message ?? ''}`)
      setErrors(exists ? { correo: 'Ya existe una cuenta con ese correo.' } : { form: error.code === 'INVALID_ORIGIN' ? 'Abre la página desde la dirección configurada (por ejemplo http://localhost:3000) e intenta de nuevo.' : error.message || 'No se pudo crear la cuenta. Intenta de nuevo.' })
      return
    }
    setDone(true)
    router.push(ROUTES.tienda)
    router.refresh()
  }

  return <div className="flex min-h-screen flex-col bg-[#f6f9f7] text-hbl-deep">
    <header className="flex h-[52px] items-center justify-between border-b border-[#edf2ee] bg-white px-6">
      <Link href={ROUTES.tienda} aria-label="Herbalife"><HerbalifeLogo className="h-7" /></Link>
      <span className="flex items-center gap-1.5 text-[11px] text-[#3d4f43]">Bolivia - Español <ChevronDown size={12} /></span>
    </header>

    <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4 text-[11px] text-[#3d4f43]">
      <span className="flex items-center gap-2 uppercase tracking-wider"><Users size={14} /> Membresía &amp; Comunidad Oficial</span>
      <span>¿Ya tienes una cuenta activa? <Link href={ROUTES.login} className="font-bold text-hbl-dark hover:underline">Iniciar sesión</Link></span>
    </div>

    <main className="mx-auto grid w-full max-w-6xl flex-1 items-start gap-6 px-6 pb-12 lg:grid-cols-[1.25fr_1fr]">
      <section className="rounded-xl bg-white p-6 shadow-sm md:p-8">
        {done ? <div className="py-16 text-center">
          <CheckCircle2 size={48} className="mx-auto text-hbl" />
          <h1 className="mt-4 text-2xl font-extrabold text-hbl-dark">¡Bienvenido, {f.nombre.trim()}!</h1>
          <p className="mt-2 text-sm text-[#6b7f70]">Tus datos están listos. Ahora puedes iniciar sesión.</p>
          <Link href={ROUTES.login} className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-hbl-dark px-8 text-sm font-bold text-white">Ir a iniciar sesión <ArrowRight size={16} /></Link>
        </div> : <>
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-hbl-dark"><UserPlus size={14} /> Únete</p>
          <h1 className="mt-3 text-[15px] font-bold">Crea tu cuenta y vive tu mejor vida</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#6b7f70]">Accede a productos de nutrición premium, asesoría personalizada y beneficios exclusivos en Bolivia.</p>

          {/* <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button type="button" className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#dfe7e1] bg-white text-xs font-semibold hover:bg-[#f6f9f7]"><svg aria-hidden width="16" height="16" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" /><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" /></svg> Continuar con Google</button>
            <button type="button" className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#dfe7e1] bg-white text-xs font-semibold hover:bg-[#f6f9f7]"><Network size={16} className="text-hbl" /> ID Herbalife</button>
          </div>
          <div className="my-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-[#6b7f70]"><i className="h-px flex-1 bg-[#e3ebe5]" />O completa tus datos<i className="h-px flex-1 bg-[#e3ebe5]" /></div> */}

          <form onSubmit={submit} noValidate className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="nombre" title="Nombre(s) *" icon={<User size={15} />} error={errors.nombre}><input id="nombre" autoComplete="given-name" value={f.nombre} onChange={set('nombre')} placeholder="Ej. Mariana" className={input} /></Field>
              <Field id="apellidos" title="Apellidos *" icon={<BadgeCheck size={15} />} error={errors.apellidos}><input id="apellidos" autoComplete="family-name" value={f.apellidos} onChange={set('apellidos')} placeholder="Ej. Flores Vargas" className={input} /></Field>
            </div>
            <Field id="correo" title="Correo electrónico *" icon={<Mail size={15} />} error={errors.correo}><input id="correo" type="email" autoComplete="email" value={f.correo} onChange={set('correo')} placeholder="mariana.flores@ejemplo.com" className={input} /></Field>
            <div>
              <label htmlFor="celular" className={label}>Número de celular / WhatsApp *</label>
              <div className="flex gap-2"><span className="flex h-11 items-center gap-1.5 rounded-lg border border-[#dfe7e1] bg-[#f6f9f7] px-3 text-xs font-semibold text-[#3d4f43]"><Phone size={13} /> +591</span><input id="celular" inputMode="numeric" autoComplete="tel-national" value={f.celular} onChange={set('celular')} placeholder="71234567" className={input.replace('pl-10', 'pl-3')} /></div>
              {errors.celular ? <p role="alert" className="mt-1 text-[11px] font-semibold text-red-700">{errors.celular}</p> : <p className="mt-1.5 text-[11px] text-[#6b7f70]">Usado para la coordinación de pedidos y confirmación por SMS.</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="ciudad" title="Ciudad *" icon={<MapPin size={15} />} error={errors.ciudad}>
                <select id="ciudad" autoComplete="address-level2" value={f.ciudad} onChange={set('ciudad')} className={`${input} appearance-none`}>
                  <option value="">Selecciona tu ciudad</option>
                  {CIUDADES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field id="direccion" title="Dirección (Opcional)" icon={<MapPin size={15} />}><input id="direccion" autoComplete="street-address" value={f.direccion} onChange={set('direccion')} placeholder="Calle, zona, número" className={input} /></Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="pass" title="Contraseña *" icon={<Lock size={15} />} error={errors.pass}>
                <input id="pass" type={show ? 'text' : 'password'} autoComplete="new-password" value={f.pass} onChange={set('pass')} placeholder="••••••••" className={`${input} pr-10`} />
                <Eyes show={show} toggle={() => setShow((s) => !s)} />
              </Field>
              <Field id="pass2" title="Confirmar contraseña *" icon={<Lock size={15} />} error={errors.pass2}>
                <input id="pass2" type={show2 ? 'text' : 'password'} autoComplete="new-password" value={f.pass2} onChange={set('pass2')} placeholder="••••••••" className={`${input} pr-10`} />
                <Eyes show={show2} toggle={() => setShow2((s) => !s)} />
              </Field>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#6b7f70]"><span className="flex items-center gap-1.5"><CheckCircle2 size={13} className={st.ok ? 'text-hbl' : ''} /> Mínimo 8 caracteres, números y letras</span><b>Seguridad: <span className={st.color}>{st.text}</span></b></div>
            <Field id="codigo" title="Código de Patrocinador o Distribuidor Referente (Opcional)" icon={<Users size={15} />}><input id="codigo" value={f.codigo} onChange={set('codigo')} placeholder="EJ. BOL-948201" className={input} /></Field>

            <div className="space-y-2.5 pt-1 text-xs text-[#3d4f43]">
              <label className="flex cursor-pointer items-start gap-2.5"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-0.5 size-4 accent-hbl" /><span>Acepto los <b>Términos y Condiciones</b> y la <b>Política de Privacidad</b>.</span></label>
              {errors.terms && <p role="alert" className="text-[11px] font-semibold text-red-700">{errors.terms}</p>}
              <label className="flex cursor-pointer items-start gap-2.5"><input type="checkbox" checked={promos} onChange={(e) => setPromos(e.target.checked)} className="mt-0.5 size-4 accent-hbl" /><span>Deseo recibir una <b>guía nutricional personalizada gratuita</b> y promociones directas vía WhatsApp.</span></label>
            </div>

            {errors.form && <p role="alert" className="text-center text-xs font-semibold text-red-700">{errors.form}</p>}
            <button type="submit" disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5cc84a] to-[#0f6b31] text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-70">{busy ? 'Creando tu cuenta…' : <>Crear mi cuenta <ArrowRight size={16} /></>}</button>
            <p className="text-center text-xs text-[#6b7f70]">¿Ya eres parte de nuestra red? <Link href={ROUTES.login} className="font-bold text-hbl-dark hover:underline">Iniciar sesión</Link></p>
          </form>
        </>}
      </section>

      <aside className="space-y-4">
        <section className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="flex h-36 flex-col justify-end bg-gradient-to-br from-[#143a1c] via-hbl to-[#5aa23a] p-4 text-white">
            <b className="text-[11px] uppercase tracking-wider text-hbl-lime">Comunidad activa</b>
            <span className="text-xs">Transforma tus hábitos con guía experta</span>
          </div>
          <div className="p-4 text-xs leading-relaxed text-[#3d4f43]">
            <p>Al registrarte tienes acceso inmediato al catálogo exclusivo, seguimiento de metas corporales y soporte directo con asesores certificados.</p>
            <div className="mt-4 flex items-center justify-between"><span className="text-[11px] font-semibold uppercase text-[#6b7f70]">Miembros en Bolivia<br /><b className="text-sm normal-case text-hbl-deep">+48,500</b></span><b className="flex items-center gap-1.5 text-hbl-deep"><TrendingUp size={14} /> 98.4% Satisfacción</b></div>
          </div>
        </section>

        <div className="grid grid-cols-2 gap-3">
          {BENEFITS.map(({ icon: Icon, title, text }) => <div key={title} className="rounded-xl bg-white p-4 text-[11px] leading-relaxed text-[#6b7f70] shadow-sm"><Icon size={16} className="text-hbl" /><b className="mt-2 block text-xs text-hbl-deep">{title}</b>{text}</div>)}
        </div>

        <figure className="rounded-xl bg-white p-4 shadow-sm"><Quote size={16} className="text-hbl" /><blockquote className="mt-2 text-xs italic leading-relaxed text-[#3d4f43]">&ldquo;Registrarme me permitió acceder a mejores precios en el batido nutricional y tener mi plan personalizado desde el día uno.&rdquo;</blockquote><figcaption className="mt-2 text-xs font-bold text-hbl-deep">— Rodrigo M., Cochabamba</figcaption></figure>

        <section aria-labelledby="oficinas" className="rounded-xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-hbl-dark"><MapPin size={14} /> Visita nuestras oficinas</p>
          <h2 id="oficinas" className="mt-2 text-[15px] font-bold">Asesoramiento personalizado en nuestra oficina</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#6b7f70]">Ven y conversa cara a cara con un asesor certificado: evaluamos tus metas, armamos tu plan nutricional y resolvemos tus dudas sobre los productos.</p>
          <ul className="mt-4 space-y-2.5 text-xs text-[#3d4f43]">
            <li className="flex items-start gap-2.5"><MapPin size={15} className="mt-0.5 shrink-0 text-hbl" /><span>{OFFICE.address}<br /><span className="text-[#6b7f70]">{OFFICE.city}</span></span></li>
            <li className="flex items-start gap-2.5"><Clock size={15} className="mt-0.5 shrink-0 text-hbl" /><span>{OFFICE.hours}</span></li>
            <li className="flex items-start gap-2.5"><CalendarCheck size={15} className="mt-0.5 shrink-0 text-hbl" /><span>Primera evaluación sin costo, previa cita.</span></li>
          </ul>
          <a href={OFFICE.whatsapp ? `https://wa.me/${OFFICE.whatsapp}` : '#'} className="mt-4 flex h-10 items-center justify-center gap-2 rounded-full border border-hbl-dark text-xs font-bold text-hbl-dark transition hover:bg-hbl-soft"><CalendarCheck size={14} /> Agendar una visita</a>
        </section>
      </aside>
    </main>

    <footer className="flex justify-center border-t border-[#edf2ee] bg-white py-6"><HerbalifeLogo className="h-7" /></footer>
  </div>
}



