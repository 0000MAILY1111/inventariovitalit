import { card, PageHeader } from '@/components/admin/ui'

export default function ClubesPage() {
  return <>
    <PageHeader title="Gestión de Clubes" subtitle="Administra los clubes de nutrición." />
    <section className={card}>
      <p className="px-5 py-12 text-center text-sm text-[#6b7f70]">Aún no hay clubes registrados.</p>
    </section>
  </>
}
