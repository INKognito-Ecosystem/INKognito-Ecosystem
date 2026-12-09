import { ExternalLink } from 'lucide-react'
import { ZONAS_FLETE } from '../../data/colombiaGeo'
import rutaDelGolfoLogo from '../../assets/milogo/rutadelgolfologo.png'

const RUTA_DEL_GOLFO_URL = 'https://rutadelgolfo.inkognito-ecosystem.com/'

const GARANTIAS = ['Pago contraentrega disponible', 'Contacto directo con cada tienda', 'Cobertura en toda la región de Urabá']

// "Llegamos donde estás" — logística, solo móvil. Compartida entre
// StorePage.jsx y todas las páginas de categoría (2026-08-30) — antes cada
// página de categoría tenía su propia copia hardcodeada con el logo y
// nombre de Eljach, y quedaron desactualizadas cuando Store pasó a "Ruta
// del Golfo" (varias transportadoras, no una sola). Un solo componente
// evita que esto vuelva a desalinearse (Jose: "todo debe ser consistente").
//
// A propósito NO muestra días de entrega por municipio, a diferencia de la
// versión vieja — con varias transportadoras pudiendo conectarse, el
// tiempo real va a variar y en varios casos será más rápido que la ruta
// fija de antes; prometer un rango fijo ya no es preciso (2026-08-30, Jose).
// Fondo blanco + colores propios de Ruta del Golfo (2026-09-16, Jose: "que
// la sección de ruta del golfo el fondo sea blanco y azules, que son sus
// colores de empresa, y el naranja, solo queda negro el listón de las
// tecnologías usadas") — antes era negra igual que TechMarquee; ahora
// TechMarquee queda como la única sección oscura de Store en móvil.
export default function LlegamosDondeEstas() {
  return (
    <div className="md:hidden bg-white text-gray-900 border-t border-gray-200 px-6 py-8">
      <a
        href={RUTA_DEL_GOLFO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center gap-3 mb-5 bg-[#0057D9]/5 hover:bg-[#0057D9]/10 border border-[#0057D9]/15 hover:border-[#0057D9]/35 rounded-xl px-3 py-2.5 transition-colors"
      >
        <img src={rutaDelGolfoLogo} alt="Ruta del Golfo" className="w-14 h-14 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-gray-900 text-xs font-bold uppercase tracking-wide leading-tight group-hover:text-[#0057D9] transition-colors">Ruta del Golfo</p>
          <p className="text-gray-500 text-[10px] mt-0.5">Red logística y envíos regionales</p>
        </div>
        <ExternalLink size={14} className="text-[#0057D9]/60 group-hover:text-[#0057D9] flex-shrink-0 transition-colors" />
      </a>
      <h2 className="text-2xl font-black uppercase leading-none mb-3 text-gray-900">Llegamos donde estás</h2>
      <p className="text-gray-600 text-sm leading-relaxed mb-5">
        Entregas respaldadas por Ruta del Golfo, la plataforma que conecta mensajeros y transportadoras locales en toda la región de Urabá.
      </p>
      <p className="text-[#0057D9] text-[10px] uppercase tracking-widest mb-2 font-semibold">Zonas de cobertura</p>
      <div className="flex flex-wrap gap-1.5 mb-5">
        {Object.values(ZONAS_FLETE).map((z) => (
          <span key={z} className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#F2854C]/40 text-[#F2854C] bg-[#F2854C]/10">{z}</span>
        ))}
      </div>
      <p className="text-gray-500 text-[9px] leading-relaxed mb-4">
        ¿Fuera de Urabá? También enviamos al resto de Colombia — tiempo y costo se coordinan al confirmar el pedido.
      </p>
      <div className="flex flex-col gap-2">
        {GARANTIAS.map((g) => (
          <div key={g} className="flex items-center gap-2">
            <span className="font-bold text-sm" style={{ color: '#F2854C' }}>✓</span>
            <span className="text-gray-600 text-xs">{g}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
