export type CatalogItem = {
  slug: string
  sku: string
  name: string
  categoryId: string
  category: string
  /** Precio sugerido en Bs; null si la fuente no publica precio. */
  price: number | null
  available: boolean
  flavor?: string
  size?: string
  image?: string
  summary: string
  badge?: string
}

export type Variant = { text: string; slug: string; price: number | null; swatch?: string }

export type ProductTab = { title: string; blocks: string[] }

export type ProductDetail = CatalogItem & {
  images: string[]
  flavors: Variant[]
  sizes: Variant[]
  tabs: ProductTab[]
  disclaimer?: string
  sourceUrl: string
}

export type CategoryCount = { id: string; label: string; count: number }

export type CatalogSnapshot = {
  version: number
  updatedAt: number
  items: CatalogItem[]
  details: Record<string, ProductDetail>
}
