import type { Metadata } from 'next'
import { Check, Crown, Megaphone, Star } from 'lucide-react'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { RankingHeader } from '@/components/ranking/ranking-header'
import { SolicitudForm } from '@/components/ranking/solicitud-form'
import { siteConfig } from '@/lib/config'
import { cn } from '@/lib/utils'

const title = 'Patrociná el Ranking Solar y destacá tu empresa'
const description =
  'Planes de patrocinio del Ranking Solar de TodoEnergías: enlace directo a tu web, logo destacado, presencia en la portada y en el newsletter del portal de energía de Argentina.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${siteConfig.url}/ranking/patrocinar` },
  openGraph: { title: `${title} | TodoEnergías`, description, url: `${siteConfig.url}/ranking/patrocinar`, type: 'website' },
}

const planes = [
  {
    nombre: 'Enlace',
    icon: Star,
    bajada: 'Para empresas que quieren link a su web sin poner el contador.',
    items: ['Enlace directo a tu web desde el ranking', 'Logo en tu fila del ranking', 'Insignia “Enlace activo”'],
  },
  {
    nombre: 'Destacado',
    icon: Megaphone,
    bajada: 'Más visibilidad dentro del ranking y del portal.',
    items: [
      'Todo lo del plan Enlace',
      'Logo en “Empresas con enlace activo”',
      'Mención en una nota de la sección Industria',
      'Aparición en el newsletter semanal',
    ],
    destacado: true,
  },
  {
    nombre: 'Partner oficial',
    icon: Crown,
    bajada: 'Máxima presencia en todo TodoEnergías.',
    items: [
      'Todo lo del plan Destacado',
      'Logo en la franja del ranking en la portada',
      'Banner en las notas de energía solar',
      'Informe mensual de visitas y clics',
    ],
  },
]

export default function PatrocinarPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <RankingHeader kicker="Patrocinio" title="Impulsá tu marca en el ranking solar del país">
          <p>Llegá a hogares, pymes, industrias e instaladores que buscan energía solar todos los días en TodoEnergías.</p>
        </RankingHeader>

        <div className="container mx-auto px-4 py-8">
          <Breadcrumbs items={[{ label: 'Ranking Solar', href: '/ranking' }, { label: 'Patrocinar' }]} />

          <section className="mt-6 grid gap-5 md:grid-cols-3">
            {planes.map((p) => (
              <div
                key={p.nombre}
                className={cn('flex flex-col rounded-2xl border p-6', p.destacado ? 'border-2 border-accent bg-accent/10' : 'border-border bg-card')}
              >
                <p.icon className="h-7 w-7 text-primary dark:text-accent" />
                <h2 className="mt-3 font-display text-xl font-extrabold text-foreground">{p.nombre}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{p.bajada}</p>
                <ul className="mt-4 flex-1 space-y-2 text-sm">
                  {p.items.map((i) => (
                    <li key={i} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {i}
                    </li>
                  ))}
                </ul>
                <a
                  href="#contacto"
                  className={cn(
                    'mt-6 inline-flex justify-center rounded-full px-5 py-2.5 text-sm font-semibold',
                    p.destacado ? 'bg-accent text-accent-foreground' : 'bg-primary text-primary-foreground',
                  )}
                >
                  Consultar plan {p.nombre}
                </a>
              </div>
            ))}
          </section>

          <section id="contacto" className="mt-14 grid scroll-mt-24 gap-10 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">Pedí una propuesta</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Contanos qué buscás y te enviamos una propuesta con precios y fechas disponibles. El puesto 1 corresponde al patrocinador
                oficial del ranking.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-8">
              <SolicitudForm tipoInicial="patrocinio" planes={planes.map((p) => p.nombre)} planInicial="Destacado" />
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  )
}
