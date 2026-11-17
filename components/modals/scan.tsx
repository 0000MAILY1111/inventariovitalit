'use client'

import { useState } from 'react'
import { QrCode } from 'lucide-react'
import { useInventory } from '@/hooks/use-inventory'

/** Busca por SKU. Un lector de código de barras USB/Bluetooth escribe el código y envía Enter, así que funciona aquí. */
export function ScanModal() {
  const { products, openDetail } = useInventory()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  function search(e: React.FormEvent) {
    e.preventDefault()
    const q = code.trim().replace(/^#/, '').toLowerCase()
    if (!q) { setError('Escribe o escanea un código.'); return }
    const skusOf = (x: (typeof products)[number]) => (x.skus ?? [x.sku]).map((k) => k.toLowerCase())
    const p = products.find((x) => skusOf(x).includes(q)) ?? products.find((x) => skusOf(x).some((k) => k.includes(q)) || x.name.toLowerCase().includes(q))
    if (!p) { setError(`No encontramos ningún producto con "${code.trim()}".`); return }
    openDetail(p)
  }

  return <>
    <div className="modal-icon"><QrCode size={20} /></div><div className="section-kicker">BÚSQUEDA RÁPIDA</div><h2 id="modal-title">Escanear código de producto</h2>
    <p className="modal-lede">Escanea con un lector de código de barras o escribe el SKU (por ejemplo 0884) y presiona Enter.</p>
    <form noValidate className="product-form" onSubmit={search}>
      <label>SKU o nombre<input value={code} onChange={(e) => { setCode(e.target.value); setError('') }} placeholder="#0884" autoFocus autoComplete="off" /></label>
      {error && <p role="alert" className="ocr-note" style={{ color: '#b42318' }}>{error}</p>}
      <div className="modal-footer"><button type="submit" className="button primary" style={{ background: '#266431', borderColor: '#266431' }}>Buscar producto</button></div>
    </form>
  </>
}
