import { describe, expect, it } from 'vitest'
import { registroSchema } from './validation'

const valido = { name: 'Mariana Flores', apellidos: 'Flores', celular: '+59171234567', ciudad: 'La Paz', aceptoTerminos: true }

describe('registroSchema', () => {
  it('acepta un registro completo', () => {
    const result = registroSchema.safeParse({ ...valido, direccion: 'Av. Arce 123', codigoPatrocinador: 'BOL-948201' })

    expect(result.success).toBe(true)
  })

  it('acepta un registro sin dirección ni patrocinador', () => {
    expect(registroSchema.safeParse(valido).success).toBe(true)
  })

  it.each(['123', '+59151234567', '71234567', '+5917123456', '+591712345678'])('rechaza el celular %s', (celular) => {
    const result = registroSchema.safeParse({ ...valido, celular })

    expect(result.success).toBe(false)
  })

  it('rechaza una ciudad que no está en la lista', () => {
    const result = registroSchema.safeParse({ ...valido, ciudad: 'Marte' })

    expect(result.success).toBe(false)
  })

  it.each([false, 'true', undefined])('rechaza aceptoTerminos = %s', (aceptoTerminos) => {
    const result = registroSchema.safeParse({ ...valido, aceptoTerminos })

    expect(result.success).toBe(false)
  })

  it('rechaza nombre o apellidos vacíos', () => {
    expect(registroSchema.safeParse({ ...valido, name: '   ' }).success).toBe(false)
    expect(registroSchema.safeParse({ ...valido, apellidos: '' }).success).toBe(false)
  })

  it('rechaza un objeto en lugar de texto (inyección NoSQL)', () => {
    expect(registroSchema.safeParse({ ...valido, direccion: { $ne: null } }).success).toBe(false)
    expect(registroSchema.safeParse({ ...valido, codigoPatrocinador: { $gt: '' } }).success).toBe(false)
    expect(registroSchema.safeParse({ ...valido, celular: { $ne: null } }).success).toBe(false)
  })

  it('devuelve un mensaje claro en español', () => {
    const result = registroSchema.safeParse({ ...valido, ciudad: 'Marte' })

    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0].message).toBe('Selecciona una ciudad válida.')
  })
})
