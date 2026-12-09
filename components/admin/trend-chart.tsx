'use client'

import type { SerieVentas } from '@/helpers/ventas'

const W = 600, H = 400, PAD_T = 14, PAD_B = 34, PAD_X = 12

export function TrendChart({ labels, revenue }: SerieVentas) {
  const n = labels.length
  const innerH = H - PAD_T - PAD_B
  const slot = (W - PAD_X * 2) / n
  const barW = Math.min(44, slot * 0.55)
  const max = Math.max(...revenue, 1) * 1.12
  const cx = (i: number) => PAD_X + slot * i + slot / 2
  const y = (v: number) => PAD_T + innerH - (v / max) * innerH
  const current = n - 1
  const summary = labels.map((l, i) => `${l}: Bs ${revenue[i]}`).join('; ')

  return <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Ventas por período. ${summary}`} className="h-auto w-full">
    {[0, 1, 2].map((i) => <line key={i} x1={PAD_X} x2={W - PAD_X} y1={PAD_T + (innerH / 2) * i} y2={PAD_T + (innerH / 2) * i} stroke="#e3ebe5" strokeDasharray="4 5" />)}
    {revenue.map((v, i) => <rect key={i} x={cx(i) - barW / 2} y={y(v)} width={barW} height={Math.max(PAD_T + innerH - y(v), v > 0 ? 3 : 0)} rx={6} fill={i === current ? '#266431' : '#cfe0d3'} />)}
    {labels.map((l, i) => <text key={`${l}-${i}`} x={cx(i)} y={H - 10} textAnchor="middle" fontSize={11} fill={i === current ? '#143a1c' : '#6b7f70'} fontWeight={i === current ? 700 : 400}>{l}</text>)}
  </svg>
}
