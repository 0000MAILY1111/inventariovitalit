'use client'

import { useState } from 'react'
import { UserRound } from 'lucide-react'
import { useInventory } from '@/hooks/use-inventory'

export function ProfileModal() {
  const { profile, setProfile, closeModal } = useInventory()
  const [name, setName] = useState(profile.name)
  const [role, setRole] = useState(profile.role)
  const [error, setError] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !role.trim()) { setError('Completa el nombre y el cargo.'); return }
    setProfile({ name: name.trim(), role: role.trim() })
  }

  return <>
    <div className="modal-icon"><UserRound size={20} /></div><div className="section-kicker">PERFIL</div><h2 id="modal-title">Editar perfil</h2><p className="modal-lede">Estos datos se muestran en la cabecera del panel.</p>
    <form noValidate className="product-form" onSubmit={submit}>
      <label>Nombre<input value={name} onChange={(e) => setName(e.target.value)} autoFocus /></label>
      <label>Cargo<input value={role} onChange={(e) => setRole(e.target.value)} /></label>
      {error && <p role="alert" className="ocr-note" style={{ color: '#b42318' }}>{error}</p>}
      <div className="modal-footer"><button type="button" className="button secondary" onClick={closeModal}>Cancelar</button><button type="submit" className="button primary" style={{ background: '#266431', borderColor: '#266431' }}>Guardar</button></div>
    </form>
  </>
}
