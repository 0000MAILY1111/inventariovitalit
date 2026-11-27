import type { Metadata } from 'next'
import { AppShell } from '@/layout/app-shell'
import { verifyAdmin } from '@/lib/session'

export const metadata: Metadata = { title: 'Panel Distribuidor', robots: { index: false, follow: false } }

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await verifyAdmin()
  return <AppShell>{children}</AppShell>
}
