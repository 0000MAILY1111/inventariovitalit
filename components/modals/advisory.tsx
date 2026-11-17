'use client'

import { useState } from 'react'
import { CalendarPlus } from 'lucide-react'
import type { Advisory } from '@/config/demo-admin'
import { useInventory } from '@/hooks/use-inventory'

/** "15:00" -> "03:00 PM" */
function to12h(value: string) {
  const [h, m] = value.split(':').map(Number)
  return `${String(((h + 11) % 12) + 1).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}

export function AdvisoryModal() {
  const { addAdvisory, closeModal } = useInventory()
  const [name, setName] = useState('')
  const [time, setTime] = useState('10:00')
  const [topic, setTopic] = useState('')
  const [mode, setMode] = useState<Advisory['mode']>('chat')
  const [error, setError] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { setError('Escribe el nombre del cliente.'); return }
    if (!time) { setError('Elige la hora.'); return }
    addAdvisory({ name: name.trim(), time: to12h(time), topic: topic.trim() || 'Consulta general', mode })
  }

  return <>
    <div className="modal-icon"><CalendarPlus size={20} /></div><div className="section-kicker">ASESORÍAS</div><h2 id="modal-title">Agendar asesoría</h2><p className="modal-lede">Se agrega a la agenda de hoy.</p>
    <form noValidate className="product-form" onSubmit={submit}>
      <label>Cliente<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre y apellido" autoFocus /></label>
      <div className="form-two">
        <label>Hora<input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
        <label>Modalidad<select value={mode} onChange={(e) => setMode(e.target.value as Advisory['mode'])}><option value="chat">Chat</option><option value="video">Videollamada</option><option value="presencial">Presencial</option></select></label>
      </div>
      <label>Tema<input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Ej. Plan Pérdida Grasa" /></label>
      {error && <p role="alert" className="ocr-note" style={{ color: '#b42318' }}>{error}</p>}
      <div className="modal-footer"><button type="button" className="button secondary" onClick={closeModal}>Cancelar</button><button type="submit" className="button primary" style={{ background: '#266431', borderColor: '#266431' }}>Agendar</button></div>
    </form>
  </>
}
