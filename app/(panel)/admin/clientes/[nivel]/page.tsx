import { notFound } from 'next/navigation'
import { DISTRIBUTOR_LEVELS } from '@/config/demo-admin'
import { DistribuidoresView } from '@/paginas/admin/clientes-page'

export function generateStaticParams() {
  return DISTRIBUTOR_LEVELS.map((l) => ({ nivel: l.slug }))
}

export default async function Page({ params }: { params: Promise<{ nivel: string }> }) {
  const { nivel } = await params
  const level = DISTRIBUTOR_LEVELS.find((l) => l.slug === nivel)
  if (!level) notFound()
  return <DistribuidoresView level={level} />
}
