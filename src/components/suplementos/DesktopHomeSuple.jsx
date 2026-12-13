import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  Search, ShoppingCart, Package, Store, Globe, Truck,
  ArrowRight, X, ChevronDown, ChevronLeft, ChevronRight,
  CreditCard, BadgeCheck, ShieldCheck, ExternalLink, Dumbbell,
} from 'lucide-react'
import { useSupleCart } from '../../contexts/SupleCartContext'
import CartDrawerSuple from './CartDrawerSuple'
import { SuplCard } from './SuplCard'
import { CAT_ICONS } from './CategoriesSuple'
import FooterSuple from './FooterSuple'
import LegalModal from '../legal/LegalModal'
import MisComprasPanel from '../pedido/MisComprasPanel'
import InkognitoModuleMenu from '../InkognitoModuleMenu'
import AnimatedWordmark from '../AnimatedWordmark'
import { SUPLE_CATEGORIES_ORDER } from '../../data/supleCategoriesOrder'
import { fetchCatalogPage, useLoadMore } from '../../hooks/useCatalog'
import { irAMiSuple } from '../../lib/supleTienda'
import { leerMisCompras } from '../../lib/misCompras'
import logoSuple from '../../assets/milogo/gym.webp'
import bannerSupleUraba from '../../assets/suple/banner-suplementos-uraba.webp'
import bannerGymSystem from '../../assets/gym/banner-gym-system.webp'
import rutaDelGolfoLogo from '../../assets/milogo/rutadelgolfologo.png'

const normaliza = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// Carril horizontal estilo Mercado Libre PC: 6 tarjetas compactas por vista + flechas ‹ ›
function SupleCarouselRow({ title, subtitle, linkTo, linkLabel, items, emptyText, extraAction = null, renderItem }) {
  const scrollRef = useRef(null)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(true)

  const syncArrows = () => {
    const el = scrollRef.current
    if (!el) return
    setCanLeft(el.scrollLeft > 8)
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8)
  }

  useEffect(() => {
    syncArrows()
    window.addEventListener('resize', syncArrows)
    return () => window.removeEventListener('resize', syncArrows)
  }, [items.length])

  const scrollByPage = (dir) => {
    const el = scrollRef.current
    if (!el) return
    el.scrollBy({ left: dir * Math.max(el.clientWidth * 0.82, 420), behavior: 'smooth' })
  }

  return (
    <section className="max-w-7xl mx-auto px-6">
      <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs p-5 lg:p-6">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div className="min-w-0">
            {subtitle && (
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-0.5">
                {subtitle}
              </p>
            )}
            <h2 className="text-xl font-black tracking-tight text-zinc-900">
              {title}
            </h2>
          </div>
          <div className="flex items-center gap-4 flex-shrink-0">
            {extraAction}
            {linkTo && (
              <Link
                to={linkTo}
                className="text-xs font-bold text-zinc-800 hover:text-black inline-flex items-center gap-1 hover:underline"
              >
                {linkLabel} <ArrowRight size={13} />
              </Link>
            )}
          </div>
        </div>

        {items.length === 0 ? (
          <p className="text-xs text-zinc-500 py-8 text-center bg-zinc-50 rounded-xl border border-zinc-100">
            {emptyText}
          </p>
        ) : (
          <div className="relative group/rail">
            {canLeft && (
              <button
                type="button"
                onClick={() => scrollByPage(-1)}
                aria-label="Anterior"
                className="absolute -left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-zinc-200 shadow-lg text-zinc-700 hover:text-zinc-950 hover:border-zinc-400 flex items-center justify-center transition-all cursor-pointer"
              >
                <ChevronLeft size={20} />
              </button>
            )}

            <div
              ref={scrollRef}
              onScroll={syncArrows}
              className="flex gap-3.5 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {items.map((item, idx) => (
                <div
                  key={item.variantes?.[0]?.id ?? `${item.name}-${item.estudio_id ?? idx}`}
                  className="flex-shrink-0 w-[168px] lg:w-[182px]"
                >
                  {renderItem(item)}
                </div>
              ))}
            </div>

            {canRight && (
              <button
                type="button"
                onClick={() => scrollByPage(1)}
                aria-label="Siguiente"
                className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-zinc-200 shadow-lg text-zinc-700 hover:text-zinc-950 hover:border-zinc-400 flex items-center justify-center transition-all cursor-pointer"
              >
                <ChevronRight size={20} />
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export default function DesktopHomeSuple({
  counts = {},
  afiliados = [],
  products = [],
  nextCursor = null,
  hasMore = false,
}) {
  const navigate = useNavigate()
  const { count } = useSupleCart()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [comprasOpen, setComprasOpen] = useState(false)
  const [legalOpen, setLegalOpen] = useState(null)
  const [misComprasCount, setMisComprasCount] = useState(0)
  const [catMenuOpen, setCatMenuOpen] = useState(false)
  const catMenuRef = useRef(null)

  useEffect(() => {
    setMisComprasCount(leerMisCompras().length)
  }, [])

  useEffect(() => {
    function onOutside(e) {
      if (catMenuRef.current && !catMenuRef.current.contains(e.target)) setCatMenuOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [])

  const { items: destacados, hasMore: hayMas, loading: cargandoMas, loadMore } = useLoadMore(
    'suplementos',
    { tipo: 'fisico' },
    { items: products, nextCursor, hasMore }
  )

  // Búsqueda inteligente en tiempo real
  const [busqueda, setBusqueda] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [resultados, setResultados] = useState(null)
  const searchInputRef = useRef(null)

  useEffect(() => {
    const q = busqueda.trim()
    if (q.length < 2) {
      setResultados(null)
      setBuscando(false)
      return
    }
    setBuscando(true)
    let vigente = true
    const t = setTimeout(async () => {
      const qNorm = normaliza(q)
      const categoriaCoincide = SUPLE_CATEGORIES_ORDER.find((c) => normaliza(c.name).includes(qNorm))
      const [porNombre, porCategoria] = await Promise.all([
        fetchCatalogPage('suplementos', { tipo: 'fisico', q, limit: 20 }),
        categoriaCoincide
          ? fetchCatalogPage('suplementos', { tipo: 'fisico', categoria: categoriaCoincide.categoria, limit: 20 })
          : Promise.resolve({ items: [] }),
      ])
      if (!vigente) return
      const mapa = new Map()
      for (const item of [...porCategoria.items, ...porNombre.items]) {
        mapa.set(`${item.name}-${item.estudio_id ?? 'x'}`, item)
      }
      setResultados([...mapa.values()])
      setBuscando(false)
    }, 280)
    return () => {
      vigente = false
      clearTimeout(t)
    }
  }, [busqueda])

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900 font-sans antialiased selection:bg-zinc-900 selection:text-white">
      {/* ── HEADER ESTILO MERCADO LIBRE PC (2 NIVELES) ── */}
      <header className="sticky top-0 z-40 bg-white border-b border-zinc-200 shadow-xs">
        {/* Nivel 1: Logo + Buscador central ancho + Acciones */}
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-6">
          <Link to="/suplementos" className="flex items-center gap-2.5 shrink-0 group">
            <img
              src={logoSuple}
              alt="INKognito Suple"
              className="w-10 h-10 object-contain transition-transform group-hover:scale-105"
            />
            <div>
              <div className="text-lg font-black uppercase tracking-[0.12em] leading-tight text-zinc-900">
                <AnimatedWordmark moduleWord="SUPLE" accentClassName="text-zinc-500" inkClassName="text-zinc-900" />
              </div>
              <span className="block text-[9px] font-bold uppercase tracking-[0.22em] text-zinc-400">
                Nutrición deportiva
              </span>
            </div>
          </Link>

          {/* Buscador central prominente */}
          <div className="relative flex-1 max-w-2xl">
            <input
              ref={searchInputRef}
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar proteína whey, creatina, pre-entreno, vitaminas, accesorios..."
              className="w-full pl-11 pr-10 py-2.5 bg-zinc-100 hover:bg-zinc-100/80 focus:bg-white text-zinc-900 text-sm rounded-xl border border-zinc-200 focus:border-zinc-700 focus:ring-4 focus:ring-zinc-900/10 outline-none transition-all placeholder:text-zinc-400"
            />
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            {busqueda && (
              <button
                type="button"
                onClick={() => { setBusqueda(''); searchInputRef.current?.focus() }}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200 cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X size={14} />
              </button>
            )}
            {buscando && (
              <span className="absolute right-10 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-zinc-700 animate-pulse">
                Buscando…
              </span>
            )}
          </div>

          {/* Acciones derecha */}
          <div className="flex items-center gap-4 shrink-0">
            {misComprasCount > 0 && (
              <button
                type="button"
                onClick={() => setComprasOpen(true)}
                className="flex items-center gap-1.5 px-2.5 py-2 text-zinc-700 hover:text-zinc-950 text-xs font-semibold rounded-lg hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                <Package size={16} className="text-zinc-500" />
                <span>Mis compras ({misComprasCount})</span>
              </button>
            )}

            <div className="border-l border-zinc-200 pl-3.5">
              <InkognitoModuleMenu
                current="suplementos"
                only={['supply', 'store']}
                extraLinks={[
                  { label: 'INK — Directorio de Artistas', to: '/tattoo-artist-colombia' },
                  { label: 'Gym System', to: '/gym' },
                ]}
                textClassName="text-zinc-700 hover:text-zinc-950 font-semibold"
                label="Módulos"
                uppercase={false}
                textSize="text-xs"
              />
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative flex items-center gap-2 px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl shadow-xs transition-all font-bold text-xs cursor-pointer"
            >
              <ShoppingCart size={16} />
              <span>Carrito</span>
              {count > 0 && (
                <span className="min-w-[18px] h-[18px] rounded-full bg-white text-zinc-900 text-[10px] font-black flex items-center justify-center px-1">
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Nivel 2: Sub-barra con desplegable Categorías ▾ (patrón Mercado Libre) */}
        <div className="bg-zinc-50/90 border-t border-zinc-200/70">
          <div className="max-w-7xl mx-auto px-6 h-10 flex items-center justify-between text-xs text-zinc-600">
            <div className="flex items-center gap-6">
              {/* Desplegable Categorías */}
              <div className="relative" ref={catMenuRef}>
                <button
                  type="button"
                  onClick={() => setCatMenuOpen((o) => !o)}
                  aria-expanded={catMenuOpen}
                  className={`inline-flex items-center gap-1 font-bold py-1.5 transition-colors cursor-pointer ${
                    catMenuOpen ? 'text-zinc-950' : 'text-zinc-800 hover:text-zinc-950'
                  }`}
                >
                  <span>Categorías</span>
                  <ChevronDown size={14} className={`transition-transform duration-200 ${catMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {catMenuOpen && (
                  <div className="absolute left-0 top-full mt-1.5 w-[440px] bg-white border border-zinc-200 rounded-2xl shadow-xl p-4 z-50">
                    <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-zinc-100">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                        Categorías de suplementación
                      </span>
                      <Link
                        to="/suplementos/categorias"
                        onClick={() => setCatMenuOpen(false)}
                        className="text-xs font-bold text-zinc-900 hover:underline"
                      >
                        Ver todas →
                      </Link>
                    </div>
                    <div className="grid grid-cols-1 gap-1">
                      {SUPLE_CATEGORIES_ORDER.map((cat) => {
                        const Icon = CAT_ICONS[cat.name]
                        const c = counts[cat.categoria] || 0
                        return (
                          <Link
                            key={cat.slug}
                            to={cat.link}
                            onClick={() => setCatMenuOpen(false)}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-zinc-100 text-zinc-700 hover:text-zinc-950 transition-colors"
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              {Icon && <Icon size={15} className="text-zinc-500 flex-shrink-0" />}
                              <span className="text-xs font-semibold truncate">{cat.name}</span>
                            </span>
                            {c > 0 && (
                              <span className="text-[10px] font-bold text-zinc-400">{c}</span>
                            )}
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

              <Link
                to="/gym"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-900 text-white hover:bg-white hover:text-zinc-950 text-xs font-bold shadow-xs transition-colors"
              >
                <Dumbbell size={12} /> Gym System
              </Link>
              <Link to="/suplementos/tiendas" className="font-medium hover:text-zinc-950 transition-colors">
                Tiendas verificadas
              </Link>
              <Link to="/suplementos/proteinas" className="font-medium hover:text-zinc-950 transition-colors">
                Proteínas
              </Link>
              <Link to="/suplementos/creatina" className="font-medium hover:text-zinc-950 transition-colors">
                Creatina
              </Link>
            </div>

            <div className="flex items-center gap-4 text-[11px]">
              <button
                type="button"
                onClick={() => irAMiSuple(navigate)}
                className="font-semibold text-zinc-600 hover:text-zinc-950 inline-flex items-center gap-1 cursor-pointer"
              >
                <Store size={12} /> Mi Suple
              </button>
              <Link
                to="/suplementos/proveedores/unete"
                className="font-bold text-zinc-900 hover:underline"
              >
                Vender en Suple →
              </Link>
              <Link to="/" className="font-medium text-zinc-500 hover:text-zinc-900 inline-flex items-center gap-1">
                <Globe size={12} /> Ecosistema
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ── RESULTADOS DE BÚSQUEDA EN VIVO ── */}
      {resultados !== null ? (
        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="bg-white rounded-2xl border border-zinc-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-xl font-black text-zinc-900">
                  Resultados para &ldquo;{busqueda}&rdquo;
                </h1>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {resultados.length} producto{resultados.length !== 1 ? 's' : ''} encontrados
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBusqueda('')}
                className="text-xs font-bold px-3.5 py-2 bg-zinc-100 hover:bg-zinc-200 rounded-lg text-zinc-700 cursor-pointer"
              >
                Limpiar búsqueda
              </button>
            </div>

            {resultados.length === 0 ? (
              <div className="text-center py-12 bg-zinc-50 rounded-xl border border-zinc-100">
                <p className="text-zinc-600 text-sm font-bold mb-1">No encontramos coincidencias</p>
                <p className="text-zinc-500 text-xs">Prueba con otro término como &ldquo;proteína&rdquo;, &ldquo;creatina&rdquo;, &ldquo;pre-entreno&rdquo; o &ldquo;vitaminas&rdquo;.</p>
              </div>
            ) : (
              <div className="grid grid-cols-4 lg:grid-cols-6 gap-3.5">
                {resultados.map((item) => (
                  <SuplCard
                    key={item.variantes?.[0]?.id ?? `${item.categoria}-${item.name}`}
                    item={item}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      ) : (
        <main className="pb-14 space-y-6">
          {/* ── HERO + BANNER ATLÉTICO A LA DERECHA ── */}
          <section className="bg-gradient-to-b from-zinc-200/60 via-white to-zinc-100 pt-7 pb-2 border-b border-zinc-200/60">
            <div className="max-w-7xl mx-auto px-6 space-y-5">
              <div className="grid grid-cols-12 gap-8 items-center">
                {/* Izquierda: titular, objetivos y acciones */}
                <div className="col-span-7">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-200/80 border border-zinc-300 text-zinc-700 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                    INKognito Suple · Urabá y Colombia
                  </span>
                  <h1 className="text-3xl lg:text-4xl font-black tracking-tight leading-[1.08] text-zinc-950">
                    Potencia tus entrenamientos con suplementación <span className="text-zinc-600">verificada</span>
                  </h1>
                  <p className="text-zinc-600 text-sm lg:text-base leading-relaxed mt-2.5 max-w-xl">
                    Compara proteínas, creatinas, pre-entrenos y vitaminas de tiendas y gimnasios verificados. Compra con stock real, pago seguro por Mercado Pago o contraentrega y despacho ágil en Urabá y toda Colombia.
                  </p>

                  {/* Chips por objetivo */}
                  <div className="flex flex-wrap items-center gap-2 mt-4">
                    <span className="text-[11px] font-semibold text-zinc-500 mr-1">Por objetivo:</span>
                    {[
                      { to: '/suplementos/proteinas', label: 'Ganar masa' },
                      { to: '/suplementos/vitaminas', label: 'Definición' },
                      { to: '/suplementos/pre-entreno', label: 'Rendimiento' },
                    ].map((chip) => (
                      <Link
                        key={chip.to}
                        to={chip.to}
                        className="px-3 py-1 rounded-full bg-white border border-zinc-300 hover:border-zinc-900 hover:bg-zinc-900 hover:text-white text-zinc-800 text-xs font-semibold transition-colors"
                      >
                        {chip.label}
                      </Link>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 mt-5">
                    <Link
                      to="/suplementos/categorias"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold transition-colors"
                    >
                      Explorar categorías <ArrowRight size={14} />
                    </Link>
                    <Link
                      to="/suplementos/tiendas"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-800 text-xs font-semibold transition-colors"
                    >
                      Ver tiendas verificadas
                    </Link>
                  </div>
                </div>

                {/* Derecha: Visual atlético HD (texto balanceado a la izquierda + atleta a la derecha) + Ruta del Golfo */}
                <div className="col-span-5">
                  <div className="bg-white border border-zinc-200/90 rounded-2xl overflow-hidden shadow-sm">
                    <div className="relative min-h-[215px] bg-[#0B0D11] overflow-hidden">
                      <img
                        src={bannerSupleUraba}
                        alt="INKognito Suple — Nutrición deportiva"
                        className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none select-none"
                      />
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background:
                            'linear-gradient(95deg, rgba(11,13,17,0.95) 0%, rgba(11,13,17,0.84) 58%, rgba(11,13,17,0.25) 100%)',
                        }}
                      />
                      <div className="relative z-10 p-5 text-white space-y-3 max-w-[78%]">
                        <span className="inline-block text-[9.5px] font-bold uppercase tracking-[0.2em] text-zinc-300 bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full">
                          Experiencia INKognito Suple
                        </span>
                        <div className="space-y-2">
                          {[
                            { icon: BadgeCheck, title: 'Stock real y marcas originales', desc: 'Inventario directo de tiendas y gimnasios aliados.' },
                            { icon: CreditCard, title: 'Pago online o contraentrega', desc: 'Mercado Pago en todo el país o paga al recibir en Urabá.' },
                            { icon: Truck, title: 'Despacho ágil y seguimiento', desc: 'Coordina entrega local o envío nacional sin intermediarios.' },
                          ].map((f) => {
                            const Icon = f.icon
                            return (
                              <div key={f.title} className="flex items-start gap-2.5">
                                <div className="w-7 h-7 rounded-lg bg-white/15 border border-white/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                                  <Icon size={14} className="text-white" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-bold leading-tight">{f.title}</p>
                                  <p className="text-[11px] text-zinc-300 leading-snug">{f.desc}</p>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                    <div className="px-4 py-3 flex items-center justify-between gap-3 bg-white">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img src={rutaDelGolfoLogo} alt="Ruta del Golfo" className="w-8 h-8 object-contain flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-zinc-900 truncate">Envíos con Ruta del Golfo</p>
                          <p className="text-[11px] text-zinc-500 truncate">Contraentrega en Urabá y envíos a Colombia</p>
                        </div>
                      </div>
                      <a
                        href="https://rutadelgolfo.inkognito-ecosystem.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-bold text-[#0057D9] hover:underline flex-shrink-0 inline-flex items-center gap-1"
                      >
                        Ver red <ExternalLink size={11} />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tira de 4 beneficios estilo Mercado Libre (compacta) */}
              <div className="grid grid-cols-4 gap-3">
                {[
                  { icon: CreditCard, title: 'Pago seguro', desc: 'Mercado Pago y contraentrega' },
                  { icon: BadgeCheck, title: 'Stock verificado', desc: 'Tiendas y gimnasios reales' },
                  { icon: Truck, title: 'Envíos rápidos', desc: 'Ruta del Golfo y Colombia' },
                  { icon: ShieldCheck, title: 'Compra protegida', desc: 'Seguimiento directo sin clave' },
                ].map((b) => {
                  const Icon = b.icon
                  return (
                    <div key={b.title} className="bg-white rounded-xl border border-zinc-200/80 px-4 py-3 flex items-center gap-3 shadow-xs">
                      <div className="w-9 h-9 rounded-full bg-zinc-100 text-zinc-800 flex items-center justify-center flex-shrink-0">
                        <Icon size={17} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-zinc-900 truncate">{b.title}</p>
                        <p className="text-[11px] text-zinc-500 truncate">{b.desc}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>

          {/* ── CARRIL 1: PRODUCTOS DISPONIBLES (TIENDAS Y GIMNASIOS VERIFICADOS) ── */}
          <SupleCarouselRow
            subtitle="Catálogo verificado"
            title="Productos disponibles"
            linkTo="/suplementos/tiendas"
            linkLabel="Ver tiendas"
            items={destacados}
            emptyText="Aún no hay productos publicados en las tiendas. Explora las categorías arriba."
            extraAction={hayMas ? (
              <button
                type="button"
                onClick={loadMore}
                disabled={cargandoMas}
                className="text-xs font-semibold text-zinc-600 hover:text-zinc-950 cursor-pointer disabled:opacity-50"
              >
                {cargandoMas ? 'Cargando…' : 'Cargar más'}
              </button>
            ) : null}
            renderItem={(item) => <SuplCard item={item} />}
          />

          {/* ── CARRIL 2: SUPLEMENTOS INTERNACIONALES / RECOMENDADOS (si existen) ── */}
          {afiliados.length > 0 && (
            <SupleCarouselRow
              subtitle="Selección internacional"
              title="Suplementos recomendados"
              items={afiliados}
              emptyText="Sin suplementos recomendados."
              renderItem={(item) => {
                const url = item.url_ventas || item.url_checkout || null
                const card = (
                  <div className="border border-zinc-200 bg-white rounded-xl overflow-hidden flex flex-col h-full hover:border-zinc-400 hover:shadow-sm transition-all">
                    <div className="aspect-square w-full bg-zinc-50 overflow-hidden flex items-center justify-center p-2">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.name} className="w-full h-full object-contain" loading="lazy" />
                      ) : (
                        <ExternalLink size={24} className="text-zinc-300" strokeWidth={1.2} />
                      )}
                    </div>
                    <div className="p-2.5 flex flex-col gap-1 flex-1">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 truncate">
                        {item.plataforma || item.categoria || 'Externo'}
                      </span>
                      <h3 className="text-xs font-bold leading-snug text-zinc-900 line-clamp-2">
                        {item.name}
                      </h3>
                      {url && (
                        <span className="mt-auto pt-1.5 text-[10px] font-bold text-zinc-700 inline-flex items-center gap-1">
                          Ver oferta <ExternalLink size={10} />
                        </span>
                      )}
                    </div>
                  </div>
                )
                return url ? (
                  <a href={url} target="_blank" rel="noopener noreferrer" className="block h-full">
                    {card}
                  </a>
                ) : card
              }}
            />
          )}

          {/* ── DESTACADO GYM SYSTEM (foto encuadrada + degradado fluido) ── */}
          <section className="max-w-7xl mx-auto px-6">
            <div className="relative rounded-2xl border border-zinc-800 bg-[#09090b] overflow-hidden shadow-xs min-h-[215px] flex items-center">
              <div className="absolute inset-y-0 right-0 w-[48%] pointer-events-none select-none overflow-hidden">
                <img
                  src={bannerGymSystem}
                  alt="INKognito Gym System — Gimnasios en Urabá y Colombia"
                  className="w-full h-full object-cover object-[78%_28%]"
                />
                <div
                  className="absolute inset-y-0 left-0 w-32 pointer-events-none"
                  style={{
                    background: 'linear-gradient(90deg, #09090b 0%, rgba(9,9,11,0.82) 45%, transparent 100%)',
                  }}
                />
              </div>
              <div className="relative z-10 max-w-2xl p-6 lg:p-8 text-white">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-400">
                  INKognito Gym System · Urabá y Colombia
                </p>
                <h2 className="text-xl lg:text-2xl font-black tracking-tight mt-1">
                  Encuentra gimnasios en tu ciudad y entrena con seguimiento real
                </h2>
                <p className="text-xs lg:text-sm text-zinc-300 mt-1.5 max-w-xl leading-relaxed">
                  Explora gimnasios registrados, compara planes y horarios, y accede con código QR y control de antropometría desde tu celular.
                </p>
                <div className="flex items-center gap-3 mt-4">
                  <Link
                    to="/gym/gimnasios"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold transition-colors"
                  >
                    Explorar gimnasios <ArrowRight size={14} />
                  </Link>
                  <Link
                    to="/gym"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-black/30 backdrop-blur-xs border border-white/25 hover:border-white/50 text-white text-xs font-semibold transition-colors"
                  >
                    Ir a Gym System
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* ── BANNER COMPACTO PARA TIENDAS Y GIMNASIOS ── */}
          <section className="max-w-7xl mx-auto px-6">
            <div className="rounded-2xl bg-white border border-zinc-200/90 px-7 py-5 flex items-center justify-between gap-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
                  Para tiendas de nutrición y gimnasios aliados
                </p>
                <h2 className="text-lg font-black text-zinc-900 mt-0.5">
                  Publica tus suplementos en INKognito Suple y recibe pagos directos con Mercado Pago
                </h2>
              </div>
              <div className="flex items-center gap-2.5 flex-shrink-0">
                <Link
                  to="/suplementos/proveedores/unete"
                  className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-bold transition-colors whitespace-nowrap"
                >
                  Registrar mi catálogo
                </Link>
                <button
                  type="button"
                  onClick={() => irAMiSuple(navigate)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-300 hover:border-zinc-500 text-zinc-800 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Mi Suple
                </button>
              </div>
            </div>
          </section>
        </main>
      )}

      <FooterSuple mostrarInfo />

      <CartDrawerSuple open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <MisComprasPanel open={comprasOpen} onClose={() => setComprasOpen(false)} />
      <LegalModal type={legalOpen} variant="ecosystem" onClose={() => setLegalOpen(null)} />
    </div>
  )
}
