import type { Metadata } from 'next'
import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { RankingHeader } from '@/components/ranking/ranking-header'
import { SolicitudForm } from '@/components/ranking/solicitud-form'
import { siteConfig } from '@/lib/config'

const title = 'Sumá tu empresa al Ranking Solar de Argentina'
const description =
  'Alta gratuita de empresas de energía solar en el Ranking Solar de TodoEnergías: instaladores, distribuidores, fabricantes y desarrolladores de parques solares.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${siteConfig.url}/ranking/sumar-empresa` },
  openGraph: { title: `${title} | TodoEnergías`, description, url: `${siteConfig.url}/ranking/sumar-empresa`, type: 'website' },
}

export default async function SumarEmpresaPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string; empresa?: string }>
}) {
  const sp = await searchParams
  const tipo = sp.tipo === 'enlace' || sp.tipo === 'patrocinio' ? sp.tipo : 'alta'

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <RankingHeader kicker="Alta de empresas" title="Sumá tu empresa al ranking (y tu enlace)">
          <p>El alta es gratuita. Para tener enlace directo a tu web, solo tenés que enlazar al ranking desde tu sitio.</p>
        </RankingHeader>

        <div className="container mx-auto px-4 py-8">
          <Breadcrumbs items={[{ label: 'Ranking Solar', href: '/ranking' }, { label: 'Sumá tu empresa' }]} />

          <div className="mt-6 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-8">
              <SolicitudForm tipoInicial={tipo} empresaInicial={sp.empresa?.slice(0, 120) ?? ''} />
            </section>

            <aside className="space-y-6">
              <div className="rounded-2xl border border-border p-6">
                <h2 className="font-display text-lg font-bold text-foreground">Cómo conseguir el enlace a tu web</h2>
                <ol className="mt-3 space-y-3 text-sm text-muted-foreground">
                  {[
                    <>
                      Generá tu código en <Link href="/ranking/participar" className="font-semibold text-foreground underline">Contador para tu web</Link>.
                    </>,
                    <>Pegalo en el pie de página de tu sitio (o en el &lt;head&gt;).</>,
                    <>Elegí “Activar el enlace a mi web” en este formulario e indicá dónde lo pegaste.</>,
                    <>Lo verificamos y tu nombre en el ranking pasa a enlazar a tu sitio.</>,
                  ].map((paso, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                        {i + 1}
                      </span>
                      <span>{paso}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="rounded-2xl bg-muted/50 p-6 text-sm">
                <h2 className="font-display text-lg font-bold text-foreground">Qué incluye el alta</h2>
                <ul className="mt-3 space-y-2 text-muted-foreground">
                  {['Logo y ficha en el Top 100', 'Contador de visitas diario y mensual', 'Filtro por provincia y actividad', 'Insignia con tu puesto para tu web'].map(
                    (t) => (
                      <li key={t} className="flex gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> {t}
                      </li>
                    ),
                  )}
                </ul>
                <p className="mt-4">
                  ¿Querés aparecer destacado?{' '}
                  <Link href="/ranking/patrocinar" className="font-semibold text-primary underline dark:text-accent">
                    Mirá los planes de patrocinio
                  </Link>
                  .
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
