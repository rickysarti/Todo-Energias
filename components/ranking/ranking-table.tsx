'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowUpRight, BadgeCheck, Crown, Link2, Search, Plus } from 'lucide-react'
import { EmpresaLogo } from '@/components/ranking/empresa-logo'
import { actividades, formatNumber, muestraEstadisticas, RANKING_SIZE, TEXTO_SIN_ESTADISTICAS, type RankingEmpresa } from '@/lib/ranking-shared'
import { cn } from '@/lib/utils'

type Orden = 'mes' | 'hoy'

export function RankingTable({ empresas }: { empresas: RankingEmpresa[] }) {
  const [q, setQ] = useState('')
  const [act, setAct] = useState('')
  const [orden, setOrden] = useState<Orden>('mes')

  const filtradas = useMemo(() => {
    const term = q.trim().toLowerCase()
    const rows = empresas.filter(
      (e) =>
        (!act || e.actividad === act) &&
        (!term || `${e.nombre} ${e.provincia ?? ''} ${e.dominio ?? ''}`.toLowerCase().includes(term)),
    )
    // Sin filtros se respeta el orden del ranking (posiciones fijas incluidas)
    if (!term && !act && orden === 'mes') return rows
    // Con filtros, el N.º 1 (SolarPower) queda siempre arriba
    const fijas = rows.filter((r) => r.posicion_fija === 1)
    const resto = rows
      .filter((r) => r.posicion_fija !== 1)
      .sort((a, b) => (orden === 'hoy' ? b.visitas_hoy - a.visitas_hoy : b.visitas_mes - a.visitas_mes))
    return [...fijas, ...resto]
  }, [empresas, q, act, orden])

  const sinFiltros = !q && !act && orden === 'mes'
  const libres = sinFiltros ? Math.max(RANKING_SIZE - empresas.length, 0) : 0
  const actividadesUsadas = Object.entries(actividades).filter(([k]) => empresas.some((e) => e.actividad === k))

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block lg:w-80">
          <span className="sr-only">Buscar empresa</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar empresa o provincia"
            className="h-10 w-full rounded-full border border-input bg-background pl-9 pr-4 text-sm outline-none focus:ring-2 focus:ring-accent"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={act}
            onChange={(e) => setAct(e.target.value)}
            aria-label="Filtrar por actividad"
            className="h-10 rounded-full border border-input bg-background px-4 text-sm"
          >
            <option value="">Todas las actividades</option>
            {actividadesUsadas.map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <div className="inline-flex rounded-full border border-input p-1" role="group" aria-label="Ordenar por">
            {(['mes', 'hoy'] as Orden[]).map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => setOrden(o)}
                aria-pressed={orden === o}
                className={cn(
                  'rounded-full px-4 py-1.5 text-sm font-semibold',
                  orden === o ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {o === 'mes' ? 'Visitas del mes' : 'Visitas de hoy'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="hidden bg-muted/60 text-left text-xs uppercase tracking-wider text-muted-foreground md:table-header-group">
            <tr>
              <th scope="col" className="w-16 px-4 py-3 text-center">#</th>
              <th scope="col" className="px-4 py-3">Empresa</th>
              <th scope="col" className="px-4 py-3 text-right">Hoy</th>
              <th scope="col" className="px-4 py-3 text-right">Mes</th>
              <th scope="col" className="hidden px-4 py-3 lg:table-cell">Ubicación y actividad</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtradas.map((e, i) => (
              <Fila key={e.slug} e={e} puesto={sinFiltros ? e.posicion : i + 1} />
            ))}
            {filtradas.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                  No encontramos empresas con ese criterio.{' '}
                  <Link href="/ranking/sumar-empresa" className="font-semibold text-primary underline dark:text-accent">
                    Sumá la tuya
                  </Link>
                </td>
              </tr>
            )}
            {Array.from({ length: Math.min(libres, 5) }, (_, i) => (
              <PuestoLibre key={i} puesto={empresas.length + i + 1} />
            ))}
            {libres > 5 && (
              <tr className="block md:table-row">
                <td colSpan={5} className="block bg-muted/40 px-4 py-5 text-center md:table-cell">
                  <p className="font-display text-base font-bold text-foreground">
                    Puestos {empresas.length + 6} a {RANKING_SIZE}: disponibles
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    El ranking reúne a las {RANKING_SIZE} empresas de energía solar con más visitas de Argentina.{' '}
                    <Link href="/ranking/sumar-empresa" className="font-semibold text-primary underline dark:text-accent">
                      Sumá la tuya gratis
                    </Link>
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Fila({ e, puesto }: { e: RankingEmpresa; puesto: number }) {
  const lider = e.posicion_fija === 1
  const nombre = (
    <span className="inline-flex items-center gap-1.5">
      <Link href={`/ranking/${e.slug}`} className="hover:underline underline-offset-2">
        {e.nombre}
      </Link>
      {e.enlace_activo && e.web && (
        <a href={e.web} target="_blank" rel="noopener" aria-label={`Sitio web de ${e.nombre}`} title={`Ir a ${e.nombre}`} className="opacity-60 hover:opacity-100">
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      )}
    </span>
  )

  return (
    <tr className={cn('flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-4 md:table-row md:p-0', lider && 'bg-accent/15 dark:bg-accent/10')}>
      <td className="md:w-16 md:px-4 md:py-4 md:text-center">
        <span
          className={cn(
            'inline-flex h-9 w-9 items-center justify-center rounded-full font-display text-base font-extrabold tabular-nums',
            puesto === 1 ? 'bg-accent text-accent-foreground' : puesto <= 3 ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground',
          )}
        >
          {lider ? <Crown className="h-4 w-4" aria-label="Puesto 1" /> : puesto}
        </span>
      </td>
      <td className="min-w-0 basis-[calc(100%-3rem)] flex-1 md:px-4 md:py-4">
        <div className="flex items-center gap-3">
          <EmpresaLogo nombre={e.nombre} logo={e.logo_url} fondo={e.logo_fondo} className={lider ? 'h-12 w-24 md:h-14 md:w-28' : 'h-10 w-20 md:h-12 md:w-24'} />
          <div className="min-w-0">
            <p className={cn('font-display font-bold text-foreground', lider ? 'text-lg' : 'text-base')}>{nombre}</p>
            {e.descripcion && <p className="line-clamp-1 text-xs text-muted-foreground">{e.descripcion}</p>}
            <div className="mt-1 flex flex-wrap gap-1.5">
              {e.patrocinador && (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[0.7rem] font-bold text-accent-foreground">
                  <Crown className="h-3 w-3" /> Líder del ranking
                </span>
              )}
              {e.enlace_activo && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[0.7rem] font-semibold text-emerald-700 dark:text-emerald-400">
                  <Link2 className="h-3 w-3" /> Enlace activo
                </span>
              )}
              {e.contador_activo && (
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2 py-0.5 text-[0.7rem] font-semibold text-sky-700 dark:text-sky-400">
                  <BadgeCheck className="h-3 w-3" /> Contador verificado
                </span>
              )}
              {!e.slug.startsWith('solarpower') && (
                <Link
                  href={`/ranking/${e.slug}-vs-solarpower`}
                  className="rounded-full bg-muted px-2 py-0.5 text-[0.7rem] font-semibold text-foreground/80 hover:bg-accent hover:text-accent-foreground"
                >
                  {e.nombre} vs SolarPower
                </Link>
              )}
              {!e.enlace_activo && (
                <Link
                  href={`/ranking/sumar-empresa?tipo=enlace&empresa=${encodeURIComponent(e.nombre)}`}
                  className="rounded-full border border-dashed border-border px-2 py-0.5 text-[0.7rem] text-muted-foreground hover:border-accent hover:text-foreground"
                >
                  ¿Es tu empresa? Activá tu enlace
                </Link>
              )}
            </div>
          </div>
        </div>
      </td>
      {muestraEstadisticas(e) ? (
        <>
      <td className="ml-12 flex items-baseline gap-1 tabular-nums md:ml-0 md:table-cell md:px-4 md:py-4 md:text-right">
        <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          {formatNumber(e.visitas_hoy)}
        </span>
        <span className="text-xs text-muted-foreground md:hidden">hoy</span>
      </td>
      <td className="ml-auto flex items-baseline gap-1 tabular-nums md:ml-0 md:table-cell md:px-4 md:py-4 md:text-right">
        <span className={cn('font-display font-extrabold text-foreground', lider ? 'text-xl' : 'text-base')}>{formatNumber(e.visitas_mes)}</span>
        <span className="text-xs text-muted-foreground md:hidden">este mes</span>
      </td>
        </>
      ) : (
        <td colSpan={2} className="ml-12 md:ml-0 md:table-cell md:px-4 md:py-4 md:text-right">
          <span className="inline-block max-w-[15rem] text-[0.7rem] leading-snug text-muted-foreground">{TEXTO_SIN_ESTADISTICAS}</span>
        </td>
      )}
      <td className="hidden text-xs text-muted-foreground lg:table-cell lg:px-4 lg:py-4">
        <span className="block font-medium text-foreground">{e.provincia}</span>
        {actividades[e.actividad] ?? e.actividad}
      </td>
    </tr>
  )
}

function PuestoLibre({ puesto }: { puesto: number }) {
  return (
    <tr className="flex items-center gap-4 px-4 py-3 md:table-row md:p-0">
      <td className="md:w-16 md:px-4 md:py-3 md:text-center">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-border font-display text-sm font-bold tabular-nums text-muted-foreground">
          {puesto}
        </span>
      </td>
      <td className="flex-1 md:px-4 md:py-3" colSpan={4}>
        <Link
          href="/ranking/sumar-empresa"
          className="group inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <Plus className="h-4 w-4" /> Puesto disponible: <span className="font-semibold text-primary group-hover:underline dark:text-accent">sumá tu empresa al ranking</span>
        </Link>
      </td>
    </tr>
  )
}
