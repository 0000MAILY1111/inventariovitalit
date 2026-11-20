/**
 * Datos de DEMOSTRACIÓN del panel de administrador (no hay base de datos todavía).
 * Cuando exista backend, estos valores salen de él. Los números base vienen del diseño del panel.
 */
export type OrderStatus = 'Entregado' | 'En Proceso' | 'Pendiente'

export type Order = {
  id: string
  when: string
  client: string
  tier: string
  items: string
  extra?: string
  status: OrderStatus
  pv: number
  total: number
  /** true si se registró en esta sesión (suma a las ventas del mes). */
  local?: boolean
}

export const ORDER_STATUSES: OrderStatus[] = ['Pendiente', 'En Proceso', 'Entregado']

export const initialOrders: Order[] = [
  { id: 'ORD-2841', when: 'Hoy, 10:24 AM', client: 'Valeria Gutiérrez', tier: 'Cliente Preferencial Oro', items: 'Fórmula 1 Batido Chocoavellana', extra: '+ Té Concentrado 100g', status: 'Entregado', pv: 42, total: 660 },
  { id: 'ORD-2840', when: 'Hoy, 09:15 AM', client: 'Rodrigo Camacho', tier: 'Asociado Junior', items: 'Liftoff Lima Limón (Pack x10)', extra: '+ Proteína Personalizada PPP', status: 'En Proceso', pv: 35, total: 520 },
  { id: 'ORD-2839', when: 'Ayer, 05:40 PM', client: 'Mariana Soliz', tier: 'Club de Nutrición Central', items: 'Herbal Aloe Mango Concentrado', extra: '+ Colágeno Beauty Drink', status: 'Pendiente', pv: 51, total: 745 },
  { id: 'ORD-2838', when: 'Ayer, 02:10 PM', client: 'Esteban Morales', tier: 'Cliente Minorista', items: 'Fórmula 1 Cookies & Cream', extra: '1 Unidad (550 g)', status: 'Entregado', pv: 23, total: 320 },
  { id: 'ORD-2837', when: 'Hace 2 días, 11:05 AM', client: 'Camila Rojas', tier: 'Cliente Preferencial', items: 'Té Concentrado de Hierbas 100g', extra: '+ N-R-G Té de Guaraná 60g', status: 'Entregado', pv: 38, total: 625 },
  { id: 'ORD-2836', when: 'Hace 2 días, 09:30 AM', client: 'Diego Paredes', tier: 'Asociado Junior', items: 'Herbalife24 CR7 Drive Acai Berry', status: 'En Proceso', pv: 29, total: 260 },
  { id: 'ORD-2835', when: 'Hace 3 días, 04:50 PM', client: 'Lucía Vargas', tier: 'Cliente Minorista', items: 'Proteína PDM en Polvo Vainilla', status: 'Pendiente', pv: 44, total: 395 },
  { id: 'ORD-2834', when: 'Hace 3 días, 01:20 PM', client: 'Andrés Quiroga', tier: 'Cliente Preferencial Oro', items: 'Fórmula 1 Batido Vainilla', extra: '+ Herbal Aloe Original', status: 'Entregado', pv: 55, total: 770 },
]

/** Cifras base del mes (demostración). Las ventas registradas en la sesión se suman encima. */
export const BASE = {
  salesMonth: 48250,
  salesDeltaPct: 14.2,
  pv: 3450,
  pvGoal: 4000,
  ordersTotal: 184,
  pendingDispatch: 12,
  effectivenessPct: 93.4,
  preferred: 96,
  newThisWeek: 8,
  /** PV estimado por Bs vendido en una venta de mostrador. */
  pvPerBs: 0.13,
}

export const SPARK = [18, 22, 20, 27, 25, 31, 34]

export type TrendRange = '7 días' | 'Este mes' | 'Trimestre'
export const TREND: Record<TrendRange, { labels: string[]; revenue: number[]; pv: number[] }> = {
  '7 días': { labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'], revenue: [1200, 1650, 1400, 2100, 1900, 2600, 2300], pv: [80, 110, 95, 140, 130, 175, 150] },
  'Este mes': { labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4 (Actual)', 'Cierre Mes'], revenue: [9800, 11200, 12600, 14650, 12900], pv: [610, 700, 790, 920, 850] },
  'Trimestre': { labels: ['Mes 1', 'Mes 2', 'Mes 3'], revenue: [36400, 42100, 48250], pv: [2610, 3080, 3450] },
}

export type Advisory = { id: number; name: string; time: string; topic: string; mode: 'chat' | 'video' | 'presencial' }
export const ADVISORIES: Advisory[] = [
  { id: 1, name: 'Carla Navia', time: '11:30 AM', topic: 'Plan Pérdida Grasa', mode: 'chat' },
  { id: 2, name: 'Jorge Méndez', time: '03:00 PM', topic: 'Revisión H24 Masa', mode: 'video' },
  { id: 3, name: 'Lorena Paz', time: '05:15 PM', topic: 'Primera Evaluación', mode: 'presencial' },
]

export type Customer = { name: string; tier: string; orders: number; lastOrder: string; spent: number }
export const CUSTOMERS: Customer[] = [
  { name: 'Valeria Gutiérrez', tier: 'Cliente Preferencial Oro', orders: 14, lastOrder: 'Hoy', spent: 9820 },
  { name: 'Andrés Quiroga', tier: 'Cliente Preferencial Oro', orders: 11, lastOrder: 'Hace 3 días', spent: 7410 },
  { name: 'Mariana Soliz', tier: 'Club de Nutrición Central', orders: 9, lastOrder: 'Ayer', spent: 6205 },
  { name: 'Rodrigo Camacho', tier: 'Asociado Junior', orders: 7, lastOrder: 'Hoy', spent: 4380 },
  { name: 'Camila Rojas', tier: 'Cliente Preferencial', orders: 6, lastOrder: 'Hace 2 días', spent: 3790 },
  { name: 'Diego Paredes', tier: 'Asociado Junior', orders: 4, lastOrder: 'Hace 2 días', spent: 2150 },
  { name: 'Esteban Morales', tier: 'Cliente Minorista', orders: 3, lastOrder: 'Ayer', spent: 1280 },
  { name: 'Lucía Vargas', tier: 'Cliente Minorista', orders: 2, lastOrder: 'Hace 3 días', spent: 790 },
]

export type DistributorLevel = { key: string; slug: string; nav: string; title: string; discount: number; requirement: string }
export const DISTRIBUTOR_LEVELS: DistributorLevel[] = [
  { key: 'independiente', slug: 'distribuidores', nav: 'Distribuidores', title: 'Distribuidor Independiente', discount: 25, requirement: 'Al adquirir el Kit de Registro.' },
  { key: 'consultor', slug: 'consultor-mayor', nav: 'Consultor Mayor', title: 'Consultor Mayor', discount: 35, requirement: 'Acumular 500 Puntos de Volumen (PV) en 1 o 2 meses.' },
  { key: 'constructor', slug: 'constructor-exito', nav: 'Constructor del Éxito', title: 'Constructor del Éxito / Productor Calificado', discount: 42, requirement: 'Realizar un pedido de 1.000 PV (Constructor) o acumular 2.500 PV en 1 a 3 meses (Productor Calificado).' },
  { key: 'supervisor', slug: 'supervisor', nav: 'Supervisor', title: 'Supervisor (Mayorista)', discount: 50, requirement: 'Acumular 4.000 PV en 1 a 12 meses (o métodos de calificación rápida vigentes).' },
]

export type Distributor = { name: string; level: string; pv: number; orders: number; lastOrder: string; spent: number }
export const DISTRIBUTORS: Distributor[] = [
  { name: 'Natalia Arce', level: 'independiente', pv: 120, orders: 3, lastOrder: 'Hoy', spent: 1840 },
  { name: 'Fabián Medina', level: 'independiente', pv: 85, orders: 2, lastOrder: 'Hace 4 días', spent: 1190 },
  { name: 'Paola Ibáñez', level: 'independiente', pv: 210, orders: 4, lastOrder: 'Ayer', spent: 2960 },
  { name: 'Marcelo Terrazas', level: 'consultor', pv: 540, orders: 6, lastOrder: 'Hace 2 días', spent: 5120 },
  { name: 'Silvia Calle', level: 'consultor', pv: 610, orders: 7, lastOrder: 'Hoy', spent: 5870 },
  { name: 'Gonzalo Rivero', level: 'constructor', pv: 1050, orders: 9, lastOrder: 'Ayer', spent: 9340 },
  { name: 'Daniela Suárez', level: 'constructor', pv: 2600, orders: 12, lastOrder: 'Hace 3 días', spent: 18200 },
  { name: 'Héctor Montaño', level: 'supervisor', pv: 4300, orders: 18, lastOrder: 'Hoy', spent: 31450 },
  { name: 'Verónica Salvatierra', level: 'supervisor', pv: 5200, orders: 21, lastOrder: 'Ayer', spent: 38900 },
]

/** Umbral de stock crítico (unidades). */
export const STOCK_THRESHOLD = 5
