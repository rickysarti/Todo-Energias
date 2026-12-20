import Link from 'next/link'
import { ArrowRight, Crown, Trophy } from 'lucide-react'
import { EmpresaLogo } from '@/components/ranking/empresa-logo'
import { formatNumber, getRanking } from '@/lib/ranking'

// Franja de portada: el Ranking Solar siempre primero en la home, con SolarPower en el puesto 1
export async function RankingHero() {
  const ranking = await getRanking()
  const top = ranking.slice(0, 6)
  const lider = top[0]
  if (!lider) return null

  return (
    <section
      aria-labelledby="ranking-hero-titulo"
      className="relative overflow-hidden rounded-2xl bg-[var(--brand-carbon,#333C47)] text-white dark:border dark:border-border dark:bg-card dark:text-foreground animate-[rise-in_600ms_ease-out_both]"
    >
      <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-accent/30 blur-3xl" />
      <div className="relative grid gap-6 p-5 sm:p-8 lg:grid-cols-[1fr_1.6fr] lg:items-center">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            <Trophy className="h-4 w-4" /> Ranking Solar Argentina {new Date().getFullYear()}
          </p>
          <h2 id="ranking-hero-titulo" className="mt-2 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
            Las 100 empresas de energía solar más visitadas del país
          </h2>
          <p className="mt-2 text-sm opacity-80">Visitas en tiempo real. ¿Tu empresa está? Sumala y escalá posiciones.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/ranking"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-semibold text-accent-foreground transition-transform hover:-translate-y-0.5"
            >
              Ver el ranking <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/ranking/sumar-empresa"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 font-semibold hover:bg-white/10 dark:border-border"
            >
              Sumá tu empresa
            </Link>
          </div>
        </div>

        <ol className="grid gap-2">
          {top.map((e) => (
            <li key={e.slug}>
              <Link
                href={`/ranking/${e.slug}`}
                className={
                  e.posicion === 1
                    ? 'flex items-center gap-3 rounded-xl bg-accent p-2.5 pr-4 text-accent-foreground'
                    : 'flex items-center gap-3 rounded-xl bg-white/5 p-2 pr-4 hover:bg-white/10 dark:bg-muted/40'
                }
              >
                <span className="w-7 text-center font-display text-lg font-extrabold tabular-nums">
                  {e.posicion === 1 ? <Crown className="mx-auto h-5 w-5" aria-label="1" /> : e.posicion}
                </span>
                <EmpresaLogo nombre={e.nombre} logo={e.logo_url} fondo={e.logo_fondo} className={e.posicion === 1 ? 'h-11 w-24' : 'h-9 w-20'} />
                <span className="min-w-0 flex-1 truncate font-display font-bold">{e.nombre}</span>
                <span className="text-right tabular-nums">
                  <span className="block font-display font-extrabold">{formatNumber(e.visitas_mes)}</span>
                  <span className="block text-[0.65rem] opacity-75">visitas este mes</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
