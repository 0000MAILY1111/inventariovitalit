'use client'

import { useState } from 'react'
import { Receipt } from 'lucide-react'
import { money } from '@/helpers/format'
import { useInventory } from '@/hooks/use-inventory'

export function SaleModal() {
  const { products, registerSale, closeModal } = useInventory()
  const sellable = products.filter((p) => p.status === 'Disponible' && p.stock > 0)
  const [productId, setProductId] = useState(sellable[0]?.id ?? 0)
  const [qty, setQty] = useState(1)
  const [client, setClient] = useState('')
  const [error, setError] = useState('')
  const product = products.find((p) => p.id === productId)

  return <>
    <div className="modal-icon"><Receipt size={20} /></div><div className="section-kicker">VENTA DE MOSTRADOR</div><h2 id="modal-title">Registrar venta directa</h2><p className="modal-lede">Descuenta el stock y crea el pedido como entregado.</p>
    {sellable.length === 0 ? <p className="modal-lede">No hay productos con stock disponible para vender.</p> :
    <form noValidate className="product-form" onSubmit={(e) => { e.preventDefault(); setError(registerSale({ productId, qty, client }) ?? '') }}>
      <label>Producto<select value={productId} onChange={(e) => setProductId(Number(e.target.value))}>{sellable.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.stock} en stock</option>)}</select></label>
      <div className="form-two">
        <label>Cantidad<input type="number" min={1} max={product?.stock} value={qty} onChange={(e) => setQty(Number(e.target.value))} /></label>
        <label>Cliente (opcional)<input value={client} onChange={(e) => setClient(e.target.value)} placeholder="Cliente mostrador" /></label>
      </div>
      <div className="detail-status"><span>Total de la venta</span><b style={{ fontSize: 15, color: '#266431' }}>{product ? money(product.price * (Number.isFinite(qty) ? qty : 0)) : '—'}</b></div>
      {error && <p role="alert" className="ocr-note" style={{ color: '#b42318' }}>{error}</p>}
      <div className="modal-footer"><button type="button" className="button secondary" onClick={closeModal}>Cancelar</button><button type="submit" className="button primary" style={{ background: '#266431', borderColor: '#266431' }}>Registrar venta</button></div>
    </form>}
  </>
}
