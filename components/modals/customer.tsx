'use client'

import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { useInventory } from '@/hooks/use-inventory'

const TIERS = ['Cliente Minorista', 'Cliente Preferencial', 'Cliente Preferencial Oro', 'Asociado Junior', 'Club de Nutrición Central']

export function CustomerModal() {
  const { addCustomer, customers, closeModal } = useInventory()
  const [name, setName] = useState('')
  const [tier, setTier] = useState(TIERS[0])
  const [error, setError] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const n = name.trim()
    if (!n) { setError('Escribe el nombre del cliente.'); return }
    if (customers.some((c) => c.name.toLowerCase() === n.toLowerCase())) { setError('Ya existe un cliente con ese nombre.'); return }
    addCustomer({ name: n, tier })
  }

  return <>
    <div className="modal-icon"><UserPlus size={20} /></div><div className="section-kicker">CLIENTES</div><h2 id="modal-title">Nuevo cliente</h2><p className="modal-lede">Se agrega al inicio de tu lista de clientes.</p>
    <form noValidate className="product-form" onSubmit={submit}>
      <label>Nombre<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre y apellido" autoFocus /></label>
      <label>Nivel<select value={tier} onChange={(e) => setTier(e.target.value)}>{TIERS.map((t) => <option key={t}>{t}</option>)}</select></label>
      {error && <p role="alert" className="ocr-note" style={{ color: '#b42318' }}>{error}</p>}
      <div className="modal-footer"><button type="button" className="button secondary" onClick={closeModal}>Cancelar</button><button type="submit" className="button primary" style={{ background: '#266431', borderColor: '#266431' }}>Agregar cliente</button></div>
    </form>
  </>
}
