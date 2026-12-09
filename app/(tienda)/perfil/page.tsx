import type { Metadata } from 'next'
import { getPerfil } from '@/lib/data/perfil'
import PerfilPage from '@/paginas/perfil-page'

export const metadata: Metadata = { title: 'Mi perfil', robots: { index: false, follow: false } }

export const dynamic = 'force-dynamic'

export default async function Page() {
  const perfil = await getPerfil()
  return <PerfilPage perfil={perfil} />
}
