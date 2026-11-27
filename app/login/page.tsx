import type { Metadata } from 'next'
import LoginPage from '@/paginas/login-page'

export const metadata: Metadata = { title: 'Iniciar sesión' }

export default function Page() {
  return <LoginPage />
}
