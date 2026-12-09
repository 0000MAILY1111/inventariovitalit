'use client'

import { Hand, MessageSquare, Plus, Video } from 'lucide-react'
import { btnPrimary, card, initials, PageHeader } from '@/components/admin/ui'
import { useInventory } from '@/hooks/use-inventory'

const MODE = { chat: { label: 'Chat', icon: MessageSquare }, video: { label: 'Videollamada', icon: Video }, presencial: { label: 'Presencial', icon: Hand } }

export default function AsesoriasPage() {
  const { advisories, openModal } = useInventory()
  return <>
    <PageHeader title="Asesorías & Mensajes" subtitle={advisories.length ? `${advisories.length} ${advisories.length === 1 ? 'asesoría agendada' : 'asesorías agendadas'} para hoy.` : 'No hay asesorías agendadas para hoy.'}
      actions={<button onClick={() => openModal('advisory')} className={btnPrimary}><Plus size={15} /> Agendar asesoría</button>} />
    <section className={card}>
      <ul className="divide-y divide-[#edf2ee]">{advisories.length === 0 && <li className="px-5 py-12 text-center text-sm text-[#6b7f70]">Aún no hay asesorías. Usa “Agendar asesoría” para crear la primera.</li>}{advisories.map((a) => { const { label, icon: Icon } = MODE[a.mode]; return <li key={a.id} className="flex flex-wrap items-center gap-4 p-5">
        <i className="grid size-12 shrink-0 place-items-center rounded-full bg-hbl-soft text-sm font-bold not-italic text-hbl">{initials(a.name)}</i>
        <span className="min-w-0 flex-1"><b className="block text-hbl-deep">{a.name}</b><small className="text-xs text-[#6b7f70]">{a.topic}</small></span>
        <span className="text-sm font-semibold text-hbl-deep">{a.time}</span>
        <span className="flex items-center gap-2 rounded-full border border-[#d5e3d9] px-4 py-2 text-xs font-bold text-hbl"><Icon size={14} /> {label}</span>
      </li> })}</ul>
      <p className="border-t border-[#edf2ee] px-5 py-4 text-xs text-[#6b7f70]">Las asesorías no se guardan al recargar la página.</p>
    </section>
  </>
}
