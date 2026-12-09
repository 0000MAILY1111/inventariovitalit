const cargarXlsx = () => import('xlsx')

import { parseCantidad, parseMonto } from './inventory'
import type { Order } from '@/config/negocio'
import type { Product } from '@/config/products'

export type ImportRow = Pick<Product, 'name' | 'category' | 'sku' | 'stock' | 'cost' | 'price'>

export async function exportInventory(products: Product[], type: 'xlsx' | 'ods' | 'csv') {
  const XLSX = await cargarXlsx()
  const rows = products.map(({ name, category, sku, stock, cost, price, status }) => ({
    Producto: name, Categoría: category, SKU: sku, Existencias: stock,
    'Precio de compra (Bs)': cost, 'Precio de venta (Bs)': price, Estado: status,
  }))
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(rows), 'Inventario')
  XLSX.writeFile(book, `inventario-verde.${type}`, { bookType: type })
}

export const MAX_IMPORT_BYTES = 5 * 1024 * 1024
export const MAX_IMPORT_ROWS = 5000
const IMPORT_EXTENSIONS = ['xlsx', 'xls', 'ods', 'csv']

export class ArchivoInvalidoError extends Error {}

export async function parseInventoryFile(file: File): Promise<ImportRow[]> {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!IMPORT_EXTENSIONS.includes(extension)) throw new ArchivoInvalidoError('Solo se aceptan archivos .xlsx, .xls, .ods o .csv.')
  if (file.size > MAX_IMPORT_BYTES) throw new ArchivoInvalidoError('El archivo es demasiado grande (máximo 5 MB).')
  const XLSX = await cargarXlsx()
  const workbook = extension === 'csv'
    ? XLSX.read(await file.text(), { type: 'string', sheetRows: MAX_IMPORT_ROWS + 1 })
    : XLSX.read(await file.arrayBuffer(), { type: 'array', sheetRows: MAX_IMPORT_ROWS + 1 })
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[workbook.SheetNames[0]])
  const resultado: ImportRow[] = []
  rows.forEach((row, index) => {
    const name = String(row.Producto ?? row.producto ?? row.name ?? row.Nombre ?? '').trim()
    if (!name) return
    const fila = index + 2
    const stock = parseCantidad(row.Existencias ?? row.stock ?? row.Cantidad ?? 0)
    if (!stock.ok) throw new ArchivoInvalidoError(`Fila ${fila} (${name}): ${stock.error}`)
    const cost = parseMonto(row['Precio de compra (Bs)'] ?? row.cost ?? 0, 'El precio de compra')
    if (!cost.ok) throw new ArchivoInvalidoError(`Fila ${fila} (${name}): ${cost.error}`)
    const price = parseMonto(row['Precio de venta (Bs)'] ?? row.price ?? 0, 'El precio de venta')
    if (!price.ok) throw new ArchivoInvalidoError(`Fila ${fila} (${name}): ${price.error}`)
    resultado.push({
      name,
      category: String(row.Categoría ?? row.Categoria ?? row.category ?? 'Control de Peso'),
      sku: String(row.SKU ?? row.sku ?? `IMP-${Math.random().toString(36).slice(2, 7).toUpperCase()}`),
      stock: stock.value,
      cost: cost.value,
      price: price.value,
    })
  })
  return resultado
}

export async function exportOrders(orders: Order[]) {
  const XLSX = await cargarXlsx()
  const rows = orders.map((o) => ({ Orden: o.id, Fecha: o.when, Cliente: o.client, Nivel: o.tier, Productos: [o.items, o.extra].filter(Boolean).join(' '), Estado: o.status, 'Total (Bs)': o.total }))
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(rows), 'Pedidos')
  XLSX.writeFile(book, 'reporte-pedidos-pv.xlsx')
}
