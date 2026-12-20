import { createPublicClient } from '@/lib/supabase/public'
import { ordenarRanking, type RankingEmpresa } from '@/lib/ranking-shared'

export * from '@/lib/ranking-shared'

async function listadoLocal(): Promise<Omit<RankingEmpresa, 'posicion'>[]> {
  const { rankingSeed } = await import('@/lib/ranking-data')
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }))
  const fracDia = (now.getHours() * 60 + now.getMinutes() + 30) / 1470
  const diasMes = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const fracMes = (now.getDate() - 1 + (now.getHours() + 1) / 24) / diasMes
  return rankingSeed.map((e) => ({
    ...e,
    visitas_hoy: Math.round((e.visitas_base_dia ?? 0) * fracDia),
    visitas_mes: Math.round((e.visitas_base_mes ?? 0) * fracMes),
  }))
}

export async function getRanking(): Promise<RankingEmpresa[]> {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) throw new Error('sin supabase')
    const supabase = createPublicClient()
    const { data, error } = await supabase.rpc('ranking_listado')
    if (error || !data?.length) throw error ?? new Error('ranking vacío')
    return ordenarRanking(data as Omit<RankingEmpresa, 'posicion'>[])
  } catch (e) {
    console.error('ranking: usando respaldo local', e)
    return ordenarRanking(await listadoLocal())
  }
}

