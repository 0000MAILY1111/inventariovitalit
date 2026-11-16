'use client'

import Link from 'next/link'
import { Plus } from 'lucide-react'
import { ROUTES } from '@/config/routes'
import { useCart } from '@/context/cart-context'
import { money } from '@/helpers/format'
import { useInventory } from '@/hooks/use-inventory'
import type { CatalogItem } from '@/lib/herbalife/types'
import { ProductArt } from './product-art'

export function ProductCard({ product }: { product: CatalogItem }) {
  const { add } = useCart()
  const { announce } = useInventory()
  const href = `${ROUTES.tienda}/${product.slug}`
  const canBuy = product.available && product.price !== null

  return <article className="relative flex flex-col rounded-2xl border border-[#d9efe4] bg-white p-3 transition hover:shadow-lg">
    <Link href={href} className="relative block" aria-label={`Ver ${product.name}`}>
      <ProductArt src={product.image} alt={product.name} className="h-44 rounded-xl" />
      {product.badge && <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2.5 py-1 text-[8px] font-bold uppercase tracking-wider text-[#0a5b31]">{product.badge === 'Limited Edition' ? 'Edición limitada' : product.badge}</span>}
    </Link>
    <div className="flex flex-1 flex-col px-1.5 pt-3">
      <small className="text-[9px] font-bold uppercase tracking-wider text-[#7aa08b]">{product.category}</small>
      <Link href={href} className="mt-1 text-sm font-bold leading-snug text-[#0a3d22] hover:underline">{product.name}</Link>
      <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-[#6a8777]">{product.summary}</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-[#0a5b31]">
        {product.flavor && <span className="rounded-full bg-[#e3f6ec] px-2 py-0.5">{product.flavor}</span>}
        {product.size && <span className="rounded-full bg-[#e3f6ec] px-2 py-0.5">{product.size}</span>}
      </div>
      <div className="mt-auto flex items-end justify-between pt-4">
        <span><small className="block text-[9px] text-[#7aa08b]">Precio sugerido</small><b className="text-lg text-[#0a3d22]">{product.price !== null ? money(product.price) : 'Consultar'}</b></span>
        <button disabled={!canBuy} aria-label={canBuy ? `Agregar ${product.name} al carrito` : 'No disponible'}
          onClick={() => { add({ slug: product.slug, name: product.name, image: product.image, flavor: product.flavor, size: product.size, price: product.price!, qty: 1 }); announce('Producto agregado a tu orden.') }}
          className="grid size-9 place-items-center rounded-full bg-[#b3f03b] text-[#0a5b31] disabled:cursor-not-allowed disabled:bg-[#dbe7e0] disabled:text-[#8aa395]"><Plus size={18} /></button>
      </div>
      {!product.available && <small className="mt-2 text-[10px] font-semibold text-[#c0662d]">No disponible</small>}
    </div>
  </article>
}
