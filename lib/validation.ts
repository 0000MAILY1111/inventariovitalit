import { z } from 'zod'
import { CIUDADES } from '@/config/ciudades'
import { MAX_MONEY, MAX_STOCK } from '@/helpers/inventory'

export const registroSchema = z.object({
  name: z.string().trim().min(1, 'Ingresa tu nombre y apellidos.').max(80),
  apellidos: z.string().trim().min(1, 'Ingresa tu nombre y apellidos.').max(80),
  celular: z.string().regex(/^\+591[67]\d{7}$/, 'Ingresa un celular boliviano válido.'),
  ciudad: z.enum(CIUDADES, { error: 'Selecciona una ciudad válida.' }),
  direccion: z.string().trim().max(200).optional(),
  codigoPatrocinador: z.string().trim().max(40).optional(),
  aceptoTerminos: z.literal(true, { error: 'Debes aceptar los Términos y la Política de Privacidad.' }),
})

const itemInventarioSchema = z.object({
  sku: z.string().trim().min(1, 'Falta el SKU.').max(60, 'El SKU es demasiado largo.'),
  nombre: z.string().trim().min(1, 'Falta el nombre del producto.').max(200, 'El nombre es demasiado largo.'),
  stock: z.number({ error: 'El stock debe ser un número.' }).int('El stock debe ser un número entero.').min(0, 'El stock no puede ser negativo.').max(MAX_STOCK, 'El stock es demasiado grande.'),
  costo: z.number({ error: 'El costo debe ser un número.' }).min(0, 'El costo no puede ser negativo.').max(MAX_MONEY, 'El costo es demasiado grande.'),
  precio: z.number({ error: 'El precio debe ser un número.' }).min(0, 'El precio no puede ser negativo.').max(MAX_MONEY, 'El precio es demasiado grande.'),
  categoria: z.string().trim().max(100).optional(),
  origen: z.enum(['catalog', 'local']).optional(),
})

export const inventarioSchema = z.array(itemInventarioSchema).min(1, 'No hay productos para guardar.').max(500, 'Máximo 500 productos por solicitud.')
