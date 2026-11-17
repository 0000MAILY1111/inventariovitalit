import { Suspense } from 'react'
import TiendaPage from '@/paginas/tienda-page'

export default function Page() {
  // useSearchParams (categoría desde el pie de página) requiere un límite Suspense.
  return <Suspense fallback={null}><TiendaPage /></Suspense>
}
