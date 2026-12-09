export const ROLES = ['admin', 'cliente'] as const

export type Rol = (typeof ROLES)[number]

export const rolDe = (valor: unknown): Rol => (ROLES as readonly unknown[]).includes(valor) ? (valor as Rol) : 'cliente'
