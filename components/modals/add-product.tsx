'use client'

import { useState } from 'react'
import { Package, Plus } from 'lucide-react'
import { useInventory } from '@/hooks/use-inventory'

export function AddProductModal() {
  const { addProduct, closeModal, categories } = useInventory()
  const [error, setError] = useState('')
  return <>
    <div className="modal-icon"><Package size={20} /></div><div className="section-kicker">CATÁLOGO DE PRODUCTOS</div><h2 id="modal-title">Registrar producto</h2><p className="modal-lede">Completa la información para añadirlo a tu inventario.</p>
    <form className="product-form" onSubmit={(e) => { e.preventDefault(); setError(addProduct(new FormData(e.currentTarget)) ?? '') }}>
      <label>Nombre del producto<input name="name" required placeholder="Ej. Infusión de frutos rojos" /></label>
      <div className="form-two"><label>Categoría<select name="category">{(categories.length ? categories : ['General']).map((c) => <option key={c}>{c}</option>)}</select></label><label>SKU<input name="sku" placeholder="Se genera automáticamente" /></label></div>
      <div className="form-three"><label>Existencias<input name="stock" type="number" min="0" step="1" defaultValue="0" onKeyDown={(e) => { if ('-+eE.,'.includes(e.key)) e.preventDefault() }} /></label><label>Compra (Bs)<input name="cost" type="number" min="0" step="0.01" required /></label><label>Venta (Bs)<input name="price" type="number" min="0" step="0.01" required /></label></div>
      {error && <p role="alert" className="ocr-note" style={{ color: '#b3261e', fontWeight: 600 }}>{error}</p>}
      <div className="modal-footer"><button type="button" className="button secondary" onClick={closeModal}>Cancelar</button><button type="submit" className="button primary"><Plus size={16} /> Guardar producto</button></div>
    </form>
  </>
}
