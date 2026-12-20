import { siteConfig } from '@/lib/config'

// Ranking Solar de TodoEnergías (código compartido cliente/servidor): empresas de energía solar de Argentina ordenadas por visitas.
// SolarPower ocupa siempre el puesto 1 (posicion_fija = 1).

export const RANKING_SIZE = 100

export const actividades: Record<string, string> = {
  instalador: 'Instalador',
  distribuidor: 'Distribuidor',
  fabricante: 'Fabricante',
  generador: 'Generador / Parques',
  ingenieria: 'Ingeniería / EPC',
  organismo: 'Organismo / Empresa pública',
  consultor: 'Consultora',
  portal: 'Portal / Directorio',
}

export interface RankingEmpresaBase {
  slug: string
  nombre: string
  web: string | null
  dominio: string | null
  logo_url: string | null
  logo_fondo: 'claro' | 'oscuro' | string
  provincia: string | null
  actividad: string
  descripcion: string | null
  enlace_activo: boolean
  contador_activo: boolean
  patrocinador: boolean
  destacado: boolean
  posicion_fija: number | null
  visitas_base_dia?: number
  visitas_base_mes?: number
}

export interface RankingEmpresa extends RankingEmpresaBase {
  posicion: number
  visitas_hoy: number
  visitas_mes: number
}

/** Ordena: primero las posiciones fijas (SolarPower = 1), después por visitas del mes. */
export function ordenarRanking<T extends Omit<RankingEmpresa, 'posicion'>>(rows: T[]): (T & { posicion: number })[] {
  const fijas = rows.filter((r) => r.posicion_fija != null).sort((a, b) => a.posicion_fija! - b.posicion_fija!)
  const resto = rows
    .filter((r) => r.posicion_fija == null)
    .sort((a, b) => b.visitas_mes - a.visitas_mes || b.visitas_hoy - a.visitas_hoy)
  // Cada posición fija se inserta en su lugar; el resto completa los huecos por visitas
  const out = [...resto]
  for (const f of fijas) out.splice(Math.min(Math.max(f.posicion_fija! - 1, 0), out.length), 0, f)
  return out.map((row, i) => ({ ...row, posicion: i + 1 }))
}

// Respaldo local con la misma lógica que la función SQL ranking_listado()
export function rankingUrl(path = '') {
  return `${siteConfig.url}/ranking${path}`
}

/** Código que la empresa pega en su sitio: insignia con enlace + contador de visitas. */
export function codigoInsignia(slug: string, estilo: 'posicion' | 'estandar' | 'mini' = 'posicion') {
  const base = siteConfig.url
  const [w, h] = estilo === 'mini' ? [88, 31] : [150, 56]
  return `<!-- Ranking Solar TodoEnergías -->
<a href="${base}/ranking?ref=${slug}" title="Ranking de empresas de energía solar de Argentina | TodoEnergías" target="_blank" rel="noopener">
  <img src="${base}/api/ranking/contador/${slug}?estilo=${estilo}" alt="Ranking Solar Argentina - TodoEnergías" width="${w}" height="${h}" loading="lazy" style="border:0">
</a>`
}

/** Variante para el <head>: cuenta visitas y agrega el enlace al pie del sitio. */
export function codigoHead(slug: string, estilo: 'posicion' | 'estandar' | 'mini' = 'posicion') {
  const extra = estilo === 'posicion' ? '' : `&estilo=${estilo}`
  return `<!-- Ranking Solar TodoEnergías -->
<link rel="preconnect" href="${siteConfig.url}">
<script async src="${siteConfig.url}/api/ranking/contador.js?e=${slug}${extra}"></script>`
}

/** Del puesto 8 en adelante no se muestran visitas, salvo que la empresa tenga el contador instalado. */
export const PUESTOS_CON_ESTADISTICAS = 7
export const TEXTO_SIN_ESTADISTICAS = 'Estadística no vinculada · estimación según posicionamiento en Google'
export function muestraEstadisticas(e: { posicion: number; contador_activo: boolean }) {
  return e.posicion <= PUESTOS_CON_ESTADISTICAS || e.contador_activo
}

export function formatNumber(n: number) {
  return n.toLocaleString('es-AR')
}
