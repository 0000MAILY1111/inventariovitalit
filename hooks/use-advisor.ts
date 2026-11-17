'use client'

import { useCallback } from 'react'
import { ADVISOR_WHATSAPP } from '@/config/contact'
import { useInventory } from '@/hooks/use-inventory'

/** Devuelve una función que abre WhatsApp con el asesor y un mensaje ya escrito. */
export function useAdvisor() {
  const { announce } = useInventory()
  return useCallback((message = 'Hola, quisiera asesoría nutricional.') => {
    if (!ADVISOR_WHATSAPP) { announce('Falta configurar el WhatsApp del asesor (archivo config/contact.ts).'); return }
    window.open(`https://wa.me/${ADVISOR_WHATSAPP}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }, [announce])
}
