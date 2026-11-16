'use client'

import { RefreshCw } from 'lucide-react'
import { btnSoft, card, PageHeader } from '@/components/admin/ui'
import { useCatalog } from '@/hooks/use-catalog'
import { useInventory } from '@/hooks/use-inventory'

export default function ConfiguracionPage() {
  const { items, categories, loading, error, updatedAt, reload } = useCatalog()
  const { announce } = useInventory()
  const ok = !error && items.length > 0

  return <>
    <PageHeader title="Configuración" subtitle="Perfil del distribuidor y estado de las fuentes de datos." />
    <div className="grid gap-6 lg:grid-cols-2">
      <section className={`${card} p-6`}>
        <h2 className="text-lg font-bold text-hbl-deep">Perfil</h2>
        <dl className="mt-4 space-y-3 text-sm">
          {[['Nombre', 'Carlos M.'], ['Rol', 'Distribuidor Senior'], ['Negocio', 'Vitalife Nutrición'], ['Mercado', 'Bolivia (BOB)']].map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-[#edf2ee] pb-3 last:border-0"><dt className="text-[#6b7f70]">{k}</dt><dd className="font-semibold text-hbl-deep">{v}</dd></div>)}
        </dl>
        <button onClick={() => announce('La edición de perfil estará disponible pronto.')} className={`${btnSoft} mt-5`}>Editar perfil</button>
      </section>

      <section className={`${card} p-6`}>
        <h2 className="flex items-center gap-2 text-lg font-bold text-hbl-deep"><i className={`size-2.5 rounded-full ${ok ? 'bg-hbl' : loading ? 'animate-pulse bg-[#b4c3b8]' : 'bg-orange-400'}`} /> Catálogo oficial</h2>
        <p className="mt-2 text-xs text-[#6b7f70]">La tienda lee el catálogo público de Herbalife Bolivia y lo guarda 15 minutos para no saturar su servidor.</p>
        <dl className="mt-4 space-y-3 text-sm">
          {[['Estado', ok ? 'Sincronizado' : loading ? 'Sincronizando…' : 'Sin conexión'], ['Productos', String(items.length)], ['Categorías', String(categories.length)], ['Última lectura', updatedAt ? new Date(updatedAt).toLocaleString('es-BO') : '—']].map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-[#edf2ee] pb-3 last:border-0"><dt className="text-[#6b7f70]">{k}</dt><dd className="font-semibold text-hbl-deep">{v}</dd></div>)}
        </dl>
        <button onClick={() => { reload(); announce('Actualizando catálogo…') }} className={`${btnSoft} mt-5`}><RefreshCw size={14} /> Actualizar ahora</button>
      </section>

      <section className={`${card} p-6 lg:col-span-2`}>
        <h2 className="text-lg font-bold text-hbl-deep">Datos de demostración</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#6b7f70]">Pedidos, clientes, asesorías y cifras del mes son de ejemplo y se reinician al recargar la página. El inventario y las ventas de mostrador que registres funcionan durante la sesión. Para guardarlos de forma permanente se necesita conectar una base de datos.</p>
      </section>
    </div>
  </>
}
