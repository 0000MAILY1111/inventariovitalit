import { describe, expect, it } from 'vitest'
import { fechaHora, fechaLarga, money, statusClass } from './format'

describe('money', () => {
  it('da formato Bs con miles y dos decimales', () => {
    expect(money(48250)).toBe('Bs 48,250.00')
  })

  it('completa los decimales', () => {
    expect(money(7.5)).toBe('Bs 7.50')
  })

  it('formatea el cero', () => {
    expect(money(0)).toBe('Bs 0.00')
  })

  it('redondea a dos decimales', () => {
    expect(money(10.456)).toBe('Bs 10.46')
  })
})

describe('statusClass', () => {
  it.each([['Disponible', 'ok'], ['Agotado', 'out'], ['Oculto', 'off']])('%s -> %s', (status, esperado) => {
    expect(statusClass(status)).toBe(esperado)
  })
})

describe('fechaLarga', () => {
  it('muestra la fecha en hora de Bolivia', () => {
    expect(fechaLarga('2026-12-09T06:50:38.016Z')).toBe('09 de diciembre de 2026')
  })

  it('usa el día anterior cuando en Bolivia todavía no cambia de día', () => {
    expect(fechaLarga('2026-12-09T02:30:00.000Z')).toBe('08 de diciembre de 2026')
  })

  it('cubre el cambio de año', () => {
    expect(fechaLarga('2027-01-01T03:00:00.000Z')).toBe('31 de diciembre de 2026')
  })
})

describe('fechaHora', () => {
  it('muestra día, mes abreviado y hora de 24 horas en Bolivia', () => {
    expect(fechaHora('2026-12-09T06:50:38.016Z')).toBe('09 dic, 02:50')
  })

  it('completa con ceros', () => {
    expect(fechaHora('2026-03-05T13:07:00.000Z')).toBe('05 mar, 09:07')
  })

  it('es idéntica sin importar la zona horaria del equipo', () => {
    const original = process.env.TZ
    process.env.TZ = 'Asia/Tokyo'
    const enTokio = fechaHora('2026-12-09T06:50:38.016Z')
    process.env.TZ = 'America/New_York'
    const enNuevaYork = fechaHora('2026-12-09T06:50:38.016Z')
    process.env.TZ = original

    expect(enTokio).toBe(enNuevaYork)
  })
})
