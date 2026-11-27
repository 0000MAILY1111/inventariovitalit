import { NextRequest, NextResponse } from 'next/server'
import { httpGet } from '@/lib/herbalife/http'

export const dynamic = 'force-dynamic'
export const maxDuration = 120

const ORIGIN = 'https://www.herbalife.com'
const UA = 'VitalifeCatalogReader/1.0 (+catalogo de distribuidor independiente)'
const H = { 'User-Agent': UA, 'Accept-Language': 'es-BO,es;q=0.9' }
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function viaFetch(url: string) {
  const res = await fetch(url, { headers: H, signal: AbortSignal.timeout(20000), cache: 'no-store' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.text()
}

export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get('mode') === 'https' ? 'https' : 'fetch'
  const get = mode === 'https' ? (u: string) => httpGet(u, H) : viaFetch
  const t0 = Date.now()
  const xml = await get(`${ORIGIN}/es-bo/products_sitemap.xml`)
  const slugs = [...xml.matchAll(/<loc>([^<]*\/u\/products\/([^<\/]+))<\/loc>/g)].map((x) => x[2])
  let next = 0, ok = 0, fail = 0
  await Promise.all(Array.from({ length: 3 }, async () => {
    while (next < slugs.length) {
      const s = slugs[next++]
      try { await get(`${ORIGIN}/es-bo/u/products/${s}`); ok++ } catch { fail++ }
      await sleep(250)
    }
  }))
  return NextResponse.json({ mode, productos: slugs.length, ok, fail, segundos: Math.round((Date.now() - t0) / 1000) })
}
