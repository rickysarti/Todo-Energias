import type { Metadata } from 'next'
import Link from 'next/link'
import { BarChart3, Bot, Link2, ShieldCheck } from 'lucide-react'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { RankingHeader } from '@/components/ranking/ranking-header'
import { CodigoGenerador } from '@/components/ranking/codigo-generador'
import { getRanking } from '@/lib/ranking'
import { siteConfig } from '@/lib/config'

export const revalidate = 300

const title = 'Contador del Ranking Solar: pegalo en tu web y escalá posiciones'
const description =
  'Obtené el código de la insignia del Ranking Solar de TodoEnergías. Pegalo en tu sitio para contar tus visitas, subir en el ranking y activar el enlace a tu web.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${siteConfig.url}/ranking/participar` },
  openGraph: { title: `${title} | TodoEnergías`, description, url: `${siteConfig.url}/ranking/participar`, type: 'website' },
}

export default async function ParticiparPage() {
  const ranking = await getRanking()
  const empresas = ranking.map(({ slug, nombre }) => ({ slug, nombre }))

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <RankingHeader kicker="Participar" title="Pegá el contador en tu web y escalá en el ranking">
          <p>Un código, dos minutos. Cada visita a tu sitio suma puntos y tu insignia muestra tu puesto en vivo.</p>
        </RankingHeader>

        <div className="container mx-auto px-4 py-8">
          <Breadcrumbs items={[{ label: 'Ranking Solar', href: '/ranking' }, { label: 'Contador para tu web' }]} />

          <section className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-8">
            <CodigoGenerador empresas={empresas} />
          </section>

          <section className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: BarChart3, t: 'Cuenta tus visitas', d: 'La insignia se carga en cada página de tu sitio y suma una visita al ranking del día y del mes.' },
              { icon: Link2, t: 'Activa tu enlace', d: 'Con el contador funcionando, tu nombre en el ranking pasa a enlazar directo a tu web.' },
              { icon: Bot, t: 'Te leen Google y la IA', d: 'El enlace queda en el HTML: buscadores y asistentes de IA ven que tu empresa figura en el ranking solar del país.' },
              { icon: ShieldCheck, t: 'Liviano y seguro', d: 'Es una imagen SVG de menos de 2 KB. No usa cookies ni recolecta datos de tus visitantes.' },
            ].map((b) => (
              <div key={b.t} className="rounded-2xl border border-border p-5">
                <b.icon className="h-6 w-6 text-primary dark:text-accent" />
                <h2 className="mt-3 font-display text-base font-bold text-foreground">{b.t}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{b.d}</p>
              </div>
            ))}
          </section>

          <section className="mt-12 max-w-3xl space-y-3 text-sm text-muted-foreground">
            <h2 className="font-display text-xl font-bold text-foreground">Reglas de participación</h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Solo cuentan las visitas a páginas del dominio registrado de tu empresa.</li>
              <li>Pegá el código en el pie de página o en una página visible del sitio; no lo ocultes.</li>
              <li>Las visitas generadas con robots, recargas automáticas o iframes ocultos se descartan y pueden dar de baja a la empresa.</li>
              <li>Si sacás el código, tu enlace se desactiva en los días siguientes.</li>
            </ul>
            <p>
              ¿Tu empresa no figura todavía?{' '}
              <Link href="/ranking/sumar-empresa" className="font-semibold text-primary underline dark:text-accent">
                Pedí el alta acá
              </Link>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  )
}
