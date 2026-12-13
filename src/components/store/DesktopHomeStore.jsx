import { useState, useEffect, useRef, useMemo } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  Search, ShoppingCart, Package, Store, Globe, Truck,
  ArrowRight, X, ChevronDown, ChevronLeft, ChevronRight,
  CreditCard, BadgeCheck, BedDouble, ExternalLink, Building2,
} from 'lucide-react'
import { useStoreCart } from '../../contexts/StoreCartContext'
import CartDrawerStore from './CartDrawerStore'
import StoreProductCard from './StoreProductCard'
import FooterStore from './FooterStore'
import TechMarquee from '../TechMarquee'
import LegalModal from '../legal/LegalModal'
import MisComprasPanel from '../pedido/MisComprasPanel'
import InkognitoModuleMenu from '../InkognitoModuleMenu'
import AnimatedWordmark from '../AnimatedWordmark'
import { categories } from '../../data/storeCategories.jsx'
import { ZONAS_FLETE } from '../../data/colombiaGeo'
import { fetchCatalogPage, useLoadMore, toProdCard } from '../../hooks/useCatalog'
import { irAMiTienda } from '../../lib/storeTienda'
import { irAMiHotel } from '../../lib/storeHotel'
import { leerMisCompras } from '../../lib/misCompras'
import logoStore from '../../assets/milogo/store.webp'
import rutaDelGolfoLogo from '../../assets/milogo/rutadelgolfologo.png'
import bannerHotelesVisual from '../../assets/store/banner-hoteles-visual.webp'
import bannerRopaCalzadoVisual from '../../assets/store/banner-ropa-calzado-visual.webp'

const SHOE_SIZES = ['35', '36', '37', '38', '39', '40', '41', '42', '43', '44']
const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

function mapStoreCard(item) {
  const prod = toProdCard(item)
  const sizes = (item.variantes || []).map((v) => v.variant).filter(Boolean)
  const isClothing =
    item.descripcion?.toLowerCase().includes('ropa') ||
    item.name?.toLowerCase().includes('ropa') ||
    item.categoria?.toLowerCase().includes('ropa')
  return {
    prod,
    sizes: sizes.length ? sizes : (isClothing ? CLOTHING_SIZES : SHOE_SIZES),
  }
}

// Carril horizontal estilo Mercado Libre PC: 6 tarjetas compactas por vista + flechas ‹ ›
function StoreCarouselRow({ title, subtitle, linkTo, linkLabel, items, emptyText, extraAction = null }) {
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
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A7B2C] mb-0.5">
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
                className="text-xs font-bold text-[#9A7B2C] hover:text-zinc-900 inline-flex items-center gap-1 hover:underline"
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
                className="absolute -left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-zinc-200 shadow-lg text-zinc-700 hover:text-[#9A7B2C] hover:border-[#C9A84C] flex items-center justify-center transition-all cursor-pointer"
              >
                <ChevronLeft size={20} />
              </button>
            )}

            <div
              ref={scrollRef}
              onScroll={syncArrows}
              className="flex gap-3.5 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {items.map((item) => {
                const { prod, sizes } = mapStoreCard(item)
                return (
                  <div
                    key={item.variantes?.[0]?.id ?? `${item.name}-${item.estudio_id ?? 'x'}`}
                    className="flex-shrink-0 w-[168px] lg:w-[182px]"
                  >
                    <StoreProductCard
                      product={prod}
                      category={item.categoria || 'store'}
                      sizes={sizes}
                    />
                  </div>
                )
              })}
            </div>

            {canRight && (
              <button
                type="button"
                onClick={() => scrollByPage(1)}
                aria-label="Siguiente"
                className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-zinc-200 shadow-lg text-zinc-700 hover:text-[#9A7B2C] hover:border-[#C9A84C] flex items-center justify-center transition-all cursor-pointer"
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

export default function DesktopHomeStore({ initialProducts }) {
  const navigate = useNavigate()
  const { count } = useStoreCart()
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

  const initialPage = Array.isArray(initialProducts)
    ? { items: initialProducts, nextCursor: null, hasMore: false }
    : (initialProducts || { items: [], nextCursor: null, hasMore: false })

  const { items: products, hasMore, loading: loadingMore, loadMore } = useLoadMore(
    'store',
    { limit: 24 },
    initialPage
  )

  // Búsqueda inteligente en tiempo real
  const [busqueda, setBusqueda] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [resultados, setResultados] = useState(null)
  const searchInputRef = useRef(null)

  const normaliza = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

  useEffect(() => {
    const q = busqueda.trim()
    if (q.length < 2) {
      setResultados(null)
      setBuscando(false)
      return
    }
    setBuscando(true)
    const t = setTimeout(async () => {
      const qNorm = normaliza(q)
      const categoriaCoincide = categories.find((c) => normaliza(c.name).includes(qNorm))
      const [porNombre, porCategoria] = await Promise.all([
        fetchCatalogPage('store', { q, limit: 20 }),
        categoriaCoincide
          ? fetchCatalogPage('store', { categoria: categoriaCoincide.name, limit: 20 })
          : Promise.resolve({ items: [] }),
      ])
      const mapa = new Map()
      for (const item of [...porCategoria.items, ...porNombre.items]) {
        mapa.set(`${item.name}-${item.estudio_id ?? 'x'}`, item)
      }
      setResultados([...mapa.values()])
      setBuscando(false)
    }, 280)
    return () => clearTimeout(t)
  }, [busqueda])

  // Subcarriles secundarios solo cuando hay suficiente catálogo para no repetir
  const { calzadoItems, ropaItems } = useMemo(() => {
    const calzado = []
    const ropa = []
    for (const p of products) {
      const cat = (p.categoria || '').toLowerCase()
      if (cat.includes('zapato') || cat.includes('guayo') || cat.includes('tenis')) {
        calzado.push(p)
      } else if (cat.includes('ropa') || cat.includes('accesorio')) {
        ropa.push(p)
      }
    }
    return { calzadoItems: calzado, ropaItems: ropa }
  }, [products])

  const mostrarSubCarriles = products.length > 8 && calzadoItems.length >= 3 && ropaItems.length >= 3

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900 font-sans antialiased selection:bg-[#C9A84C] selection:text-black">
      {/* ── HEADER ESTILO MERCADO LIBRE PC (2 NIVELES) ── */}
      <header className="sticky top-0 z-40 bg-white border-b border-zinc-200 shadow-xs">
        {/* Nivel 1: Logo + Buscador central ancho + Acciones */}
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-6">
          <Link to="/store" className="flex items-center gap-2.5 shrink-0 group">
            <img
              src={logoStore}
              alt="INKognito Store"
              className="w-10 h-10 object-contain transition-transform group-hover:scale-105"
            />
            <div>
              <div className="text-lg font-black tracking-[0.12em] leading-tight text-zinc-900">
                <AnimatedWordmark moduleWord="STORE" accentClassName="text-[#C9A84C]" inkClassName="text-zinc-900" />
              </div>
              <span className="block text-[9px] font-bold uppercase tracking-[0.22em] text-zinc-400">
                Tiendas & Hospedaje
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
              placeholder="Buscar ropa, zapatos deportivos, casuales, guayos, gorras..."
              className="w-full pl-11 pr-10 py-2.5 bg-zinc-100 hover:bg-zinc-100/80 focus:bg-white text-zinc-900 text-sm rounded-xl border border-zinc-200 focus:border-[#C9A84C] focus:ring-4 focus:ring-[#C9A84C]/15 outline-none transition-all placeholder:text-zinc-400"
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
              <span className="absolute right-10 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[#9A7B2C] animate-pulse">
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
                className="flex items-center gap-1.5 px-2.5 py-2 text-zinc-700 hover:text-[#9A7B2C] text-xs font-semibold rounded-lg hover:bg-amber-50 transition-colors cursor-pointer"
              >
                <Package size={16} className="text-zinc-500" />
                <span>Mis compras ({misComprasCount})</span>
              </button>
            )}

            <div className="border-l border-zinc-200 pl-3.5">
              <InkognitoModuleMenu
                current="store"
                only={['supply']}
                extraLinks={[
                  { label: 'INK — Directorio de Artistas', to: '/tattoo-artist-colombia' },
                  { label: 'Suple — Suplementación', to: '/suplementos' },
                  { label: 'Gym System', to: '/gym' },
                ]}
                textClassName="text-zinc-700 hover:text-[#9A7B2C] font-semibold"
                label="Módulos"
                uppercase={false}
                textSize="text-xs"
              />
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative flex items-center gap-2 px-4 py-2.5 bg-[#C9A84C] hover:bg-[#b8973d] text-black rounded-xl shadow-xs transition-all font-bold text-xs cursor-pointer"
            >
              <ShoppingCart size={16} />
              <span>Carrito</span>
              {count > 0 && (
                <span className="min-w-[18px] h-[18px] rounded-full bg-zinc-900 text-[#E6C767] text-[10px] font-black flex items-center justify-center px-1">
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Nivel 2: Sub-barra con menú desplegable Categorías ▾ (patrón Mercado Libre) */}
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
                    catMenuOpen ? 'text-[#9A7B2C]' : 'text-zinc-800 hover:text-[#9A7B2C]'
                  }`}
                >
                  <span>Categorías</span>
                  <ChevronDown size={14} className={`transition-transform duration-200 ${catMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {catMenuOpen && (
                  <div className="absolute left-0 top-full mt-1.5 w-[500px] bg-white border border-zinc-200 rounded-2xl shadow-xl p-4 z-50">
                    <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-zinc-100">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                        Categorías de Store
                      </span>
                      <Link
                        to="/store/categorias"
                        onClick={() => setCatMenuOpen(false)}
                        className="text-xs font-bold text-[#9A7B2C] hover:underline"
                      >
                        Ver explorador completo →
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {categories.map((cat) => (
                        <Link
                          key={cat.id}
                          to={cat.link}
                          onClick={() => setCatMenuOpen(false)}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-amber-50/80 text-zinc-700 hover:text-[#9A7B2C] transition-colors"
                        >
                          <span className="text-xs font-semibold truncate">{cat.name}</span>
                          <span className="text-[10px] text-zinc-400 truncate">{cat.tag}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Link
                to="/store/hoteles"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9A84C] border border-[#C9A84C] text-black hover:bg-white hover:text-[#9A7B2C] text-xs font-bold shadow-xs transition-colors"
              >
                <BedDouble size={13} /> Hoteles y hospedaje
              </Link>
              <Link to="/store/tiendas" className="font-medium hover:text-[#9A7B2C] transition-colors">
                Tiendas verificadas
              </Link>
              <a
                href="https://rutadelgolfo.inkognito-ecosystem.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium hover:text-[#0057D9] transition-colors inline-flex items-center gap-1"
              >
                Ruta del Golfo <ExternalLink size={11} className="text-[#0057D9]" />
              </a>
            </div>

            <div className="flex items-center gap-4 text-[11px]">
              <button
                type="button"
                onClick={() => irAMiTienda(navigate)}
                className="font-semibold text-zinc-600 hover:text-[#9A7B2C] inline-flex items-center gap-1 cursor-pointer"
              >
                <Store size={12} /> Mi Tienda
              </button>
              <button
                type="button"
                onClick={() => irAMiHotel(navigate)}
                className="font-semibold text-zinc-600 hover:text-[#9A7B2C] inline-flex items-center gap-1 cursor-pointer"
              >
                <Building2 size={12} /> Mi Hotel
              </button>
              <Link
                to="/tattoo-artist-colombia/tienda/unete"
                className="font-bold text-[#9A7B2C] hover:text-zinc-900 hover:underline"
              >
                Vender en Store →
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
                <p className="text-zinc-500 text-xs">Prueba con otro término como &ldquo;guayos&rdquo;, &ldquo;tenis&rdquo;, &ldquo;ropa&rdquo; o &ldquo;gorras&rdquo;.</p>
              </div>
            ) : (
              <div className="grid grid-cols-4 lg:grid-cols-6 gap-3.5">
                {resultados.map((item) => {
                  const { prod, sizes } = mapStoreCard(item)
                  return (
                    <StoreProductCard
                      key={item.variantes?.[0]?.id ?? `${item.name}-${item.estudio_id ?? 'x'}`}
                      product={prod}
                      category={item.categoria || 'store'}
                      sizes={sizes}
                    />
                  )
                })}
              </div>
            )}
          </div>
        </main>
      ) : (
        <main className="pb-14 space-y-6">
          {/* ── HERO + RUTA DEL GOLFO A LA DERECHA (CERO DUPLICADOS ABAJO) ── */}
          <section className="bg-gradient-to-b from-amber-50/70 via-white to-zinc-100 pt-7 pb-2 border-b border-zinc-200/60">
            <div className="max-w-7xl mx-auto px-6 space-y-5">
              <div className="grid grid-cols-12 gap-8 items-center">
                {/* Izquierda: titular y acciones */}
                <div className="col-span-7">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9A84C]/15 border border-[#C9A84C]/35 text-[#8A6D22] text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                    INKognito Store · Urabá y Colombia
                  </span>
                  <h1 className="text-3xl lg:text-4xl font-black tracking-tight leading-[1.08] text-zinc-950">
                    Ropa, calzado y hospedaje <span className="text-[#9A7B2C]">verificados</span> en Urabá
                  </h1>
                  <p className="text-zinc-600 text-sm lg:text-base leading-relaxed mt-2.5 max-w-xl">
                    Compra directo en tiendas locales de ropa, calzado y accesorios, o reserva hoteles formales con RNT en toda la región.
                  </p>
                  <div className="flex items-center gap-3 mt-5">
                    <Link
                      to="/store/categorias"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A84C] hover:bg-[#b8973d] text-black text-xs font-bold transition-colors"
                    >
                      Explorar categorías <ArrowRight size={14} />
                    </Link>
                    <Link
                      to="/store/hoteles"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-800 text-xs font-semibold transition-colors"
                    >
                      <BedDouble size={14} className="text-[#9A7B2C]" /> Hoteles y hospedaje
                    </Link>
                  </div>
                </div>

                {/* Derecha: Banner principal HD de Store + Ruta del Golfo como respaldo logístico (igual que Suple) */}
                <div className="col-span-5">
                  <div className="bg-white border border-zinc-200/90 rounded-2xl overflow-hidden shadow-sm">
                    <div className="relative min-h-[215px] bg-[#161B1D] overflow-hidden flex items-center">
                      {/* Foto limpia solo chaqueta y tenis a la derecha, sin texto ni círculos pegados */}
                      <div className="absolute inset-y-0 right-0 w-[46%] pointer-events-none select-none overflow-hidden">
                        <img
                          src={bannerRopaCalzadoVisual}
                          alt="INKognito Store — Ropa y calzado en Urabá"
                          className="w-full h-full object-contain object-right p-2"
                        />
                        <div
                          className="absolute inset-y-0 left-0 w-16 pointer-events-none"
                          style={{
                            background: 'linear-gradient(90deg, #161B1D 0%, rgba(22,27,29,0.7) 45%, transparent 100%)',
                          }}
                        />
                      </div>
                      <div className="relative z-10 p-5 text-white space-y-3 max-w-[60%]">
                        <span className="inline-block text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#E6C767] bg-white/10 border border-[#C9A84C]/30 px-2.5 py-0.5 rounded-full">
                          Experiencia INKognito Store
                        </span>
                        <div className="space-y-2">
                          {[
                            { icon: BadgeCheck, title: 'Tiendas locales verificadas', desc: 'Moda, calzado y accesorios con stock real.' },
                            { icon: CreditCard, title: 'Pago online o contraentrega', desc: 'Mercado Pago o paga al recibir en Urabá.' },
                            { icon: BedDouble, title: 'Hoteles formales con RNT', desc: 'Reserva directo con el establecimiento.' },
                          ].map((f) => {
                            const Icon = f.icon
                            return (
                              <div key={f.title} className="flex items-start gap-2.5">
                                <div className="w-7 h-7 rounded-lg bg-white/15 border border-white/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                                  <Icon size={14} className="text-[#E6C767]" />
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
                  { icon: BadgeCheck, title: 'Tiendas verificadas', desc: 'Comercios reales de Urabá' },
                  { icon: Truck, title: 'Envíos Ruta del Golfo', desc: 'Urabá y despacho nacional' },
                  { icon: BedDouble, title: 'Hoteles con RNT', desc: 'Reserva directa sin filas' },
                ].map((b) => {
                  const Icon = b.icon
                  return (
                    <div key={b.title} className="bg-white rounded-xl border border-zinc-200/80 px-4 py-3 flex items-center gap-3 shadow-xs">
                      <div className="w-9 h-9 rounded-full bg-amber-50 text-[#9A7B2C] flex items-center justify-center flex-shrink-0">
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

          {/* ── CARRIL 1: PRODUCTOS DISPONIBLES ── */}
          <StoreCarouselRow
            subtitle="Catálogo verificado"
            title="Productos disponibles"
            linkTo="/store/tiendas"
            linkLabel="Ver tiendas"
            items={products}
            emptyText="Aún no hay productos publicados en las tiendas. Explora las categorías arriba."
            extraAction={hasMore ? (
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="text-xs font-semibold text-zinc-600 hover:text-[#9A7B2C] cursor-pointer disabled:opacity-50"
              >
                {loadingMore ? 'Cargando…' : 'Cargar más'}
              </button>
            ) : null}
          />

          {/* ── SUBCARRILES POR LÍNEA (solo si hay volumen suficiente para evitar repeticiones) ── */}
          {mostrarSubCarriles && (
            <>
              <StoreCarouselRow
                subtitle="Deporte y estilo urbano"
                title="Calzado y guayos"
                linkTo="/store/zapatos-deportivos"
                linkLabel="Ver calzado"
                items={calzadoItems}
                emptyText="Sin calzado en esta vista."
              />
              <StoreCarouselRow
                subtitle="Prendas y complementos"
                title="Ropa y accesorios"
                linkTo="/store/ropa-dama"
                linkLabel="Ver ropa"
                items={ropaItems}
                emptyText="Sin prendas en esta vista."
              />
            </>
          )}

          {/* ── DESTACADO HOTELES & HOSPEDAJE (foto encuadrada a la derecha + degradado suave) ── */}
          <section className="max-w-7xl mx-auto px-6">
            <div className="relative rounded-2xl border border-[#C9A84C]/35 bg-[#09090b] overflow-hidden shadow-xs min-h-[210px] flex items-center">
              <div className="absolute inset-y-0 right-0 w-[40%] pointer-events-none select-none overflow-hidden">
                <img
                  src={bannerHotelesVisual}
                  alt="Hoteles y hospedaje en Urabá"
                  className="w-full h-full object-cover object-center"
                />
                <div
                  className="absolute inset-y-0 left-0 w-28 pointer-events-none"
                  style={{
                    background: 'linear-gradient(90deg, #09090b 0%, rgba(9,9,11,0.78) 45%, transparent 100%)',
                  }}
                />
              </div>
              <div className="relative z-10 max-w-2xl p-6 lg:p-8 text-white">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E6C767]">
                  Hospedaje formal con RNT · Urabá y Colombia
                </p>
                <h2 className="text-xl lg:text-2xl font-black tracking-tight mt-1">
                  Hoteles y Hospedaje en INKognito Store
                </h2>
                <p className="text-xs lg:text-sm text-zinc-300 mt-1.5 max-w-xl leading-relaxed">
                  Explora hoteles, apartahoteles y cabañas verificadas. Separa tu habitación con anticipo online o pago total directo al establecimiento.
                </p>
                <div className="flex items-center gap-3 mt-4">
                  <Link
                    to="/store/hoteles"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#C9A84C] hover:bg-[#d8b75a] text-black text-xs font-bold transition-colors"
                  >
                    Explorar hoteles <ArrowRight size={14} />
                  </Link>
                  <Link
                    to="/store/hoteles/unete"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-black/30 backdrop-blur-xs border border-white/25 hover:border-white/50 text-white text-xs font-semibold transition-colors"
                  >
                    Registrar mi hotel
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* ── BANNER COMPACTO PARA TIENDAS ── */}
          <section className="max-w-7xl mx-auto px-6">
            <div className="rounded-2xl bg-white border border-zinc-200/90 px-7 py-5 flex items-center justify-between gap-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A7B2C]">
                  Para tiendas de ropa, calzado y accesorios
                </p>
                <h2 className="text-lg font-black text-zinc-900 mt-0.5">
                  Abre tu vitrina en INKognito Store y recibe pagos con Mercado Pago
                </h2>
              </div>
              <div className="flex items-center gap-2.5 flex-shrink-0">
                <Link
                  to="/tattoo-artist-colombia/tienda/unete"
                  className="px-5 py-2.5 rounded-xl bg-[#C9A84C] hover:bg-[#b8973d] text-black text-xs font-bold transition-colors whitespace-nowrap"
                >
                  Registrar mi tienda
                </Link>
                <button
                  type="button"
                  onClick={() => irAMiTienda(navigate)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-300 hover:border-zinc-500 text-zinc-800 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Mi Tienda
                </button>
              </div>
            </div>
          </section>
        </main>
      )}

      <TechMarquee />
      <FooterStore mostrarInfo />

      <CartDrawerStore open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <MisComprasPanel open={comprasOpen} onClose={() => setComprasOpen(false)} />
      <LegalModal type={legalOpen} variant="ecosystem" onClose={() => setLegalOpen(null)} />
    </div>
  )
}
