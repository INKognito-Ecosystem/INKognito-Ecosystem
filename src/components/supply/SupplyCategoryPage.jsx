import { useState, useMemo, useRef, useEffect } from 'react'
import { Link } from 'react-router'
import { motion } from 'motion/react'
import NavbarCategory from './NavbarCategory'
import EcosystemAppLauncher from '../common/EcosystemAppLauncher'
import SharePageButton from '../common/SharePageButton'
import SupplyMobileNav from './SupplyMobileNav'
import FooterSupply from './FooterSupply'
import logoSupply from '../../assets/milogo/supply.webp'
import AccordionCard from './AccordionCard'
import SupplyProductCard from './SupplyProductCard'
import { fetchCatalogPage } from '../../hooks/useCatalog'
import { intercalarCatalogoJusto } from '../../lib/homeVitrina'
import { FaWhatsapp } from 'react-icons/fa'
import { ExternalLink, Droplet, PenTool, Crosshair, Drill, Hand, ShieldCheck, PlugZap, Toolbox, BedDouble, Package, ArrowLeft, ArrowRight, ArrowDown, Globe, Search, SlidersHorizontal, MapPin, BookOpen, X } from 'lucide-react'
import { getAdjacentCategories } from '../../data/supplyCategoriesOrder'
import { categories } from './CategoriesSupply'
import { safeHttpUrl } from '../../utils/safeUrl'

import CategoriaVaciaCard from '../CategoriaVaciaCard'
const AFILIADO_COPY = {
  'Tintas': {
    badge: 'Catálogo internacional · compra directa',
    title: 'Catálogo internacional de tintas y pigmentos',
    desc:  'Selección curada de marcas internacionales disponibles por compra directa desde el exterior, como alternativa complementaria al inventario local en Colombia.',
  },
  'Cartuchos': {
    badge: 'Catálogo internacional · compra directa',
    title: 'Catálogo internacional de cartuchos',
    desc:  'Referencias profesionales de marcas globales disponibles por compra directa internacional, ideales cuando buscas calibres o presentaciones específicas.',
  },
  'Agujas': {
    badge: 'Catálogo internacional · compra directa',
    title: 'Catálogo internacional de agujas',
    desc:  'Configuraciones y presentaciones profesionales disponibles mediante compra directa internacional para complementar tu stock habitual.',
  },
  'Máquinas': {
    badge: 'Catálogo internacional · compra directa',
    title: 'Equipos y máquinas del catálogo internacional',
    desc:  'Rotativas, pens inalámbricas y equipos de referencia global disponibles por compra directa internacional con respaldo de marcas reconocidas.',
  },
  'Guantes': {
    badge: 'Catálogo internacional · compra directa',
    title: 'Bioseguridad y consumibles internacionales',
    desc:  'Guantes de nitrilo y barreras de protección de marcas internacionales disponibles para pedido directo desde el exterior.',
  },
  'Cuidados': {
    badge: 'Catálogo internacional · compra directa',
    title: 'Aftercare y cuidados de referencia internacional',
    desc:  'Bálsamos, espumas y protectores de marcas globales recomendadas por estudios internacionales, disponibles por compra directa.',
  },
  'Fuentes': {
    badge: 'Catálogo internacional · compra directa',
    title: 'Fuentes y baterías del catálogo internacional',
    desc:  'Fuentes de poder, baterías inalámbricas y accesorios eléctricos de marcas internacionales disponibles por compra directa.',
  },
  'Accesorios': {
    badge: 'Catálogo internacional · compra directa',
    title: 'Accesorios profesionales del catálogo internacional',
    desc:  'Insumos de transferencia, iluminación y herramientas de estudio de marcas internacionales disponibles por compra directa como complemento al inventario local.',
  },
  'Mobiliario': {
    badge: 'Catálogo internacional · compra directa',
    title: 'Mobiliario y equipamiento internacional',
    desc:  'Estaciones, iluminación y mobiliario de estudio seleccionados del catálogo internacional para compra directa desde el exterior.',
  },
  'Combos': {
    badge: 'Catálogo internacional · compra directa',
    title: 'Sets y kits del catálogo internacional',
    desc:  'Kits y combos seleccionados de marcas globales disponibles mediante compra directa internacional.',
  },
}

// Sin WhatsApp personal en la plataforma — soporte centralizado y tiendas verificadas.

const DEFAULT_BADGE = null
const CATEGORY_BADGE = {
  Combos: null,
}

const DOT_PATTERN = {
  backgroundImage: 'radial-gradient(rgba(161,161,170,1) 1px, transparent 1px)',
  backgroundSize: '18px 18px',
}

const REVEAL = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
}

// `AfiliadoCard` reemplazada por `SupplyProductCard` (mismo diseño con estrella,
// precio y ficha interna `/supply/producto/:id`; solo abre Amazon/externo al
// tocar explícitamente el botón "Ver en Amazon" dentro de la ficha).


const PAGE_SIZE = 12

const ORDEN_OPTIONS = [
  { value: 'recientes',  label: 'Recientes' },
  { value: 'precio_asc', label: 'Menor precio' },
]

export default function SupplyCategoryPage({ title, categoria, slug, intro, guide, faqs, products = [], nextCursor = null, hasMore = false, providers = [], afiliados = [], extraCTA = null, light = false }) {
  const { prev, next } = getAdjacentCategories(slug)
  const t = light ? {
    pageBg: 'bg-white', text: 'text-zinc-900', textMuted: 'text-zinc-500', textMuted2: 'text-zinc-600',
    panel: 'bg-zinc-50', panelAlt: 'bg-white', input: 'bg-zinc-100', border: 'border-zinc-200', borderStrong: 'border-zinc-300',
    hoverBg: 'hover:bg-zinc-100', dotOpacity: 'opacity-[0.05]',
  } : {
    pageBg: 'bg-gray-950', text: 'text-white', textMuted: 'text-zinc-500', textMuted2: 'text-zinc-400',
    panel: 'bg-zinc-950', panelAlt: 'bg-zinc-900', input: 'bg-zinc-900', border: 'border-zinc-800', borderStrong: 'border-zinc-700',
    hoverBg: 'hover:bg-zinc-800', dotOpacity: 'opacity-[0.11]',
  }

  // Si la categoría tiene stock alguna vez, en base a la primera página
  // servida por el loader — a diferencia de `items` (que sí cambia con
  // cada búsqueda/filtro), esto decide entre el estado vacío "todavía no
  // vendemos esto" (con CTA de WhatsApp) y "sin resultados para tu
  // búsqueda" (con botón de quitar filtros) más abajo.
  const hayStockInicial = products.length > 0

  const [items, setItems] = useState(products)
  const [cursor, setCursor] = useState(nextCursor)
  const [masDisponible, setMasDisponible] = useState(hasMore)
  const [cargandoMas, setCargandoMas] = useState(false)
  const [cargandoFiltro, setCargandoFiltro] = useState(false)
  const [introAbierto, setIntroAbierto] = useState(false)

  const activeTabRef = useRef(null)
  useEffect(() => {
    activeTabRef.current?.scrollIntoView({ behavior: 'instant', inline: 'center', block: 'nearest' })
  }, [categoria])

  const [provFiltro, setProvFiltro] = useState('todos')
  const [orden, setOrden] = useState('recientes')
  const [busqueda, setBusqueda] = useState('')
  const [provBusqueda, setProvBusqueda] = useState('')

  const [ordenAbierto, setOrdenAbierto] = useState(false)
  const [provAbierto, setProvAbierto] = useState(false)
  const ordenRef = useRef(null)
  const provRef = useRef(null)
  const [ordenAbiertoM, setOrdenAbiertoM] = useState(false)
  const [provAbiertoM, setProvAbiertoM] = useState(false)
  const ordenRefM = useRef(null)
  const provRefM = useRef(null)
  useEffect(() => {
    function onClickFuera(e) {
      if (ordenRef.current && !ordenRef.current.contains(e.target)) setOrdenAbierto(false)
      if (provRef.current && !provRef.current.contains(e.target)) setProvAbierto(false)
      if (ordenRefM.current && !ordenRefM.current.contains(e.target)) setOrdenAbiertoM(false)
      if (provRefM.current && !provRefM.current.contains(e.target)) setProvAbiertoM(false)
    }
    document.addEventListener('mousedown', onClickFuera)
    const itemsVisibles = useMemo(() => {
    if (orden === 'precio_asc' || provFiltro !== 'todos') return items
    return intercalarCatalogoJusto(items)
  }, [items, orden, provFiltro])

  return () => document.removeEventListener('mousedown', onClickFuera)
  }, [])

  // Sin tildes/mayúsculas para que "cartucho" encuentre "Cartúcho" — mismo
  // criterio de búsqueda insensible a acentos usado en otros buscadores del
  // ecosistema (ej. directorio de artistas). Sigue viva acá SOLO para el
  // filtro de proveedor (lista corta, ya cargada completa) — la búsqueda de
  // producto ahora la resuelve el servidor (ILIKE, no acento-insensible;
  // ver nota en server.js).
  const normaliza = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

  const proveedoresOrdenados = useMemo(() => {
    return providers
      .map(p => ({ id: p.estudio_id, nombre: p.nombre, municipio: p.municipio || null, slug: p.slug || null }))
      .sort((a, b) => (a.municipio || '').localeCompare(b.municipio || '') || a.nombre.localeCompare(b.nombre))
  }, [providers])

  const proveedoresFiltrados = useMemo(() => {
    if (!provBusqueda.trim()) return proveedoresOrdenados
    const q = normaliza(provBusqueda)
    return proveedoresOrdenados.filter(p => normaliza(p.nombre).includes(q) || normaliza(p.municipio).includes(q))
  }, [proveedoresOrdenados, provBusqueda])

  // Sincroniza cuando el usuario cambia de categoría (nueva prop `products`).
  useEffect(() => {
    setItems(products)
    setCursor(nextCursor)
    setMasDisponible(hasMore)
  }, [products, nextCursor, hasMore])

  // Cada cambio REAL de búsqueda/orden/proveedor pide una página nueva al
  // servidor.
  const prevFilterKey = useRef(`${orden}|${busqueda}|${provFiltro}`)
  useEffect(() => {
    const nextKey = `${orden}|${busqueda}|${provFiltro}`
    if (prevFilterKey.current === nextKey) return
    prevFilterKey.current = nextKey

    let activo = true
    setCargandoFiltro(true)
    const estudioId = provFiltro === 'todos' ? undefined : provFiltro
    const qTrim = busqueda.trim()
    const demora = qTrim ? 300 : 0
    const timer = setTimeout(async () => {
      const page = await fetchCatalogPage('supply', { categoria, tipo: 'fisico', limit: PAGE_SIZE, orden, q: qTrim || undefined, estudioId })
      if (!activo) return
      setItems(page.items)
      setCursor(page.nextCursor)
      setMasDisponible(page.hasMore)
      setCargandoFiltro(false)
    }, demora)
    const itemsVisibles = useMemo(() => {
    if (orden === 'precio_asc' || provFiltro !== 'todos') return items
    return intercalarCatalogoJusto(items)
  }, [items, orden, provFiltro])

  return () => { activo = false; clearTimeout(timer) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orden, busqueda, provFiltro, categoria])

  async function cargarMas() {
    if (!masDisponible || cargandoMas) return
    setCargandoMas(true)
    const estudioId = provFiltro === 'todos' ? undefined : provFiltro
    const page = await fetchCatalogPage('supply', { categoria, tipo: 'fisico', limit: PAGE_SIZE, orden, q: busqueda.trim() || undefined, estudioId, cursor })
    setItems(prev => [...prev, ...page.items])
    setCursor(page.nextCursor)
    setMasDisponible(page.hasMore)
    setCargandoMas(false)
  }

  const itemsVisibles = useMemo(() => {
    if (orden === 'precio_asc' || provFiltro !== 'todos') return items
    return intercalarCatalogoJusto(items)
  }, [items, orden, provFiltro])

  return (
    <>
      <div className="hidden md:block">
        <NavbarCategory pageName={title} backPath="/supply" backLabel="Supply" light={light} />
      </div>

      <div className={`md:hidden sticky top-0 z-40 flex items-center gap-2 px-4 py-2 ${light ? 'bg-white border-zinc-200' : 'bg-black border-blue-500/20'} border-b`}>
        <Link to="/supply" aria-label="Volver a Supply" className="flex-shrink-0">
          <img src={logoSupply} alt="INKognito Supply" className="w-11 h-11 object-contain" />
        </Link>
        <>
          <div className="relative flex-1 min-w-0">
            <Search size={14} className={`absolute left-2.5 top-1/2 -translate-y-1/2 ${light ? 'text-zinc-400' : 'text-zinc-600'} pointer-events-none`} />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder={`Buscar en ${title.toLowerCase()}`}
                className={light
                  ? 'w-full min-w-0 bg-zinc-100 border border-zinc-200 text-zinc-900 text-xs rounded-lg pl-8 pr-2 py-2 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500'
                  : 'w-full min-w-0 bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs rounded-lg pl-8 pr-2 py-2 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500'}
              />
            </div>
            <div className="relative flex-shrink-0" ref={ordenRefM}>
              <button
                type="button"
                onClick={() => setOrdenAbiertoM(o => !o)}
                aria-label="Ordenar por"
                aria-expanded={ordenAbiertoM}
                className={`flex items-center justify-center w-9 h-9 border rounded-lg transition-colors ${light ? 'bg-zinc-100' : 'bg-zinc-900'} ${
                  ordenAbiertoM ? 'border-blue-500 text-blue-500' : light ? 'border-zinc-200 text-zinc-500' : 'border-zinc-800 text-zinc-400'
                }`}
              >
                <SlidersHorizontal size={14} />
              </button>
              {ordenAbiertoM && (
                <div className={`absolute right-0 top-full mt-1.5 z-20 min-w-[140px] border rounded-lg overflow-hidden shadow-xl ${light ? 'bg-white border-zinc-200' : 'bg-zinc-900 border-zinc-800'}`}>
                  {ORDEN_OPTIONS.map(o => (
                    <button
                      key={o.value}
                      type="button"
                      onClick={() => { setOrden(o.value); setOrdenAbiertoM(false) }}
                      className={`w-full text-left px-3 py-2.5 text-xs font-bold transition-colors ${
                        orden === o.value ? 'text-blue-500 bg-blue-50' : light ? 'text-zinc-700 hover:bg-zinc-50' : 'text-zinc-400'
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
        </>
        <EcosystemAppLauncher current="supply" theme={light ? 'light' : 'dark'} />
        <SharePageButton title={`${title} | INKognito Supply`} theme={light ? 'light' : 'dark'} />
      </div>
      <SupplyMobileNav active="categorias" light={light} />

      <div className={`${t.pageBg} pt-0 md:pt-24 min-h-screen flex flex-col`}>

        {/* HERO — H1 + ícono de categoría en móvil */}
        <div className="relative overflow-hidden w-full px-6 max-w-7xl mx-auto pb-5 md:pb-10">
          <div className={`absolute inset-0 ${t.dotOpacity}`} style={DOT_PATTERN} />
          {/* Desktop — flechas prev/next + "Categoría", sin cambios */}
          <div className="relative z-10 hidden md:flex items-center gap-3 mb-2">
            {prev && (
              <Link
                to={`/supply/${prev.slug}`} replace
                aria-label={`Ver ${prev.name}`}
                className={`flex-shrink-0 ${t.textMuted} hover:${light ? 'text-black' : 'text-white'} transition-colors`}
              >
                <ArrowLeft size={20} />
              </Link>
            )}
            <p className={`flex-1 text-center uppercase tracking-[0.25em] ${t.textMuted} text-[10px] font-bold`}>Categoría</p>
            {next && (
              <Link
                to={`/supply/${next.slug}`} replace
                aria-label={`Ver ${next.name}`}
                className={`flex-shrink-0 ${t.textMuted} hover:${light ? 'text-black' : 'text-white'} transition-colors`}
              >
                <ArrowRight size={20} />
              </Link>
            )}
          </div>

          {light ? (
            <div className="md:hidden relative z-10 -mx-6 px-6 py-3 bg-blue-500">
              <div className="flex items-center gap-2">
                <div className="flex-1 min-w-0 flex items-center gap-4 overflow-x-auto touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <Link
                    to="/supply"
                    className="flex-shrink-0 text-[12px] font-extrabold pb-1 border-b-2 whitespace-nowrap text-blue-100 hover:text-white border-transparent"
                  >
                    Todos
                  </Link>
                  <Link
                    to="/supply/aprende/cursos"
                    className="flex-shrink-0 text-[12px] font-extrabold pb-1 border-b-2 whitespace-nowrap text-blue-100 hover:text-white border-transparent"
                  >
                    Cursos
                  </Link>
                  <Link
                    to="/supply/aprende/recursos"
                    className="flex-shrink-0 text-[12px] font-extrabold pb-1 border-b-2 whitespace-nowrap text-blue-100 hover:text-white border-transparent"
                  >
                    Recursos
                  </Link>
                  <span className="flex-shrink-0 w-px h-3.5 bg-white/30 mb-1" aria-hidden="true" />
                  {categories.map(cat => (
                    <Link
                      key={cat.name}
                      to={cat.path}
                      ref={cat.cat === categoria ? activeTabRef : null}
                      className={`flex-shrink-0 text-[12px] font-extrabold pb-1 border-b-2 whitespace-nowrap ${
                        cat.cat === categoria ? 'text-white border-white' : 'text-blue-100 border-transparent'
                      }`}
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
                {intro && (
                  <button
                    type="button"
                    onClick={() => setIntroAbierto(true)}
                    aria-label={`Sobre ${title.toLowerCase()}`}
                    className="flex-shrink-0 w-7 h-7 rounded-full border border-white/50 flex items-center justify-center text-white"
                  >
                    <BookOpen size={14} />
                  </button>
                )}
              </div>
              {hayStockInicial && (categoria in CATEGORY_BADGE ? CATEGORY_BADGE[categoria] : DEFAULT_BADGE) && (
                <div className="flex items-center gap-2 text-xs text-zinc-600 bg-white border border-white/70 rounded-lg px-3 py-2 w-fit mt-3">
                  <ShieldCheck size={14} className="shrink-0 text-blue-500" />
                  <span>{categoria in CATEGORY_BADGE ? CATEGORY_BADGE[categoria] : DEFAULT_BADGE}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="md:hidden relative z-10 flex items-center gap-2 mb-3 -mx-6 px-6">
              <div className="flex-1 min-w-0 flex items-center gap-4 overflow-x-auto touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <Link
                  to="/supply"
                  className={`flex-shrink-0 text-[12px] font-extrabold pb-1 border-b-2 whitespace-nowrap ${t.textMuted} hover:text-white border-transparent`}
                >
                  Todos
                </Link>
                <Link
                  to="/supply/aprende/cursos"
                  className={`flex-shrink-0 text-[12px] font-extrabold pb-1 border-b-2 whitespace-nowrap ${t.textMuted} hover:text-white border-transparent`}
                >
                  Cursos
                </Link>
                <Link
                  to="/supply/aprende/recursos"
                  className={`flex-shrink-0 text-[12px] font-extrabold pb-1 border-b-2 whitespace-nowrap ${t.textMuted} hover:text-white border-transparent`}
                >
                  Recursos
                </Link>
                <span className="flex-shrink-0 w-px h-3.5 bg-zinc-700 mb-1" aria-hidden="true" />
                {categories.map(cat => (
                  <Link
                    key={cat.name}
                    to={cat.path}
                    ref={cat.cat === categoria ? activeTabRef : null}
                    className={`flex-shrink-0 text-[12px] font-extrabold pb-1 border-b-2 whitespace-nowrap ${
                      cat.cat === categoria ? `${t.text} border-blue-500` : `${t.textMuted} border-transparent`
                    }`}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
              {intro && (
                <button
                  type="button"
                  onClick={() => setIntroAbierto(true)}
                  aria-label={`Sobre ${title.toLowerCase()}`}
                  className={`flex-shrink-0 w-7 h-7 rounded-full border flex items-center justify-center ${t.textMuted} ${t.border}`}
                >
                  <BookOpen size={14} />
                </button>
              )}
            </div>
          )}

          <div className="hidden md:flex relative z-10 items-center justify-center gap-3 mb-4">
            <h1 className={`text-3xl lg:text-4xl font-black tracking-tight leading-tight ${t.text} text-center whitespace-nowrap`}>{title}</h1>
          </div>
          {intro && (
            <p className={`hidden md:block relative z-10 ${t.textMuted2} text-sm md:text-base leading-relaxed max-w-3xl`}>{intro}</p>
          )}
          {hayStockInicial && (categoria in CATEGORY_BADGE ? CATEGORY_BADGE[categoria] : DEFAULT_BADGE) && (
            <div className={`${light ? 'hidden md:flex' : 'flex'} relative z-10 items-center gap-2 text-xs ${t.textMuted2} ${t.panelAlt} border ${t.border} rounded-lg px-3 py-2 w-fit mt-4`}>
              <ShieldCheck size={14} className="shrink-0 text-blue-400" />
              <span>{categoria in CATEGORY_BADGE ? CATEGORY_BADGE[categoria] : DEFAULT_BADGE}</span>
            </div>
          )}
          {extraCTA && (
            <div className={`relative z-10 ${light ? 'mt-3 md:mt-4' : 'mt-4'}`}>{extraCTA}</div>
          )}
        </div>

        {/* Sheet de descripción — afuera del Hero (que tiene overflow-hidden;
            un fixed adentro queda recortado y se ve raro, ya nos pasó una
            vez con el modal de Educación). */}
        {introAbierto && (
          <div
            className="md:hidden fixed inset-0 z-[75] bg-black/70 flex items-end"
            onClick={() => setIntroAbierto(false)}
          >
            <div
              className={`w-full max-w-md ${t.panel} border-t ${t.border} rounded-t-2xl p-5`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className={`text-xs font-black ${t.text}`}>{title}</h4>
                <button onClick={() => setIntroAbierto(false)} className={t.textMuted}><X size={20} /></button>
              </div>
              <p className={`${t.textMuted2} text-sm leading-relaxed`}>{intro}</p>
            </div>
          </div>
        )}

        {/* PRODUCTOS FÍSICOS — grid en los tres anchos (2/3/4 columnas) */}
        <motion.div {...REVEAL} className="pb-10 max-w-7xl mx-auto">
          <div className="hidden md:flex flex-nowrap items-center gap-2 px-6 mb-5">
              <div className="relative flex-1 min-w-0">
                <Search size={14} className={`absolute left-2.5 top-1/2 -translate-y-1/2 ${t.textMuted} pointer-events-none`} />
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder={`Buscar en categoría ${title.toLowerCase()}`}
                  className={`w-full min-w-0 ${t.input} border ${t.border} ${t.text} text-xs rounded-lg pl-8 pr-2 py-2 placeholder:${t.textMuted} focus:outline-none focus:border-blue-500`}
                />
              </div>
              {proveedoresOrdenados.length > 0 && (
                <div className="relative flex-shrink-0" ref={provRef}>
                  <button
                    type="button"
                    onClick={() => setProvAbierto(o => !o)}
                    aria-label="Filtrar por proveedor"
                    aria-expanded={provAbierto}
                    className={`flex items-center justify-center w-9 h-9 border rounded-lg transition-colors ${light ? 'bg-zinc-100' : 'bg-zinc-900'} ${
                      provAbierto || provFiltro !== 'todos' ? 'border-blue-500 text-blue-500' : light ? 'border-zinc-200 text-zinc-500 hover:text-zinc-900' : 'border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                    }`}
                  >
                    <MapPin size={14} />
                  </button>
                  {provAbierto && (
                    <div className={`absolute right-0 top-full mt-1.5 z-20 w-64 border rounded-lg shadow-xl overflow-hidden ${light ? 'bg-white border-zinc-200' : 'bg-zinc-900 border-zinc-800'}`}>
                      <div className={`p-2 border-b ${light ? 'border-zinc-100' : 'border-zinc-800'}`}>
                        <div className="relative">
                          <Search size={12} className={`absolute left-2 top-1/2 -translate-y-1/2 ${light ? 'text-zinc-400' : 'text-zinc-600'} pointer-events-none`} />
                          <input
                            type="text"
                            value={provBusqueda}
                            onChange={(e) => setProvBusqueda(e.target.value)}
                            placeholder="Buscar proveedor o ciudad"
                            className={`w-full border text-xs rounded-md pl-7 pr-2 py-1.5 focus:outline-none focus:border-blue-500 ${light ? 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder:text-zinc-400' : 'bg-zinc-950 border-zinc-800 text-zinc-300 placeholder:text-zinc-600'}`}
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setProvFiltro('todos'); setProvBusqueda(''); setProvAbierto(false) }}
                        className={`w-full text-left px-3 py-2 text-xs font-bold transition-colors ${
                          provFiltro === 'todos' ? 'text-blue-500 bg-blue-50' : light ? 'text-zinc-700 hover:bg-zinc-50' : 'text-zinc-300 hover:text-white hover:bg-zinc-800'
                        }`}
                      >
                        Todos los proveedores
                      </button>
                      <div className={`max-h-60 overflow-y-auto border-t ${light ? 'border-zinc-100' : 'border-zinc-800'}`}>
                        {proveedoresFiltrados.length === 0 ? (
                          <p className={`px-3 py-3 text-xs ${light ? 'text-zinc-400' : 'text-zinc-600'}`}>Ningún proveedor coincide</p>
                        ) : proveedoresFiltrados.map(p => (
                          <div key={p.id} className="flex items-center">
                            <button
                              type="button"
                              onClick={() => { setProvFiltro(String(p.id)); setProvBusqueda(''); setProvAbierto(false) }}
                              className={`flex-1 min-w-0 text-left px-3 py-2 text-xs truncate transition-colors ${
                                provFiltro === String(p.id) ? 'text-blue-500 bg-blue-50 font-bold' : light ? 'text-zinc-700 hover:bg-zinc-50' : 'text-zinc-300 hover:text-white hover:bg-zinc-800'
                              }`}
                            >
                              {p.nombre}
                              {p.municipio && <span className={`${light ? 'text-zinc-400' : 'text-zinc-600'} font-normal`}> · {p.municipio}</span>}
                            </button>
                            <Link
                              to={`/supply/${p.slug || `estudio/${p.id}`}`}
                              onClick={(e) => e.stopPropagation()}
                              title={`Ver catálogo completo de ${p.nombre}`}
                              className={`flex-shrink-0 px-2.5 py-2 transition-colors ${light ? 'text-zinc-400 hover:text-blue-600' : 'text-zinc-600 hover:text-blue-400'}`}
                            >
                              <ExternalLink size={12} />
                            </Link>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              <div className="relative flex-shrink-0" ref={ordenRef}>
                <button
                  type="button"
                  onClick={() => setOrdenAbierto(o => !o)}
                  aria-label="Ordenar por"
                  aria-expanded={ordenAbierto}
                  className={`flex items-center justify-center w-9 h-9 border rounded-lg transition-colors ${light ? 'bg-zinc-100' : 'bg-zinc-900'} ${
                    ordenAbierto ? 'border-blue-500 text-blue-500' : light ? 'border-zinc-200 text-zinc-500 hover:text-zinc-900' : 'border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                  }`}
                >
                  <SlidersHorizontal size={14} />
                </button>
                {ordenAbierto && (
                  <div className={`absolute right-0 top-full mt-1.5 z-20 min-w-[140px] border rounded-lg overflow-hidden shadow-xl ${light ? 'bg-white border-zinc-200' : 'bg-zinc-900 border-zinc-800'}`}>
                    {ORDEN_OPTIONS.map(o => (
                      <button
                        key={o.value}
                        type="button"
                        onClick={() => { setOrden(o.value); setOrdenAbierto(false) }}
                        className={`w-full text-left px-3 py-2.5 text-xs font-bold transition-colors ${
                          orden === o.value ? 'text-blue-500 bg-blue-50' : light ? 'text-zinc-700 hover:bg-zinc-50' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                        }`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          {!hayStockInicial ? (
            <CategoriaVaciaCard className={`mx-6 border border-blue-500/20 ${t.panel}`} labelClassName={t.textMuted} titleClassName={t.text} />
          ) : itemsVisibles.length === 0 && !cargandoFiltro ? (
            <div className={`mx-6 border ${t.border} ${t.panel} rounded-2xl p-8 text-center`}>
              <p className={`${t.textMuted2} text-sm mb-4`}>Ningún producto coincide con tu búsqueda o filtro.</p>
              <button
                type="button"
                onClick={() => { setBusqueda(''); setProvFiltro('todos') }}
                className="text-blue-400 text-xs font-bold hover:text-blue-300 transition-colors"
              >
                Quitar filtros
              </button>
            </div>
          ) : (
            <div className={`transition-opacity duration-200 ${cargandoFiltro ? 'opacity-50' : 'opacity-100'}`}>
              {/* Móvil: 2 columnas escalonadas tipo Mercado Libre */}
              <div className="md:hidden flex gap-3 items-start px-4">
                <div className="flex-1 min-w-0 flex flex-col gap-3">
                  {itemsVisibles.filter((_, i) => i % 2 === 0).map(item => (
                    <SupplyProductCard key={`${item.name}-${item.estudio_id ?? 'x'}`} item={item} categoria={categoria} light={light} />
                  ))}
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-3 pt-5">
                  {itemsVisibles.filter((_, i) => i % 2 === 1).map(item => (
                    <SupplyProductCard key={`${item.name}-${item.estudio_id ?? 'x'}`} item={item} categoria={categoria} light={light} />
                  ))}
                </div>
              </div>
              {/* Desktop: grilla multi-columna */}
              <div className="hidden md:grid md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 px-6">
                {itemsVisibles.map(item => (
                  <SupplyProductCard key={`${item.name}-${item.estudio_id ?? 'x'}`} item={item} categoria={categoria} light={light} />
                ))}
              </div>
              {masDisponible && (
                <div className="flex justify-center mt-6 px-6">
                  <button
                    onClick={cargarMas}
                    disabled={cargandoMas}
                    className="px-6 py-2.5 border border-blue-500/40 text-blue-400 text-xs font-bold tracking-[0.15em] rounded hover:border-blue-500 hover:bg-blue-500/10 transition-all duration-300 disabled:opacity-50"
                  >
                    {cargandoMas ? 'Cargando…' : 'Cargar más'}
                  </button>
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* ACORDEONES — guía de compra y FAQ */}
        {(guide?.length > 0 || faqs?.length > 0) && (
          <motion.div {...REVEAL} className="px-6 pb-8 max-w-7xl mx-auto flex flex-col gap-4">

            {guide?.length > 0 && (
              <AccordionCard
                light={light}
                icon="📖"
                title={`Cómo elegir ${title.toLowerCase()}`}
                subtitle="Tipos, usos, compatibilidad y qué factores tener en cuenta antes de comprar. Toca para desplegar la guía completa."
              >
                <div className="flex flex-col gap-5">
                  {guide.map((item, i) => (
                    <div key={i} className="flex gap-4">
                      <span className="text-2xl flex-shrink-0">{item.icon}</span>
                      <div>
                        <p className={`font-black ${t.text} text-xs tracking-[0.1em] mb-1`}>{item.title}</p>
                        <p className={`${t.textMuted} text-sm leading-relaxed`}>{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </AccordionCard>
            )}

            {faqs?.length > 0 && (
              <AccordionCard
                light={light}
                icon="❓"
                title="Preguntas frecuentes"
                subtitle="Envíos, calidad, cantidades y todo lo que necesitas saber antes de hacer tu pedido. Toca para ver las respuestas."
              >
                <div className="flex flex-col gap-5">
                  {faqs.map((faq, i) => (
                    <div key={faq.id ?? i} className={i < faqs.length - 1 ? `pb-5 border-b ${t.border}` : ''}>
                      <p className={`font-bold ${t.text} text-sm mb-2`}>{faq.pregunta}</p>
                      <p className={`${t.textMuted} text-sm leading-relaxed`}>{faq.respuesta}</p>
                    </div>
                  ))}
                </div>
              </AccordionCard>
            )}

          </motion.div>
        )}

        <FooterSupply light={light} />
      </div>
    </>
  )
}
