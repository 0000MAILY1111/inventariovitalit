import { describe, expect, it } from 'vitest'
import { ArchivoInvalidoError, MAX_IMPORT_BYTES, parseInventoryFile } from './spreadsheet'

const archivo = (contenido: string | Uint8Array, nombre: string) => new File([contenido as BlobPart], nombre)

describe('parseInventoryFile', () => {
  it('lee un CSV válido', async () => {
    const filas = await parseInventoryFile(archivo('Producto,SKU,Existencias\nBatido Vainilla,H001,12\n', 'inventario.csv'))

    expect(filas).toHaveLength(1)
    expect(filas[0]).toMatchObject({ name: 'Batido Vainilla', sku: 'H001', stock: 12 })
  })

  it('ignora filas sin nombre', async () => {
    const filas = await parseInventoryFile(archivo('Producto,SKU,Existencias\n,H001,5\nTé,H002,3\n', 'inventario.csv'))

    expect(filas.map((f) => f.name)).toEqual(['Té'])
  })

  it.each(['virus.exe', 'script.js', 'foto.png', 'documento.pdf', 'sin-extension'])('rechaza el archivo %s', async (nombre) => {
    await expect(parseInventoryFile(archivo('x', nombre))).rejects.toBeInstanceOf(ArchivoInvalidoError)
  })

  it('rechaza archivos de más de 5 MB', async () => {
    const grande = archivo(new Uint8Array(MAX_IMPORT_BYTES + 1), 'grande.xlsx')

    await expect(parseInventoryFile(grande)).rejects.toThrow('máximo 5 MB')
  })

  it('acepta mayúsculas en la extensión', async () => {
    const filas = await parseInventoryFile(archivo('Producto,Existencias\nTé,3\n', 'INVENTARIO.CSV'))

    expect(filas).toHaveLength(1)
  })

  it('rechaza el archivo si una fila tiene cantidad negativa e indica la fila', async () => {
    const csv = 'Producto,SKU,Existencias\nBatido,H1,5\nTé,H2,-3\n'

    await expect(parseInventoryFile(archivo(csv, 'inventario.csv'))).rejects.toThrow('Fila 3 (Té): La cantidad no puede ser negativa.')
  })

  it('rechaza cantidades con decimales o texto', async () => {
    await expect(parseInventoryFile(archivo('Producto,Existencias\nBatido,2.5\n', 'a.csv'))).rejects.toThrow('número entero')
    await expect(parseInventoryFile(archivo('Producto,Existencias\nBatido,muchas\n', 'b.csv'))).rejects.toThrow('debe ser un número')
  })

  it('rechaza precios negativos', async () => {
    const csv = 'Producto,Existencias,Precio de compra (Bs)\nBatido,5,-10\n'

    await expect(parseInventoryFile(archivo(csv, 'precios.csv'))).rejects.toThrow('no puede ser negativo')
  })

  it('acepta cantidad 0', async () => {
    const filas = await parseInventoryFile(archivo('Producto,Existencias\nBatido,0\n', 'cero.csv'))

    expect(filas[0].stock).toBe(0)
  })

  it('limita la cantidad de filas que se leen', async () => {
    const csv = 'Producto,Existencias\n' + Array.from({ length: 6000 }, (_, i) => `P${i},1`).join('\n')

    const filas = await parseInventoryFile(archivo(csv, 'enorme.csv'))

    expect(filas.length).toBeLessThanOrEqual(5000)
  })
})
