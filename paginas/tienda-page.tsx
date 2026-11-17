'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { ChevronDown, ChevronLeft, ChevronRight, FlaskConical, RefreshCw, ShieldCheck, SlidersHorizontal, Sprout, X } from 'lucide-react'
import { ProductCard } from '@/components/store/product-card'
import { PRICE_RANGES } from '@/config/store-filters'
import { useAdvisor } from '@/hooks/use-advisor'
import { useCatalog } from '@/hooks/use-catalog'
import { useInventory } from '@/hooks/use-inventory'
import type { CatalogItem } from '@/lib/herbalife/types'

const PAGE_SIZE = 12
type Facets = { price: string[]; flavor: string[]; size: string[] }
const EMPTY: Facets = { price: [], flavor: [], size: [] }
type FacetKey = keyof Facets
const SORTS = ['Destacado', 'Precio: menor a mayor', 'Precio: mayor a menor', 'Nombre A–Z'] as const

export default function TiendaPage() {
  const { items: allItems, categories, loading, error, updatedAt, reload } = useCatalog()
  const { query, announce, hiddenNames } = useInventory()
  const contactAdvisor = useAdvisor()
  const items = useMemo(() => allItems.filter((i) => !hiddenNames.includes(i.name)), [allItems, hiddenNames])
  const params = useSearchParams()
  const urlCategory = params.get('categoria') ?? 'todos'
  const [category, setCategory] = useState(urlCategory)
  useEffect(() => { setCategory(urlCategory); setPage(1) }, [urlCategory])
  const [facets, setFacets] = useState<Facets>(EMPTY)
  const [sort, setSort] = useState<(typeof SORTS)[number]>('Destacado')
  const [page, setPage] = useState(1)
  const [mobileFilters, setMobileFilters] = useState(false)
  const q = query.trim().toLowerCase()

  const matches = (p: CatalogItem, skip?: FacetKey) => {
    if (q && !(p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || (p.flavor ?? '').toLowerCase().includes(q))) return false
    if (category !== 'todos' && p.categoryId !== category) return false
    if (skip !== 'price' && facets.price.length && !(p.price !== null && PRICE_RANGES.some((r) => facets.price.includes(r.id) && p.price! >= r.min && p.price! <= r.max))) return false
    if (skip !== 'flavor' && facets.flavor.length && !(p.flavor && facets.flavor.includes(p.flavor))) return false
    if (skip !== 'size' && facets.size.length && !(p.size && facets.size.includes(p.size))) return false
    return true
  }

  const visible = useMemo(() => {
    const list = items.filter((p) => matches(p))
    const cmp: Record<(typeof SORTS)[number], (a: CatalogItem, b: CatalogItem) => number> = {
      'Destacado': () => 0,
      'Precio: menor a mayor': (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
      'Precio: mayor a menor': (a, b) => (b.price ?? -1) - (a.price ?? -1),
      'Nombre A–Z': (a, b) => a.name.localeCompare(b.name, 'es'),
    }
    return [...list].sort(cmp[sort])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, q, category, facets, sort])

  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const shown = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  const optionsOf = (key: Exclude<FacetKey, 'price'>, get: (p: CatalogItem) => string | undefined) => {
    const counts = new Map<string, number>()
    items.forEach((p) => { const v = get(p); if (v && matches(p, key)) counts.set(v, (counts.get(v) ?? 0) + 1) })
    items.forEach((p) => { const v = get(p); if (v && !counts.has(v)) counts.set(v, 0) })
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es')).map(([id, n]) => ({ id, label: id, n }))
  }
  const priceOpts = PRICE_RANGES.map((r) => ({ id: r.id, label: r.label, n: items.filter((p) => matches(p, 'price') && p.price !== null && p.price >= r.min && p.price <= r.max).length }))
  const flavorOpts = optionsOf('flavor', (p) => p.flavor)
  const sizeOpts = optionsOf('size', (p) => p.size)

  const toggle = (key: FacetKey, id: string) => { setFacets((f) => ({ ...f, [key]: f[key].includes(id) ? f[key].filter((x) => x !== id) : [...f[key], id] })); setPage(1) }
  const active = facets.price.length + facets.flavor.length + facets.size.length
  const chips: { key: FacetKey; id: string; label: string }[] = [
    ...facets.price.map((id) => ({ key: 'price' as const, id, label: PRICE_RANGES.find((r) => r.id === id)?.label ?? id })),
    ...facets.flavor.map((id) => ({ key: 'flavor' as const, id, label: `Sabor: ${id}` })),
    ...facets.size.map((id) => ({ key: 'size' as const, id, label: `Tamaño: ${id}` })),
  ]
  const tabs = [{ id: 'todos', label: 'Todos los productos' }, ...categories.map((c) => ({ id: c.id, label: c.label }))]
  const title = category === 'todos' ? 'Todos los productos' : categories.find((c) => c.id === category)?.label ?? ''

  return <>
    <nav aria-label="Ruta de navegación" className="pt-2 text-[11px] text-[#6a8777]">Inicio <span className="px-1.5">/</span> Nutrición <span className="px-1.5">/</span> <b className="text-[#0a3d22]">Catálogo</b></nav>

    <section className="mt-4 grid gap-4 md:grid-cols-2 md:items-end">
      <div><span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#0a5b31]"><i className="size-1.5 rounded-full bg-[#2bb673]" /> Catálogo actualizado · Bolivia</span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0a5b31] md:text-4xl">{title}</h1></div>
      <p className="text-xs leading-relaxed text-[#6a8777] md:text-right">Productos, precios sugeridos y presentaciones leídos en vivo del catálogo oficial para Bolivia.
        {updatedAt && <span className="mt-1 flex items-center gap-1.5 md:justify-end"><button onClick={() => { reload(); announce('Actualizando catálogo…') }} className="flex items-center gap-1 font-semibold text-[#0a5b31]"><RefreshCw size={11} /> Actualizar</button> · última lectura {new Date(updatedAt).toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })}</span>}</p>
    </section>

    <div role="tablist" aria-label="Categorías" className="mt-6 flex gap-6 overflow-x-auto border-b border-[#d3ecdf]">
      {tabs.map((t) => <button key={t.id} role="tab" aria-selected={category === t.id} onClick={() => { setCategory(t.id); setPage(1) }} className={`shrink-0 pb-3 text-xs ${category === t.id ? 'border-b-2 border-[#0a5b31] font-bold text-[#0a3d22]' : 'text-[#4f7a62]'}`}>{t.label}</button>)}
    </div>

    <div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl bg-[#f7f7f7] p-3">
      <button onClick={() => setMobileFilters((o) => !o)} className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#0a5b31] lg:hidden"><SlidersHorizontal size={14} /> Filtros <span className="grid size-5 place-items-center rounded-full bg-[#0a5b31] text-[10px] text-white">{active}</span></button>
      {chips.map((c) => <button key={c.key + c.id} onClick={() => toggle(c.key, c.id)} className="flex items-center gap-1.5 rounded-full border border-[#b9e6cd] bg-[#d6f3e3] px-3 py-1.5 text-[10px] font-bold text-[#0a5b31]">{c.label} <X size={11} /></button>)}
      {active > 0 && <button onClick={() => { setFacets(EMPTY); setPage(1) }} className="text-[11px] font-semibold text-[#0a5b31] underline">Limpiar todos</button>}
      <span className="ml-auto text-xs font-semibold text-[#0a3d22]">{visible.length} {visible.length === 1 ? 'producto' : 'productos'}</span>
      <label className="flex items-center gap-2 rounded-full border border-[#cfe9db] bg-white px-3 py-1.5 text-[11px] text-[#4f7a62]">Ordenar por:
        <select value={sort} onChange={(e) => setSort(e.target.value as (typeof SORTS)[number])} className="bg-transparent font-semibold text-[#0a3d22] outline-none">{SORTS.map((s) => <option key={s}>{s}</option>)}</select></label>
    </div>

    <div className="mt-5 grid gap-6 lg:grid-cols-[250px_1fr]">
      <aside className={`${mobileFilters ? 'block' : 'hidden'} space-y-4 lg:block`}>
        <div className="rounded-2xl border border-[#d9efe4] bg-white p-4">
          <div className="flex items-center justify-between"><b className="text-sm text-[#0a3d22]">Filtrar Catálogo</b><span className="text-[9px] font-bold uppercase tracking-wider text-[#7aa08b]">Activos: {active}</span></div>
          <FilterGroup title="Precio (BOB)" options={priceOpts} selected={facets.price} onToggle={(id) => toggle('price', id)} />
          <FilterGroup title="Sabor / Variante" options={flavorOpts} selected={facets.flavor} onToggle={(id) => toggle('flavor', id)} />
          <FilterGroup title="Tamaño" options={sizeOpts} selected={facets.size} onToggle={(id) => toggle('size', id)} />
        </div>
        <div className="rounded-2xl bg-[#0a5b31] p-5 text-white">
          <span className="rounded-full bg-[#b3f03b] px-2.5 py-1 text-[8px] font-bold uppercase tracking-wider text-[#0a5b31]">Beneficio exclusivo</span>
          <h3 className="mt-3 text-lg font-extrabold leading-tight">¿Comprar con 15% a 35% de descuento?</h3>
          <p className="mt-2 text-[11px] leading-relaxed text-white/80">Únete como Cliente Preferente o Distribuidor Independiente y activa tarifas VIP inmediatas con asesoría guiada gratuita.</p>
          <button onClick={() => contactAdvisor('Hola, quiero información sobre precios de cliente preferente o distribuidor.')} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-white py-2.5 text-xs font-bold text-[#0a5b31]"><ShieldCheck size={14} /> Conectar con Asesor</button>
        </div>
      </aside>

      <section>
        {loading && !items.length ? <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3" aria-busy="true" aria-label="Cargando catálogo">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-[#f1f1f1]" />)}</div>
          : error && !items.length ? <div className="rounded-2xl border border-dashed border-[#e5c9b8] bg-white p-10 text-center text-sm text-[#a2582c]">{error} <button onClick={reload} className="font-bold underline">Reintentar</button></div>
          : shown.length === 0 ? <div className="rounded-2xl border border-dashed border-[#bfe3cf] bg-white p-10 text-center text-sm text-[#4f7a62]">No encontramos productos con esos filtros. <button onClick={() => { setFacets(EMPTY); setCategory('todos'); setPage(1) }} className="font-bold text-[#0a5b31] underline">Limpiar filtros</button></div>
          : <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">{shown.map((p) => <ProductCard key={p.slug} product={p} />)}</div>}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#6a8777]">
          <span>Mostrando {visible.length ? (current - 1) * PAGE_SIZE + 1 : 0} – {Math.min(current * PAGE_SIZE, visible.length)} de {visible.length} productos</span>
          <div className="flex items-center gap-1.5">
            <button aria-label="Página anterior" disabled={current === 1} onClick={() => setPage(current - 1)} className="grid size-8 place-items-center rounded-full text-[#4f7a62] disabled:opacity-40"><ChevronLeft size={16} /></button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} onClick={() => setPage(n)} aria-current={n === current} className={`grid size-8 place-items-center rounded-full text-xs font-bold ${n === current ? 'bg-[#0a5b31] text-white' : 'text-[#4f7a62] hover:bg-white'}`}>{n}</button>)}
            <button aria-label="Página siguiente" disabled={current === pages} onClick={() => setPage(current + 1)} className="grid size-8 place-items-center rounded-full text-[#4f7a62] disabled:opacity-40"><ChevronRight size={16} /></button>
          </div>
        </div>
      </section>
    </div>

    <section className="mt-10 grid gap-4 rounded-3xl bg-[#f7f7f7] p-5 sm:grid-cols-3">
      {[{ icon: Sprout, t: 'De la Semilla a la Mesa', s: 'Trazabilidad garantizada de cada ingrediente.' }, { icon: FlaskConical, t: 'Ciencia Respaldada', s: 'Más de 300 científicos y médicos de élite.' }, { icon: ShieldCheck, t: 'Garantía Gold Standard', s: 'Reembolso de 30 días sin cuestionamientos.' }].map(({ icon: Icon, t, s }) =>
        <div key={t} className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-[#0a5b31]"><Icon size={18} /></span><span className="text-[11px] text-[#6a8777]"><b className="block text-xs text-[#0a3d22]">{t}</b>{s}</span></div>)}
    </section>
  </>
}

function FilterGroup({ title, options, selected, onToggle }: { title: string; options: { id: string; label: string; n: number }[]; selected: string[]; onToggle: (id: string) => void }) {
  if (!options.length) return null
  return <details open className="group mt-4 border-t border-[#e6f3ec] pt-4">
    <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-bold text-[#0a3d22]">{title}<ChevronDown size={14} className="text-[#7aa08b] transition group-open:rotate-180" /></summary>
    <ul className="mt-3 max-h-56 space-y-2.5 overflow-auto">{options.map((o) => <li key={o.id}><label className="flex cursor-pointer items-center gap-2.5 text-[11px] text-[#315c45]"><input type="checkbox" checked={selected.includes(o.id)} onChange={() => onToggle(o.id)} className="size-3.5 accent-[#0a5b31]" /><span className="flex-1">{o.label}</span><span className="text-[#9cb8a9]">{o.n}</span></label></li>)}</ul>
  </details>
}
