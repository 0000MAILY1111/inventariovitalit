import type { Metadata } from 'next'
import BienvenidaPage from '@/paginas/bienvenida-page'

export const metadata: Metadata = { title: 'Bienvenido' }

export default function Page() {
  return <BienvenidaPage />
}
