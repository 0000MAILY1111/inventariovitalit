import { hashPassword } from 'better-auth/crypto'

const MENSAJE_CONTRASENA = 'La contraseña debe tener entre 8 y 128 caracteres, con letras y números.'
const contrasenaValida = (p) => p.length >= 8 && p.length <= 128 && /[a-zA-Z]/.test(p) && /\d/.test(p)

function preguntarOculto(texto) {
  return new Promise((resolve) => {
    const stdin = process.stdin
    if (!stdin.isTTY) {
      console.error('Este script necesita una terminal interactiva para pedir la contraseña.')
      process.exit(1)
    }
    process.stdout.write(texto)
    stdin.setRawMode(true)
    stdin.resume()
    stdin.setEncoding('utf8')
    let valor = ''
    const alTeclear = (teclas) => {
      for (const tecla of teclas) {
        if (tecla === '\r' || tecla === '\n') {
          stdin.setRawMode(false)
          stdin.pause()
          stdin.off('data', alTeclear)
          process.stdout.write('\n')
          return resolve(valor)
        }
        if (tecla === '\u0003') process.exit(130)
        if (tecla === '\u007f' || tecla === '\b') valor = valor.slice(0, -1)
        else valor += tecla
      }
    }
    stdin.on('data', alTeclear)
  })
}

const nueva = process.env.NEW_PASSWORD ?? await preguntarOculto('Nueva contraseña: ')
if (!contrasenaValida(nueva)) {
  console.error(MENSAJE_CONTRASENA)
  process.exit(1)
}
if (!process.env.NEW_PASSWORD && nueva !== await preguntarOculto('Repite la contraseña: ')) {
  console.error('Las contraseñas no coinciden.')
  process.exit(1)
}

console.log(await hashPassword(nueva))
