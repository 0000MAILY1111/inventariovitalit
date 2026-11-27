import { z } from 'zod'
import { CIUDADES } from '@/config/ciudades'

export const registroSchema = z.object({
  name: z.string().trim().min(1, 'Ingresa tu nombre y apellidos.').max(80),
  apellidos: z.string().trim().min(1, 'Ingresa tu nombre y apellidos.').max(80),
  celular: z.string().regex(/^\+591[67]\d{7}$/, 'Ingresa un celular boliviano válido.'),
  ciudad: z.enum(CIUDADES, { error: 'Selecciona una ciudad válida.' }),
  direccion: z.string().trim().max(200).optional(),
  codigoPatrocinador: z.string().trim().max(40).optional(),
  aceptoTerminos: z.literal(true, { error: 'Debes aceptar los Términos y la Política de Privacidad.' }),
})
