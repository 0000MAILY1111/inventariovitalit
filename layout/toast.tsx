'use client'

import { Check, X } from 'lucide-react'
import { useInventory } from '@/hooks/use-inventory'

export function Toast() {
  const { notice, clearNotice } = useInventory()
  if (!notice) return null
  return <div className="toast" role="status"><Check size={17} />{notice}<button onClick={clearNotice} aria-label="Cerrar"><X size={15} /></button></div>
}
