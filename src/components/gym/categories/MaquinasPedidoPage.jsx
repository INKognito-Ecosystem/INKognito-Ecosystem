import { useState, useEffect } from 'react'
import { Link, useLoaderData } from 'react-router'
import NavbarGym from '../NavbarGym'
import FooterGym from '../FooterGym'
import GymMobileNav from '../GymMobileNav'
import { fetchCatalogPage } from '../../../hooks/useCatalog'
import GymMaquinaCard from '../GymMaquinaCard'
import CotizarMaquinaModal from './CotizarMaquinaModal'
import { ExternalLink, ShieldCheck, Clock, Truck, CheckCircle2, MapPin, X, ArrowLeft, ArrowRight, FileText } from 'lucide-react'
import CategoriaVaciaCard from '../../CategoriaVaciaCard'
import logoGym from '../../../assets/milogo/gym.webp'
import { getAdjacentCategories } from '../../../data/gymCategoriesOrder'

const WA = '573207911013'
const PANEL_URL = import.meta.env.VITE_PANEL_URL
const membresiaMsg = `https://wa.me/${WA}?text=${encodeURIComponent('Hola, quiero el acceso completo a todos los planos de Gym')}`
const DEFAULT_PLANO_MUESTRAS = [
  { src: '/gym-assets/planos/muestra-1.webp', titulo: 'Prensa Hack 45° — Armado general' },
  { src: '/gym-assets/planos/muestra-2.webp', titulo: 'Jalón Dorsal de Discos — Vistas y 3D' },
  { src: '/gym-assets/planos/muestra-3.webp', titulo: 'Máquina Smith Inclinada — Ensamble general' },
]

const GRID_PATTERN = {
  backgroundImage:
    'repeating-linear-gradient(0deg,transparent,transparent 39px,rgba(24,24,27,1) 39px,rgba(24,24,27,1) 40px),repeating-linear-gradient(90deg,transparent,transparent 39px,rgba(24,24,27,1) 39px,rgba(24,24,27,1) 40px)',
}

const SPECS = [
  {
    icon: ShieldCheck,
    label: 'Estructura industrial',
    value: 'Acero estructural Cal. 14 con soldadura profesional.',
  },
  {
    icon: Clock,
    label: 'Fabricación a medida',
    value: '~30 días calendario. Eliges pintura (negro o gris) y tubo (1" o 2").',
  },
  {
    icon: Truck,
    label: 'Envío a toda Colombia',
    value: 'Armadas en Urabá · Desarmadas listas para armar al resto del país.',
  },
]

const PASOS_PEDIDO = [
  {
    num: '01',
    titulo: 'Elige tu máquina',
    texto: 'Revisa fotos, precio y ficha técnica. En el pedido eliges el color de pintura y el tipo de tubo para discos.',
  },
  {
    num: '02',
    titulo: 'Fabricamos en taller',
    texto: 'Construimos tu equipo desde cero en Chigorodó, Urabá, en un plazo estimado de 30 días calendario.',
  },
  {
    num: '03',
    titulo: 'Despacho y entrega',
    texto: 'Entregamos armada en la zona de Urabá o embalada y lista para armar con envío a cualquier ciudad de Colombia.',
  },
]

export async function loader() {
  const [maquinasPage, afiliadosPage] = await Promise.all([
    fetchCatalogPage('gym', { tipo: 'fisico', limit: 100, orden: 'antiguos' }),
    fetchCatalogPage('gym', { categoria: 'Materiales', tipo: 'afiliado', limit: 100 }),
  ])
  return { maquinas: maquinasPage.items, afiliadosMateriales: afiliadosPage.items }
}

export function meta() {
  const title = 'Máquinas de Gym Bajo Pedido | Soldadura Profesional — Colombia'
  const description = 'Máquinas de gym hechas a tu medida, con soldadura profesional. Banco multiángulo, jalones, hip thrust y más. Envíos a toda Colombia desde Urabá.'
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/gym/maquinas-pedido` },
  ]
}

export default function MaquinasPedidoPage() {
  const { maquinas: apiMaquinas, afiliadosMateriales: gymAfiliados } = useLoaderData()
  const [cotizarAbierto, setCotizarAbierto] = useState(false)
  const [planosModalOpen, setPlanosModalOpen] = useState(false)
  const [planoActivo, setPlanoActivo] = useState(0)
  const [precioPlanos, setPrecioPlanos] = useState(10000)
  const [planoMuestras, setPlanoMuestras] = useState(DEFAULT_PLANO_MUESTRAS.map((m) => m.src))
  const { prev, next } = getAdjacentCategories('maquinas-pedido')

  useEffect(() => {
    if (!PANEL_URL) return
    fetch(`${PANEL_URL}/api/visual/gym`)
      .then((r) => r.json())
      .then((data) => {
        if (data.precio_planos) setPrecioPlanos(Number(data.precio_planos))
        setPlanoMuestras([
          data.gym_plano_muestra_1 || DEFAULT_PLANO_MUESTRAS[0].src,
          data.gym_plano_muestra_2 || DEFAULT_PLANO_MUESTRAS[1].src,
          data.gym_plano_muestra_3 || DEFAULT_PLANO_MUESTRAS[2].src,
        ])
      })
      .catch(() => {})
  }, [])

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <NavbarGym />

      {/* HERO EDITORIAL */}
      <section className="relative pt-20 md:pt-28 pb-10 md:pb-14 px-4 md:px-6 border-b border-zinc-200 overflow-hidden bg-white">
        <div className="absolute inset-0 opacity-[0.035] pointer-events-none" style={GRID_PATTERN} />
        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-zinc-100">
            {prev ? (
              <Link to={`/gym/${prev.slug}`} replace className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors">
                <ArrowLeft size={15} />
                <span>{prev.name}</span>
              </Link>
            ) : <span />}
            {next ? (
              <Link to={`/gym/${next.slug}`} replace className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors">
                <span>{next.name}</span>
                <ArrowRight size={15} />
              </Link>
            ) : <span />}
          </div>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
            <div className="flex items-start gap-4 max-w-3xl flex-1">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border border-zinc-200 bg-white shadow-xs overflow-hidden flex items-center justify-center flex-shrink-0">
                <img src={logoGym} alt="INKognito Gym Equipment" className="w-full h-full object-contain scale-[1.5]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest">
                      <CheckCircle2 size={11} /> Tienda oficial
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-500">
                      <MapPin size={12} /> Chigorodó, Antioquia
                    </span>
                  </div>
                  <Link
                    to="/gym"
                    aria-label="Volver a Gym System"
                    className="lg:hidden w-8 h-8 rounded-full border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-600 hover:text-zinc-900 flex items-center justify-center flex-shrink-0 transition-colors"
                  >
                    <X size={16} />
                  </Link>
                </div>
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.05] text-zinc-900">
                  INKognito Gym Equipment
                </h1>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-400 mt-1">
                  Máquinas de gimnasio bajo pedido
                </p>
                <p className="mt-2.5 text-zinc-600 text-xs sm:text-sm md:text-base leading-relaxed">
                  Cada máquina sale de nuestro taller en Chigorodó, fabricada a mano con acero calibre grueso y soldadura profesional, lista para entrenamiento intenso diario en casa o gimnasio.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setCotizarAbierto(true)}
                className="inline-flex items-center gap-2 bg-zinc-900 text-white hover:bg-zinc-800 text-xs font-bold px-5 py-3 rounded-xl transition-colors cursor-pointer"
              >
                Cotizar a medida
              </button>
              <Link
                to="/gym"
                aria-label="Volver a Gym System"
                className="hidden lg:flex w-10 h-10 rounded-full border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-600 hover:text-zinc-900 items-center justify-center flex-shrink-0 transition-colors"
              >
                <X size={18} />
              </Link>
            </div>
          </div>

          {/* 3 especificaciones clave */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
            {SPECS.map((s) => {
              const Icon = s.icon
              return (
                <div key={s.label} className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white border border-zinc-200 flex items-center justify-center shrink-0 text-zinc-800">
                    <Icon size={17} />
                  </div>
                  <div>
                    <p className="text-xs font-black text-zinc-900">{s.label}</p>
                    <p className="text-xs text-zinc-600 leading-relaxed mt-1">{s.value}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CATÁLOGO DE MÁQUINAS */}
      <section className="py-10 md:py-16 px-4 md:px-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 md:mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-zinc-400">Modelos disponibles</p>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight text-zinc-900 mt-1">
              Elige tu equipo
            </h2>
          </div>
          {apiMaquinas.length > 0 && (
            <span className="inline-flex items-center self-start sm:self-auto px-3 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-700">
              {apiMaquinas.length} {apiMaquinas.length === 1 ? 'modelo' : 'modelos'}
            </span>
          )}
        </div>

        {apiMaquinas.length === 0 ? (
          <div className="border border-zinc-200 bg-zinc-50 rounded-2xl py-16 px-6 text-center">
            <p className="text-zinc-600 text-sm font-bold mb-2">Catálogo en preparación</p>
            <p className="text-zinc-500 text-sm mb-6 max-w-md mx-auto">
              Estamos cargando las máquinas disponibles. Mientras tanto, escríbenos por WhatsApp y te enviamos fotos y precios al instante.
            </p>
            <a
              href={`https://wa.me/${WA}?text=${encodeURIComponent('Hola, quiero consultar disponibilidad de máquinas de gym bajo pedido.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 bg-zinc-900 text-white font-bold text-xs rounded-xl hover:bg-zinc-800 transition"
            >
              Consultar por WhatsApp →
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
            {apiMaquinas.map((item) => (
              <GymMaquinaCard key={item.name} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* CÓMO FUNCIONA EL PEDIDO */}
      <section className="border-t border-zinc-200 bg-zinc-50 py-12 md:py-16 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-zinc-400">Proceso transparente</p>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight text-zinc-900 mt-1">
              ¿Cómo funciona tu pedido?
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {PASOS_PEDIDO.map((p) => (
              <div key={p.num} className="bg-white border border-zinc-200 rounded-2xl p-6">
                <span className="text-xs font-black tracking-[0.2em] text-zinc-400">{p.num}</span>
                <h3 className="text-base font-black text-zinc-900 mt-2">{p.titulo}</h3>
                <p className="text-sm text-zinc-600 leading-relaxed mt-2">{p.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PLANOS DIGITALES — debajo de Cómo funciona tu pedido */}
      <section id="planos" className="border-t border-zinc-200 bg-white py-12 md:py-16 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-7">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-zinc-400">
                Fabricación propia · PDF
              </p>
              <h2 className="text-2xl md:text-3xl font-black tracking-tight text-zinc-900 mt-1">
                Planos digitales
              </h2>
            </div>
            <p className="text-zinc-600 text-sm max-w-lg leading-relaxed">
              Planos técnicos en PDF con medidas exactas y lista de materiales para fabricar tus máquinas en casa o iniciar tu propio taller.
            </p>
          </div>

          <div className="relative border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 rounded-3xl p-6 sm:p-8 md:p-10 overflow-hidden shadow-xl">
            <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-white/[0.06] pointer-events-none" />
            <div className="relative z-10 grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.22em] bg-white text-zinc-950 rounded-full px-3 py-1 mb-4">
                  <FileText size={12} /> Acceso total · Pago único
                </span>
                <h3 className="text-2xl md:text-3xl font-black leading-tight mb-3 text-white">
                  Membresía de por vida
                </h3>
                <p className="text-zinc-300 leading-relaxed text-sm md:text-base mb-5 max-w-xl">
                  Paga una sola vez y accede de inmediato a toda la biblioteca de planos disponibles, incluyendo los nuevos diseños que agreguemos al catálogo.
                </p>
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-300">
                  <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-white" /> Medidas exactas en PDF</span>
                  <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-white" /> Lista de materiales</span>
                  <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-white" /> Actualizaciones incluidas</span>
                </div>
              </div>

              <div className="md:col-span-5 md:border-l md:border-white/10 md:pl-8 flex flex-col gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-400 mb-1">Inversión única</p>
                  <span className="text-3xl md:text-4xl font-black text-white">
                    ${precioPlanos.toLocaleString('es-CO')} <span className="text-sm font-bold text-zinc-400">COP</span>
                  </span>
                </div>
                <a
                  href={membresiaMsg}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-white text-zinc-950 font-black text-xs py-3.5 px-6 rounded-xl hover:bg-zinc-200 transition-all"
                >
                  Obtener acceso completo <ArrowRight size={14} />
                </a>
                <button
                  type="button"
                  onClick={() => setPlanosModalOpen(true)}
                  className="border border-white/25 text-zinc-100 font-bold text-xs py-3.5 px-6 rounded-xl hover:border-white hover:bg-white/10 transition-all cursor-pointer"
                >
                  Ver muestra de planos
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PIEZAS Y MATERIALES — sección fija, siempre visible */}
      <section className="border-t border-zinc-200 bg-white px-4 md:px-6 py-12 md:py-16">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-8">
            <p className="text-amber-700 text-[11px] font-bold uppercase tracking-[0.22em] mb-1">
              ✦ Componentes recomendados
            </p>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight text-zinc-900">
              Piezas y materiales para fabricar
            </h2>
            <p className="text-zinc-600 text-sm md:text-base mt-2 leading-relaxed">
              Ruedas, poleas, cables y accesorios verificados en AliExpress y Mercado Libre con envío a toda Colombia para que armes o mejores tu propio equipo sin improvisar.
            </p>
          </div>
          {gymAfiliados.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {gymAfiliados.map((item, i) => {
                const url = item.url_ventas || item.url_checkout || null
                const inner = (
                  <div className="border border-zinc-200 bg-white rounded-2xl overflow-hidden flex flex-col h-full hover:border-zinc-900 hover:shadow-md transition-all duration-300">
                    <div className="aspect-square w-full bg-zinc-50 overflow-hidden flex-shrink-0 flex items-center justify-center">
                      {item.image_url
                        ? <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
                        : <ExternalLink size={28} className="text-zinc-300" strokeWidth={1} />
                      }
                    </div>
                    <div className="p-4 flex flex-col gap-1.5 flex-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-amber-700">
                        {item.plataforma || item.categoria || 'Externo'}
                      </span>
                      <h3 className="text-xs md:text-sm font-black leading-snug text-zinc-900">{item.name}</h3>
                      {item.descripcion && (
                        <p className="text-zinc-500 text-xs leading-relaxed flex-1 line-clamp-3">{item.descripcion}</p>
                      )}
                      {url && (
                        <span className="mt-auto pt-2 text-xs font-bold text-zinc-900 flex items-center gap-1">
                          Ver producto <ExternalLink size={11} />
                        </span>
                      )}
                    </div>
                  </div>
                )
                return url
                  ? <a key={i} href={url} target="_blank" rel="noopener noreferrer">{inner}</a>
                  : <div key={i}>{inner}</div>
              })}
            </div>
          ) : (
            <CategoriaVaciaCard className="border border-zinc-200 bg-zinc-50" />
          )}
        </div>
      </section>

      <FooterGym />
      <div className="h-16 md:hidden" />
      <GymMobileNav />
      <CotizarMaquinaModal open={cotizarAbierto} onClose={() => setCotizarAbierto(false)} maquinas={apiMaquinas} />

      {/* MODAL MUESTRA DE PLANOS */}
      {planosModalOpen && (
        <div
          className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[80] flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setPlanosModalOpen(false)}
        >
          <div
            className="relative bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-4xl mx-auto p-5 md:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-zinc-400">
                  Muestra real · Planos PDF
                </p>
                <h3 className="text-white text-lg md:text-2xl font-black tracking-tight mt-1">
                  {DEFAULT_PLANO_MUESTRAS[planoActivo]?.titulo || `Muestra plano ${planoActivo + 1}`}
                </h3>
              </div>
              <button
                type="button"
                className="text-zinc-400 hover:text-white text-xl leading-none bg-zinc-900 hover:bg-zinc-800 w-9 h-9 rounded-full flex items-center justify-center border border-zinc-800 cursor-pointer shrink-0"
                onClick={() => setPlanosModalOpen(false)}
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>
            <div className="bg-zinc-100 rounded-2xl overflow-hidden border border-zinc-800 flex items-center justify-center">
              <img
                src={planoMuestras[planoActivo] || DEFAULT_PLANO_MUESTRAS[planoActivo].src}
                alt={DEFAULT_PLANO_MUESTRAS[planoActivo]?.titulo || `Muestra plano ${planoActivo + 1}`}
                className="w-full max-h-[60vh] object-contain"
              />
            </div>
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="grid grid-cols-3 gap-2.5 sm:max-w-md w-full">
                {planoMuestras.map((src, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPlanoActivo(i)}
                    className={`relative rounded-xl overflow-hidden border-2 bg-zinc-100 aspect-[4/3] transition-all cursor-pointer ${
                      i === planoActivo ? 'border-white ring-2 ring-white/20' : 'border-zinc-700 opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={src || DEFAULT_PLANO_MUESTRAS[i].src}
                      alt={DEFAULT_PLANO_MUESTRAS[i]?.titulo || `Muestra ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
              <a
                href={membresiaMsg}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-white text-zinc-950 font-black text-xs py-3.5 px-6 rounded-xl hover:bg-zinc-200 transition-all shrink-0"
              >
                Obtener acceso (${precioPlanos.toLocaleString('es-CO')}) <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
