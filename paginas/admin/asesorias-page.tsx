'use client'

import { Hand, MessageSquare, Plus, Video } from 'lucide-react'
import { btnPrimary, card, initials, PageHeader } from '@/components/admin/ui'
import { ADVISORIES } from '@/config/demo-admin'
import { useInventory } from '@/hooks/use-inventory'

const MODE = { chat: { label: 'Chat', icon: MessageSquare }, video: { label: 'Videollamada', icon: Video }, presencial: { label: 'Presencial', icon: Hand } }

export default function AsesoriasPage() {
  const { announce } = useInventory()
  return <>
    <PageHeader title="Asesorías & Mensajes" subtitle={`${ADVISORIES.length} asesorías agendadas para hoy.`}
      actions={<button onClick={() => announce('La agenda de asesorías estará disponible pronto.')} className={btnPrimary}><Plus size={15} /> Agendar asesoría</button>} />
    <section className={card}>
      <ul className="divide-y divide-[#edf2ee]">{ADVISORIES.map((a) => { const { label, icon: Icon } = MODE[a.mode]; return <li key={a.id} className="flex flex-wrap items-center gap-4 p-5">
        <i className="grid size-12 shrink-0 place-items-center rounded-full bg-hbl-soft text-sm font-bold not-italic text-hbl">{initials(a.name)}</i>
        <span className="min-w-0 flex-1"><b className="block text-hbl-deep">{a.name}</b><small className="text-xs text-[#6b7f70]">{a.topic}</small></span>
        <span className="text-sm font-semibold text-hbl-deep">{a.time}</span>
        <button onClick={() => announce(`${label} con ${a.name} (demostración).`)} className="flex items-center gap-2 rounded-full border border-[#d5e3d9] px-4 py-2 text-xs font-bold text-hbl hover:bg-hbl-soft"><Icon size={14} /> {label}</button>
      </li> })}</ul>
      <p className="border-t border-[#edf2ee] px-5 py-4 text-xs text-[#6b7f70]">Agenda de demostración. No está conectada a ningún calendario.</p>
    </section>
  </>
}
