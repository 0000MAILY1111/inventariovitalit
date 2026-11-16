import type { OrderStatus } from '@/config/demo-admin'

export const card = 'rounded-2xl border border-[#e3ebe5] bg-white'

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div><h1 className="text-2xl font-extrabold tracking-tight text-hbl-deep md:text-3xl">{title}</h1>{subtitle && <p className="mt-1 text-sm text-[#6b7f70]">{subtitle}</p>}</div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>
}

const STATUS: Record<OrderStatus, string> = {
  'Entregado': 'bg-hbl-soft text-hbl',
  'En Proceso': 'bg-amber-50 text-amber-700',
  'Pendiente': 'bg-red-50 text-red-600',
}
export function StatusPill({ status }: { status: OrderStatus }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold ${STATUS[status]}`}><i className="size-1.5 rounded-full bg-current" />{status}</span>
}

export const btnPrimary = 'inline-flex items-center justify-center gap-2 rounded-full bg-hbl px-5 py-2.5 text-[13px] font-bold text-white hover:bg-hbl-dark disabled:opacity-50'
export const btnSoft = 'inline-flex items-center justify-center gap-2 rounded-full border border-[#d5e3d9] bg-white px-5 py-2.5 text-[13px] font-semibold text-hbl hover:bg-hbl-soft'

export function initials(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
}
