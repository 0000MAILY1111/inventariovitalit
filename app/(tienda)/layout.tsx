import { StoreShell } from '@/layout/store-shell'

// Layout de la tienda (cliente): cabecera, pie y carrito propios, separado del panel de administrador.
export default function TiendaLayout({ children }: { children: React.ReactNode }) {
  return <StoreShell>{children}</StoreShell>
}
