import { describe, expect, it } from 'vitest'
import { contrasenaValida, MENSAJE_CONTRASENA } from './password'

describe('contrasenaValida', () => {
  it.each(['Prueba1234', 'abcdefg1', '12345678a', 'Con espacios 1', 'ñandú2026!'])('acepta %s', (password) => {
    expect(contrasenaValida(password)).toBe(true)
  })

  it.each([['solo letras', 'abcdefgh'], ['solo números', '12345678'], ['muy corta', 'Ab1'], ['siete caracteres', 'Abcde12'], ['vacía', ''], ['solo símbolos', '!!!!!!!!']])('rechaza %s', (_motivo, password) => {
    expect(contrasenaValida(password)).toBe(false)
  })

  it('rechaza contraseñas de más de 128 caracteres', () => {
    expect(contrasenaValida('a1'.repeat(65))).toBe(false)
    expect(contrasenaValida('a1'.repeat(64))).toBe(true)
  })

  it('tiene un mensaje claro para el usuario', () => {
    expect(MENSAJE_CONTRASENA).toContain('letras y números')
  })
})
