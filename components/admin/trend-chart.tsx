'use client'

import { TREND, type TrendRange } from '@/config/demo-admin'

const W = 600, H = 470, PAD_T = 14, PAD_B = 34, PAD_X = 12

/** Barras = Puntos de Volumen, línea = Ingresos (Bs). Cada serie usa su propia escala. */
export function TrendChart({ range }: { range: TrendRange }) {
  const { labels, revenue, pv } = TREND[range]
  const n = labels.length
  const innerH = H - PAD_T - PAD_B
  const slot = (W - PAD_X * 2) / n
  const barW = Math.min(34, slot * 0.5)
  const maxPv = Math.max(...pv) * 1.12
  const maxRev = Math.max(...revenue) * 1.12
  const cx = (i: number) => PAD_X + slot * i + slot / 2
  const yPv = (v: number) => PAD_T + innerH - (v / maxPv) * innerH
  const yRev = (v: number) => PAD_T + innerH - (v / maxRev) * innerH
  const current = range === 'Este mes' ? 3 : n - 1
  const path = revenue.map((v, i) => `${i ? 'L' : 'M'}${cx(i).toFixed(1)} ${yRev(v).toFixed(1)}`).join(' ')
  const summary = labels.map((l, i) => `${l}: Bs ${revenue[i]} y ${pv[i]} PV`).join('; ')

  return <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Tendencia de rendimiento comercial. ${summary}`} className="h-auto w-full">
    {[0, 1, 2].map((i) => <line key={i} x1={PAD_X} x2={W - PAD_X} y1={PAD_T + (innerH / 2) * i} y2={PAD_T + (innerH / 2) * i} stroke="#e3ebe5" strokeDasharray="4 5" />)}
    {pv.map((v, i) => <rect key={i} x={cx(i) - barW / 2} y={yPv(v)} width={barW} height={PAD_T + innerH - yPv(v)} rx={6} fill={i === current ? '#266431' : '#cfe0d3'} />)}
    <path d={path} fill="none" stroke="#266431" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    {revenue.map((v, i) => <circle key={i} cx={cx(i)} cy={yRev(v)} r={4.5} fill="#fff" stroke="#266431" strokeWidth={2} />)}
    {labels.map((l, i) => <text key={l} x={cx(i)} y={H - 10} textAnchor="middle" fontSize={11} fill={i === current ? '#143a1c' : '#6b7f70'} fontWeight={i === current ? 700 : 400}>{l}</text>)}
  </svg>
}
