'use client'

import { useState } from 'react'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { actividades } from '@/lib/ranking-shared'

interface SolicitudFormProps {
  tipoInicial?: 'alta' | 'enlace' | 'patrocinio'
  empresaInicial?: string
  planes?: string[]
  planInicial?: string
}

const tipos = [
  { id: 'alta', label: 'Sumar mi empresa al ranking' },
  { id: 'enlace', label: 'Activar el enlace a mi web' },
  { id: 'patrocinio', label: 'Patrocinar el ranking' },
]

const field = 'mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-accent'

export function SolicitudForm({ tipoInicial = 'alta', empresaInicial = '', planes, planInicial }: SolicitudFormProps) {
  const [tipo, setTipo] = useState<string>(tipoInicial)
  const [estado, setEstado] = useState<'idle' | 'enviando' | 'ok' | 'error'>('idle')
  const [error, setError] = useState('')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setEstado('enviando')
    setError('')
    const data = Object.fromEntries(new FormData(e.currentTarget).entries())
    try {
      const res = await fetch('/api/ranking/solicitud', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, tipo }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Error')
      setEstado('ok')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error')
      setEstado('error')
    }
  }

  if (estado === 'ok') {
    return (
      <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <p className="mt-3 font-display text-xl font-bold text-foreground">¡Recibimos tu solicitud!</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Te escribimos en las próximas 48 h hábiles. Mientras tanto, pegá el contador en tu web para empezar a sumar visitas.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <fieldset>
        <legend className="text-sm font-semibold text-foreground">¿Qué necesitás?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {tipos.map((t) => (
            <label
              key={t.id}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-border p-3 text-sm has-[:checked]:border-accent has-[:checked]:bg-accent/15"
            >
              <input type="radio" name="tipo_radio" value={t.id} checked={tipo === t.id} onChange={() => setTipo(t.id)} className="accent-[var(--accent)]" />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Empresa *
          <input name="empresa" required defaultValue={empresaInicial} maxLength={120} className={field} />
        </label>
        <label className="text-sm font-medium">
          Sitio web
          <input name="web" type="url" placeholder="https://" maxLength={200} className={field} />
        </label>
        <label className="text-sm font-medium">
          Email *
          <input name="email" type="email" required maxLength={160} className={field} />
        </label>
        <label className="text-sm font-medium">
          Teléfono / WhatsApp
          <input name="telefono" maxLength={40} className={field} />
        </label>
        <label className="text-sm font-medium">
          Provincia
          <input name="provincia" maxLength={60} className={field} />
        </label>
        {tipo === 'patrocinio' && planes ? (
          <label className="text-sm font-medium">
            Plan
            <select name="plan" defaultValue={planInicial} className={field}>
              {planes.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
        ) : (
          <label className="text-sm font-medium">
            Actividad
            <select name="actividad" className={field}>
              {Object.entries(actividades).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <label className="block text-sm font-medium">
        Mensaje
        <textarea
          name="mensaje"
          rows={3}
          maxLength={2000}
          placeholder={tipo === 'enlace' ? 'Indicá en qué página de tu sitio pegaste el enlace al ranking' : ''}
          className="mt-1.5 w-full rounded-lg border border-input bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-accent"
        />
      </label>
      {/* Honeypot anti-spam */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      {estado === 'error' && <p className="text-sm text-destructive">{error}</p>}
      <button
        type="submit"
        disabled={estado === 'enviando'}
        className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-accent-foreground transition-transform hover:-translate-y-0.5 disabled:opacity-60"
      >
        {estado === 'enviando' && <Loader2 className="h-4 w-4 animate-spin" />}
        Enviar solicitud
      </button>
    </form>
  )
}
