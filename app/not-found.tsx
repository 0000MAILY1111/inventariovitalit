import type { Metadata } from 'next'
import NoEncontradaPage from '@/paginas/no-encontrada-page'

export const metadata: Metadata = { title: 'Página no encontrada', robots: { index: false, follow: false } }

export default function NotFound() {
  return <NoEncontradaPage />
}
