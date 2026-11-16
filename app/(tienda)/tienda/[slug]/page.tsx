import ProductoPage from '@/paginas/producto-page'

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <ProductoPage key={slug} slug={slug} />
}
