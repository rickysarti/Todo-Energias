import { cn } from '@/lib/utils'

interface EmpresaLogoProps {
  nombre: string
  logo: string | null
  fondo?: string
  className?: string
}

// Logo de la empresa en una "ficha" de tamaño fijo. Si no hay logo, muestra las iniciales.
export function EmpresaLogo({ nombre, logo, fondo = 'claro', className }: EmpresaLogoProps) {
  const iniciales = nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
  return (
    <span
      className={cn(
        'flex h-12 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border p-1.5',
        fondo === 'negro' ? 'border-transparent bg-black' : fondo === 'oscuro' ? 'border-transparent bg-[var(--brand-carbon,#333C47)]' : 'border-border bg-white',
        className,
      )}
    >
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt={`Logo de ${nombre}`} loading="lazy" className="max-h-full max-w-full object-contain" />
      ) : (
        <span className="font-display text-lg font-extrabold tracking-tight text-primary">{iniciales}</span>
      )}
    </span>
  )
}
