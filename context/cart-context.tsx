'use client'

import { createContext, useContext, useState } from 'react'

/** El carrito guarda una copia de lo esencial del producto, así no depende de que el catálogo siga cargado. */
export type CartItem = { slug: string; name: string; image?: string; flavor?: string; size?: string; price: number; qty: number }

type CartContextValue = {
  items: CartItem[]
  count: number
  total: number
  add: (item: CartItem) => void
  remove: (index: number) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  const value: CartContextValue = {
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    total: items.reduce((n, i) => n + i.qty * i.price, 0),
    add: (item) => setItems((cur) => {
      const same = cur.findIndex((i) => i.slug === item.slug)
      if (same === -1) return [...cur, item]
      return cur.map((i, idx) => idx === same ? { ...i, qty: i.qty + item.qty } : i)
    }),
    remove: (index) => setItems((cur) => cur.filter((_, i) => i !== index)),
    clear: () => setItems([]),
  }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>')
  return ctx
}
