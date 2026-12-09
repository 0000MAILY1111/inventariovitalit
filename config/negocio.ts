export const STOCK_THRESHOLD = 5

export type OrderStatus = 'Entregado' | 'En Proceso' | 'Pendiente'

export type Order = {
  id: string
  when: string
  createdAt: number
  client: string
  tier: string
  items: string
  extra?: string
  status: OrderStatus
  total: number
  local?: boolean
}

export const ORDER_STATUSES: OrderStatus[] = ['Pendiente', 'En Proceso', 'Entregado']

export type Advisory = { id: number; name: string; time: string; topic: string; mode: 'chat' | 'video' | 'presencial' }

export type TrendRange = '7 días' | 'Este mes' | 'Trimestre'
