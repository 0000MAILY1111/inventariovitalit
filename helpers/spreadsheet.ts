import * as XLSX from 'xlsx'
import type { Order } from '@/config/demo-admin'
import type { Product } from '@/config/products'

export type ImportRow = Pick<Product, 'name' | 'category' | 'sku' | 'stock' | 'cost' | 'price'>

export function exportInventory(products: Product[], type: 'xlsx' | 'ods' | 'csv') {
  const rows = products.map(({ name, category, sku, stock, cost, price, status }) => ({
    Producto: name, Categoría: category, SKU: sku, Existencias: stock,
    'Precio de compra (Bs)': cost, 'Precio de venta (Bs)': price, Estado: status,
  }))
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(rows), 'Inventario')
  XLSX.writeFile(book, `inventario-verde.${type}`, { bookType: type })
}

export async function parseInventoryFile(file: File): Promise<ImportRow[]> {
  const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' })
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[workbook.SheetNames[0]])
  return rows.map((row) => ({
    name: String(row.Producto ?? row.producto ?? row.name ?? row.Nombre ?? '').trim(),
    category: String(row.Categoría ?? row.Categoria ?? row.category ?? 'Control de Peso'),
    sku: String(row.SKU ?? row.sku ?? `IMP-${Math.random().toString(36).slice(2, 7).toUpperCase()}`),
    stock: Number(row.Existencias ?? row.stock ?? row.Cantidad ?? 0),
    cost: Number(row['Precio de compra (Bs)'] ?? row.cost ?? 0),
    price: Number(row['Precio de venta (Bs)'] ?? row.price ?? 0),
  })).filter((row) => row.name && Number.isFinite(row.stock))
}

export function exportOrders(orders: Order[]) {
  const rows = orders.map((o) => ({ Orden: o.id, Fecha: o.when, Cliente: o.client, Nivel: o.tier, Productos: [o.items, o.extra].filter(Boolean).join(' '), Estado: o.status, PV: o.pv, 'Total (Bs)': o.total }))
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(rows), 'Pedidos')
  XLSX.writeFile(book, 'reporte-pedidos-pv.xlsx')
}
