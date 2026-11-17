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
  /** Datos que vienen del catálogo oficial (solo productos sincronizados). */
  image?: string
  flavors?: string[]
  size?: string
  slug?: string
  /** SKUs de todas las variantes (sabores/tamaños), para búsqueda y escáner. */
  skus?: string[]
  /** Puntos de volumen (estimado). */
  pv?: number
  /** Publicado en la tienda web (por defecto sí). */
  visible?: boolean
  /** catalog = sincronizado; local = agregado a mano; demo = respaldo si no hay catálogo. */
  origin?: 'catalog' | 'local' | 'demo'
}

/** Categorías del catálogo (pestañas de la tienda). */
export const CATEGORIES = ['Control de Peso', 'Potenciadores de Proteína', 'Rendimiento Deportivo H24', 'Nutrición Celular & Digestión']

export const initialProducts: Product[] = [
  { id: 1, name: 'Té Concentrado de Hierbas 100g', category: 'Control de Peso', sku: 'TE-0106', stock: 40, cost: 250, price: 340, sold: 128, status: 'Disponible', tone: 'sage' },
  { id: 2, name: 'N-R-G Té de Guaraná 60g', category: 'Control de Peso', sku: 'NR-0060', stock: 22, cost: 210, price: 285, sold: 94, status: 'Disponible', tone: 'lime' },
  { id: 3, name: 'Fórmula 1 Batido Nutricional 550g', category: 'Potenciadores de Proteína', sku: 'F1-0884', stock: 3, cost: 240, price: 320, sold: 310, status: 'Disponible', tone: 'rose', isNew: true },
  { id: 4, name: 'Liftoff® Efervescente Energético', category: 'Rendimiento Deportivo H24', sku: 'LF-0010', stock: 18, cost: 150, price: 210, sold: 76, status: 'Disponible', tone: 'orange' },
  { id: 5, name: 'Herbal Aloe Concentrado Mango 473ml', category: 'Nutrición Celular & Digestión', sku: 'AL-0473', stock: 2, cost: 230, price: 315, sold: 189, status: 'Disponible', tone: 'mint' },
  { id: 6, name: 'Proteína PDM en Polvo Vainilla 616g', category: 'Potenciadores de Proteína', sku: 'PD-0616', stock: 8, cost: 290, price: 395, sold: 112, status: 'Disponible', tone: 'purple' },
  { id: 7, name: 'Herbalife24® CR7 Drive Acai Berry', category: 'Rendimiento Deportivo H24', sku: 'CR-0540', stock: 15, cost: 190, price: 260, sold: 85, status: 'Disponible', tone: 'purple' },
  { id: 8, name: 'Té Concentrado de Hierbas 50g', category: 'Control de Peso', sku: 'TE-0050', stock: 0, cost: 140, price: 195, sold: 64, status: 'Agotado', tone: 'sage' },
]
