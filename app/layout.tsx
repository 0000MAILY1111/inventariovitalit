import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { CartProvider } from '@/context/cart-context'
import { InventoryProvider } from '@/context/inventory-context'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Distribuidor Independiente Herbalife | Vitalife Nutrición', template: '%s | Vitalife Nutrición' },
  description: 'Catálogo de nutrición y bienestar para Bolivia, con asesoría personalizada de un Distribuidor Independiente Herbalife.',
  icons: {
    icon: [{ url: '/icon.png', type: 'image/png', sizes: '256x256' }],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" data-scroll-behavior="smooth">
      <body className="antialiased">
        <InventoryProvider><CartProvider>{children}</CartProvider></InventoryProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
