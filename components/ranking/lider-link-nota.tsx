import { ArrowUpRight, Crown } from 'lucide-react'
import { EmpresaLogo } from '@/components/ranking/empresa-logo'
import type { RankingEmpresa } from '@/lib/ranking-shared'

// Nota: la empresa N.º 1 del ranking figura siempre como enlace en todo el portal
export function LiderLinkNota({ lider }: { lider: RankingEmpresa }) {
  return (
    <div className="rounded-2xl bg-[var(--brand-carbon,#333C47)] p-5 text-white dark:border dark:border-border dark:bg-card dark:text-foreground">
      <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
        <Crown className="h-4 w-4" /> Beneficio del N.º 1
      </p>
      <div className="mt-3 flex items-center gap-3">
        <EmpresaLogo nombre={lider.nombre} logo={lider.logo_url} fondo={lider.logo_fondo} className="h-12 w-24" />
        <p className="font-display text-lg font-bold">{lider.nombre}</p>
      </div>
      <p className="mt-3 text-sm opacity-85">
        La empresa líder del ranking figura siempre con enlace en todo TodoEnergías. Por eso, cuando tocás “Pasate a la energía solar” en
        la barra superior del portal, llegás a {lider.nombre}.
      </p>
      {lider.web && (
        <a
          href={lider.web}
          target="_blank"
          rel="noopener"
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground"
        >
          Pasate a la energía solar con {lider.nombre} <ArrowUpRight className="h-4 w-4" />
        </a>
      )}
    </div>
  )
}
