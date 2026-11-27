'use client'

import { usePathname } from 'next/navigation'
import { ROUTES } from '@/config/routes'

export function useView(): 'admin' | 'shop' {
  return usePathname().startsWith(ROUTES.tienda) ? 'shop' : 'admin'
}
