import type { Product, ProductStatus } from '@/config/products'

export const MAX_STOCK = 1_000_000
export const MAX_MONEY = 10_000_000
export const MIN_COST_PCT = -100
export const MAX_COST_PCT = 1000

export type ItemInventario = { sku: string; nombre: string; stock: number; costo: number; precio: number; categoria?: string; origen?: 'catalog' | 'local' }

export type Resultado<T> = { ok: true; value: T } | { ok: false; error: string }

const fallo = (error: string): { ok: false; error: string } => ({ ok: false, error })

const aNumero = (raw: unknown) => {
  if (typeof raw === 'number') return raw
  if (typeof raw !== 'string' || raw.trim() === '') return Number.NaN
  return Number(raw.trim())
}

export function parseCantidad(raw: unknown): Resultado<number> {
  if (raw === null || raw === undefined || (typeof raw === 'string' && raw.trim() === '')) return fallo('Ingresa una cantidad.')
  const n = aNumero(raw)
  if (!Number.isFinite(n)) return fallo('La cantidad debe ser un número.')
  if (n < 0) return fallo('La cantidad no puede ser negativa.')
  if (!Number.isInteger(n)) return fallo('La cantidad debe ser un número entero.')
  if (n > MAX_STOCK) return fallo(`La cantidad máxima es ${MAX_STOCK.toLocaleString('en-US')}.`)
  return { ok: true, value: n }
}

export function parseMonto(raw: unknown, etiqueta = 'El monto'): Resultado<number> {
  if (raw === null || raw === undefined || (typeof raw === 'string' && raw.trim() === '')) return fallo(`${etiqueta} es obligatorio.`)
  const n = aNumero(raw)
  if (!Number.isFinite(n)) return fallo(`${etiqueta} debe ser un número.`)
  if (n < 0) return fallo(`${etiqueta} no puede ser negativo.`)
  if (n > MAX_MONEY) return fallo(`${etiqueta} no puede superar ${MAX_MONEY.toLocaleString('en-US')}.`)
  return { ok: true, value: Math.round(n * 100) / 100 }
}

export const estadoTrasStock = (estado: ProductStatus, stock: number): ProductStatus =>
  estado === 'No disponible en Bolivia' ? estado : stock === 0 ? 'Agotado' : 'Disponible'

export function fijarStock(products: Product[], id: number, cantidad: number): Product[] {
  return products.map((p) => p.id === id ? { ...p, stock: cantidad, status: estadoTrasStock(p.status, cantidad) } : p)
}

export function ajustarStock(products: Product[], ids: number[], delta: unknown): Resultado<Product[]> {
  const n = aNumero(delta)
  if (!Number.isFinite(n) || !Number.isInteger(n)) return fallo('El ajuste debe ser un número entero.')
  if (n === 0) return fallo('Ingresa un ajuste distinto de 0.')
  if (Math.abs(n) > MAX_STOCK) return fallo(`El ajuste máximo es ${MAX_STOCK.toLocaleString('en-US')}.`)

  const afectados = products.filter((p) => ids.includes(p.id))
  const negativos = afectados.filter((p) => p.stock + n < 0)
  if (negativos.length) {
    const ejemplo = negativos[0]
    return fallo(`El stock no puede quedar negativo: "${ejemplo.name}" tiene ${ejemplo.stock} y se restarían ${Math.abs(n)}${negativos.length > 1 ? ` (y ${negativos.length - 1} más)` : ''}.`)
  }
  const excedidos = afectados.filter((p) => p.stock + n > MAX_STOCK)
  if (excedidos.length) return fallo(`El stock no puede superar ${MAX_STOCK.toLocaleString('en-US')} unidades.`)

  return { ok: true, value: products.map((p) => ids.includes(p.id) ? { ...p, stock: p.stock + n, status: estadoTrasStock(p.status, p.stock + n) } : p) }
}

export function ajustarCosto(products: Product[], ids: number[], porcentaje: unknown): Resultado<Product[]> {
  const n = aNumero(porcentaje)
  if (!Number.isFinite(n)) return fallo('El porcentaje debe ser un número.')
  if (n === 0) return fallo('Ingresa un porcentaje distinto de 0.')
  if (n < MIN_COST_PCT) return fallo('El costo no puede bajar más de 100%: quedaría negativo.')
  if (n > MAX_COST_PCT) return fallo(`El aumento máximo es ${MAX_COST_PCT}%.`)

  return { ok: true, value: products.map((p) => ids.includes(p.id) ? { ...p, cost: Math.round(p.cost * (1 + n / 100) * 100) / 100 } : p) }
}
