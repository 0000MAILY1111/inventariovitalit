import type { Metadata } from 'next'
import { AppShell } from '@/layout/app-shell'

export const metadata: Metadata = { title: 'Panel Distribuidor', robots: { index: false, follow: false } }

// Layout del administrador. Persiste al navegar entre páginas del panel.
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>
}
