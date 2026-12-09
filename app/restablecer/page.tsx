import type { Metadata } from 'next'
import RestablecerPage from '@/paginas/restablecer-page'

export const metadata: Metadata = { title: 'Nueva contraseña', robots: { index: false, follow: false } }

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string; error?: string }> }) {
  const { token, error } = await searchParams
  return <RestablecerPage token={error ? null : token ?? null} />
}
