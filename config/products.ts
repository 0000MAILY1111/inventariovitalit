export type ProductStatus = 'Disponible' | 'Agotado' | 'No disponible en Bolivia'

export type Product = {
  id: number
  name: string
  category: string
  sku: string
  stock: number
  cost: number
  price: number
  sold: number
  status: ProductStatus
  tone: string
  isNew?: boolean
  image?: string
  flavors?: string[]
  size?: string
  slug?: string
  skus?: string[]
  visible?: boolean
  origin?: 'catalog' | 'local' | 'demo'
}

export const CATEGORIES = ['Control de Peso', 'Potenciadores de Proteína', 'Rendimiento Deportivo H24', 'Nutrición Celular & Digestión']
