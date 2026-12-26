'use client'

import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import type { Product } from '@/config/products'
import { ORDER_STATUSES, type Advisory, type Order, type OrderStatus } from '@/config/negocio'
import { aplicarInventario, groupCatalog, mergeCatalog } from '@/helpers/catalog-products'
import { exportInventory, parseInventoryFile, type ImportRow, ArchivoInvalidoError } from '@/helpers/spreadsheet'
import { ajustarCosto, ajustarStock, fijarStock, parseCantidad, parseMonto, type ItemInventario } from '@/helpers/inventory'
import { totalDelMes } from '@/helpers/ventas'
import { useCatalog } from '@/hooks/use-catalog'

export type ModalType = 'add' | 'import' | 'detail' | 'sale' | 'bulk' | 'advisory' | 'scan' | null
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
  catalog: { ready: boolean; loading: boolean; error: string; updatedAt: number | null }
  hiddenSkus: string[]
  setVisibility: (ids: number[], visible: boolean) => void
  bulk: { ids: number[]; mode: BulkMode } | null
  openBulk: (ids: number[], mode: BulkMode) => void
  bulkAdjust: (input: { ids: number[]; stockDelta: number; costPct: number }) => string | null
  setStock: (id: number, quantity: unknown) => string | null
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
  addProduct: (form: FormData) => string | null
  toggleStatus: (product: Product) => void
  exportFile: (type: 'xlsx' | 'ods' | 'csv') => void
  importFile: (file?: File) => Promise<void>
  approveImport: () => void
  handlePhoto: (file?: File) => void
  approvePhoto: () => void
  orders: Order[]
  advisories: Advisory[]
  addAdvisory: (a: Omit<Advisory, 'id'>) => void
  salesMonth: number
  advanceOrder: (id: string) => void
  setOrderStatus: (id: string, status: OrderStatus) => void
  registerSale: (input: { productId: number; qty: number; client: string }) => string | null
}

export const InventoryContext = createContext<InventoryContextValue | null>(null)

const aItem = (p: Product): ItemInventario => ({ sku: p.sku, nombre: p.name, stock: p.stock, costo: p.cost, precio: p.price, categoria: p.category, origen: p.origin === 'local' ? 'local' : 'catalog' })
const CAMBIA = (a: Product, b: Product) => a.stock !== b.stock || a.cost !== b.cost || a.price !== b.price || a.name !== b.name
const LOTE = 400

export function InventoryProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [products, setProducts] = useState<Product[]>([])
  const productsRef = useRef<Product[]>([])
  const inventarioRef = useRef<ItemInventario[]>([])
  const inventarioPedido = useRef(false)
  const pendientes = useRef(new Map<string, ItemInventario>())
  const temporizador = useRef<number | undefined>(undefined)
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
  const [orders, setOrders] = useState<Order[]>([])
  const [advisories, setAdvisories] = useState<Advisory[]>([])

  const announce = useCallback((message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 2800)
  }, [])

  const reemplazar = useCallback((next: Product[]) => {
    productsRef.current = next
    setProducts(next)
  }, [])

  const guardar = useCallback((cambiados: Product[]) => {
    if (!cambiados.length) return
    cambiados.forEach((p) => pendientes.current.set(p.sku, aItem(p)))
    window.clearTimeout(temporizador.current)
    temporizador.current = window.setTimeout(async () => {
      const items = [...pendientes.current.values()]
      pendientes.current.clear()
      try {
        for (let i = 0; i < items.length; i += LOTE) {
          const res = await fetch('/api/inventario', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: items.slice(i, i + LOTE) }) })
          if (!res.ok) throw new Error(((await res.json().catch(() => null)) as { error?: string } | null)?.error || 'Error del servidor')
        }
      } catch (error) {
        items.forEach((item) => { if (!pendientes.current.has(item.sku)) pendientes.current.set(item.sku, item) })
        announce(`No se pudo guardar el inventario: ${error instanceof Error ? error.message : 'sin conexión'}. Se reintentará con el próximo cambio.`)
      }
    }, 600)
  }, [announce])

  const confirmar = useCallback((next: Product[]) => {
    const anteriores = new Map(productsRef.current.map((p) => [p.id, p]))
    const cambiados = next.filter((p) => { const antes = anteriores.get(p.id); return !antes || CAMBIA(antes, p) })
    reemplazar(next)
    guardar(cambiados)
  }, [reemplazar, guardar])

  useEffect(() => {
    if (!pathname.startsWith('/admin') || inventarioPedido.current) return
    inventarioPedido.current = true
    fetch('/api/inventario', { cache: 'no-store' })
      .then(async (res) => { if (!res.ok) throw new Error(); return res.json() as Promise<{ items: ItemInventario[] }> })
      .then(({ items }) => {
        inventarioRef.current = items
        reemplazar(aplicarInventario(productsRef.current, items))
      })
      .catch(() => { inventarioPedido.current = false; announce('No se pudo cargar el inventario guardado.') })
  }, [pathname, reemplazar, announce])

  useEffect(() => {
    if (catalogState.items.length) reemplazar(mergeCatalog(productsRef.current, groupCatalog(catalogState.items), inventarioRef.current))
  }, [catalogState.items, reemplazar])

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))].sort((a, b) => a.localeCompare(b, 'es')), [products])
  const hiddenSkus = useMemo(() => products.filter((p) => p.visible === false).flatMap((p) => p.skus ?? [p.sku]), [products])

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    return products.filter((p) =>
      (p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)) &&
      (filter === 'Todos' || p.category === filter))
  }, [products, query, filter])
  const totalUnits = products.reduce((sum, p) => sum + p.stock, 0)
  const inventoryValue = products.reduce((sum, p) => sum + p.stock * p.cost, 0)
  const salesMonth = totalDelMes(orders)

  function addProduct(form: FormData): string | null {
    const name = String(form.get('name') || '').trim()
    if (!name) return 'Ingresa el nombre del producto.'
    const stock = parseCantidad(String(form.get('stock') ?? '0'))
    if (!stock.ok) return stock.error
    const cost = parseMonto(form.get('cost'), 'El costo de compra')
    if (!cost.ok) return cost.error
    const price = parseMonto(form.get('price'), 'El precio de venta')
    if (!price.ok) return price.error
    const sku = String(form.get('sku') || '').trim() || `TE-${Date.now().toString().slice(-4)}`
    if (productsRef.current.some((p) => p.sku === sku)) return `Ya existe un producto con el SKU ${sku}.`
    const product: Product = {
      id: Date.now(),
      name,
      category: String(form.get('category') || 'Control de Peso'),
      sku,
      stock: stock.value,
      cost: cost.value,
      price: price.value,
      sold: 0,
      status: stock.value ? 'Disponible' : 'Agotado',
      tone: 'sage',
      isNew: true,
      visible: true,
      origin: 'local',
    }
    confirmar([product, ...productsRef.current])
    setModal(null)
    announce('Producto registrado correctamente.')
    return null
  }

  function toggleStatus(product: Product) {
    const status = product.status === 'Disponible' ? 'No disponible en Bolivia' : 'Disponible'
    reemplazar(productsRef.current.map((p) => p.id === product.id ? { ...p, status } : p))
    setSelected((s) => s && s.id === product.id ? { ...s, status } : s)
  }

  function setVisibility(ids: number[], visible: boolean) {
    reemplazar(productsRef.current.map((p) => ids.includes(p.id) ? { ...p, visible } : p))
  }

  function bulkAdjust({ ids, stockDelta, costPct }: { ids: number[]; stockDelta: number; costPct: number }): string | null {
    const result = costPct !== 0 ? ajustarCosto(productsRef.current, ids, costPct) : ajustarStock(productsRef.current, ids, stockDelta)
    if (!result.ok) return result.error
    confirmar(result.value)
    setBulk(null); setModal(null)
    announce(`${ids.length} ${ids.length === 1 ? 'producto actualizado' : 'productos actualizados'}.`)
    return null
  }

  function setStock(id: number, quantity: unknown): string | null {
    const result = parseCantidad(quantity)
    if (!result.ok) return result.error
    const product = productsRef.current.find((p) => p.id === id)
    if (!product) return 'El producto ya no existe.'
    confirmar(fijarStock(productsRef.current, id, result.value))
    announce(`${product.name}: stock actualizado a ${result.value}.`)
    return null
  }

  async function importFile(file?: File) {
    if (!file) return
    try {
      const rows = await parseInventoryFile(file)
      setImportRows(rows)
      setPending(rows.map((row) => ({ name: row.name, quantity: row.stock, source: 'Archivo' })))
      setModal('import')
    } catch (error) {
      announce(error instanceof ArchivoInvalidoError ? error.message : 'No pudimos leer el archivo. Revisa que sea Excel u ODF.')
    }
  }

  function approveImport() {
    const validated: { candidate: ImportRow; quantity: number }[] = []
    for (let i = 0; i < importRows.length; i++) {
      const candidate = importRows[i]
      const quantity = parseCantidad(pending[i]?.quantity ?? candidate.stock)
      if (!quantity.ok) { announce(`"${candidate.name}": ${quantity.error}`); return }
      validated.push({ candidate, quantity: quantity.value })
    }
    const next = productsRef.current.map((p) => ({ ...p }))
    validated.forEach(({ candidate, quantity }) => {
      const existing = next.find((p) => p.sku === candidate.sku || p.skus?.includes(candidate.sku))
      if (existing) {
        existing.stock += quantity
        existing.status = existing.status === 'No disponible en Bolivia' ? existing.status : existing.stock ? 'Disponible' : 'Agotado'
      } else next.unshift({ ...candidate, stock: quantity, id: Date.now() + Math.random(), sold: 0, status: quantity ? 'Disponible' : 'Agotado', tone: 'sage', origin: 'local', visible: true })
    })
    confirmar(next)
    setPending([])
    setImportRows([])
    setModal(null)
    announce('Importación aprobada. El inventario fue actualizado.')
  }

  function handlePhoto(file?: File) {
    if (!file) return
    setPending([{ name: `Foto pendiente: ${file.name}`, quantity: 0, source: 'Fotografía' }])
    setReviewTarget(productsRef.current[0]?.id ?? 0)
    setModal('import')
    announce('Foto recibida. Indica manualmente los datos y aprueba el ingreso.')
  }

  function approvePhoto() {
    const parsed = parseCantidad(pending[0]?.quantity ?? 0)
    if (!parsed.ok || parsed.value <= 0) { announce(parsed.ok ? 'Ingresa una cantidad mayor a 0 antes de aprobar.' : parsed.error); return }
    const quantity = parsed.value
    confirmar(productsRef.current.map((p) => p.id === reviewTarget ? { ...p, stock: p.stock + quantity, status: 'Disponible' } : p))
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

  function registerSale({ productId, qty, client }: { productId: number; qty: number; client: string }): string | null {
    const p = productsRef.current.find((x) => x.id === productId)
    if (!p) return 'Selecciona un producto.'
    if (!Number.isInteger(qty) || qty < 1) return 'La cantidad debe ser al menos 1.'
    if (p.status !== 'Disponible') return 'Ese producto no está disponible para la venta.'
    if (qty > p.stock) return `Solo hay ${p.stock} unidades en stock.`
    const total = p.price * qty
    const number = Math.max(...orders.map((o) => Number(o.id.replace(/\D/g, '')) || 0), 0) + 1
    const time = new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })
    confirmar(productsRef.current.map((x) => x.id === p.id ? { ...x, stock: x.stock - qty, sold: x.sold + qty, status: x.stock - qty === 0 ? 'Agotado' : x.status } : x))
    setOrders((cur) => [{ id: `ORD-${String(number).padStart(4, '0')}`, when: `Hoy, ${time}`, createdAt: Date.now(), client: client.trim() || 'Cliente mostrador', tier: 'Venta Mostrador', items: p.name, extra: `${qty} ${qty === 1 ? 'unidad' : 'unidades'}`, status: 'Entregado', total, local: true }, ...cur])
    setModal(null)
    announce(`Venta registrada: ${qty} × ${p.name} (Bs ${total.toFixed(2)}).`)
    return null
  }

  const value: InventoryContextValue = {
    products, filtered, query, setQuery, filter, totalUnits, inventoryValue,
    setFilter,
    cycleFilter: () => setFilter((f) => { const all = ['Todos', ...categories]; return all[(all.indexOf(f) + 1) % all.length] }),
    categories, hiddenSkus, setVisibility, bulk, bulkAdjust, setStock,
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
    exportFile: (type) => { exportInventory(products, type).then(() => announce(`Inventario exportado como ${type.toUpperCase()}`)).catch(() => announce('No se pudo exportar el inventario.')) },
    importFile, approveImport, handlePhoto, approvePhoto,
    orders, advisories, addAdvisory, salesMonth, advanceOrder, setOrderStatus, registerSale,
  }

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>
}
