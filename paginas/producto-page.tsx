 'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Bike, ArrowLeft, ArrowRight, BadgeCheck, Check, ChevronDown, ExternalLink, FlaskConical, Heart, Leaf, MessageSquare, Minus, Plus, Share2, ShieldCheck, ShoppingBag, Truck, UserRound } from 'lucide-react'
import { ProductArt } from '@/components/store/product-art'
import { ROUTES } from '@/config/routes'
import { useCart } from '@/context/cart-context'
import { money } from '@/helpers/format'
import { useAdvisor } from '@/hooks/use-advisor'
import { useCatalog, useProduct } from '@/hooks/use-catalog'
import { useInventory } from '@/hooks/use-inventory'
import type { ProductDetail } from '@/lib/herbalife/types'

export default function ProductoPage({ slug }: { slug: string }) {
  const { product, loading, error } = useProduct(slug)
  if (loading && !product) return <div className="grid gap-5 py-6 lg:grid-cols-[1.15fr_1fr]" aria-busy="true" aria-label="Cargando producto"><div className="h-[28rem] animate-pulse rounded-3xl bg-[#f1f1f1]" /><div className="h-[28rem] animate-pulse rounded-3xl bg-[#f1f1f1]" /></div>
  if (!product) return <div className="py-24 text-center"><h1 className="text-2xl font-extrabold text-[#0a5b31]">{error || 'Producto no encontrado'}</h1><Link href={ROUTES.tienda} className="mt-4 inline-block font-bold text-[#0a5b31] underline">Volver al catálogo</Link></div>
  return <Detail key={product.slug} product={product} />
}

function Detail({ product }: { product: ProductDetail }) {
  const { announce, hiddenSkus } = useInventory()
  const contactAdvisor = useAdvisor()
  const { add } = useCart()
  const { items: allItems } = useCatalog()
  const items = allItems.filter((i) => !hiddenSkus.includes(i.sku))
  const [qty, setQty] = useState(1)
  const [thumb, setThumb] = useState(0)
  const [tab, setTab] = useState(0)
  const [liked, setLiked] = useState(false)

  const canBuy = product.available && product.price !== null
  const buyable = items.filter((p) => p.slug !== product.slug && p.available && p.price !== null)
  const ordered = [...buyable.filter((p) => p.categoryId === product.categoryId), ...buyable.filter((p) => p.categoryId !== product.categoryId)]
  const seen = new Set([product.name])
  const related = ordered.filter((p) => !seen.has(p.name) && seen.add(p.name)).slice(0, 3)
  const tabs = product.tabs.length ? product.tabs : [{ title: 'Descripción', blocks: [product.summary] }]
  const gallery: (string | undefined)[] = product.images.length ? product.images : [undefined]

  function addToOrder() {
    add({ slug: product.slug, name: product.name, image: product.image, flavor: product.flavor, size: product.size, price: product.price!, qty })
    announce(`${qty} × ${product.name} agregado a tu orden.`)
  }

  const panel = (blocks: string[]) => {
    const bullets = blocks.filter((b) => b.startsWith('• '))
    const text = blocks.filter((b) => !b.startsWith('• '))
    return <div className="space-y-3 text-sm leading-relaxed text-[#315c45]">
      {text.map((b, i) => <p key={i}>{b}</p>)}
      {bullets.length > 0 && <ul className="grid gap-2 sm:grid-cols-2">{bullets.map((b, i) => <li key={i} className="flex gap-2.5 text-[13px]"><span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#e3f6ec] text-[#0a5b31]"><Check size={12} /></span>{b.slice(2)}</li>)}</ul>}
    </div>
  }

  return <>
    <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-[11px] text-[#6a8777]">
      <nav aria-label="Ruta de navegación" className="flex items-center gap-1.5"><Link href={ROUTES.tienda} className="flex items-center gap-1 hover:underline"><ArrowLeft size={12} /> {product.category}</Link><span>/</span><b className="text-[#0a3d22]">{product.name}</b></nav>
      <span className="flex items-center gap-2"><span className="flex items-center gap-1.5 rounded-full bg-[#d6f3e3] px-3 py-1 font-semibold text-[#0a5b31]"><ShieldCheck size={12} /> Producto Original Certificado</span><span className="hidden rounded-full bg-[#f7f7f7] px-3 py-1 sm:inline">SKU {product.sku}</span></span>
    </div>

    <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr] lg:items-start">
      <div className="space-y-5">
        <section className="rounded-3xl border border-[#d9efe4] bg-white p-4 md:p-6">
          <div className="flex items-center justify-between">
            <span className="flex flex-wrap gap-2 text-[10px] font-bold"><span className="flex items-center gap-1.5 rounded-full bg-[#0a5b31] px-3 py-1.5 text-white"><Leaf size={11} /> {product.category}</span>{product.available && <span className="rounded-full bg-[#e3f6ec] px-3 py-1.5 text-[#0a5b31]">✓ En Existencia</span>}</span>
            <span className="flex gap-2">
              <button aria-label="Compartir" onClick={() => { navigator.clipboard?.writeText(window.location.href); announce('Enlace copiado.') }} className="grid size-9 place-items-center rounded-full bg-[#f7f7f7] text-[#0a5b31]"><Share2 size={15} /></button>
              <button aria-label="Favorito" aria-pressed={liked} onClick={() => setLiked((l) => !l)} className="grid size-9 place-items-center rounded-full bg-[#f7f7f7] text-[#0a5b31]"><Heart size={15} className={liked ? 'fill-[#d9467a] text-[#d9467a]' : ''} /></button>
            </span>
          </div>
          <ProductArt src={gallery[thumb]} alt={product.name} className="mx-auto mt-4 h-72 w-full rounded-2xl md:h-[26rem]" />
        </section>

        {gallery.length > 1 && <div className="grid grid-cols-4 gap-2 md:gap-3">{gallery.map((src, i) => <button key={i} onClick={() => setThumb(i)} aria-pressed={thumb === i} aria-label={`Imagen ${i + 1}`} className={`rounded-xl bg-white p-1.5 ${thumb === i ? 'ring-2 ring-[#0a5b31]' : 'ring-1 ring-[#d9efe4]'}`}><ProductArt src={src} alt={`${product.name} ${i + 1}`} className="h-16 rounded-lg md:h-24" fit="cover" /></button>)}</div>}

        <section className="flex items-start gap-4 rounded-2xl bg-[#0a5b31] p-5 text-white">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#b3f03b] text-[#0a5b31]"><FlaskConical size={20} /></span>
          <span><b className="text-sm">Nutrición Respaldada por la OMS</b><span className="mt-1.5 block text-[11px] leading-relaxed text-white/80">Desarrollado por un panel global de científicos y nutricionistas líderes comprometidos con los más altos estándares de calidad global.</span></span>
        </section>

        <section className="hidden rounded-3xl border border-[#d9efe4] bg-white p-6 md:block">
          <div role="tablist" className="flex flex-wrap gap-2">{tabs.map((t, i) => <button key={t.title} role="tab" aria-selected={tab === i} onClick={() => setTab(i)} className={`rounded-full px-4 py-2 text-xs font-bold ${tab === i ? 'bg-[#0a5b31] text-white' : 'bg-[#e3f6ec] text-[#315c45]'}`}>{t.title}</button>)}</div>
          <div className="mt-5">{panel((tabs[tab] ?? tabs[0]).blocks)}</div>
        </section>
        <section className="space-y-3 md:hidden">{tabs.map((t, i) => <details key={t.title} open={i === 0} className="group rounded-2xl border border-[#d9efe4] bg-white p-4"><summary className="flex cursor-pointer list-none items-center justify-between text-sm font-bold text-[#0a3d22]">{t.title}<ChevronDown size={16} className="transition group-open:rotate-180" /></summary><div className="mt-4">{panel(t.blocks)}</div></details>)}</section>
        {product.disclaimer && <p className="px-1 text-[10px] leading-relaxed text-[#8aa395]">{product.disclaimer}</p>}
      </div>

      <section className="rounded-3xl border border-[#d9efe4] bg-white p-5 md:p-7 lg:sticky lg:top-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-[#6a8777]"><span>SKU {product.sku}{product.size ? ` · ${product.size}` : ''}</span>{product.badge && <span className="rounded-full bg-[#b3f03b]/70 px-2.5 py-1 text-[#0a5b31]">{product.badge === 'Limited Edition' ? 'Edición limitada' : product.badge}</span>}</div>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#0a5b31] md:text-4xl">{product.name}</h1>
        <p className="mt-3 text-xs leading-relaxed text-[#6a8777]">{product.summary}</p>

        {product.flavors.length > 0 && <div className="mt-6">
          <div className="flex items-baseline justify-between"><h2 className="text-sm font-bold text-[#0a3d22]">Seleccionar Sabor: <span className="font-medium">{product.flavor}</span></h2><span className="text-[10px] font-semibold text-[#2bb673]">{product.flavors.length} {product.flavors.length === 1 ? 'sabor' : 'sabores disponibles'}</span></div>
          <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">{product.flavors.map((f) => { const on = f.slug === product.slug; return <Link key={f.slug} href={`${ROUTES.tienda}/${f.slug}`} aria-current={on} replace scroll={false} className="flex flex-col items-center gap-1.5 text-center text-[10px] text-[#4f7a62]">
            <span className={`relative grid size-11 place-items-center overflow-hidden rounded-full bg-[#f1f1f1] ${on ? 'ring-2 ring-[#0a5b31] ring-offset-2' : ''}`}>{/* eslint-disable-next-line @next/next/no-img-element */}{f.swatch ? <img src={f.swatch} alt="" className="size-full object-cover" /> : null}{on && <Check size={15} className="absolute text-white drop-shadow" />}</span>{f.text}</Link> })}</div>
        </div>}

        {product.sizes.length > 0 && <div className="mt-6">
          <h2 className="text-sm font-bold text-[#0a3d22]">Selecciona el tamaño:</h2>
          <div className={`mt-3 grid gap-3 ${product.sizes.length > 1 ? 'grid-cols-2' : ''}`}>{product.sizes.map((s) => { const on = s.slug === product.slug; return <Link key={s.slug} href={`${ROUTES.tienda}/${s.slug}`} replace scroll={false} aria-current={on} className={`rounded-xl border p-3 ${on ? 'border-[#0a5b31] bg-[#e3f6ec]' : 'border-[#d9efe4] bg-white'}`}>
            <span className="flex items-center gap-2 text-xs font-bold text-[#0a3d22]"><i className={`grid size-4 place-items-center rounded-full border ${on ? 'border-[#0a5b31] bg-[#0a5b31] text-white' : 'border-[#9cb8a9]'}`}>{on && <Check size={10} />}</i>{s.text}</span>
            <b className="mt-1.5 block text-base text-[#0a3d22]">{s.price !== null ? money(s.price) : 'Consultar'}</b></Link> })}</div>
        </div>}

        <div className="mt-6 border-t border-[#e6f3ec] pt-5">
          <div className="flex items-center justify-between"><small className="text-[10px] text-[#6a8777]">Precio Sugerido de Venta al Público:</small></div>
          <p className="mt-2"><b className="text-4xl font-extrabold tracking-tight text-[#0a5b31]">{product.price !== null ? money(product.price) : 'Consultar precio'}</b>{product.price !== null && <span className="ml-1 text-xs text-[#6a8777]">/unidad</span>}</p>
          <p className="mt-2 text-[10px] italic leading-relaxed text-[#8aa395]">Precio sugerido de venta al público. Los productos están disponibles exclusivamente a través de Distribuidores Independientes certificados.</p>
        </div>

        <div className="mt-5 flex gap-3">
          <div className="flex items-center rounded-full border border-[#d9efe4]"><button aria-label="Menos" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)} className="grid size-11 place-items-center text-[#0a5b31] disabled:opacity-40"><Minus size={14} /></button><span className="w-6 text-center text-sm font-bold" aria-live="polite">{qty}</span><button aria-label="Más" disabled={qty >= 20} onClick={() => setQty((q) => q + 1)} className="grid size-11 place-items-center text-[#0a5b31] disabled:opacity-40"><Plus size={14} /></button></div>
          <button onClick={addToOrder} disabled={!canBuy} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0a5b31] px-5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-[#9cb8a9]"><ShoppingBag size={16} /> {canBuy ? 'Añadir a mi Orden' : 'No disponible'}</button>
        </div>
        <button onClick={() => contactAdvisor(`Hola, quisiera asesoría sobre ${product.name}${product.size ? ' (' + product.size + ')' : ''}. ${window.location.href}`)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#d6f3e3] py-3 text-xs font-bold text-[#0a5b31]"><MessageSquare size={14} /> Consultar con mi Asesor Nutricional</button>

        <ul className="mt-5 space-y-2 rounded-xl bg-[#f7f7f7] p-4 text-[11px] text-[#4f7a62]"><li className="flex items-start gap-2"><Truck size={13} className="mt-0.5 shrink-0 text-[#0a5b31]" /> Envío garantizado a toda Bolivia en 24–48 horas, de lunes a sábado. Servicio de encomienda para el mismo día hasta las 5:00 p. m.</li><li className="flex items-start gap-2"><UserRound size={13} className="mt-0.5 shrink-0 text-[#0a5b31]" /> Asesoría personalizada 1 a 1 sin costo con tu distribuidor.</li><li className="flex items-start gap-2"><BadgeCheck size={13} className="mt-0.5 shrink-0 text-[#0a5b31]" /> Datos del producto sincronizados con el catálogo oficial.</li><li className="flex items-start gap-2"><Bike size={13} className="mt-0.5 shrink-0 text-[#0a5b31]" /> Delivery en Santa Cruz: contamos con delivery particular para que hagas tu pedido contra entrega. El costo del envío es aparte y depende de la distancia a tu zona y de si es hora pico.</li></ul>
        <a href={product.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#6a8777] hover:underline"><ExternalLink size={11} /> Ver en el catálogo oficial</a>
      </section>
    </div>

    {related.length > 0 && <section className="mt-10 rounded-3xl border border-[#d9efe4] bg-white p-5 md:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><span className="text-[9px] font-bold uppercase tracking-widest text-[#4f7a62]">Complementos recomendados</span><h2 className="mt-1 text-2xl font-extrabold text-[#0a3d22]">Completa tu rutina</h2><p className="mt-1 text-xs text-[#6a8777]">Productos que combinan con tu selección.</p></div><Link href={ROUTES.tienda} className="flex items-center gap-1.5 text-xs font-bold text-[#0a5b31]">Ver catálogo <ArrowRight size={13} /></Link></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">{related.map((r) => <div key={r.slug} className="rounded-2xl bg-[#f7f7f7] p-3">
        <Link href={`${ROUTES.tienda}/${r.slug}`}><ProductArt src={r.image} alt={r.name} className="h-36 rounded-xl bg-white" /></Link>
        <small className="mt-3 block text-[9px] font-bold uppercase tracking-wider text-[#7aa08b]">{r.category}</small>
        <Link href={`${ROUTES.tienda}/${r.slug}`} className="mt-1 block text-sm font-bold text-[#0a3d22] hover:underline">{r.name}</Link>
        <div className="mt-3 flex items-end justify-between"><span><small className="block text-[9px] text-[#7aa08b]">Precio sugerido</small><b className="text-base text-[#0a3d22]">{money(r.price!)}</b></span><button aria-label={`Agregar ${r.name}`} onClick={() => { add({ slug: r.slug, name: r.name, image: r.image, flavor: r.flavor, size: r.size, price: r.price!, qty: 1 }); announce('Producto agregado a tu orden.') }} className="grid size-9 place-items-center rounded-full bg-[#b3f03b] text-[#0a5b31]"><Plus size={18} /></button></div></div>)}</div>
    </section>}
  </>
}
