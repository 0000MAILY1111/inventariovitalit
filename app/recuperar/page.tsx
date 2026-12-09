import type { Metadata } from 'next'
import RecuperarPage from '@/paginas/recuperar-page'

export const metadata: Metadata = { title: 'Recuperar contraseña' }

export default function Page() {
  return <RecuperarPage />
}
