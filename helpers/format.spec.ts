import { describe, expect, it } from 'vitest'
import { money, statusClass } from './format'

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
