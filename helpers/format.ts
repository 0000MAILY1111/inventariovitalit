export const money = (n: number) => `Bs ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const statusClass = (status: string) =>
  status === 'Disponible' ? 'ok' : status === 'Agotado' ? 'out' : 'off'

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const BOLIVIA_UTC_OFFSET_MS = -4 * 60 * 60 * 1000
const dos = (n: number) => String(n).padStart(2, '0')
export const enBolivia = (iso: string) => new Date(new Date(iso).getTime() + BOLIVIA_UTC_OFFSET_MS)

export const fechaLarga = (iso: string) => {
  const d = enBolivia(iso)
  return `${dos(d.getUTCDate())} de ${MESES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`
}

export const fechaHora = (iso: string) => {
  const d = enBolivia(iso)
  return `${dos(d.getUTCDate())} ${MESES[d.getUTCMonth()].slice(0, 3)}, ${dos(d.getUTCHours())}:${dos(d.getUTCMinutes())}`
}
