import type { Order, TrendRange } from '@/config/negocio'
import { enBolivia } from './format'

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const MS_DIA = 24 * 60 * 60 * 1000

export type SerieVentas = { labels: string[]; revenue: number[] }

const partes = (ms: number) => {
  const d = enBolivia(new Date(ms).toISOString())
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), dow: d.getUTCDay() }
}

const sumar = (orders: Order[], coincide: (p: ReturnType<typeof partes>) => boolean) =>
  orders.reduce((n, o) => (coincide(partes(o.createdAt)) ? n + o.total : n), 0)

export function totalDelMes(orders: Order[], ahora = Date.now()) {
  const hoy = partes(ahora)
  return sumar(orders, (p) => p.y === hoy.y && p.m === hoy.m)
}

export function serieDeVentas(orders: Order[], rango: TrendRange, ahora = Date.now()): SerieVentas {
  const hoy = partes(ahora)

  if (rango === '7 días') {
    const dias = Array.from({ length: 7 }, (_, i) => partes(ahora - (6 - i) * MS_DIA))
    return { labels: dias.map((p) => DIAS[p.dow]), revenue: dias.map((dia) => sumar(orders, (p) => p.y === dia.y && p.m === dia.m && p.d === dia.d)) }
  }

  if (rango === 'Este mes') {
    const semanas = Math.min(5, Math.ceil(hoy.d / 7))
    const revenue = Array.from({ length: semanas }, (_, i) => sumar(orders, (p) => p.y === hoy.y && p.m === hoy.m && Math.min(5, Math.ceil(p.d / 7)) === i + 1))
    return { labels: revenue.map((_, i) => `Sem ${i + 1}`), revenue }
  }

  const meses = [2, 1, 0].map((atras) => {
    const total = hoy.y * 12 + hoy.m - atras
    return { y: Math.floor(total / 12), m: total % 12 }
  })
  return { labels: meses.map((x) => MESES[x.m]), revenue: meses.map((mes) => sumar(orders, (p) => p.y === mes.y && p.m === mes.m)) }
}

export const hayVentas = (serie: SerieVentas) => serie.revenue.some((v) => v > 0)
