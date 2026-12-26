'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, X } from 'lucide-react'

const ACTUAL = 'Bolivia – Español'

const REGIONES = [
  { titulo: 'Las Américas', paises: ['Argentina – Español', 'Aruba – Español', ACTUAL, 'Brazil – Português', 'Canada – English', 'Canada – Français', 'Chile – Español', 'Colombia – Español', 'Costa Rica – Español', 'Ecuador – Español', 'México – Español', 'Perú – Español'] },
  { titulo: 'Europa', paises: ['España – Español', 'France – Français', 'Italia – Italiano', 'Portugal – Português'] },
  { titulo: 'Medio Oriente/África', paises: ['Israel – English', 'South Africa – English'] },
  { titulo: 'Asia Pacífico', paises: ['Australia – English', 'India – English', 'Japan – 日本語'] },
]

export function RegionSelector() {
  const [abierto, setAbierto] = useState(false)
  const [lista, setLista] = useState('')
  const [aviso, setAviso] = useState('')

  function cerrar() { setAbierto(false); setLista(''); setAviso('') }

  function elegir(pais: string) {
    if (pais === ACTUAL) { cerrar(); return }
    setLista('')
    setAviso(`Por ahora solo atendemos en Bolivia. ${pais.split(' – ')[0]} no está disponible.`)
  }

  return <div onKeyDown={(e) => { if (e.key === 'Escape') cerrar() }} className="contents">
    <button type="button" onClick={() => abierto ? cerrar() : setAbierto(true)} aria-expanded={abierto} className="flex items-center gap-1.5 text-[11px] text-hbl-dark">{ACTUAL} {abierto ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</button>

    {abierto && <div className="order-first w-full border-b border-hbl-dark bg-white bg-[radial-gradient(#e3ebe5_1px,transparent_1px)] bg-[size:8px_8px] px-6 pb-10 pt-4">
      <div className="mx-auto max-w-5xl">
        <div className="flex justify-end"><button type="button" onClick={cerrar} aria-label="Cerrar selector de país" className="text-[#7c8f82] hover:text-hbl-dark"><X size={22} /></button></div>
        <div className="mt-2 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {REGIONES.map(({ titulo, paises }) => <div key={titulo} className="relative">
            <b className="mb-2 block text-sm text-hbl-deep">{titulo}</b>
            <button type="button" onClick={() => { setAviso(''); setLista((l) => l === titulo ? '' : titulo) }} aria-label={titulo} aria-expanded={lista === titulo} className="flex h-10 w-full items-center justify-between rounded-lg border border-[#dfe7e1] bg-white px-3 text-xs text-[#3d4f43]">{paises.includes(ACTUAL) ? ACTUAL : ''}<ChevronDown size={14} className="ml-auto text-[#7c8f82]" /></button>
            {lista === titulo && <ul className="absolute inset-x-0 top-full z-30 mt-1 max-h-80 space-y-1 overflow-auto rounded-lg border border-[#dfe7e1] bg-[#f9f8f4] p-3 shadow-xl">
              {paises.map((p) => <li key={p}><button type="button" onClick={() => elegir(p)} aria-current={p === ACTUAL} className={`w-full rounded-lg px-4 py-3 text-left text-xs ${p === ACTUAL ? 'bg-hbl-dark text-white' : 'text-[#3d4f43] hover:bg-hbl-dark/60 hover:text-white'}`}>{p}</button></li>)}
            </ul>}
          </div>)}
        </div>
        {aviso && <p role="status" className="mt-4 text-center text-xs font-semibold text-hbl-dark">{aviso}</p>}
      </div>
    </div>}
  </div>
}
