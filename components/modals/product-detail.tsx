'use client'

import { Leaf } from 'lucide-react'
import { money, statusClass } from '@/helpers/format'
import { useInventory } from '@/hooks/use-inventory'
import { useView } from '@/hooks/use-view'

export function ProductDetailModal() {
  const { selected, toggleStatus, closeDetail } = useInventory()
  const view = useView()
  if (!selected) return null
  const isAdmin = view === 'admin'

  return <>
    <div className={`detail-art botanical-${selected.tone}`}><Leaf size={42} /><span>{selected.category}</span></div>
    <div className="section-kicker">DETALLE DEL PRODUCTO</div><h2 id="modal-title">{selected.name}</h2><p className="modal-lede">Una opción especial de nuestra colección de bienestar. SKU {selected.sku}.</p>
    {isAdmin
      ? <div className="detail-prices"><div><small>PRECIO DE COMPRA</small><b>{money(selected.cost)}</b></div><div><small>PRECIO DE VENTA</small><b>{money(selected.price)}</b></div><div><small>EXISTENCIAS</small><b>{selected.stock} unidades</b></div></div>
      : <div className="detail-prices"><div><small>PRECIO</small><b>{money(selected.price)}</b></div><div><small>DISPONIBILIDAD</small><b>{selected.stock > 0 ? 'Disponible' : 'Agotado'}</b></div></div>}
    {isAdmin && <div className="detail-status"><span className={`status status-${statusClass(selected.status)}`}><i />{selected.status}</span><span>{selected.sold} unidades vendidas</span></div>}
    <div className="modal-footer">
      {isAdmin && <button className="button secondary" onClick={() => toggleStatus(selected)}>{selected.status === 'Disponible' ? 'Marcar no disponible' : 'Habilitar producto'}</button>}
      <button className="button primary" onClick={closeDetail}>Listo</button>
    </div>
  </>
}
