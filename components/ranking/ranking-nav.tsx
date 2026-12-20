'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/ranking', label: 'Ranking' },
  { href: '/ranking/participar', label: 'Contador para tu web' },
  { href: '/ranking/sumar-empresa', label: 'Sumá tu empresa' },
  { href: '/ranking/patrocinar', label: 'Patrocinar' },
]

export function RankingNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Secciones del ranking" className="-mx-4 overflow-x-auto px-4">
      <ul className="flex min-w-max gap-2">
        {tabs.map((t) => {
          const active = pathname === t.href
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex rounded-full border px-4 py-2 text-sm font-semibold transition-colors',
                  active
                    ? 'border-accent bg-accent text-accent-foreground'
                    : 'border-white/20 text-white/90 hover:bg-white/10 dark:border-border dark:text-foreground dark:hover:bg-muted',
                )}
              >
                {t.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
