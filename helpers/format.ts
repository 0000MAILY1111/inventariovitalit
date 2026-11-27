export const money = (n: number) => `Bs ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const statusClass = (status: string) =>
  status === 'Disponible' ? 'ok' : status === 'Agotado' ? 'out' : 'off'
