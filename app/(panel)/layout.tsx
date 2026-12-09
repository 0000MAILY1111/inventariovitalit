import type { Metadata } from 'next'
import { AppShell } from '@/layout/app-shell'
import { Auth } from '@/lib/auth-guard'

export const metadata: Metadata = { title: 'Panel Distribuidor', robots: { index: false, follow: false } }

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await Auth('admin').verify()
  return <AppShell>{children}</AppShell>
}
