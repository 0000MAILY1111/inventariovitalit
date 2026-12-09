import { describe, expect, it } from 'vitest'
import type { Order } from '@/config/negocio'
import { hayVentas, serieDeVentas, totalDelMes } from './ventas'

const AHORA = Date.parse('2026-12-09T15:00:00Z')
const pedido = (iso: string, total: number): Order => ({ id: iso, when: '', createdAt: Date.parse(iso), client: 'X', tier: 'Venta Mostrador', items: 'P', status: 'Entregado', total })

describe('totalDelMes', () => {
  it('suma solo los pedidos del mes actual', () => {
    const pedidos = [pedido('2026-12-01T15:00:00Z', 100), pedido('2026-12-09T10:00:00Z', 50), pedido('2026-11-30T15:00:00Z', 999)]

    expect(totalDelMes(pedidos, AHORA)).toBe(150)
  })

  it('es 0 sin pedidos', () => {
    expect(totalDelMes([], AHORA)).toBe(0)
  })

  it('usa la hora de Bolivia para decidir el mes', () => {
    const finDeMes = pedido('2026-12-01T02:00:00Z', 70)

    expect(totalDelMes([finDeMes], AHORA)).toBe(0)
  })
})

describe('serieDeVentas — 7 días', () => {
  it('devuelve 7 días terminando hoy, con ceros donde no hubo ventas', () => {
    const serie = serieDeVentas([pedido('2026-12-09T14:00:00Z', 80), pedido('2026-12-07T14:00:00Z', 20)], '7 días', AHORA)

    expect(serie.labels).toHaveLength(7)
    expect(serie.revenue).toEqual([0, 0, 0, 0, 20, 0, 80])
    expect(serie.labels[6]).toBe('Mié')
  })

  it('ignora pedidos de hace más de una semana', () => {
    const serie = serieDeVentas([pedido('2026-11-20T14:00:00Z', 500)], '7 días', AHORA)

    expect(serie.revenue.every((v) => v === 0)).toBe(true)
  })
})

describe('serieDeVentas — Este mes', () => {
  it('agrupa por semanas hasta la actual', () => {
    const serie = serieDeVentas([pedido('2026-12-02T14:00:00Z', 10), pedido('2026-12-09T14:00:00Z', 30), pedido('2026-12-05T14:00:00Z', 5)], 'Este mes', AHORA)

    expect(serie.labels).toEqual(['Sem 1', 'Sem 2'])
    expect(serie.revenue).toEqual([15, 30])
  })
})

describe('serieDeVentas — Trimestre', () => {
  it('muestra los últimos 3 meses', () => {
    const serie = serieDeVentas([pedido('2026-10-15T14:00:00Z', 40), pedido('2026-12-09T14:00:00Z', 60)], 'Trimestre', AHORA)

    expect(serie.labels).toEqual(['Oct', 'Nov', 'Dic'])
    expect(serie.revenue).toEqual([40, 0, 60])
  })

  it('cruza el cambio de año', () => {
    const enero = Date.parse('2027-01-10T15:00:00Z')

    expect(serieDeVentas([], 'Trimestre', enero).labels).toEqual(['Nov', 'Dic', 'Ene'])
  })
})

describe('hayVentas', () => {
  it('es falso si todo es 0 y verdadero si hay algo', () => {
    expect(hayVentas({ labels: ['a'], revenue: [0, 0] })).toBe(false)
    expect(hayVentas({ labels: ['a'], revenue: [0, 5] })).toBe(true)
  })
})
