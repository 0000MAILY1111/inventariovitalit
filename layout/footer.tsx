'use client'

import { useCatalog } from '@/hooks/use-catalog'

export function Footer() {
  const { items, error, loading, updatedAt } = useCatalog()
  const ok = !error && items.length > 0
  return <footer className="mt-10 flex flex-col gap-2 border-t border-[#e3ebe5] pt-4 text-[11px] text-[#6b7f70] md:flex-row md:items-center md:justify-between">
    <span>© 2026 Vitalife Nutrición Independiente. Todos los derechos reservados.</span>
    <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <span className="flex items-center gap-1.5"><i className={`size-2 rounded-full ${ok ? 'bg-hbl' : loading ? 'animate-pulse bg-[#b4c3b8]' : 'bg-orange-400'}`} /> {ok ? 'Catálogo oficial sincronizado' : loading ? 'Sincronizando catálogo…' : 'Catálogo sin conexión'}</span>
      {updatedAt && <span>Última lectura: {new Date(updatedAt).toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })}</span>}
      <span>Datos de pedidos y clientes: demostración</span>
    </span>
  </footer>
}
