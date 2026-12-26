'use client'

import { useCallback } from 'react'
import { ADVISOR_WHATSAPP } from '@/config/contact'
import { useInventory } from '@/hooks/use-inventory'

export function useAdvisor() {
  const { announce } = useInventory()
  return useCallback((message = 'Hola, quisiera asesoría nutricional.', mismaPestana = false) => {
    if (!ADVISOR_WHATSAPP) { announce('Falta configurar el WhatsApp del asesor (archivo config/contact.ts).'); return }
    const url = `https://wa.me/${ADVISOR_WHATSAPP}?text=${encodeURIComponent(message)}`
    if (mismaPestana) window.location.assign(url)
    else window.open(url, '_blank', 'noopener,noreferrer')
  }, [announce])
}
