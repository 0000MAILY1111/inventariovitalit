export type DistributorLevel = { key: string; slug: string; nav: string; title: string; discount: number; requirement: string }

export const DISTRIBUTOR_LEVELS: DistributorLevel[] = [
  { key: 'independiente', slug: 'distribuidores', nav: 'Distribuidores', title: 'Distribuidor Independiente', discount: 25, requirement: 'Al adquirir el Kit de Registro.' },
  { key: 'consultor', slug: 'consultor-mayor', nav: 'Consultor Mayor', title: 'Consultor Mayor', discount: 35, requirement: 'Acumular 500 Puntos de Volumen (PV) en 1 o 2 meses.' },
  { key: 'constructor', slug: 'constructor-exito', nav: 'Constructor del Éxito', title: 'Constructor del Éxito / Productor Calificado', discount: 42, requirement: 'Realizar un pedido de 1.000 PV (Constructor) o acumular 2.500 PV en 1 a 3 meses (Productor Calificado).' },
  { key: 'supervisor', slug: 'supervisor', nav: 'Supervisor', title: 'Supervisor (Mayorista)', discount: 50, requirement: 'Acumular 4.000 PV en 1 a 12 meses (o métodos de calificación rápida vigentes).' },
]
