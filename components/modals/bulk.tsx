'use client'

import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { useInventory } from '@/hooks/use-inventory'

export function BulkModal() {
  const { bulk, bulkAdjust, products, closeModal } = useInventory()
  const [stockDelta, setStockDelta] = useState(0)
  const [costPct, setCostPct] = useState(0)
  const [error, setError] = useState('')
  if (!bulk) return null
  const count = bulk.ids.length
  const isCost = bulk.mode === 'cost'
  const names = products.filter((p) => bulk.ids.includes(p.id)).slice(0, 3).map((p) => p.name)

  return <>
    <div className="modal-icon"><SlidersHorizontal size={20} /></div>
    <div className="section-kicker">EDICIÓN MASIVA</div>
    <h2 id="modal-title">{isCost ? 'Actualizar precios masivo' : count === 1 ? 'Reponer stock' : 'Editar seleccionados'}</h2>
    <p className="modal-lede">Se aplicará a {count} {count === 1 ? 'producto' : 'productos'}{names.length ? `: ${names.join(', ')}${count > names.length ? '…' : ''}` : ''}.</p>
    <form noValidate className="product-form" onSubmit={(e) => { e.preventDefault(); setError(bulkAdjust({ ids: bulk.ids, stockDelta: isCost ? 0 : stockDelta, costPct: isCost ? costPct : 0 }) ?? '') }}>
      {isCost
        ? <label>Ajuste del costo de distribuidor (%)<input type="number" step="0.1" value={costPct} onChange={(e) => { setCostPct(Number(e.target.value)); setError('') }} /></label>
        : <label>Ajuste de stock (unidades, puede ser negativo)<input type="number" step="1" value={stockDelta} onChange={(e) => { setStockDelta(Math.trunc(Number(e.target.value))); setError('') }} /></label>}
      <p className="ocr-note" style={{ color: '#6b7f70' }}>{isCost ? 'El precio público lo define el catálogo oficial y no se modifica; solo cambia tu costo para calcular el margen.' : 'El stock no puede quedar negativo: si el ajuste lo dejaría por debajo de 0, no se aplica. Los productos que llegan a 0 pasan a "Agotado".'}</p>
      {error && <p role="alert" className="ocr-note" style={{ color: '#b3261e', fontWeight: 600 }}>{error}</p>}
      <div className="modal-footer"><button type="button" className="button secondary" onClick={closeModal}>Cancelar</button><button type="submit" className="button primary" style={{ background: '#266431', borderColor: '#266431' }} disabled={isCost ? costPct === 0 : stockDelta === 0}>Aplicar cambios</button></div>
    </form>
  </>
}
