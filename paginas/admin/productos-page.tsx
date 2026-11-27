'use client'

import { useAutoAnimate } from '@formkit/auto-animate/react'
import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, CircleAlert, CircleCheck, Download, Eye, Leaf, PackageX, Pencil, Plus, Power, Search, SlidersHorizontal, Tag, TriangleAlert, Upload, Boxes } from 'lucide-react'
import { btnPrimary, btnSoft, card } from '@/components/admin/ui'
import { STOCK_THRESHOLD } from '@/config/demo-admin'
import type { Product } from '@/config/products'
import { money } from '@/helpers/format'
import { useInventory } from '@/hooks/use-inventory'

const SORTS = ['Mayor rotación de ventas', 'Nombre A–Z', 'Precio: menor a mayor', 'Precio: mayor a menor', 'Menor stock'] as const
type Sort = (typeof SORTS)[number]
const STOCK_FILTERS = ['Todos', 'En stock', 'Bajo stock', 'Agotado'] as const
const VIS_FILTERS = ['Todos', 'Publicados', 'Ocultos'] as const
const PAGE_SIZES = [7, 14, 28]
const MAX_STOCK = 60

const stockState = (p: Product) => p.stock === 0 ? 'Agotado' : p.stock <= STOCK_THRESHOLD ? 'Bajo stock' : 'En stock'
const select = 'h-11 rounded-full border-0 bg-[#f2f5f3] px-4 text-[13px] font-semibold text-hbl-deep outline-none'

export default function ProductosPage() {
  const [bodyRef] = useAutoAnimate<HTMLTableSectionElement>()
  const { products, query, setQuery, categories, catalog, openModal, openDetail, openBulk, setVisibility, exportFile, announce } = useInventory()
  const [category, setCategory] = useState('Todas')
  const [stockF, setStockF] = useState<(typeof STOCK_FILTERS)[number]>('Todos')
  const [visF, setVisF] = useState<(typeof VIS_FILTERS)[number]>('Todos')
  const [sort, setSort] = useState<Sort>('Mayor rotación de ventas')
  const [moreFilters, setMoreFilters] = useState(false)
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [pageSize, setPageSize] = useState(7)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<number[]>([])

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const min = minPrice === '' ? -Infinity : Number(minPrice)
    const max = maxPrice === '' ? Infinity : Number(maxPrice)
    const out = products.filter((p) =>
      (!q || p.name.toLowerCase().includes(q) || (p.skus ?? [p.sku]).some((k) => k.toLowerCase().includes(q)) || (p.flavors ?? []).some((f) => f.toLowerCase().includes(q))) &&
      (category === 'Todas' || p.category === category) &&
      (stockF === 'Todos' || stockState(p) === stockF) &&
      (visF === 'Todos' || (visF === 'Publicados') === (p.visible !== false)) &&
      p.price >= min && p.price <= max)
    const cmp: Record<Sort, (a: Product, b: Product) => number> = {
      'Mayor rotación de ventas': (a, b) => b.sold - a.sold,
      'Nombre A–Z': (a, b) => a.name.localeCompare(b.name, 'es'),
      'Precio: menor a mayor': (a, b) => a.price - b.price,
      'Precio: mayor a menor': (a, b) => b.price - a.price,
      'Menor stock': (a, b) => a.stock - b.stock,
    }
    return out.sort(cmp[sort])
  }, [products, query, category, stockF, visF, minPrice, maxPrice, sort])

  const pages = Math.max(1, Math.ceil(list.length / pageSize))
  const current = Math.min(page, pages)
  const rows = list.slice((current - 1) * pageSize, current * pageSize)
  useEffect(() => { setPage(1) }, [query, category, stockF, visF, minPrice, maxPrice, sort, pageSize])

  const published = products.filter((p) => p.visible !== false).length
  const low = products.filter((p) => p.stock > 0 && p.stock <= STOCK_THRESHOLD)
  const out = products.filter((p) => p.stock === 0)
  const ageMin = catalog.updatedAt ? Math.max(0, Math.round((Date.now() - catalog.updatedAt) / 60000)) : null
  const allOnPage = rows.length > 0 && rows.every((p) => selected.includes(p.id))
  const toggleSel = (id: number) => setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id])
  const pageNumbers = (() => { const set = new Set([1, pages, current - 1, current, current + 1]); return [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b) })()
  const activeFilters = (category !== 'Todas' ? 1 : 0) + (stockF !== 'Todos' ? 1 : 0) + (visF !== 'Todos' ? 1 : 0) + (minPrice || maxPrice ? 1 : 0)

  const kpis = [
    { label: 'Productos totales', value: products.length, foot: <><CircleCheck size={13} /> {products.filter((p) => p.origin === 'catalog').length} del catálogo oficial</>, icon: Boxes, tone: 'bg-hbl-soft text-hbl', footTone: 'text-hbl' },
    { label: 'Publicados en tienda', value: published, foot: <><Eye size={13} /> Visibles al cliente</>, icon: Eye, tone: 'bg-hbl-soft text-hbl', footTone: 'text-hbl' },
    { label: 'Alerta stock bajo', value: low.length, foot: <><TriangleAlert size={13} /> Reabastecer pronto</>, icon: CircleAlert, tone: 'bg-amber-50 text-amber-600', footTone: 'text-amber-600' },
    { label: 'Sin stock (agotados)', value: out.length, foot: <>{out[0]?.name ?? 'Sin agotados'}</>, icon: PackageX, tone: 'bg-red-50 text-red-600', footTone: 'text-red-600' },
  ]

  return <>
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0 max-w-2xl">
        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1.5 rounded-full bg-hbl-soft px-3 py-1 font-bold uppercase tracking-wider text-hbl"><i className="size-1.5 rounded-full bg-hbl" /> Inventario central Bolivia</span>
          <span className="text-[#6b7f70]" suppressHydrationWarning>• {catalog.loading && !catalog.ready ? 'Sincronizando catálogo…' : catalog.error && !catalog.ready ? 'Catálogo sin conexión (datos de respaldo)' : ageMin === null ? '' : `Actualizado hace ${ageMin} min`}</span>
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-hbl-deep md:text-4xl">Catálogo y Gestión de Productos</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#6b7f70]">Administra precios oficiales, sabores disponibles, stock en almacén y visibilidad en la tienda web con sincronización directa del catálogo oficial.</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => exportFile('csv')} className={btnSoft}><Download size={15} /> Exportar CSV</button>
        <button onClick={() => openModal('import')} className={btnSoft}><Upload size={15} /> Importar Inventario</button>
        <button onClick={() => openModal('add')} className={btnPrimary}><Plus size={16} /> Añadir Nuevo Producto</button>
      </div>
    </div>

    <section aria-label="Resumen del catálogo" className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
      {kpis.map(({ label, value, foot, icon: Icon, tone, footTone }) => <article key={label} className={`${card} flex items-start justify-between gap-3 p-5`}>
        <div className="min-w-0"><span className="text-[11px] font-bold uppercase tracking-wider text-[#6b7f70]">{label}</span><b className="mt-2 block text-4xl font-extrabold tracking-tight text-hbl-deep">{value}</b><span className={`mt-2 flex items-center gap-1.5 truncate text-xs font-semibold ${footTone}`}>{foot}</span></div>
        <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${tone}`}><Icon size={22} /></span>
      </article>)}
    </section>

    <section className={`${card} mb-4 p-4 md:p-5`}>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex h-11 min-w-0 flex-1 basis-60 items-center gap-2 rounded-full bg-[#f2f5f3] px-4 text-[#7c8f82]"><Search size={15} className="shrink-0" /><input aria-label="Buscar productos" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nombre, SKU (#0884) o sabor" className="w-full min-w-0 bg-transparent text-[13px] text-hbl-deep outline-none placeholder:text-[#8da093]" /></label>
        <select aria-label="Categoría" value={category} onChange={(e) => setCategory(e.target.value)} className={select}><option value="Todas">Todas las categorías</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>
        <select aria-label="Estado de almacén" value={stockF} onChange={(e) => setStockF(e.target.value as typeof stockF)} className={select}>{STOCK_FILTERS.map((s) => <option key={s} value={s}>{s === 'Todos' ? 'Estado Almacén' : s}</option>)}</select>
        <select aria-label="Visibilidad" value={visF} onChange={(e) => setVisF(e.target.value as typeof visF)} className={select}>{VIS_FILTERS.map((s) => <option key={s} value={s}>{s === 'Todos' ? 'Visibilidad' : s}</option>)}</select>
        <button onClick={() => setMoreFilters((m) => !m)} aria-expanded={moreFilters} className="flex h-11 items-center gap-2 rounded-full bg-[#f2f5f3] px-4 text-[13px] font-semibold text-hbl-deep"><SlidersHorizontal size={15} /> Más Filtros{activeFilters > 0 && <b className="grid size-5 place-items-center rounded-full bg-hbl text-[10px] text-white">{activeFilters}</b>}</button>
      </div>
      {moreFilters && <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#6b7f70]">
        Precio público (Bs):
        <input aria-label="Precio mínimo" type="number" min={0} placeholder="Mín." value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="h-10 w-28 rounded-full bg-[#f2f5f3] px-4 text-[13px] text-hbl-deep outline-none" />
        <input aria-label="Precio máximo" type="number" min={0} placeholder="Máx." value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="h-10 w-28 rounded-full bg-[#f2f5f3] px-4 text-[13px] text-hbl-deep outline-none" />
        <button onClick={() => { setCategory('Todas'); setStockF('Todos'); setVisF('Todos'); setMinPrice(''); setMaxPrice(''); setQuery('') }} className="font-semibold text-hbl underline">Limpiar filtros</button>
      </div>}

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#edf2ee] pt-4 text-[13px]">
        <label className="flex items-center gap-2 text-hbl-deep"><input type="checkbox" checked={allOnPage} onChange={() => setSelected((s) => allOnPage ? s.filter((id) => !rows.some((p) => p.id === id)) : [...new Set([...s, ...rows.map((p) => p.id)])])} className="size-4 accent-[#266431]" /> Seleccionar todos <span className="text-[#6b7f70]">({selected.length})</span></label>
        <span className="hidden h-5 w-px bg-[#e3ebe5] sm:block" />
        <button disabled={!selected.length} onClick={() => openBulk(selected, 'stock')} className="flex items-center gap-2 rounded-full border border-[#e3ebe5] px-4 py-2 text-xs font-semibold text-hbl-deep hover:bg-hbl-soft disabled:cursor-not-allowed disabled:opacity-40"><Pencil size={13} /> Editar seleccionados</button>
        <button disabled={!selected.length} onClick={() => openBulk(selected, 'cost')} className="flex items-center gap-2 rounded-full border border-[#e3ebe5] px-4 py-2 text-xs font-semibold text-hbl-deep hover:bg-hbl-soft disabled:cursor-not-allowed disabled:opacity-40"><Tag size={13} /> Actualizar precios masivo</button>
        <button disabled={!selected.length} onClick={() => { setVisibility(selected, false); announce(`${selected.length} producto(s) ocultos en la tienda.`); setSelected([]) }} className="flex items-center gap-2 rounded-full border border-red-100 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"><Power size={13} /> Desactivar</button>
      </div>
      <label className="mt-3 flex items-center gap-2 text-xs text-[#6b7f70]">Ordenar:
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-9 rounded-full bg-[#f2f5f3] px-3 text-xs font-semibold text-hbl-deep outline-none">{SORTS.map((s) => <option key={s}>{s}</option>)}</select></label>
    </section>

    <section className={`${card} overflow-hidden`}>
      {products.length === 0 ? <p className="px-6 py-16 text-center text-sm text-[#6b7f70]">{catalog.loading ? 'Sincronizando el catálogo oficial…' : 'Aún no hay productos.'}</p> :
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[960px] text-left">
          <thead><tr className="bg-hbl-soft text-[10px] font-bold uppercase tracking-wider text-hbl-deep">
            <th className="w-12 px-4 py-3"><span className="sr-only">Seleccionar</span></th><th className="px-3 py-3">Producto &amp; SKU</th><th className="px-3 py-3">Sabores activos</th><th className="px-3 py-3 text-right">Puntos PV (est.)</th><th className="px-3 py-3 text-right">Precio público</th><th className="px-3 py-3">Stock almacén</th><th className="px-4 py-3 text-center">Tienda web</th>
          </tr></thead>
          <tbody ref={bodyRef} className="divide-y divide-[#edf2ee]">
            {rows.map((p) => { const st = stockState(p); const on = p.visible !== false
              return <tr key={p.id} className={`align-middle text-[13px] ${st === 'Agotado' ? 'bg-red-50/60' : st === 'Bajo stock' ? 'bg-amber-50/60' : ''}`}>
                <td className="px-4 py-3"><input type="checkbox" aria-label={`Seleccionar ${p.name}`} checked={selected.includes(p.id)} onChange={() => toggleSel(p.id)} className="size-4 accent-[#266431]" /></td>
                <td className="px-3 py-3"><button onClick={() => openDetail(p)} className="flex items-center gap-3 text-left">
                  <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-[#f2f5f3] text-hbl">{p.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-full object-contain" /> : <Leaf size={20} />}</span>
                  <span className="min-w-0"><b className="block max-w-[15rem] text-[15px] leading-snug text-hbl-deep">{p.name}</b><span className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#6b7f70]"><span className="rounded-full bg-[#f2f5f3] px-2 py-0.5 font-semibold">SKU #{p.sku}</span><span>{p.category}</span>{p.isNew && <em className="rounded bg-hbl-lime/60 px-1.5 py-0.5 text-[9px] font-bold not-italic text-hbl-deep">NUEVO</em>}</span></span></button></td>
                <td className="px-3 py-3"><span className="flex max-w-[14rem] flex-wrap gap-1.5">{(p.flavors ?? []).slice(0, 3).map((f) => <span key={f} className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] text-amber-800">{f}</span>)}{(p.flavors?.length ?? 0) > 3 && <span className="rounded-full bg-[#f2f5f3] px-2.5 py-1 text-[11px] text-[#6b7f70]">+{p.flavors!.length - 3}</span>}{!p.flavors?.length && <span className="text-[11px] text-[#9bb0a1]">{p.size ?? '—'}</span>}</span></td>
                <td className="whitespace-nowrap px-3 py-3 text-right font-semibold text-hbl-deep">{p.pv?.toFixed(2) ?? '—'} <small className="font-normal text-[#6b7f70]">PV</small></td>
                <td className="whitespace-nowrap px-3 py-3 text-right"><b className="text-lg text-hbl-deep">{p.price ? money(p.price) : 'Consultar'}</b><small className="block text-[11px] text-[#6b7f70]">Costo dist.: {money(p.cost)}</small></td>
                <td className="px-3 py-3"><span className="flex items-center gap-3">
                  <span className="min-w-[5.5rem]"><span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold ${st === 'En stock' ? 'bg-hbl-soft text-hbl' : st === 'Bajo stock' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600'}`}><i className="size-1.5 rounded-full bg-current" />{st}</span>
                    <span role="progressbar" aria-label={`Stock de ${p.name}`} aria-valuenow={p.stock} aria-valuemin={0} aria-valuemax={MAX_STOCK} className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[#e3ebe5]"><span className={`block h-full rounded-full ${st === 'En stock' ? 'bg-hbl' : st === 'Bajo stock' ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${Math.min(100, (p.stock / MAX_STOCK) * 100)}%` }} /></span></span>
                  <b className={`whitespace-nowrap text-[13px] ${st === 'En stock' ? 'text-hbl-deep' : st === 'Bajo stock' ? 'text-amber-700' : 'text-red-600'}`}>{p.stock} <small className="font-normal">u.</small></b></span></td>
                <td className="px-4 py-3 text-center"><button role="switch" aria-checked={on} aria-label={`${on ? 'Ocultar' : 'Publicar'} ${p.name} en la tienda web`} onClick={() => { setVisibility([p.id], !on); announce(on ? `${p.name} oculto en la tienda.` : `${p.name} publicado en la tienda.`) }} className={`relative inline-block h-7 w-12 rounded-full transition ${on ? 'bg-hbl' : 'bg-[#d5ddd8]'}`}><i className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${on ? 'left-6' : 'left-1'}`} /></button></td>
              </tr> })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="px-6 py-12 text-center text-sm text-[#6b7f70]">No encontramos productos con esos filtros.</p>}
      </div>}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#edf2ee] px-5 py-4 text-xs text-[#6b7f70]">
        <span>Mostrando <b className="text-hbl-deep">{list.length ? (current - 1) * pageSize + 1 : 0} a {Math.min(current * pageSize, list.length)}</b> de {list.length} productos</span>
        <label className="flex items-center gap-2">Mostrar <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))} className="h-9 rounded-full bg-[#f2f5f3] px-3 text-xs font-semibold text-hbl-deep outline-none">{PAGE_SIZES.map((n) => <option key={n} value={n}>{n} por pág.</option>)}</select></label>
        <span className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#f2f5f3] px-3 py-1.5 font-semibold text-hbl-deep">Catálogo Total: {products.length}</span>
          <span className="rounded-full bg-hbl-soft px-3 py-1.5 font-semibold text-hbl">{published} Activos</span>
          <span className="rounded-full bg-amber-50 px-3 py-1.5 font-semibold text-amber-700">{low.length} Stock Crítico</span>
          <span className="rounded-full bg-red-50 px-3 py-1.5 font-semibold text-red-600">{out.length} Agotado</span>
        </span>
        <nav aria-label="Paginación" className="flex items-center gap-1.5">
          <button aria-label="Página anterior" disabled={current === 1} onClick={() => setPage(current - 1)} className="grid size-9 place-items-center rounded-full bg-[#f2f5f3] text-hbl-deep disabled:opacity-40"><ChevronLeft size={15} /></button>
          {pageNumbers.map((n, i) => <span key={n} className="flex items-center gap-1.5">{i > 0 && n - pageNumbers[i - 1] > 1 && <span>…</span>}<button onClick={() => setPage(n)} aria-current={n === current ? 'page' : undefined} className={`grid size-9 place-items-center rounded-full text-xs font-bold ${n === current ? 'bg-hbl text-white' : 'bg-[#f2f5f3] text-hbl-deep'}`}>{n}</button></span>)}
          <button aria-label="Página siguiente" disabled={current === pages} onClick={() => setPage(current + 1)} className="grid size-9 place-items-center rounded-full bg-[#f2f5f3] text-hbl-deep disabled:opacity-40"><ChevronRight size={15} /></button>
        </nav>
      </div>
    </section>
    <p className="mt-3 text-[11px] text-[#6b7f70]">Catálogo, precios, sabores e imágenes se sincronizan del catálogo oficial. Stock, costo de distribuidor y PV son de demostración (estimados) hasta conectar tu base de datos.</p>
  </>
}
