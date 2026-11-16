'use client'

import { useRef } from 'react'
import { ArrowDownToLine, Camera, Check, ChevronDown, FileSpreadsheet, Upload } from 'lucide-react'
import { useInventory } from '@/hooks/use-inventory'

export function ImportExportModal() {
  const { products, pending, setPendingQuantity, reviewTarget, setReviewTarget, exportFile, importFile, approveImport, handlePhoto, approvePhoto, closeModal } = useInventory()
  const uploadRef = useRef<HTMLInputElement>(null)
  const photoRef = useRef<HTMLInputElement>(null)
  const isPhoto = pending[0]?.source === 'Fotografía'

  return <>
    <div className="modal-icon"><FileSpreadsheet size={20} /></div><div className="section-kicker">GESTIÓN DE ARCHIVOS</div><h2 id="modal-title">Importar o exportar</h2><p className="modal-lede">Importa Excel u ODF. Revisa y aprueba cada cambio antes de actualizar tu inventario.</p>
    <input ref={uploadRef} type="file" accept=".xlsx,.xls,.ods,.csv" className="sr-only" onChange={(e) => importFile(e.target.files?.[0])} />
    <input ref={photoRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => handlePhoto(e.target.files?.[0])} />
    <div className="file-actions"><button onClick={() => uploadRef.current?.click()}><span className="file-action-icon"><Upload size={18} /></span><span><b>Subir archivo</b><small>Excel, ODS u CSV</small></span><ChevronDown size={16} /></button><button onClick={() => photoRef.current?.click()}><span className="file-action-icon"><Camera size={18} /></span><span><b>Tomar o subir foto</b><small>Recibe la foto para revisión</small></span><ChevronDown size={16} /></button></div>
    <div className="export-row"><div><b>Descargar inventario</b><small>Elige el formato de tu archivo</small></div><div className="export-buttons"><button onClick={() => exportFile('xlsx')}><ArrowDownToLine size={14} /> Excel</button><button onClick={() => exportFile('ods')}><ArrowDownToLine size={14} /> ODF</button></div></div>
    {pending.length > 0 && <div className="pending-review">
      <div className="review-heading"><span className="review-dot" /><b>Revisión pendiente</b><span>{pending.length} elemento{pending.length === 1 ? '' : 's'}</span></div>
      {pending.map((p, i) => <div className="review-row" key={i}><span><b>{p.name}</b><small>{p.source} · verifica los datos antes de aprobar</small>{p.source === 'Fotografía' && <select aria-label="Producto al que agregar existencias" value={reviewTarget} onChange={(e) => setReviewTarget(Number(e.target.value))}>{products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select>}</span><label>Cantidad<input type="number" value={p.quantity} min="0" onChange={(e) => setPendingQuantity(i, Number(e.target.value))} /></label></div>)}
      <div className="approval-note"><Check size={14} /> Nada se actualiza hasta que apruebes esta revisión.</div>
      {isPhoto && <p className="ocr-note">La lectura automática de fotos todavía no está conectada. Selecciona el producto e ingresa la cantidad manualmente.</p>}
      <button className="button primary approve-button" onClick={isPhoto ? approvePhoto : approveImport}><Check size={16} /> Aprobar e incorporar</button>
    </div>}
    <div className="modal-footer"><button className="button secondary" onClick={closeModal}>Cerrar</button></div>
  </>
}
