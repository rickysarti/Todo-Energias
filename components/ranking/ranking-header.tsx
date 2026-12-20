import { Trophy } from 'lucide-react'
import { RankingNav } from '@/components/ranking/ranking-nav'

interface RankingHeaderProps {
  kicker?: string
  title: string
  children?: React.ReactNode
}

// Cabecera común de las páginas del Ranking Solar
export function RankingHeader({ kicker = 'Ranking Solar TodoEnergías', title, children }: RankingHeaderProps) {
  return (
    <section className="relative overflow-hidden bg-[var(--brand-carbon,#333C47)] text-white dark:bg-card dark:text-foreground dark:border-b dark:border-border">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent/30 blur-3xl" />
      <div className="container relative mx-auto px-4 py-10 sm:py-14">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          <Trophy className="h-4 w-4" /> {kicker}
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold leading-tight text-balance sm:text-5xl">{title}</h1>
        {children && <div className="mt-4 max-w-2xl text-base opacity-85 sm:text-lg">{children}</div>}
        <div className="mt-8">
          <RankingNav />
        </div>
      </div>
    </section>
  )
}
