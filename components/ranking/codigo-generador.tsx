'use client'

import { useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { codigoHead, codigoInsignia } from '@/lib/ranking-shared'
import { cn } from '@/lib/utils'

interface Opcion {
  slug: string
  nombre: string
}

const estilos = [
  { id: 'posicion', label: 'Con tu puesto', w: 150, h: 56 },
  { id: 'estandar', label: 'Estándar', w: 150, h: 56 },
  { id: 'mini', label: 'Mini', w: 88, h: 31 },
] as const

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
}

// Genera el código que cada empresa pega en su sitio para sumar visitas y enlazar al ranking
export function CodigoGenerador({ empresas }: { empresas: Opcion[] }) {
  const [texto, setTexto] = useState('')
  const [estilo, setEstilo] = useState<(typeof estilos)[number]['id']>('posicion')
  const [modo, setModo] = useState<'insignia' | 'head'>('insignia')
  const [copiado, setCopiado] = useState(false)

  const elegida = useMemo(
    () => empresas.find((e) => e.nombre.toLowerCase() === texto.trim().toLowerCase() || e.slug === texto.trim().toLowerCase()),
    [empresas, texto],
  )
  const slug = elegida?.slug ?? slugify(texto)
  const codigo = slug ? (modo === 'insignia' ? codigoInsignia(slug, estilo) : codigoHead(slug, estilo)) : ''
  const est = estilos.find((e) => e.id === estilo)!

  const copiar = async () => {
    if (!codigo) return
    await navigator.clipboard.writeText(codigo)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
      <div className="space-y-5">
        <div>
          <label htmlFor="empresa-codigo" className="text-sm font-semibold text-foreground">
            1. Elegí tu empresa
          </label>
          <input
            id="empresa-codigo"
            list="empresas-ranking"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Escribí el nombre de tu empresa"
            className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-accent"
          />
          <datalist id="empresas-ranking">
            {empresas.map((e) => (
              <option key={e.slug} value={e.nombre} />
            ))}
          </datalist>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {texto && !elegida
              ? 'Tu empresa todavía no figura: pegá el código y completá el formulario de alta para que la sumemos.'
              : 'Si tu empresa ya está en el ranking, elegila de la lista.'}
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-foreground">2. Elegí el diseño</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {estilos.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => setEstilo(e.id)}
                aria-pressed={estilo === e.id}
                className={cn(
                  'flex flex-col items-center gap-2 rounded-xl border p-3 text-xs font-semibold',
                  estilo === e.id ? 'border-accent bg-accent/15' : 'border-border hover:border-accent/60',
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/ranking/contador/${elegida?.slug ?? 'solarpower'}?estilo=${e.id}`}
                  alt=""
                  width={e.w}
                  height={e.h}
                  className="max-w-full"
                />
                {e.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-foreground">3. ¿Dónde lo vas a pegar?</p>
          <div className="mt-2 inline-flex rounded-full border border-input p-1" role="group">
            {(
              [
                ['insignia', 'En el pie de página (recomendado)'],
                ['head', 'En el <head>'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setModo(id)}
                aria-pressed={modo === id}
                className={cn(
                  'rounded-full px-3 py-1.5 text-xs font-semibold sm:text-sm',
                  modo === id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {modo === 'insignia'
              ? 'El enlace queda en el HTML de tu sitio: lo ven tus visitas, Google y los asistentes de IA. Es la opción que más suma.'
              : 'El script se carga desde el <head> y agrega la insignia al final de la página (o dentro de <div id="ranking-todoenergias"></div> si lo ponés donde quieras).'}
          </p>
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-foreground">4. Copiá y pegá este código en tu sitio</p>
        <div className="relative mt-2">
          <pre className="min-h-48 overflow-x-auto whitespace-pre-wrap break-all rounded-xl bg-[var(--brand-carbon-deep,#232A33)] p-4 pr-24 font-mono text-xs leading-relaxed text-white">
            {codigo || '← Escribí el nombre de tu empresa para generar el código'}
          </pre>
          <button
            type="button"
            onClick={copiar}
            disabled={!codigo}
            className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-accent-foreground disabled:opacity-40"
          >
            {copiado ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiado ? 'Copiado' : 'Copiar'}
          </button>
        </div>
        {slug && (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-border p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/ranking/contador/${slug}?estilo=${estilo}`} alt="Vista previa de la insignia" width={est.w} height={est.h} />
            <p className="text-xs text-muted-foreground">Así se va a ver en tu sitio. El número se actualiza solo con tu puesto.</p>
          </div>
        )}
      </div>
    </div>
  )
}
