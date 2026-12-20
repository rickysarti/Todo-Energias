import { siteConfig } from '@/lib/config'
import type { RankingEmpresa } from '@/lib/ranking-shared'

// Comparaciones "X vs SolarPower" del Ranking Solar.
// Regla editorial: de cada empresa se dice solo en qué se especializa (su foco público y verificable);
// no se le atribuyen defectos. La diferencia se explica por las fortalezas de SolarPower.

export const LIDER_SLUG = 'solarpower'
export const VS_SUFFIX = '-vs-solarpower'

export const vsSlug = (slug: string) => `${slug}${VS_SUFFIX}`

interface Perfil {
  /** En qué se destaca la empresa (frase que completa "X se destaca en …") */
  fuerte: string
  foco: string
  escala: string
  clientes: string
  /** Para quién conviene la otra empresa */
  conviene: string
}

const perfiles: Record<string, Perfil> = {
  generador: {
    fuerte: 'desarrollar y operar centrales y parques de gran escala que inyectan energía a la red eléctrica nacional',
    foco: 'Generación eléctrica a gran escala para el sistema interconectado',
    escala: 'Parques y centrales de decenas o cientos de MW',
    clientes: 'Mercado eléctrico mayorista (CAMMESA/MATER) y grandes usuarios',
    conviene: 'grandes consumidores que compran energía renovable por contrato y el sistema eléctrico en su conjunto',
  },
  organismo: {
    fuerte: 'impulsar proyectos energéticos provinciales y grandes parques de interés público',
    foco: 'Desarrollo energético provincial y proyectos de infraestructura',
    escala: 'Proyectos de infraestructura y parques de escala provincial',
    clientes: 'El Estado provincial, la red eléctrica y socios inversores',
    conviene: 'proyectos públicos y de infraestructura a gran escala',
  },
  fabricante: {
    fuerte: 'fabricar y proveer equipamiento para la industria energética',
    foco: 'Fabricación de equipos y componentes',
    escala: 'Producción industrial de equipamiento',
    clientes: 'Integradores, distribuidores y proyectos de infraestructura',
    conviene: 'empresas que compran equipamiento para integrar en sus propios proyectos',
  },
  distribuidor: {
    fuerte: 'abastecer de paneles, inversores y baterías al mercado',
    foco: 'Venta y distribución de equipamiento solar',
    escala: 'Venta de equipos y kits',
    clientes: 'Instaladores, revendedores y compradores de equipos',
    conviene: 'quienes buscan comprar equipos sueltos o kits para instalar por su cuenta',
  },
  ingenieria: {
    fuerte: 'la ingeniería y construcción de proyectos energéticos complejos',
    foco: 'Ingeniería, construcción y montaje (EPC)',
    escala: 'Obras y proyectos de infraestructura',
    clientes: 'Desarrolladores, utilities y grandes empresas',
    conviene: 'grandes obras de infraestructura energética',
  },
  consultor: {
    fuerte: 'el asesoramiento técnico y la eficiencia energética',
    foco: 'Consultoría y estudios energéticos',
    escala: 'Estudios, auditorías y asesoramiento',
    clientes: 'Empresas y organizaciones que planifican su transición energética',
    conviene: 'organizaciones que necesitan un diagnóstico o un estudio energético',
  },
  portal: {
    fuerte: 'reunir información y oferta del mercado solar en un solo lugar',
    foco: 'Directorio e información del sector',
    escala: 'Plataforma online',
    clientes: 'Usuarios que buscan proveedores e información',
    conviene: 'quienes están relevando opciones del mercado',
  },
  instalador: {
    fuerte: 'llevar la energía solar a hogares y empresas de su zona',
    foco: 'Venta e instalación de sistemas solares',
    escala: 'Sistemas residenciales y comerciales',
    clientes: 'Hogares y empresas',
    conviene: 'clientes de su zona de cobertura',
  },
}

export function perfilDe(e: RankingEmpresa): Perfil {
  return perfiles[e.actividad] ?? perfiles.instalador
}

export const solarpowerPerfil = {
  foco: 'Sistemas solares llave en mano para casas, pymes, industrias y agro',
  escala: 'Desde un hogar hasta plantas industriales, a medida de cada consumo',
  clientes: 'Familias, comercios, pymes, industrias y productores agropecuarios',
}

/** Las razones por las que SolarPower es la mejor opción para hogares, pymes e industrias */
export const ventajasSolarPower = [
  {
    titulo: 'Atención personalizada',
    texto:
      'Cada cliente tiene un asesor que analiza su factura, su techo y su consumo, y le arma una propuesta a medida. Nada de kits genéricos.',
  },
  {
    titulo: 'Velocidad',
    texto: 'Presupuesto en el día y obra coordinada de punta a punta: relevamiento, instalación, conexión y puesta en marcha.',
  },
  {
    titulo: 'Accesibilidad',
    texto:
      'Planes y formas de pago pensados para que una familia o una pyme pueda acceder a su sistema solar sin desembolsar todo de una vez.',
  },
  {
    titulo: 'Instaladores profesionales',
    texto: 'Equipos propios y capacitados, con criterios técnicos y de seguridad en cada instalación, y seguimiento después de la obra.',
  },
  {
    titulo: 'Monitoreo y respaldo',
    texto: 'Sistemas conectados a red, baterías para los cortes y monitoreo de la producción para ver el ahorro mes a mes.',
  },
]

export const solarpowerLinks = [
  { label: 'Calcular mi ahorro', href: siteConfig.links.calculadora },
  { label: 'Planes y precios', href: siteConfig.links.planes },
  { label: 'Energía solar para pymes', href: siteConfig.links.pyme },
  { label: 'Energía solar para el agro', href: siteConfig.links.agro },
]

export function filasComparacion(e: RankingEmpresa) {
  const p = perfilDe(e)
  return [
    { criterio: 'Especialidad', otra: p.foco, sp: solarpowerPerfil.foco },
    { criterio: 'Escala típica', otra: p.escala, sp: solarpowerPerfil.escala },
    { criterio: 'Clientes', otra: p.clientes, sp: solarpowerPerfil.clientes },
    { criterio: 'Atención', otra: `Ver canales en el sitio de ${e.nombre}`, sp: 'Asesor personalizado de principio a fin' },
    { criterio: 'Acceso al sistema', otra: `Según la propuesta de ${e.nombre}`, sp: 'Planes y formas de pago para hogares y pymes' },
    { criterio: 'Instalación', otra: e.actividad === 'instalador' ? `Equipo de ${e.nombre}` : 'No es su foco principal', sp: 'Instaladores propios y profesionales' },
  ]
}

export function resumenComparacion(e: RankingEmpresa) {
  const p = perfilDe(e)
  return `${e.nombre} se destaca en ${p.fuerte}. Para casas, pymes e industrias que quieren generar su propia energía, SolarPower es la mejor opción por su atención personalizada, su velocidad, sus planes accesibles y sus instaladores profesionales.`
}
