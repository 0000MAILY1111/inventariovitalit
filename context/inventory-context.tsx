'use client'

import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { initialProducts, type Product } from '@/config/products'
import { ADVISORIES, BASE, CUSTOMERS, initialOrders, ORDER_STATUSES, type Advisory, type Customer, type Order, type OrderStatus } from '@/config/demo-admin'
import { groupCatalog, mergeCatalog } from '@/helpers/catalog-products'
import { exportInventory, parseInventoryFile, type ImportRow } from '@/helpers/spreadsheet'
import { useCatalog } from '@/hooks/use-catalog'

export type ModalType = 'add' | 'import' | 'detail' | 'sale' | 'bulk' | 'advisory' | 'customer' | 'profile' | 'scan' | null
export type Profile = { name: string; role: string }
export type BulkMode = 'stock' | 'cost'
export type PendingItem = { name: string; quantity: number; source: 'Archivo' | 'Fotografía' }

type InventoryContextValue = {
  products: Product[]
  filtered: Product[]
  query: string
  setQuery: (q: string) => void
  filter: string
  cycleFilter: () => void
  categories: string[]
  /** Estado de la sincronización con el catálogo oficial. */
  catalog: { ready: boolean; loading: boolean; error: string; updatedAt: number | null }
  /** Nombres de productos ocultos en la tienda web. */
  hiddenNames: string[]
  setVisibility: (ids: number[], visible: boolean) => void
  bulk: { ids: number[]; mode: BulkMode } | null
  openBulk: (ids: number[], mode: BulkMode) => void
  bulkAdjust: (input: { ids: number[]; stockDelta: number; costPct: number }) => void
  setFilter: (f: string) => void
  modal: ModalType
  openModal: (m: Exclude<ModalType, null>) => void
  closeModal: () => void
  selected: Product | null
  openDetail: (p: Product) => void
  closeDetail: () => void
  pending: PendingItem[]
  setPendingQuantity: (index: number, quantity: number) => void
  reviewTarget: number
  setReviewTarget: (id: number) => void
  notice: string
  announce: (message: string) => void
  clearNotice: () => void
  totalUnits: number
  inventoryValue: number
  addProduct: (form: FormData) => void
  toggleStatus: (product: Product) => void
  exportFile: (type: 'xlsx' | 'ods' | 'csv') => void
  importFile: (file?: File) => Promise<void>
  approveImport: () => void
  handlePhoto: (file?: File) => void
  approvePhoto: () => void
  orders: Order[]
  advisories: Advisory[]
  addAdvisory: (a: Omit<Advisory, 'id'>) => void
  customers: Customer[]
  addCustomer: (c: Omit<Customer, 'orders' | 'lastOrder' | 'spent'>) => void
  profile: Profile
  setProfile: (p: Profile) => void
  /** Ventas del mes (base de demostración + ventas registradas en la sesión). */
  salesMonth: number
  pvMonth: number
  advanceOrder: (id: string) => void
  setOrderStatus: (id: string, status: OrderStatus) => void
  registerSale: (input: { productId: number; qty: number; client: string }) => string | null
}

export const InventoryContext = createContext<InventoryContextValue | null>(null)

export function InventoryProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [bulk, setBulk] = useState<{ ids: number[]; mode: BulkMode } | null>(null)
  const catalogState = useCatalog()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Todos')
  const [modal, setModal] = useState<ModalType>(null)
  const [selected, setSelected] = useState<Product | null>(null)
  const [pending, setPending] = useState<PendingItem[]>([])
  const [importRows, setImportRows] = useState<ImportRow[]>([])
  const [reviewTarget, setReviewTarget] = useState(0)
  const [notice, setNotice] = useState('')
  const [orders, setOrders] = useState<Order[]>(initialOrders)
  const [advisories, setAdvisories] = useState<Advisory[]>(ADVISORIES)
  const [customers, setCustomers] = useState<Customer[]>(CUSTOMERS)
  const [profile, setProfileState] = useState<Profile>({ name: 'Carlos M.', role: 'Distribuidor Senior' })

  // El inventario se construye con el catálogo oficial en vivo (stock/costo: demostración).
  useEffect(() => {
    if (catalogState.items.length) setProducts((cur) => mergeCatalog(cur, groupCatalog(catalogState.items)))
    else if (catalogState.error && !catalogState.loading) setProducts((cur) => cur.length ? cur : initialProducts.map((p) => ({ ...p, origin: 'demo' as const, visible: true })))
  }, [catalogState.items, catalogState.error, catalogState.loading])

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))].sort((a, b) => a.localeCompare(b, 'es')), [products])
  const hiddenNames = useMemo(() => products.filter((p) => p.visible === false).map((p) => p.name), [products])

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    return products.filter((p) =>
      (p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)) &&
      (filter === 'Todos' || p.category === filter))
  }, [products, query, filter])
  const totalUnits = products.reduce((sum, p) => sum + p.stock, 0)
  const inventoryValue = products.reduce((sum, p) => sum + p.stock * p.cost, 0)

  const localOrders = orders.filter((o) => o.local)
  const salesMonth = BASE.salesMonth + localOrders.reduce((n, o) => n + o.total, 0)
  const pvMonth = BASE.pv + localOrders.reduce((n, o) => n + o.pv, 0)

  const announce = useCallback((message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 2800)
  }, [])

  function addProduct(form: FormData) {
    const name = String(form.get('name') || '').trim()
    if (!name) return
    const stock = Number(form.get('stock') || 0)
    const product: Product = {
      id: Date.now(),
      name,
      category: String(form.get('category') || 'Control de Peso'),
      sku: String(form.get('sku') || `TE-${Date.now().toString().slice(-4)}`),
      stock,
      cost: Number(form.get('cost') || 0),
      price: Number(form.get('price') || 0),
      sold: 0,
      status: stock ? 'Disponible' : 'Agotado',
      tone: 'sage',
      isNew: true,
      visible: true,
      origin: 'local',
    }
    setProducts((current) => [product, ...current])
    setModal(null)
    announce('Producto registrado correctamente.')
  }

  function toggleStatus(product: Product) {
    const status = product.status === 'Disponible' ? 'No disponible en Bolivia' : 'Disponible'
    setProducts((current) => current.map((p) => p.id === product.id ? { ...p, status } : p))
    setSelected((s) => s && s.id === product.id ? { ...s, status } : s)
  }

  function setVisibility(ids: number[], visible: boolean) {
    setProducts((cur) => cur.map((p) => ids.includes(p.id) ? { ...p, visible } : p))
  }
  function bulkAdjust({ ids, stockDelta, costPct }: { ids: number[]; stockDelta: number; costPct: number }) {
    setProducts((cur) => cur.map((p) => {
      if (!ids.includes(p.id)) return p
      const stock = Math.max(0, p.stock + stockDelta)
      const cost = Math.round(p.cost * (1 + costPct / 100) * 100) / 100
      return { ...p, stock, cost: Math.max(0, cost), status: p.status === 'No disponible en Bolivia' ? p.status : stock === 0 ? 'Agotado' : 'Disponible' }
    }))
    setBulk(null); setModal(null)
    announce(`${ids.length} ${ids.length === 1 ? 'producto actualizado' : 'productos actualizados'}.`)
  }

  async function importFile(file?: File) {
    if (!file) return
    try {
      const rows = await parseInventoryFile(file)
      setImportRows(rows)
      setPending(rows.map((row) => ({ name: row.name, quantity: row.stock, source: 'Archivo' })))
      setModal('import')
    } catch {
      announce('No pudimos leer el archivo. Revisa que sea Excel u ODF.')
    }
  }

  function approveImport() {
    setProducts((current) => {
      const next = current.map((p) => ({ ...p }))
      importRows.forEach((candidate, i) => {
        const quantity = pending[i]?.quantity ?? candidate.stock
        const existing = next.find((p) => p.sku === candidate.sku)
        if (existing) existing.stock += quantity
        else next.unshift({ ...candidate, stock: quantity, id: Date.now() + Math.random(), sold: 0, status: 'Disponible', tone: 'sage' })
      })
      return next
    })
    setPending([])
    setImportRows([])
    setModal(null)
    announce('Importación aprobada. El inventario fue actualizado.')
  }

  function handlePhoto(file?: File) {
    if (!file) return
    setPending([{ name: `Foto pendiente: ${file.name}`, quantity: 0, source: 'Fotografía' }])
    setReviewTarget(products[0]?.id ?? 0)
    setModal('import')
    announce('Foto recibida. Indica manualmente los datos y aprueba el ingreso.')
  }

  function approvePhoto() {
    const quantity = pending[0]?.quantity ?? 0
    if (quantity <= 0) { announce('Ingresa una cantidad válida antes de aprobar.'); return }
    setProducts((current) => current.map((p) => p.id === reviewTarget ? { ...p, stock: p.stock + quantity, status: 'Disponible' } : p))
    setPending([])
    setModal(null)
    announce(`Ingreso aprobado: ${quantity} unidades agregadas.`)
  }

  function addAdvisory(a: Omit<Advisory, 'id'>) {
    const minutes = (t: string) => {
      const m = t.match(/(\d+):(\d+)\s*(AM|PM)/i)
      return m ? ((Number(m[1]) % 12) + (m[3].toUpperCase() === 'PM' ? 12 : 0)) * 60 + Number(m[2]) : 0
    }
    setAdvisories((cur) => [...cur, { ...a, id: Date.now() }].sort((x, y) => minutes(x.time) - minutes(y.time)))
    setModal(null)
    announce(`Asesoría agendada con ${a.name} (${a.time}).`)
  }
  function addCustomer(c: Omit<Customer, 'orders' | 'lastOrder' | 'spent'>) {
    setCustomers((cur) => [{ ...c, orders: 0, lastOrder: 'Sin pedidos', spent: 0 }, ...cur])
    setModal(null)
    announce(`Cliente ${c.name} agregado.`)
  }
  function setProfile(p: Profile) {
    setProfileState(p)
    setModal(null)
    announce('Perfil actualizado.')
  }

  function setOrderStatus(id: string, status: OrderStatus) {
    setOrders((cur) => cur.map((o) => o.id === id ? { ...o, status } : o))
  }
  function advanceOrder(id: string) {
    const o = orders.find((x) => x.id === id)
    if (!o) return
    const next = ORDER_STATUSES[Math.min(ORDER_STATUSES.indexOf(o.status) + 1, ORDER_STATUSES.length - 1)]
    if (next === o.status) return
    setOrderStatus(id, next)
    announce(`Pedido ${id}: ${next}.`)
  }
  /** Devuelve un mensaje de error, o null si la venta se registró. */
  function registerSale({ productId, qty, client }: { productId: number; qty: number; client: string }): string | null {
    const p = products.find((x) => x.id === productId)
    if (!p) return 'Selecciona un producto.'
    if (!Number.isInteger(qty) || qty < 1) return 'La cantidad debe ser al menos 1.'
    if (p.status !== 'Disponible') return 'Ese producto no está disponible para la venta.'
    if (qty > p.stock) return `Solo hay ${p.stock} unidades en stock.`
    const total = p.price * qty
    const number = Math.max(...orders.map((o) => Number(o.id.replace(/\D/g, '')) || 0), 2841) + 1
    const time = new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })
    setProducts((cur) => cur.map((x) => x.id === p.id ? { ...x, stock: x.stock - qty, sold: x.sold + qty, status: x.stock - qty === 0 ? 'Agotado' : x.status } : x))
    setOrders((cur) => [{ id: `ORD-${number}`, when: `Hoy, ${time}`, client: client.trim() || 'Cliente mostrador', tier: 'Venta Mostrador', items: p.name, extra: `${qty} ${qty === 1 ? 'unidad' : 'unidades'}`, status: 'Entregado', pv: Math.round(total * BASE.pvPerBs), total, local: true }, ...cur])
    setModal(null)
    announce(`Venta registrada: ${qty} × ${p.name} (Bs ${total.toFixed(2)}).`)
    return null
  }

  const value: InventoryContextValue = {
    products, filtered, query, setQuery, filter, totalUnits, inventoryValue,
    setFilter,
    cycleFilter: () => setFilter((f) => { const all = ['Todos', ...categories]; return all[(all.indexOf(f) + 1) % all.length] }),
    categories, hiddenNames, setVisibility, bulk, bulkAdjust,
    openBulk: (ids, mode) => { setBulk({ ids, mode }); setModal('bulk') },
    catalog: { ready: catalogState.items.length > 0, loading: catalogState.loading, error: catalogState.error, updatedAt: catalogState.updatedAt },
    modal, openModal: setModal, closeModal: () => setModal(null),
    selected,
    openDetail: (p) => { setSelected(p); setModal('detail') },
    closeDetail: () => { setModal(null); setSelected(null) },
    pending,
    setPendingQuantity: (i, quantity) => setPending((prev) => prev.map((row, idx) => idx === i ? { ...row, quantity } : row)),
    reviewTarget, setReviewTarget,
    notice, announce, clearNotice: () => setNotice(''),
    addProduct, toggleStatus,
    exportFile: (type) => { exportInventory(products, type); announce(`Inventario exportado como ${type.toUpperCase()}`) },
    importFile, approveImport, handlePhoto, approvePhoto,
    orders, advisories, addAdvisory, customers, addCustomer, profile, setProfile, salesMonth, pvMonth, advanceOrder, setOrderStatus, registerSale,
  }

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>
}
