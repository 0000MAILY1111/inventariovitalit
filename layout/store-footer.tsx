'use client'

import Link from 'next/link'
import { ClipboardCheck, FlaskConical, Globe2, Play, Share2, ShieldCheck } from 'lucide-react'
import { ROUTES } from '@/config/routes'
import { useAdvisor } from '@/hooks/use-advisor'

const CATEGORY_LINKS = [
  { label: 'Fórmula 1 & Nutrición', id: 'potenciadores-de-proteina' },
  { label: 'Proteínas Personalizadas', id: 'preservacion-masa-muscular' },
  { label: 'Energía & Té Concentrado', id: 'energia' },
  { label: 'Digestión & Aloe Vera', id: 'bienestar-digestivo' },
  { label: 'Línea H24 Deportiva', id: 'rendimiento' },
]

const COLS = [
  { title: 'Asesoría y Ayuda', links: ['Encuentra tu Distribuidor', 'Seguimiento de Envíos', 'Planes de Recompensa VIP', 'Preguntas Frecuentes'] },
]

export function StoreFooter() {
  const contactAdvisor = useAdvisor()

  return <footer className="mt-16 border-t border-[#e5e5e5] bg-white px-4 pt-10 text-[#315c45] md:px-8">
    <div className="mx-auto grid max-w-[1400px] gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
      <div>
        <Link href={ROUTES.tienda} aria-label="Herbalife — Distribuidor Independiente" className="inline-flex flex-col gap-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/herbalife-logo.png" alt="Herbalife" width={1280} height={354} className="h-9 w-auto" />
          <small className="text-[8px] font-semibold uppercase tracking-widest text-[#4f7a62]">Distribuidor Independiente</small>
        </Link>
        <p className="mt-4 max-w-xs text-xs leading-relaxed">Impulsando estilos de vida activos y saludables con fórmulas respaldadas por la ciencia, suplementos botánicos y nutrición de precisión celular.</p>
        <div className="mt-5 flex gap-2">{[Globe2, Share2, Play].map((Icon, i) => <span key={i} className="grid size-8 place-items-center rounded-full border border-[#e5e5e5] bg-white text-[#0a5b31]"><Icon size={14} /></span>)}</div>
      </div>
      <div><h3 className="text-[11px] font-bold uppercase tracking-widest text-[#0a5b31]">Categorías</h3><ul className="mt-4 space-y-2.5 text-xs">{CATEGORY_LINKS.map((c) => <li key={c.id}><Link href={`${ROUTES.tienda}?categoria=${c.id}`} className="hover:text-[#0a5b31] hover:underline">{c.label}</Link></li>)}</ul></div>
      {COLS.map((c) => <div key={c.title}><h3 className="text-[11px] font-bold uppercase tracking-widest text-[#0a5b31]">{c.title}</h3><ul className="mt-4 space-y-2.5 text-xs">{c.links.map((l) => <li key={l}>{l}</li>)}</ul><button onClick={() => contactAdvisor('Hola, quisiera solicitar mi evaluación digital gratuita.')} className="mt-4 flex items-center gap-2 rounded-full bg-[#b3f03b] px-4 py-2.5 text-left text-xs font-bold text-[#0a5b31] transition hover:brightness-95"><ClipboardCheck size={15} className="shrink-0" /> Solicita tu evaluación digital GRATIS</button></div>)}
      <div><h3 className="text-[11px] font-bold uppercase tracking-widest text-[#0a5b31]">Calidad Certificada</h3><div className="mt-4 space-y-3">
        <div className="flex items-center gap-3 rounded-lg border border-[#e5e5e5] bg-white p-3 text-xs"><ShieldCheck size={18} className="text-[#0a5b31]" /><span><b className="block text-[#123a27]">Estándar Seed to Feed</b>Trazabilidad 100% pura</span></div>
        <div className="flex items-center gap-3 rounded-lg border border-[#e5e5e5] bg-white p-3 text-xs"><FlaskConical size={18} className="text-[#0a5b31]" /><span><b className="block text-[#123a27]">Ciencia Nutricional</b>Comité asesor global</span></div>
      </div></div>
    </div>
    <div className="mx-auto mt-10 flex max-w-[1400px] flex-col gap-2 border-t border-[#e5e5e5] py-5 text-[10px] md:flex-row md:justify-between">
      <span>© 2026 Vitalife Nutrición Independiente. Todos los derechos reservados.</span>
      <span className="flex gap-4"><span>Términos de Servicio</span><span>Aviso de Privacidad</span><span>Declaración Nutricional</span></span>
    </div>
  </footer>
}
