import type { Metadata } from 'next'
import AcercaPage from '@/paginas/acerca-page'

export const metadata: Metadata = { title: 'Acerca de la marca' }

export default function Page() {
  return <AcercaPage />
}
