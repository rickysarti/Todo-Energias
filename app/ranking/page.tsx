import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Code2, Crown, Link2, TrendingUp } from 'lucide-react'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { RankingHeader } from '@/components/ranking/ranking-header'
import { RankingTable } from '@/components/ranking/ranking-table'
import { EmpresaLogo } from '@/components/ranking/empresa-logo'
import { formatNumber, getRanking, RANKING_SIZE } from '@/lib/ranking'
import { siteConfig } from '@/lib/config'

export const revalidate = 300

const year = new Date().getFullYear()
const title = `Ranking de empresas de energía solar de Argentina ${year}`
const description = `Las ${RANKING_SIZE} empresas de energía solar más visitadas de Argentina: instaladores, distribuidores, fabricantes y parques solares. SolarPower lidera el Ranking Solar de TodoEnergías.`

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    'ranking empresas energía solar Argentina',
    'mejores empresas de paneles solares',
    'empresas de energía solar Argentina',
    'instaladores de paneles solares',
    'ranking solar',
    'SolarPower',
  ],
  openGraph: {
    title: `${title} | TodoEnergías`,
    description,
    type: 'website',
    url: `${siteConfig.url}/ranking`,
    images: [{ url: `${siteConfig.url}/og-image.png`, width: 1200, height: 630 }],
  },
  alternates: { canonical: `${siteConfig.url}/ranking` },
}

export default async function RankingPage() {
  const ranking = await getRanking()
  const lider = ranking[0]
  const conEnlace = ranking.filter((e) => e.enlace_activo)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: title,
    description,
    url: `${siteConfig.url}/ranking`,
    numberOfItems: ranking.length,
    itemListOrder: 'https://schema.org/ItemListOrderDescending',
    itemListElement: ranking.map((e) => ({
      '@type': 'ListItem',
      position: e.posicion,
      item: {
        '@type': 'Organization',
        name: e.nombre,
        ...(e.enlace_activo && e.web ? { url: e.web } : {}),
        ...(e.logo_url ? { logo: `${siteConfig.url}${e.logo_url}` } : {}),
        ...(e.descripcion ? { description: e.descripcion } : {}),
        address: { '@type': 'PostalAddress', addressRegion: e.provincia, addressCountry: 'AR' },
      },
    })),
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <RankingHeader title={`Ranking Solar ${year}: las empresas de energía solar más visitadas de Argentina`}>
          <p>
            Top {RANKING_SIZE} de instaladores, distribuidores, fabricantes y parques solares, ordenado por visitas. Se actualiza solo,
            todos los días.
          </p>
        </RankingHeader>

        <div className="container mx-auto px-4 py-8">
          <Breadcrumbs items={[{ label: 'Ranking Solar' }]} />

          {lider && (
            <section className="mt-6 grid gap-6 rounded-2xl border-2 border-accent bg-accent/10 p-5 sm:p-7 md:grid-cols-[auto_1fr_auto] md:items-center">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <Crown className="h-7 w-7" />
                </span>
                <EmpresaLogo nombre={lider.nombre} logo={lider.logo_url} fondo={lider.logo_fondo} className="h-16 w-36" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">N.º 1 del ranking · Patrocinador oficial</p>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-foreground">{lider.nombre}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{lider.descripcion}</p>
              </div>
              <p className="text-xs text-muted-foreground md:col-span-3 md:order-last">
                La empresa líder del ranking figura siempre con enlace en todo TodoEnergías: por eso, cuando tocás “Pasate a la energía solar” en
                la barra superior del portal, llegás a {lider.nombre}.{' '}
                <Link href={`/ranking/${lider.slug}`} className="font-semibold underline">
                  Ver ficha y comparativas
                </Link>
              </p>
              <div className="flex flex-col items-start gap-3 md:items-end">
                <p className="tabular-nums">
                  <span className="font-display text-3xl font-extrabold text-foreground">{formatNumber(lider.visitas_mes)}</span>
                  <span className="ml-1 text-sm text-muted-foreground">visitas este mes</span>
                </p>
                {lider.web && (
                  <a
                    href={lider.web}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
                  >
                    Visitar {lider.nombre} <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            </section>
          )}

          <section className="mt-10" aria-labelledby="tabla-ranking">
            <h2 id="tabla-ranking" className="mb-4 font-display text-2xl font-bold text-foreground">
              Top {RANKING_SIZE} empresas de energía solar
            </h2>
            <RankingTable empresas={ranking} />
            <p className="mt-3 text-xs text-muted-foreground">
              Visitas de hoy y del mes en curso. Para las empresas con el contador instalado se suman las visitas medidas en su sitio;
              para el resto, una estimación de tráfico. SolarPower ocupa el primer puesto como patrocinador oficial del ranking.
            </p>
          </section>

          <section className="mt-14 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: Code2,
                title: '1. Pegá el contador',
                text: 'Copiá el código de la insignia y pegalo en tu sitio. Cada visita a tu web suma en el ranking.',
                href: '/ranking/participar',
                cta: 'Obtener el código',
              },
              {
                icon: TrendingUp,
                title: '2. Escalá posiciones',
                text: 'El ranking se ordena por visitas del mes. Cuanto más tráfico tenga tu sitio, más arriba aparecés.',
                href: '/ranking/participar',
                cta: 'Cómo funciona',
              },
              {
                icon: Link2,
                title: '3. Activá tu enlace',
                text: 'Las empresas que enlazan a TodoEnergías reciben un link directo a su web desde el ranking.',
                href: '/ranking/sumar-empresa?tipo=enlace',
                cta: 'Activar mi enlace',
              },
            ].map((c) => (
              <Link key={c.title} href={c.href} className="group rounded-2xl border border-border bg-card p-6 transition-colors hover:border-accent">
                <c.icon className="h-7 w-7 text-primary dark:text-accent" />
                <h3 className="mt-3 font-display text-lg font-bold text-foreground">{c.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{c.text}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary dark:text-accent">
                  {c.cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </section>

          {conEnlace.length > 0 && (
            <section className="mt-14">
              <h2 className="font-display text-xl font-bold text-foreground">Empresas con enlace activo</h2>
              <ul className="mt-4 flex flex-wrap gap-3">
                {conEnlace.map((e) => (
                  <li key={e.slug}>
                    <a
                      href={e.web!}
                      target="_blank"
                      rel="noopener"
                      className="flex items-center gap-3 rounded-xl border border-border bg-card p-2 pr-4 text-sm font-semibold hover:border-accent"
                    >
                      <EmpresaLogo nombre={e.nombre} logo={e.logo_url} fondo={e.logo_fondo} className="h-9 w-20" />
                      {e.nombre}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-14 rounded-2xl bg-muted/50 p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-foreground">Preguntas frecuentes</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="font-semibold text-foreground">¿Cuál es la empresa de energía solar más visitada de Argentina?</dt>
                <dd className="mt-1 text-muted-foreground">
                  {lider?.nombre} encabeza el Ranking Solar de TodoEnergías en {year}, seguida por{' '}
                  {ranking.slice(1, 5).map((e) => e.nombre).join(', ')}.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">¿Cómo entra mi empresa al ranking?</dt>
                <dd className="mt-1 text-muted-foreground">
                  Completá el <Link href="/ranking/sumar-empresa" className="underline">formulario de alta</Link> y pegá el{' '}
                  <Link href="/ranking/participar" className="underline">contador</Link> en tu sitio. Es gratis.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">¿Por qué algunas empresas tienen enlace y otras no?</dt>
                <dd className="mt-1 text-muted-foreground">
                  El enlace a la web se activa para las empresas que enlazan al ranking desde su sitio o que lo patrocinan.
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  )
}
