import { NextRequest, NextResponse } from 'next/server'
import { createPublicClient } from '@/lib/supabase/public'

// Pedidos de alta, enlace y patrocinio del Ranking Solar -> tabla ranking_solicitudes
const TIPOS = ['alta', 'enlace', 'patrocinio', 'contacto']
const str = (v: unknown, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '') || null

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    if (body.website) return NextResponse.json({ success: true }) // honeypot anti-spam
    const tipo = TIPOS.includes(body.tipo) ? body.tipo : 'alta'
    const empresa = str(body.empresa, 120)
    const email = str(body.email, 160)?.toLowerCase()
    if (!empresa || empresa.length < 2) return NextResponse.json({ error: 'Indicá el nombre de la empresa' }, { status: 400 })
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'Email inválido' }, { status: 400 })

    const { error } = await createPublicClient().from('ranking_solicitudes').insert({
      tipo,
      empresa,
      email,
      web: str(body.web, 200),
      telefono: str(body.telefono, 40),
      provincia: str(body.provincia, 60),
      actividad: str(body.actividad, 40),
      plan: str(body.plan, 40),
      mensaje: str(body.mensaje, 2000),
    })
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (e) {
    console.error('ranking solicitud', e)
    return NextResponse.json({ error: 'No pudimos guardar la solicitud. Probá de nuevo en unos minutos.' }, { status: 500 })
  }
}
