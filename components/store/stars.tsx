import { Star } from 'lucide-react'

export function Stars({ rating, reviews }: { rating: number; reviews?: number }) {
  return <span className="inline-flex items-center gap-1.5 text-[11px] text-[#4f7a62]">
    <span className="flex" aria-hidden>{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={11} className={i <= Math.round(rating) ? 'fill-[#f2a516] text-[#f2a516]' : 'text-[#cfe0d6]'} />)}</span>
    <b className="text-[#123a27]">{rating.toFixed(1)}</b>{reviews ? <span>({reviews})</span> : null}
  </span>
}
