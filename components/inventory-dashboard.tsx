'use client'

import { useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import {
  ArrowDownToLine, ArrowUpFromLine, BarChart3, Bell, Boxes, Camera, Check,
  ChevronDown, CircleHelp, ClipboardList, FileSpreadsheet, Filter, Globe2,
  LayoutDashboard, Leaf, Menu, MoreHorizontal, Package, Plus, Search, Settings2,
  ShoppingBag, Sparkles, TrendingUp, Upload, X,
} from 'lucide-react'
import * as XLSX from 'xlsx'

type Product = { id: number; name: string; category: string; sku: string; stock: number; cost: number; price: number; sold: number; status: 'Disponible' | 'Agotado' | 'No disponible en Bolivia'; tone: string; isNew?: boolean }
const initialProducts: Product[] = [
  { id: 1, name: 'Té de hibisco & frutos rojos', category: 'Tés e infusiones', sku: 'TE-0248', stock: 38, cost: 42, price: 78, sold: 124, status: 'Disponible', tone: 'rose', isNew: true },
  { id: 2, name: 'Infusión de hierba luisa', category: 'Tés e infusiones', sku: 'TE-0182', stock: 24, cost: 38, price: 69, sold: 98, status: 'Disponible', tone: 'sage' },
  { id: 3, name: 'Bebida de aloe vera', category: 'Bebidas', sku: 'BE-0301', stock: 12, cost: 56, price: 95, sold: 87, status: 'Disponible', tone: 'lime' },
  { id: 4, name: 'Té verde con menta', category: 'Tés e infusiones', sku: 'TE-0134', stock: 0, cost: 40, price: 72, sold: 76, status: 'Agotado', tone: 'mint' },
  { id: 5, name: 'Bebida de guaraná natural', category: 'Bebidas', sku: 'BE-0216', stock: 17, cost: 48, price: 84, sold: 64, status: 'Disponible', tone: 'orange' },
  { id: 6, name: 'Manzanilla & lavanda', category: 'Tés e infusiones', sku: 'TE-0280', stock: 8, cost: 35, price: 64, sold: 52, status: 'Disponible', tone: 'purple' },
]
const money = (n: number) => `Bs ${n.toFixed(2)}`

export default function InventoryDashboard() {
  const [products, setProducts] = useState(initialProducts)
  const [view, setView] = useState<'admin' | 'shop'>('admin')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Todos')
  const [modal, setModal] = useState<'add' | 'import' | 'detail' | null>(null)
  const [selected, setSelected] = useState<Product | null>(null)
  const [pending, setPending] = useState<{ name: string; quantity: number; source: string }[]>([])
  const [reviewTarget, setReviewTarget] = useState(initialProducts[0].id)
  const [notice, setNotice] = useState('')
  const uploadRef = useRef<HTMLInputElement>(null)
  const photoRef = useRef<HTMLInputElement>(null)
  const filtered = useMemo(() => products.filter((p) => (p.name.toLowerCase().includes(query.toLowerCase()) || p.sku.toLowerCase().includes(query.toLowerCase())) && (filter === 'Todos' || p.category === filter) && (view !== 'shop' || p.status === 'Disponible')), [products, query, filter, view])
  const totalUnits = products.reduce((sum, p) => sum + p.stock, 0)
  const inventoryValue = products.reduce((sum, p) => sum + p.stock * p.cost, 0)

  function announce(message: string) { setNotice(message); window.setTimeout(() => setNotice(''), 2800) }
  function exportFile(type: 'xlsx' | 'ods') {
    const rows = products.map(({ name, category, sku, stock, cost, price, status }) => ({ Producto: name, Categoría: category, SKU: sku, Existencias: stock, 'Precio de compra (Bs)': cost, 'Precio de venta (Bs)': price, Estado: status }))
    const sheet = XLSX.utils.json_to_sheet(rows)
    const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, sheet, 'Inventario')
    XLSX.writeFile(book, `inventario-verde.${type}`, { bookType: type })
    announce(`Inventario exportado como ${type.toUpperCase()}`)
  }
  async function importFile(file?: File) {
    if (!file) return
    try {
      const data = await file.arrayBuffer()
      const workbook = XLSX.read(data, { type: 'array' })
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[workbook.SheetNames[0]])
      const candidates = rows.map((row) => ({
        name: String(row.Producto ?? row.producto ?? row.name ?? row.Nombre ?? '').trim(),
        category: String(row.Categoría ?? row.Categoria ?? row.category ?? 'Tés e infusiones'),
        sku: String(row.SKU ?? row.sku ?? `IMP-${Math.random().toString(36).slice(2, 7).toUpperCase()}`),
        stock: Number(row.Existencias ?? row.stock ?? row.Cantidad ?? 0),
        cost: Number(row['Precio de compra (Bs)'] ?? row.cost ?? 0),
        price: Number(row['Precio de venta (Bs)'] ?? row.price ?? 0),
      })).filter((row) => row.name && Number.isFinite(row.stock))
      setPending(candidates.map((row) => ({ name: row.name, quantity: row.stock, source: 'Archivo' })))
      setModal('import')
      ;(window as Window & { importedRows?: typeof candidates }).importedRows = candidates
    } catch { announce('No pudimos leer el archivo. Revisa que sea Excel u ODF.') }
  }
  function approveImport() {
    const candidates = (window as Window & { importedRows?: Product[] }).importedRows ?? []
    setProducts((current) => {
      const next = [...current]
      candidates.forEach((candidate) => {
        const existing = next.find((p) => p.sku === candidate.sku)
        if (existing) existing.stock += candidate.stock
        else next.unshift({ ...candidate, id: Date.now() + Math.random(), sold: 0, status: 'Disponible', tone: 'sage' })
      })
      return next
    })
    setPending([]); setModal(null); announce('Importación aprobada. El inventario fue actualizado.')
  }
  function addProduct(form: FormData) {
    const name = String(form.get('name') || '').trim()
    if (!name) return
    const stock = Number(form.get('stock') || 0)
    setProducts((current) => [{ id: Date.now(), name, category: String(form.get('category') || 'Tés e infusiones'), sku: String(form.get('sku') || `TE-${Date.now().toString().slice(-4)}`), stock, cost: Number(form.get('cost') || 0), price: Number(form.get('price') || 0), sold: 0, status: stock ? 'Disponible' : 'Agotado', tone: 'sage', isNew: true }, ...current])
    setModal(null); announce('Producto registrado correctamente.')
  }
  function handlePhoto(file?: File) {
    if (!file) return
    setPending([{ name: `Foto pendiente: ${file.name}`, quantity: 0, source: 'Fotografía' }]); setReviewTarget(products[0]?.id ?? 0); setModal('import')
    announce('Foto recibida. Indica manualmente los datos y aprueba el ingreso.')
  }
  function approvePhoto() {
    const quantity = pending[0]?.quantity ?? 0
    if (quantity <= 0) { announce('Ingresa una cantidad válida antes de aprobar.'); return }
    setProducts((current) => current.map((p) => p.id === reviewTarget ? { ...p, stock: p.stock + quantity, status: 'Disponible' } : p))
    setPending([]); setModal(null); announce(`Ingreso aprobado: ${quantity} unidades agregadas.`)
  }
  function toggleStatus(product: Product) {
    setProducts((current) => current.map((p) => p.id === product.id ? { ...p, status: p.status === 'Disponible' ? 'No disponible en Bolivia' : 'Disponible' } : p))
  }

  return <main className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#inicio"><span className="brand-mark"><Leaf size={20} /></span><span>VERDE<span className="brand-light">STOCK</span><small>GESTIÓN DE PRODUCTOS</small></span></a>
      <div className="workspace-label">ESPACIO DE TRABAJO</div><button className="workspace-switch"><span className="workspace-avatar">V</span><span>Vida Natural<small>La Paz, Bolivia</small></span><ChevronDown size={15} /></button>
      <div className="nav-label">MENÚ PRINCIPAL</div>
      <nav className="nav-list" aria-label="Navegación principal">
        <button className={`nav-item ${view === 'admin' ? 'active' : ''}`} onClick={() => setView('admin')}><LayoutDashboard size={18} /> Panel general</button>
        <button className={`nav-item ${view === 'shop' ? 'active' : ''}`} onClick={() => setView('shop')}><ShoppingBag size={18} /> Vista de tienda <span className="nav-dot" /></button>
        <button className="nav-item" onClick={() => setModal('add')}><Package size={18} /> Productos <span className="nav-count">{products.length}</span></button>
        <button className="nav-item" onClick={() => document.getElementById('analiticas')?.scrollIntoView({ behavior: 'smooth' })}><BarChart3 size={18} /> Analíticas</button>
        <button className="nav-item" onClick={() => setModal('import')}><ClipboardList size={18} /> Importar / exportar</button>
      </nav>
      <div className="sidebar-bottom"><div className="help-card"><span className="help-icon"><CircleHelp size={17}/></span><strong>¿Necesitas ayuda?</strong><p>Conoce cómo aprovechar mejor tu inventario.</p><button onClick={() => announce('Guía de ayuda próximamente.')}>Ver centro de ayuda <span>→</span></button></div><button className="profile"><span className="profile-avatar">MC</span><span><b>María C.</b><small>Administradora</small></span><MoreHorizontal size={19} /></button></div>
    </aside>
    <section className="main-area">
      <header className="topbar"><button className="mobile-menu" aria-label="Abrir menú"><Menu size={20}/></button><div className="breadcrumb">Vida Natural <span>/</span> {view === 'admin' ? 'Panel general' : 'Tienda online'}</div><div className="top-actions"><span className="country-pill"><Globe2 size={14}/> Bolivia <ChevronDown size={13}/></span><button className="icon-button" aria-label="Notificaciones" onClick={() => announce('No tienes notificaciones nuevas.')}><Bell size={18}/><i /></button><span className="top-avatar">MC</span></div></header>
      <div className="content-wrap">
        <div className="demo-strip"><Sparkles size={13}/><span>Modo demostración</span><span>Los datos son de ejemplo y no persisten entre sesiones.</span></div>
        {view === 'admin' ? <>
          <section className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> TU NEGOCIO, EN EQUILIBRIO</div><h1>Buenos días, María <span>☀</span></h1><p>Esto es lo que está pasando con tus productos hoy.</p></div><div className="welcome-actions"><button className="button secondary" onClick={() => setModal('import')}><ArrowUpFromLine size={16}/> Importar</button><button className="button primary" onClick={() => setModal('add')}><Plus size={17}/> Nuevo producto</button></div></section>
          <section className="metric-grid" aria-label="Resumen de inventario"><Metric icon={<Boxes size={18}/>} label="Productos en inventario" value={String(products.length).padStart(2, '0')} meta="en tu catálogo" tone="green"/><Metric icon={<Package size={18}/>} label="Unidades disponibles" value={String(totalUnits)} meta={<><span className="up">+8</span> esta semana</>} tone="orange"/><Metric icon={<TrendingUp size={18}/>} label="Unidades vendidas" value="501" meta={<><span className="up">+12.8%</span> vs. mes anterior</>} tone="blue"/><Metric icon={<span className="money-symbol">Bs</span>} label="Valor del inventario" value={money(inventoryValue)} meta="al precio de compra" tone="purple"/></section>
          <section className="insights-grid" id="analiticas"><article className="panel sales-panel"><div className="panel-header"><div><div className="section-kicker">TENDENCIA DE VENTAS</div><h2>Tu negocio va creciendo</h2></div><button className="period-select" onClick={() => announce('Mostrando los últimos 7 días.')}>Últimos 7 días <ChevronDown size={14}/></button></div><div className="sales-summary"><strong>Bs 8.420</strong><span className="growth"><TrendingUp size={14}/> 12,8%</span><small>vs. período anterior</small></div><div className="chart-wrap"><div className="chart-y"><span>2,5k</span><span>2,0k</span><span>1,5k</span><span>1,0k</span><span>0</span></div><svg className="sales-chart" viewBox="0 0 670 165" role="img" aria-label="Gráfico de ventas ascendentes durante los últimos siete días" preserveAspectRatio="none"><defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#79a982" stopOpacity=".26"/><stop offset="100%" stopColor="#79a982" stopOpacity="0"/></linearGradient></defs><path d="M0 135 C38 125 54 140 96 112 S157 103 191 117 S245 78 287 91 S335 99 382 66 S431 88 477 58 S523 67 572 39 S625 54 670 16 L670 165 L0 165Z" fill="url(#fill)"/><path d="M0 135 C38 125 54 140 96 112 S157 103 191 117 S245 78 287 91 S335 99 382 66 S431 88 477 58 S523 67 572 39 S625 54 670 16" fill="none" stroke="#568267" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/><circle cx="670" cy="16" r="4" fill="#568267"/></svg></div><div className="chart-days"><span>Lun</span><span>Mar</span><span>Mié</span><span>Jue</span><span>Vie</span><span>Sáb</span><span>Dom</span></div></article>
            <article className="panel best-panel"><div className="panel-header"><div><div className="section-kicker">LO QUE MÁS GUSTA</div><h2>Más vendidos</h2></div><button className="round-more" aria-label="Más opciones"><MoreHorizontal size={19}/></button></div><div className="best-list">{[...products].sort((a,b)=>b.sold-a.sold).slice(0,3).map((p,i)=><button className="best-item" key={p.id} onClick={()=>{setSelected(p);setModal('detail')}}><span className={`best-rank rank-${i+1}`}>0{i+1}</span><span className={`mini-product mini-${p.tone}`}><Leaf size={18}/></span><span className="best-copy"><b>{p.name}</b><small>{p.sold} unidades vendidas</small></span><span className="best-trend">↗</span></button>)}</div><button className="text-link" onClick={()=>document.getElementById('product-list')?.scrollIntoView({behavior:'smooth'})}>Ver todos los productos <span>→</span></button></article>
          </section>
          <section className="products-section" id="product-list"><div className="products-heading"><div><div className="section-kicker">GESTIÓN DE CATÁLOGO</div><h2>Inventario de productos <span className="subtle-count">{filtered.length} productos</span></h2></div><div className="heading-tools"><button className="button secondary compact" onClick={()=>setModal('import')}><FileSpreadsheet size={15}/> Importar / exportar</button><button className="button primary compact" onClick={()=>setModal('add')}><Plus size={16}/> Agregar</button></div></div>
            <div className="table-tools"><label className="search-box"><Search size={16}/><input aria-label="Buscar productos" placeholder="Buscar producto o SKU..." value={query} onChange={(e)=>setQuery(e.target.value)}/><kbd>⌘ K</kbd></label><button className="filter-button" onClick={()=>setFilter(filter==='Todos'?'Tés e infusiones':filter==='Tés e infusiones'?'Bebidas':'Todos')}><Filter size={15}/>{filter === 'Todos' ? 'Categoría' : filter}<ChevronDown size={14}/></button><span className="table-status"><span className="live-dot"/> Inventario actualizado</span></div>
            <div className="table-scroll"><table><thead><tr><th>PRODUCTO</th><th>SKU</th><th>EXISTENCIAS</th><th>PRECIO COMPRA</th><th>PRECIO VENTA</th><th>ESTADO</th><th><span className="sr-only">Acciones</span></th></tr></thead><tbody>{filtered.map((p)=><tr key={p.id}><td><button className="product-cell" onClick={()=>{setSelected(p);setModal('detail')}}><span className={`product-thumb tone-${p.tone}`}><Leaf size={18}/></span><span><b>{p.name}</b><small>{p.category}{p.isNew && <em className="new-tag">NUEVO</em>}</small></span></button></td><td><span className="sku">{p.sku}</span></td><td><span className={`stock-value ${p.stock <= 8 ? 'low' : ''}`}>{p.stock} <small>uds.</small></span></td><td>{money(p.cost)}</td><td><strong>{money(p.price)}</strong></td><td><span className={`status status-${p.status === 'Disponible' ? 'ok' : p.status === 'Agotado' ? 'out' : 'off'}`}><i/>{p.status}</span></td><td><button className="row-menu" aria-label={`Opciones de ${p.name}`} onClick={()=>toggleStatus(p)}><MoreHorizontal size={18}/></button></td></tr>)}</tbody></table>{filtered.length===0&&<div className="empty-row">No encontramos productos que coincidan con tu búsqueda.</div>}</div>
          </section>
        </> : <><section className="shop-hero"><div><div className="eyebrow"><Sparkles size={14}/> BIENESTAR QUE SE SIENTE</div><h1>Pequeños rituales,<br/><i>grandes momentos.</i></h1><p>Descubre infusiones y bebidas para acompañar tu día.</p><button className="button primary" onClick={()=>document.getElementById('product-list')?.scrollIntoView({behavior:'smooth'})}>Explorar productos <span>→</span></button></div><Image src="/botanical-tea.png" alt="Infusión botánica servida con hierbas naturales" width={460} height={340} priority/></section><section className="shop-toolbar"><div><div className="section-kicker">HECHO PARA TU BIENESTAR</div><h2>Nuestra selección <span className="subtle-count">{filtered.length} productos</span></h2></div><label className="search-box"><Search size={16}/><input aria-label="Buscar productos" placeholder="Buscar producto..." value={query} onChange={(e)=>setQuery(e.target.value)}/></label></section><div className="shop-grid">{filtered.map((p)=><article className="shop-card" key={p.id}><button className="shop-photo" onClick={()=>{setSelected(p);setModal('detail')}} aria-label={`Ver ${p.name}`}><span className={`shop-botanical botanical-${p.tone}`}><Leaf size={35}/></span>{p.isNew&&<span className="shop-new">NUEVO</span>}<span className="quick-view">Ver detalle <span>→</span></span></button><div className="shop-info"><span className="shop-category">{p.category}</span><button className="shop-product-name" onClick={()=>{setSelected(p);setModal('detail')}}>{p.name}</button><div className="shop-card-footer"><b>{money(p.price)}</b><button className="add-cart" onClick={()=>announce('Producto agregado al carrito de demostración.')} aria-label={`Agregar ${p.name} al carrito`}><Plus size={17}/></button></div><small className="shop-stock">{p.stock > 0 ? 'Disponible para entrega' : 'Agotado'}</small></div></article>)}</div><div className="shop-admin-note"><span><Settings2 size={16}/> Vista previa de tienda</span><button onClick={()=>setView('admin')}>Volver al administrador</button></div></>}
        <footer className="footer"><span>© 2026 VerdeStock · Herramientas para crecer con conciencia.</span><span>Hecho para <b>Vida Natural</b> <Leaf size={13}/></span></footer>
      </div>
    </section>
    {notice&&<div className="toast" role="status"><Check size={17}/>{notice}<button onClick={()=>setNotice('')} aria-label="Cerrar"><X size={15}/></button></div>}
    <input ref={uploadRef} type="file" accept=".xlsx,.xls,.ods,.csv" className="sr-only" onChange={(e)=>importFile(e.target.files?.[0])}/><input ref={photoRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e)=>handlePhoto(e.target.files?.[0])}/>
    {modal&&<div className="modal-backdrop" role="presentation" onMouseDown={(e)=>{if(e.target===e.currentTarget)setModal(null)}}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={()=>setModal(null)} aria-label="Cerrar"><X size={18}/></button>
      {modal==='add'&&<><div className="modal-icon"><Package size={20}/></div><div className="section-kicker">CATÁLOGO DE PRODUCTOS</div><h2 id="modal-title">Registrar producto</h2><p className="modal-lede">Completa la información para añadirlo a tu inventario.</p><form action={addProduct} className="product-form"><label>Nombre del producto<input name="name" required placeholder="Ej. Infusión de frutos rojos"/></label><div className="form-two"><label>Categoría<select name="category"><option>Tés e infusiones</option><option>Bebidas</option><option>Nutrición</option><option>Cuidado personal</option></select></label><label>SKU<input name="sku" placeholder="Se genera automáticamente"/></label></div><div className="form-three"><label>Existencias<input name="stock" type="number" min="0" defaultValue="0"/></label><label>Compra (Bs)<input name="cost" type="number" min="0" step="0.01" required/></label><label>Venta (Bs)<input name="price" type="number" min="0" step="0.01" required/></label></div><div className="modal-footer"><button type="button" className="button secondary" onClick={()=>setModal(null)}>Cancelar</button><button type="submit" className="button primary"><Plus size={16}/> Guardar producto</button></div></form></>}
      {modal==='import'&&<><div className="modal-icon"><FileSpreadsheet size={20}/></div><div className="section-kicker">GESTIÓN DE ARCHIVOS</div><h2 id="modal-title">Importar o exportar</h2><p className="modal-lede">Importa Excel u ODF. Revisa y aprueba cada cambio antes de actualizar tu inventario.</p><div className="file-actions"><button onClick={()=>uploadRef.current?.click()}><span className="file-action-icon"><Upload size={18}/></span><span><b>Subir archivo</b><small>Excel, ODS u CSV</small></span><ChevronDown size={16}/></button><button onClick={()=>photoRef.current?.click()}><span className="file-action-icon"><Camera size={18}/></span><span><b>Tomar o subir foto</b><small>Recibe la foto para revisión</small></span><ChevronDown size={16}/></button></div><div className="export-row"><div><b>Descargar inventario</b><small>Elige el formato de tu archivo</small></div><div className="export-buttons"><button onClick={()=>exportFile('xlsx')}><ArrowDownToLine size={14}/> Excel</button><button onClick={()=>exportFile('ods')}><ArrowDownToLine size={14}/> ODF</button></div></div>{pending.length>0&&<div className="pending-review"><div className="review-heading"><span className="review-dot"/><b>Revisión pendiente</b><span>{pending.length} elemento{pending.length===1?'':'s'}</span></div>{pending.map((p,i)=><div className="review-row" key={i}><span><b>{p.name}</b><small>{p.source} · verifica los datos antes de aprobar</small>{p.source==='Fotografía'&&<select aria-label="Producto al que agregar existencias" value={reviewTarget} onChange={(e)=>setReviewTarget(Number(e.target.value))}>{products.map((product)=><option key={product.id} value={product.id}>{product.name}</option>)}</select>}</span><label>Cantidad<input type="number" value={p.quantity} min="0" onChange={(e)=>setPending((prev)=>prev.map((row,index)=>index===i?{...row,quantity:Number(e.target.value)}:row))}/></label></div>)}<div className="approval-note"><Check size={14}/> Nada se actualiza hasta que apruebes esta revisión.</div>{pending[0]?.source==='Fotografía'&&<p className="ocr-note">La lectura automática de fotos todavía no está conectada. Selecciona el producto e ingresa la cantidad manualmente.</p>}<button className="button primary approve-button" onClick={pending[0]?.source==='Fotografía'?approvePhoto:approveImport}><Check size={16}/> Aprobar e incorporar</button></div>}<div className="modal-footer"><button className="button secondary" onClick={()=>setModal(null)}>Cerrar</button></div></>}
      {modal==='detail'&&selected&&<><div className={`detail-art botanical-${selected.tone}`}><Leaf size={42}/><span>{selected.category}</span></div><div className="section-kicker">DETALLE DEL PRODUCTO</div><h2 id="modal-title">{selected.name}</h2><p className="modal-lede">Una opción especial de nuestra colección de bienestar. SKU {selected.sku}.</p><div className="detail-prices"><div><small>PRECIO DE COMPRA</small><b>{money(selected.cost)}</b></div><div><small>PRECIO DE VENTA</small><b>{money(selected.price)}</b></div><div><small>EXISTENCIAS</small><b>{selected.stock} unidades</b></div></div><div className="detail-status"><span className={`status status-${selected.status==='Disponible'?'ok':selected.status==='Agotado'?'out':'off'}`}><i/>{selected.status}</span><span>{selected.sold} unidades vendidas</span></div><div className="modal-footer"><button className="button secondary" onClick={()=>toggleStatus(selected)}>{selected.status==='Disponible'?'Marcar no disponible':'Habilitar producto'}</button><button className="button primary" onClick={()=>{setModal(null);setSelected(null)}}>Listo</button></div></>}
    </section></div>}
  </main>
}
function Metric({icon,label,value,meta,tone}:{icon:React.ReactNode;label:string;value:string;meta:React.ReactNode;tone:string}){return <article className="metric-card"><div className={`metric-icon ${tone}`}>{icon}</div><span className="metric-label">{label}</span><strong className="metric-value">{value}</strong><span className="metric-meta">{meta}</span></article>}
