'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { btnPrimary } from '@/components/admin/ui'

export type ClienteClub = { id: string; nombre: string; telefono: string; carnet: string }

export const inputCls = 'h-11 w-full rounded-xl border border-[#d5e3d9] bg-white px-4 text-sm text-hbl-deep outline-none focus:border-hbl'

export function ClienteForm({ onCreated }: { onCreated: (c: ClienteClub) => void }) {
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [carnet, setCarnet] = useState('')
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  async function guardar(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setGuardando(true)
    try {
      const res = await fetch('/api/clientes-club', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre, telefono, ...(carnet.trim() ? { carnet } : {}) }) })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'No se pudo guardar el cliente.'); return }
      setNombre(''); setTelefono(''); setCarnet('')
      onCreated(data.cliente)
    } catch { setError('No se pudo conectar con el servidor.') } finally { setGuardando(false) }
  }

  return <form noValidate onSubmit={guardar}>
    <div className="grid gap-4 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
      <label className="text-xs font-semibold text-[#6b7f70]">Nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre completo" className={`${inputCls} mt-1.5`} autoComplete="off" /></label>
      <label className="text-xs font-semibold text-[#6b7f70]">Teléfono<input value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="Ej. 71234567" inputMode="tel" className={`${inputCls} mt-1.5`} autoComplete="off" /></label>
      <label className="text-xs font-semibold text-[#6b7f70]">Carnet de identidad <span className="font-normal">(opcional)</span><input value={carnet} onChange={(e) => setCarnet(e.target.value)} placeholder="Ej. 1234567" className={`${inputCls} mt-1.5`} autoComplete="off" /></label>
      <button type="submit" disabled={guardando} className={`${btnPrimary} h-11`}><Plus size={15} /> Agregar</button>
    </div>
    {error && <p role="alert" className="mt-3 text-sm text-[#b42318]">{error}</p>}
  </form>
}
