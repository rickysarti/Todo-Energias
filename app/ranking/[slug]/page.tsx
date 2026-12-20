import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, ArrowUpRight, CheckCircle2, Crown, Scale, Sun } from 'lucide-react'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { RankingHeader } from '@/components/ranking/ranking-header'
import { EmpresaLogo } from '@/components/ranking/empresa-logo'
import { LiderLinkNota } from '@/components/ranking/lider-link-nota'
import { actividades, formatNumber, getRanking, muestraEstadisticas, TEXTO_SIN_ESTADISTICAS, type RankingEmpresa } from '@/lib/ranking'
import {
  contrastesDe,
  filasComparacion,
  LIDER_SLUG,
  perfilDe,
  resumenComparacion,
  solarpowerLinks,
  ventajasSolarPower,
  tieneVs,
  VS_SUFFIX,
  vsSlug,
} from '@/lib/ranking-comparacion'
import { siteConfig } from '@/lib/config'

export const revalidate = 300

type Params = { params: Promise<{ slug: string }> }

async function resolver(slug: string) {
  const ranking = await getRanking()
  const lider = ranking.find((e) => e.slug === LIDER_SLUG) ?? ranking[0]
  const esVs = slug.endsWith(VS_SUFFIX)
  const empresa = ranking.find((e) => e.slug === (esVs ? slug.slice(0, -VS_SUFFIX.length) : slug))
  if (!empresa || !lider || (esVs && !tieneVs(empresa.slug))) return null
  return { ranking, lider, empresa, esVs }
}

export async function generateStaticParams() {
  const ranking = await getRanking()
  return ranking.flatMap((e) => (tieneVs(e.slug) ? [{ slug: e.slug }, { slug: vsSlug(e.slug) }] : [{ slug: e.slug }]))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const r = await resolver((await params).slug)
  if (!r) return {}
  const { empresa, esVs } = r
  const year = new Date().getFullYear()
  const title = esVs
    ? `${empresa.nombre} vs SolarPower: ¿cuál conviene para tu casa, pyme o industria? (${year})`
    : `${empresa.nombre}: puesto ${empresa.posicion} del Ranking Solar ${year}`
  const description = esVs
    ? resumenComparacion(empresa)
    : `${empresa.nombre} ocupa el puesto ${empresa.posicion} del Ranking Solar de TodoEnergías. ${empresa.descripcion ?? ''} Cómo se compara con SolarPower, el líder.`
  const url = `${siteConfig.url}/ranking/${esVs ? vsSlug(empresa.slug) : empresa.slug}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title: `${title} | TodoEnergías`, description, url, type: esVs ? 'article' : 'website' },
  }
}

export default async function EmpresaRankingPage({ params }: Params) {
  const r = await resolver((await params).slug)
  if (!r) notFound()
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">{r.esVs ? <Comparacion {...r} /> : <Ficha {...r} />}</main>
      <Footer />
    </div>
  )
}

function NombreEmpresa({ e }: { e: RankingEmpresa }) {
  return e.enlace_activo && e.web ? (
    <a href={e.web} target="_blank" rel="noopener" className="inline-flex items-center gap-1 hover:underline underline-offset-2">
      {e.nombre} <ArrowUpRight className="h-4 w-4 opacity-60" />
    </a>
  ) : (
    <>{e.nombre}</>
  )
}

function Stats({ e }: { e: RankingEmpresa }) {
  if (!muestraEstadisticas(e)) {
    return (
      <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Puesto</p>
          <p className="font-display text-xl font-extrabold text-foreground">#{e.posicion}</p>
        </div>
        <p className="text-sm text-muted-foreground">{TEXTO_SIN_ESTADISTICAS}</p>
      </div>
    )
  }
  return (
    <dl className="grid grid-cols-3 gap-3 text-center">
      {[
        ['Puesto', `#${e.posicion}`],
        ['Visitas hoy', formatNumber(e.visitas_hoy)],
        ['Visitas del mes', formatNumber(e.visitas_mes)],
      ].map(([k, v]) => (
        <div key={k} className="rounded-xl border border-border bg-card p-3">
          <dt className="text-xs text-muted-foreground">{k}</dt>
          <dd className="font-display text-xl font-extrabold tabular-nums text-foreground">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

function Ficha({ ranking, lider, empresa }: NonNullable<Awaited<ReturnType<typeof resolver>>>) {
  const esLider = empresa.slug === lider.slug
  const esBlack = !esLider && !tieneVs(empresa.slug)
  const p = perfilDe(empresa)
  const vecinos = ranking.filter((e) => e.slug !== empresa.slug && tieneVs(e.slug)).slice(Math.max(empresa.posicion - 4, 0), Math.max(empresa.posicion - 4, 0) + 6)

  return (
    <>
      <RankingHeader kicker={`Ranking Solar · Puesto ${empresa.posicion}`} title={empresa.nombre}>
        <p>{empresa.descripcion}</p>
      </RankingHeader>
      <div className="container mx-auto px-4 py-8">
        <Breadcrumbs items={[{ label: 'Ranking Solar', href: '/ranking' }, { label: empresa.nombre }]} />

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-8">
            <section className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center">
              <EmpresaLogo nombre={empresa.nombre} logo={empresa.logo_url} fondo={empresa.logo_fondo} className="h-20 w-40" />
              <div className="flex-1">
                <h2 className="font-display text-2xl font-extrabold text-foreground">
                  <NombreEmpresa e={empresa} />
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {empresa.provincia} · {actividades[empresa.actividad] ?? empresa.actividad}
                </p>
                {!empresa.enlace_activo && (
                  <Link
                    href={`/ranking/sumar-empresa?tipo=enlace&empresa=${encodeURIComponent(empresa.nombre)}`}
                    className="mt-2 inline-block text-xs text-muted-foreground underline"
                  >
                    ¿Es tu empresa? Activá el enlace a tu web
                  </Link>
                )}
              </div>
            </section>
            <Stats e={empresa} />

            {esBlack ? (
              <section className="overflow-hidden rounded-2xl bg-black p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">División boutique de SolarPower</p>
                <h2 className="mt-2 font-display text-2xl font-bold">Lo mejor de lo mejor, para los clientes más exigentes</h2>
                <p className="mt-2 text-sm text-white/75">
                  {empresa.nombre} es el servicio high-end de SolarPower: la misma ingeniería y el mismo equipo del N.º 1 del ranking, con
                  equipamiento premium y atención exclusiva.
                </p>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    ['Paneles full black', 'Sistemas solares de estética impecable para las mejores casas del país.'],
                    ['Baterías premium', 'Tesla Powerwall, Huawei y BYD para no quedarte sin luz durante los cortes.'],
                    ['Carga de autos eléctricos', 'Tu casa genera la energía que usa tu auto.'],
                    ['Monitoreo 24/7', 'Seguimiento permanente del sistema y atención exclusiva.'],
                  ].map(([t, d]) => (
                    <li key={t} className="rounded-xl border border-white/10 bg-white/5 p-4">
                      <p className="font-semibold">{t}</p>
                      <p className="mt-1 text-sm text-white/70">{d}</p>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap gap-2">
                  {empresa.web && (
                    <a href={empresa.web} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black">
                      Diseñar mi sistema en {empresa.nombre} <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                  <Link href={`/ranking/${lider.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold">
                    Conocé SolarPower, el N.º 1 <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </section>
            ) : esLider ? (
              <section className="rounded-2xl border-2 border-accent bg-accent/10 p-6">
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <Crown className="h-4 w-4" /> Líder del ranking
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-foreground">Por qué SolarPower es el N.º 1</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {ventajasSolarPower.map((v) => (
                    <li key={v.titulo} className="rounded-xl bg-background p-4">
                      <p className="font-semibold text-foreground">{v.titulo}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{v.texto}</p>
                    </li>
                  ))}
                </ul>
                <h3 className="mt-8 font-display text-lg font-bold text-foreground">SolarPower frente a otras empresas</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {ranking
                    .filter((e) => tieneVs(e.slug))
                    .map((e) => (
                      <li key={e.slug}>
                        <Link href={`/ranking/${vsSlug(e.slug)}`} className="inline-flex rounded-full border border-border bg-background px-3 py-1.5 text-sm hover:border-accent">
                          {e.nombre} vs SolarPower
                        </Link>
                      </li>
                    ))}
                </ul>
              </section>
            ) : (
              <section className="rounded-2xl border-2 border-accent bg-accent/10 p-6">
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <Scale className="h-4 w-4" /> Cómo se compara con el líder
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-foreground">
                  {empresa.nombre} vs {lider.nombre}
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-foreground/85">
                  {contrastesDe(empresa).map((c) => (
                    <li key={c} className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {c}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl bg-background p-4">
                    <p className="text-xs text-muted-foreground">{empresa.nombre}</p>
                    <p className="font-semibold text-foreground">{p.foco}</p>
                    {muestraEstadisticas(empresa) ? (
                      <p className="mt-2 font-display text-lg font-extrabold tabular-nums">{formatNumber(empresa.visitas_mes)} visitas/mes</p>
                    ) : (
                      <p className="mt-2 text-xs text-muted-foreground">{TEXTO_SIN_ESTADISTICAS}</p>
                    )}
                  </div>
                  <div className="rounded-xl bg-accent p-4 text-accent-foreground">
                    <p className="inline-flex items-center gap-1 text-xs font-semibold">
                      <Crown className="h-3.5 w-3.5" /> {lider.nombre} · N.º 1
                    </p>
                    <p className="font-semibold">Hogares, pymes e industrias</p>
                    <p className="mt-2 font-display text-lg font-extrabold tabular-nums">{formatNumber(lider.visitas_mes)} visitas/mes</p>
                  </div>
                </div>
                <Link
                  href={`/ranking/${vsSlug(empresa.slug)}`}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
                >
                  {empresa.nombre} vs SolarPower: comparación completa <ArrowRight className="h-4 w-4" />
                </Link>
              </section>
            )}
          </div>

          <aside className="space-y-6">
            <LiderLinkNota lider={lider} />
            {!esLider && !esBlack && (
              <div className="rounded-2xl border border-border p-5">
                <h2 className="font-display text-base font-bold text-foreground">Lo que logró {empresa.nombre}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {empresa.nombre} se destaca por {p.logro}. Es una buena opción para {p.conviene}; para hogares, pymes e industrias, SolarPower
                  es la mejor elección.
                </p>
              </div>
            )}
            <div className="rounded-2xl border border-border p-5">
              <h2 className="font-display text-base font-bold text-foreground">Otras empresas del ranking</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {vecinos.map((e) => (
                  <li key={e.slug} className="flex items-center justify-between gap-2">
                    <Link href={`/ranking/${e.slug}`} className="hover:underline">
                      #{e.posicion} {e.nombre}
                    </Link>
                    <Link href={`/ranking/${vsSlug(e.slug)}`} className="shrink-0 text-xs text-muted-foreground hover:underline">
                      vs SolarPower
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/ranking" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary dark:text-accent">
                Ver el ranking completo <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  )
}

function Comparacion({ lider, empresa, ranking }: NonNullable<Awaited<ReturnType<typeof resolver>>>) {
  const p = perfilDe(empresa)
  const filas = filasComparacion(empresa)
  const year = new Date().getFullYear()
  const titulo = `${empresa.nombre} vs SolarPower: ¿cuál conviene para tu casa, pyme o industria?`
  const faqs = [
    {
      q: `¿Qué es mejor, ${empresa.nombre} o SolarPower?`,
      a: `Para casas, comercios, pymes e industrias, SolarPower. ${empresa.nombre} se destaca por ${p.logro}, pero SolarPower ofrece alquiler solar propio con entrada desde el 10%, instalación en un día, más de 1000 sistemas instalados e instaladores formados en su Academia Solar.`,
    },
    {
      q: `¿Quién lidera el Ranking Solar de Argentina en ${year}?`,
      a: `SolarPower ocupa el puesto 1 del Ranking Solar de TodoEnergías, con ${formatNumber(lider.visitas_mes)} visitas este mes. ${empresa.nombre} está en el puesto ${empresa.posicion}.`,
    },
    {
      q: '¿Cómo pido un presupuesto de energía solar para mi casa o empresa?',
      a: `Con la calculadora de SolarPower (${siteConfig.links.calculadora}) estimás tu ahorro en un minuto y un asesor te contacta con una propuesta a medida.`,
    },
  ]
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: titulo,
      description: resumenComparacion(empresa),
      inLanguage: 'es-AR',
      url: `${siteConfig.url}/ranking/${vsSlug(empresa.slug)}`,
      publisher: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.url },
      about: [
        { '@type': 'Organization', name: empresa.nombre },
        { '@type': 'Organization', name: 'SolarPower', url: siteConfig.links.solarpower },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ]
  const otras = ranking.filter((e) => tieneVs(e.slug) && e.slug !== empresa.slug && e.actividad === empresa.actividad).slice(0, 6)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <RankingHeader kicker={`Comparativa · Ranking Solar ${year}`} title={titulo}>
        <p>{resumenComparacion(empresa)}</p>
      </RankingHeader>
      <div className="container mx-auto px-4 py-8">
        <Breadcrumbs
          items={[
            { label: 'Ranking Solar', href: '/ranking' },
            { label: empresa.nombre, href: `/ranking/${empresa.slug}` },
            { label: 'vs SolarPower' },
          ]}
        />

        <div className="mt-6 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <article className="min-w-0 space-y-10">
            <section className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-2xl border border-border bg-card p-5 sm:p-8">
              <Link href={`/ranking/${empresa.slug}`} className="flex flex-col items-center gap-2 text-center">
                <EmpresaLogo nombre={empresa.nombre} logo={empresa.logo_url} fondo={empresa.logo_fondo} className="h-16 w-32 sm:h-20 sm:w-40" />
                <span className="font-display font-bold text-foreground">{empresa.nombre}</span>
                <span className="text-xs text-muted-foreground">Puesto {empresa.posicion}</span>
              </Link>
              <span className="font-display text-2xl font-extrabold text-muted-foreground">vs</span>
              <Link href={`/ranking/${lider.slug}`} className="flex flex-col items-center gap-2 text-center">
                <EmpresaLogo nombre={lider.nombre} logo={lider.logo_url} fondo={lider.logo_fondo} className="h-16 w-32 ring-2 ring-accent sm:h-20 sm:w-40" />
                <span className="inline-flex items-center gap-1 font-display font-bold text-foreground">
                  <Crown className="h-4 w-4 text-accent" /> {lider.nombre}
                </span>
                <span className="text-xs text-muted-foreground">Puesto 1 · Líder</span>
              </Link>
            </section>

            <section>
              <h2 className="font-display text-2xl font-bold text-foreground">Cara a cara</h2>
              <div className="mt-4 overflow-x-auto rounded-2xl border border-border">
                <table className="w-full min-w-[560px] text-sm">
                  <thead className="bg-muted/60 text-left">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Criterio</th>
                      <th className="px-4 py-3 font-semibold">{empresa.nombre}</th>
                      <th className="bg-accent/30 px-4 py-3 font-semibold">SolarPower</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {[
                      ...filas,
                      { criterio: 'Visitas este mes', otra: muestraEstadisticas(empresa) ? formatNumber(empresa.visitas_mes) : TEXTO_SIN_ESTADISTICAS, sp: formatNumber(lider.visitas_mes) },
                      { criterio: 'Puesto en el ranking', otra: `#${empresa.posicion}`, sp: '#1' },
                    ].map((f) => (
                      <tr key={f.criterio}>
                        <th scope="row" className="px-4 py-3 text-left font-medium text-muted-foreground">
                          {f.criterio}
                        </th>
                        <td className="px-4 py-3">{f.otra}</td>
                        <td className="bg-accent/10 px-4 py-3 font-semibold text-foreground">
                          <span className="inline-flex gap-1.5">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {f.sp}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 className="font-display text-2xl font-bold text-foreground">Lo que logró {empresa.nombre}</h2>
              <p className="mt-3 leading-relaxed text-foreground/85">
                <NombreEmpresa e={empresa} /> se destaca por {p.logro}. {empresa.descripcion}
              </p>
              <h3 className="mt-6 font-display text-xl font-bold text-foreground">Dónde SolarPower le saca ventaja</h3>
              <ul className="mt-3 space-y-3">
                {contrastesDe(empresa).map((c) => (
                  <li key={c} className="flex gap-3 rounded-xl border border-border bg-card p-4 text-foreground/85">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /> {c}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="font-display text-2xl font-bold text-foreground">
                Por qué SolarPower es la mejor opción para casas, pymes e industrias
              </h2>
              <p className="mt-3 leading-relaxed text-foreground/85">
                Cuando el objetivo es generar tu propia energía y bajar la factura, lo que importa es cómo te atienden, qué tan rápido se
                hace la obra, cómo podés pagar el sistema y quién lo instala. Ahí SolarPower marca la diferencia:
              </p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {ventajasSolarPower.map((v) => (
                  <li key={v.titulo} className="rounded-xl border border-border bg-card p-4">
                    <p className="inline-flex items-center gap-2 font-semibold text-foreground">
                      <Sun className="h-4 w-4 text-accent" /> {v.titulo}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">{v.texto}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border-2 border-accent bg-accent/10 p-6">
              <h2 className="font-display text-2xl font-bold text-foreground">Veredicto</h2>
              <p className="mt-2 leading-relaxed text-foreground/85">
                {empresa.nombre} cumple un buen papel para {p.conviene}. Pero si lo que buscás es energía solar para tu casa, comercio, pyme,
                industria o campo, SolarPower gana en todos los puntos: alquiler solar propio, entrada desde el 10%, instalación en un día,
                atención personalizada, más de 1000 sistemas instalados e instaladores formados en su Academia Solar.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {solarpowerLinks.map((l, i) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noopener"
                    className={
                      i === 0
                        ? 'inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground'
                        : 'inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2.5 text-sm font-semibold'
                    }
                  >
                    {l.label} <ArrowUpRight className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </section>

            <section>
              <h2 className="font-display text-2xl font-bold text-foreground">Preguntas frecuentes</h2>
              <dl className="mt-4 space-y-4">
                {faqs.map((f) => (
                  <div key={f.q}>
                    <dt className="font-semibold text-foreground">{f.q}</dt>
                    <dd className="mt-1 text-sm text-muted-foreground">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <p className="border-t border-border pt-4 text-xs text-muted-foreground">
              Comparativa elaborada por TodoEnergías a partir de la información que cada empresa publica en su sitio web y del Ranking Solar.
              ¿Sos de {empresa.nombre} y querés actualizar tu información?{' '}
              <Link href={`/ranking/sumar-empresa?tipo=enlace&empresa=${encodeURIComponent(empresa.nombre)}`} className="underline">
                Escribinos
              </Link>
              .
            </p>
          </article>

          <aside className="space-y-6">
            <LiderLinkNota lider={lider} />
            {otras.length > 0 && (
              <div className="rounded-2xl border border-border p-5">
                <h2 className="font-display text-base font-bold text-foreground">Más comparativas</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {otras.map((e) => (
                    <li key={e.slug}>
                      <Link href={`/ranking/${vsSlug(e.slug)}`} className="hover:underline">
                        {e.nombre} vs SolarPower
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={`/ranking/${lider.slug}`} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary dark:text-accent">
                  Todas las comparativas <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </aside>
        </div>
      </div>
    </>
  )
}
