import { NextRequest } from 'next/server'
import { createPublicClient } from '@/lib/supabase/public'
import { getRanking, type RankingEmpresa } from '@/lib/ranking'

// Insignia + contador del Ranking Solar. Cada carga de la imagen desde el sitio de la empresa suma una visita.
export const dynamic = 'force-dynamic'

let cache: { at: number; rows: RankingEmpresa[] } | null = null
async function rankingCacheado() {
  if (!cache || Date.now() - cache.at > 5 * 60_000) cache = { at: Date.now(), rows: await getRanking() }
  return cache.rows
}

function hostDe(url: string | null) {
  if (!url) return null
  try {
    return new URL(url).hostname.replace(/^www\d?\./, '').toLowerCase()
  } catch {
    return null
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

function svgInsignia(estilo: string, posicion: number | null) {
  const sol = (cx: number, cy: number, r: number) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FCCF0A"/>` +
    Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4
      const x1 = cx + Math.cos(a) * (r + 2), y1 = cy + Math.sin(a) * (r + 2)
      const x2 = cx + Math.cos(a) * (r + 5), y2 = cy + Math.sin(a) * (r + 5)
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#FCCF0A" stroke-width="2" stroke-linecap="round"/>`
    }).join('')

  if (estilo === 'mini') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="88" height="31" viewBox="0 0 88 31" role="img" aria-label="Ranking Solar TodoEnergías">
<rect width="88" height="31" rx="4" fill="#333C47"/>${sol(14, 15.5, 5)}
<text x="27" y="13" font-family="Montserrat,Arial,sans-serif" font-size="8" font-weight="800" fill="#FCCF0A">RANKING SOLAR</text>
<text x="27" y="24" font-family="Montserrat,Arial,sans-serif" font-size="7" fill="#fff">${posicion ? `#${posicion} · ` : ''}TodoEnergías</text></svg>`
  }
  const linea = estilo === 'posicion' && posicion ? `#${posicion} en Argentina` : 'Empresa participante'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="56" viewBox="0 0 150 56" role="img" aria-label="Ranking Solar Argentina - TodoEnergías">
<rect width="150" height="56" rx="6" fill="#333C47"/><rect y="52" width="150" height="4" fill="#FCCF0A"/>${sol(20, 24, 7)}
<text x="38" y="17" font-family="Montserrat,Arial,sans-serif" font-size="9" font-weight="800" letter-spacing=".6" fill="#FCCF0A">RANKING SOLAR</text>
<text x="38" y="32" font-family="Montserrat,Arial,sans-serif" font-size="12" font-weight="800" fill="#fff">${esc(linea)}</text>
<text x="38" y="45" font-family="Montserrat,Arial,sans-serif" font-size="8" fill="#C9CED6">todoenergias.com.ar</text></svg>`
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug: raw } = await params
  const slug = raw.replace(/\.svg$/, '').toLowerCase().slice(0, 60)
  const estilo = req.nextUrl.searchParams.get('estilo') ?? 'posicion'

  let posicion: number | null = null
  try {
    const rows = await rankingCacheado()
    const empresa = rows.find((r) => r.slug === slug)
    posicion = empresa?.posicion ?? null

    // Solo cuenta si la imagen se carga desde el dominio de la empresa (evita inflar visitas desde otros sitios)
    const ref = hostDe(req.headers.get('referer'))
    const dominio = empresa?.dominio?.replace(/^www\d?\./, '').toLowerCase()
    const esBot = /bot|crawl|spider|preview|curl|wget/i.test(req.headers.get('user-agent') ?? '')
    if (empresa && dominio && ref && (ref === dominio || ref.endsWith(`.${dominio}`)) && !esBot) {
      await createPublicClient().rpc('ranking_registrar_visita', { p_slug: slug })
    }
  } catch (e) {
    console.error('contador ranking', e)
  }

  return new Response(svgInsignia(estilo, posicion), {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
      'Access-Control-Allow-Origin': '*',
    },
  })
}
