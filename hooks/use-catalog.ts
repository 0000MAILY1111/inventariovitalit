'use client'

import { useCallback, useEffect, useState } from 'react'
import type { CatalogItem, CategoryCount, ProductDetail } from '@/lib/herbalife/types'

const REFRESH_MS = 5 * 60 * 1000 // el navegador vuelve a consultar cada 5 minutos y al volver a la pestaña

type State<T> = { data: T | null; loading: boolean; error: string; updatedAt: number | null }

function useLive<T>(url: string, pick: (json: any) => T): State<T> & { reload: () => void } {
  const [state, setState] = useState<State<T>>({ data: null, loading: true, error: '', updatedAt: null })
  const load = useCallback(async () => {
    try {
      const res = await fetch(url, { cache: 'no-store' })
      const json = await res.json()
      if (!res.ok) throw new Error(json?.error ?? 'Error al cargar')
      setState({ data: pick(json), loading: false, error: '', updatedAt: json.updatedAt ?? Date.now() })
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: s.data ? '' : (e instanceof Error ? e.message : 'Error al cargar') }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url])

  useEffect(() => {
    setState({ data: null, loading: true, error: '', updatedAt: null })
    load()
    const timer = window.setInterval(load, REFRESH_MS)
    const onVisible = () => { if (document.visibilityState === 'visible') load() }
    document.addEventListener('visibilitychange', onVisible)
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisible) }
  }, [load])

  return { ...state, reload: load }
}

export function useCatalog() {
  const s = useLive<{ items: CatalogItem[]; categories: CategoryCount[] }>('/api/catalogo', (j) => ({ items: j.items, categories: j.categories }))
  return { items: s.data?.items ?? [], categories: s.data?.categories ?? [], loading: s.loading, error: s.error, updatedAt: s.updatedAt, reload: s.reload }
}

export function useProduct(slug: string) {
  const s = useLive<ProductDetail>(`/api/catalogo/${encodeURIComponent(slug)}`, (j) => j.product)
  return { product: s.data, loading: s.loading, error: s.error }
}
