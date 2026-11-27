import { Suspense } from 'react'
import TiendaPage from '@/paginas/tienda-page'

export default function Page() {
  return <Suspense fallback={null}><TiendaPage /></Suspense>
}
