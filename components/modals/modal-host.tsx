'use client'

import { X } from 'lucide-react'
import { useInventory } from '@/hooks/use-inventory'
import { AddProductModal } from './add-product'
import { AdvisoryModal } from './advisory'
import { CustomerModal } from './customer'
import { ProfileModal } from './profile'
import { ScanModal } from './scan'
import { BulkModal } from './bulk'
import { ImportExportModal } from './import-export'
import { ProductDetailModal } from './product-detail'
import { SaleModal } from './sale'

export function ModalHost() {
  const { modal, closeModal, selected } = useInventory()
  if (!modal) return null
  return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) closeModal() }}>
    <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button className="modal-close" onClick={closeModal} aria-label="Cerrar"><X size={18} /></button>
      {modal === 'add' && <AddProductModal />}
      {modal === 'import' && <ImportExportModal />}
      {modal === 'detail' && selected && <ProductDetailModal />}
      {modal === 'sale' && <SaleModal />}
      {modal === 'bulk' && <BulkModal />}
      {modal === 'advisory' && <AdvisoryModal />}
      {modal === 'customer' && <CustomerModal />}
      {modal === 'profile' && <ProfileModal />}
      {modal === 'scan' && <ScanModal />}
    </section>
  </div>
}
