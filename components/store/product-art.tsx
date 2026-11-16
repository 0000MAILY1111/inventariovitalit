import { Leaf } from 'lucide-react'

/** Imagen del producto (URL remota del catálogo); si no hay, muestra un marcador gris. */
export function ProductArt({ src, alt, className = '', fit = 'contain' }: { src?: string; alt: string; className?: string; fit?: 'contain' | 'cover' }) {
  if (src) return <div className={`flex items-center justify-center overflow-hidden bg-[#f7f7f7] ${className}`}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" className={`size-full ${fit === 'cover' ? 'object-cover' : 'object-contain'}`} /></div>
  return <div className={`grid place-items-center bg-[#f7f7f7] text-[#6bab86] ${className}`} role="img" aria-label={alt}><Leaf className="size-1/4 min-w-8 max-w-14 opacity-70" /></div>
}
