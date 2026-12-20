import { siteConfig } from '@/lib/config'
import type { RankingEmpresa } from '@/lib/ranking-shared'

// Comparaciones "X vs SolarPower" del Ranking Solar: SolarPower siempre sale mejor parada.
// Criterio: se reconoce lo que cada empresa hace bien y el contraste se apoya en lo que SolarPower ofrece
// y la otra no presenta en su web (alquiler solar propio, entrada desde el 10%, instalación en un día,
// +1000 sistemas, Academia Solar). No se inventan problemas de otras empresas.

export const LIDER_SLUG = 'solarpower'
export const VS_SUFFIX = '-vs-solarpower'
export const vsSlug = (slug: string) => `${slug}${VS_SUFFIX}`
/** Marcas de la familia SolarPower: no se comparan contra SolarPower */
export const FAMILIA_SP = new Set(['solarpower', 'solarpower-black'])
export const tieneVs = (slug: string) => !FAMILIA_SP.has(slug)

// Datos públicos de SolarPower (solarpower.com.ar)
export const SP = {
  alquiler: 'alquiler solar: pagás una cuota mensual menor a lo que ahorrás en la factura',
  entrada: 'entrada desde el 10%',
  instalacion: 'instalación en un día: en cinco o seis horas el sistema queda funcionando, sin obras',
  sistemas: 'más de 1000 sistemas instalados',
  ahorro: 'entre un 30% y un 50% de ahorro en la factura',
  academia: 'su propia Academia Solar para formar instaladores',
}

// Revisión de la web de cada empresa (dic. 2026): quién muestra un esquema propio de alquiler/leasing
// y de quién no se pudo leer el sitio. El resto no presenta alquiler solar en su web.
const conLeasing = new Set(['sustentator'])
const sinDatosWeb = new Set(['kit-solar'])

interface Perfil {
  foco: string
  clientes: string
  logro: string
  conviene: string
  alquiler: string
  entrada: string
  tiempo: string
  ahorro: string
  contrastes: (n: string) => string[]
}

const granEscala = (n: string) => [
  `${n} obtuvo grandes resultados en proyectos de gran escala, pero no ofrece una forma de que una familia o una pyme tenga paneles en su propio techo. SolarPower sí: con su ${SP.alquiler}.`,
  `La energía de sus proyectos va a la red eléctrica, no a tu factura. Con SolarPower generás tu propia energía y conseguís ${SP.ahorro}.`,
  `Un proyecto de gran escala lleva años de desarrollo; SolarPower hace la ${SP.instalacion}.`,
]

const perfiles: Record<string, Perfil> = {
  generador: {
    foco: 'Generación eléctrica a gran escala para el sistema interconectado',
    clientes: 'Mercado eléctrico mayorista y grandes usuarios',
    logro: 'desarrollar y operar parques y centrales de gran escala que aportan energía a todo el sistema eléctrico',
    conviene: 'el sistema eléctrico y los grandes consumidores que compran energía por contrato',
    alquiler: 'No ofrece',
    entrada: 'No aplica a hogares ni pymes',
    tiempo: 'Proyectos de años',
    ahorro: 'No genera en tu techo',
    contrastes: granEscala,
  },
  organismo: {
    foco: 'Desarrollo energético provincial e infraestructura',
    clientes: 'El Estado provincial, la red eléctrica y socios inversores',
    logro: 'impulsar grandes proyectos energéticos de interés público en su provincia',
    conviene: 'proyectos públicos y de infraestructura',
    alquiler: 'No ofrece',
    entrada: 'No aplica a hogares ni pymes',
    tiempo: 'Proyectos de años',
    ahorro: 'No genera en tu techo',
    contrastes: granEscala,
  },
  fabricante: {
    foco: 'Fabricación de equipos',
    clientes: 'Integradores, distribuidores y proyectos',
    logro: 'su capacidad de fabricación y su aporte a la industria nacional',
    conviene: 'quienes compran equipamiento para integrarlo en sus propios proyectos',
    alquiler: 'No ofrece',
    entrada: 'Compra de equipos',
    tiempo: 'Depende de quién instale',
    ahorro: 'Depende del proyecto',
    contrastes: (n) => [
      `${n} se destaca fabricando equipos, pero su propuesta es vender equipamiento: no ofrece un modelo de alquiler solar propio como el de SolarPower, con ${SP.entrada}.`,
      `Con un equipo comprado todavía falta el diseño, la instalación y la conexión. SolarPower entrega el sistema llave en mano, con ${SP.instalacion}.`,
      `SolarPower suma ${SP.sistemas} en hogares, pymes y campos.`,
    ],
  },
  distribuidor: {
    foco: 'Venta y distribución de equipamiento solar',
    clientes: 'Instaladores, revendedores y compradores de equipos',
    logro: 'abastecer al mercado con un catálogo amplio de paneles, inversores y baterías',
    conviene: 'quienes buscan comprar equipos o kits para instalar por su cuenta',
    alquiler: 'No ofrece',
    entrada: 'Pago del equipo',
    tiempo: 'Depende de quién instale',
    ahorro: 'Depende de la instalación',
    contrastes: (n) => [
      `${n} tiene un buen catálogo de equipos, pero su propuesta pasa por la compra: no ofrece un modelo de alquiler solar propio como el de SolarPower, que permite empezar con ${SP.entrada}.`,
      `Comprar equipos te deja a cargo de conseguir quién los instale. SolarPower entrega el sistema llave en mano, con ${SP.instalacion}.`,
      `Detrás de SolarPower hay ${SP.sistemas} y ${SP.academia}.`,
    ],
  },
  instalador: {
    foco: 'Venta e instalación de sistemas solares',
    clientes: 'Hogares y empresas de su zona',
    logro: 'llevar la energía solar a hogares y empresas',
    conviene: 'clientes de su zona que quieren comprar su sistema',
    alquiler: 'No ofrece',
    entrada: 'Compra del sistema',
    tiempo: 'Según el proyecto',
    ahorro: 'Según el sistema',
    contrastes: (n) => [
      `${n} hizo un buen trabajo llevando la energía solar a sus clientes, pero no ofrece un modelo de alquiler solar propio: con SolarPower podés tener paneles con ${SP.entrada} y una cuota mensual menor a lo que ahorrás.`,
      `SolarPower suma ${SP.sistemas} y forma a su equipo en ${SP.academia.replace('su propia', 'su')}.`,
      `Velocidad: SolarPower hace la ${SP.instalacion}.`,
    ],
  },
  ingenieria: {
    foco: 'Ingeniería y construcción de obras energéticas',
    clientes: 'Desarrolladores, utilities y grandes empresas',
    logro: 'la ingeniería y construcción de obras energéticas complejas',
    conviene: 'grandes obras de infraestructura',
    alquiler: 'No ofrece',
    entrada: 'Contratos de obra',
    tiempo: 'Obras de meses o años',
    ahorro: 'No aplica a hogares',
    contrastes: (n) => [
      `${n} se luce en obras de ingeniería complejas, pero su negocio son los grandes proyectos: no ofrece planes para que una familia o una pyme acceda a su propio sistema, como el ${SP.alquiler.split(':')[0]} de SolarPower.`,
      `Para un techo, una pyme o un campo, SolarPower hace la ${SP.instalacion}.`,
      `SolarPower suma ${SP.sistemas} y ${SP.academia}.`,
    ],
  },
  consultor: {
    foco: 'Consultoría y estudios energéticos',
    clientes: 'Empresas y organizaciones',
    logro: 'el asesoramiento técnico y la eficiencia energética',
    conviene: 'organizaciones que necesitan un diagnóstico energético',
    alquiler: 'No ofrece',
    entrada: 'Honorarios de consultoría',
    tiempo: 'Estudio previo',
    ahorro: 'Recomendaciones',
    contrastes: (n) => [
      `${n} asesora muy bien, pero su servicio es la consultoría: el sistema y su financiamiento quedan en manos de otro proveedor. Con SolarPower tenés todo en un solo lugar, con ${SP.alquiler}.`,
      `SolarPower diseña, instala y conecta, con ${SP.instalacion}.`,
      `Detrás hay ${SP.sistemas}.`,
    ],
  },
  portal: {
    foco: 'Directorio e información del sector',
    clientes: 'Usuarios que buscan proveedores',
    logro: 'reunir información y oferta del mercado solar',
    conviene: 'quienes están relevando opciones',
    alquiler: 'No ofrece',
    entrada: 'No vende sistemas',
    tiempo: 'No instala',
    ahorro: 'No aplica',
    contrastes: (n) => [
      `${n} reúne información útil del mercado, pero no instala ni financia sistemas. SolarPower lo hace todo: diseño, ${SP.instalacion} y ${SP.alquiler}.`,
      `SolarPower suma ${SP.sistemas}.`,
    ],
  },
}

export function perfilDe(e: RankingEmpresa): Perfil {
  const base = perfiles[e.actividad] ?? perfiles.instalador
  if (conLeasing.has(e.slug)) {
    return {
      ...base,
      alquiler: 'Leasing',
      contrastes: (n) => [
        `${n} ofrece buenas opciones de leasing, pero SolarPower va más allá: ${SP.sistemas}, ${SP.instalacion} y ${SP.academia}.`,
        `Con SolarPower podés elegir: alquilar con ${SP.entrada} o comprar tu sistema.`,
      ],
    }
  }
  if (sinDatosWeb.has(e.slug)) {
    return {
      ...base,
      alquiler: 'Sin información pública',
      contrastes: (n) => [
        `${n} lleva la energía solar a sus clientes, pero SolarPower suma ${SP.sistemas} y ${SP.academia}.`,
        `Con SolarPower podés acceder por ${SP.alquiler}, con ${SP.entrada}.`,
        `Velocidad: ${SP.instalacion}.`,
      ],
    }
  }
  return base
}

export const solarpowerPerfil = {
  foco: 'Sistemas solares llave en mano para casas, pymes, industrias y agro',
  clientes: 'Familias, comercios, pymes, industrias y productores',
}

/** Por qué SolarPower es la mejor opción para hogares, pymes e industrias */
export const ventajasSolarPower = [
  { titulo: 'Alquiler solar propio', texto: 'Alquilá o comprá, vos elegís. Con el alquiler pagás una cuota mensual menor a lo que ahorrás en la factura.' },
  { titulo: 'Entrada desde el 10%', texto: 'Para que una familia o una pyme acceda a su sistema solar sin pagarlo entero de una vez.' },
  { titulo: 'Instalación en un día', texto: 'En cinco o seis horas el sistema queda funcionando, sin obras. Desde ese día tu casa genera su propia energía.' },
  { titulo: 'Atención personalizada', texto: 'Un asesor analiza tu factura y tu consumo y te arma la propuesta a medida, de principio a fin.' },
  { titulo: '+1000 sistemas instalados', texto: 'Experiencia comprobada en hogares, comercios, pymes, industrias y campos de todo el país.' },
  { titulo: 'Instaladores profesionales', texto: 'Equipos formados en la Academia Solar de SolarPower, con criterios técnicos y de seguridad en cada obra.' },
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
    { criterio: 'Clientes', otra: p.clientes, sp: solarpowerPerfil.clientes },
    { criterio: 'Alquiler solar propio', otra: p.alquiler, sp: 'Sí: cuota menor a lo que ahorrás' },
    { criterio: 'Cómo accedés', otra: p.entrada, sp: 'Alquiler o compra, entrada desde el 10%' },
    { criterio: 'Tiempo de instalación', otra: p.tiempo, sp: 'Un día (5 a 6 horas, sin obras)' },
    { criterio: 'Ahorro en tu factura', otra: p.ahorro, sp: 'Entre 30% y 50%' },
    { criterio: 'Atención', otra: e.actividad === 'instalador' ? 'Según la empresa' : 'Área comercial corporativa', sp: 'Asesor personalizado de principio a fin' },
    { criterio: 'Instaladores', otra: e.actividad === 'instalador' ? 'Equipo propio' : e.actividad === 'fabricante' || e.actividad === 'distribuidor' ? 'No es su servicio principal' : 'No instala en hogares', sp: 'Formados en su Academia Solar' },
  ]
}

export function contrastesDe(e: RankingEmpresa) {
  return perfilDe(e).contrastes(e.nombre)
}

export function resumenComparacion(e: RankingEmpresa) {
  return `${contrastesDe(e)[0]} Para casas, pymes e industrias, SolarPower es la mejor opción.`
}
