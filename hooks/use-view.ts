'use client'

import { usePathname } from 'next/navigation'
import { ROUTES } from '@/config/routes'

/** Vista actual según la URL: /admin o /tienda. */
export function useView(): 'admin' | 'shop' {
  return usePathname().startsWith(ROUTES.tienda) ? 'shop' : 'admin'
}
