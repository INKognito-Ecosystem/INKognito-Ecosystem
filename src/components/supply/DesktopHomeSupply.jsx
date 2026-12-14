import { useState, useEffect, useRef, useMemo } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  Search, ShoppingCart, Package, GraduationCap, Store, Globe,
  Truck, ShieldCheck, ArrowRight, X, ChevronDown, ChevronLeft,
  ChevronRight, BookOpen, CreditCard, BadgeCheck,
} from 'lucide-react'
import { useSupplyCart } from '../../contexts/SupplyCartContext'
import CartDrawerSupply from './CartDrawerSupply'
import SupplyProductCard from './SupplyProductCard'
import BrandsMarquee from './BrandsMarquee'
import FooterSupply from './FooterSupply'
import TechMarquee from '../TechMarquee'
import LegalModal from '../legal/LegalModal'
import MisComprasPanel from '../pedido/MisComprasPanel'
import InkognitoModuleMenu from '../InkognitoModuleMenu'
import AnimatedWordmark from '../AnimatedWordmark'
import { categories } from './CategoriesSupply'
import { fetchCatalogPage, useLoadMore } from '../../hooks/useCatalog'
import { irAMiSupply } from '../../lib/supplyTienda'
import { leerMisCompras } from '../../lib/misCompras'
import logoSupply from '../../assets/milogo/supply.webp'
import bannerProveedoresSupply from '../../assets/supply/banner-proveedores-supply.webp'

// Carril horizontal estilo Mercado Libre PC: 5 tarjetas compactas por vista + flechas ‹ ›
function ProductCarouselRow({ title, subtitle, linkTo, linkLabel, items, categoria, emptyText, extraAction = null }) {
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
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600 mb-0.5">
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
                className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 hover:underline"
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
                className="absolute -left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-zinc-200 shadow-lg text-zinc-700 hover:text-blue-600 hover:border-blue-300 flex items-center justify-center transition-all cursor-pointer"
              >
                <ChevronLeft size={20} />
              </button>
            )}

            <div
              ref={scrollRef}
              onScroll={syncArrows}
              className="flex gap-3.5 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {items.map((item) => (
                <div
                  key={item.variantes?.[0]?.id ?? `${item.name}-${item.estudio_id ?? 'x'}`}
                  className="flex-shrink-0 w-[168px] lg:w-[182px]"
                >
                  <SupplyProductCard item={item} categoria={categoria} light />
                </div>
              ))}
            </div>

            {canRight && (
              <button
                type="button"
                onClick={() => scrollByPage(1)}
                aria-label="Siguiente"
                className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-zinc-200 shadow-lg text-zinc-700 hover:text-blue-600 hover:border-blue-300 flex items-center justify-center transition-all cursor-pointer"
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

export default function DesktopHomeSupply({ counts = {}, imgs = {}, initialProducts }) {
  const navigate = useNavigate()
  const { count } = useSupplyCart()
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

  // Búsqueda inteligente en tiempo real
  const [busqueda, setBusqueda] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [resultados, setResultados] = useState(null)
  const searchInputRef = useRef(null)

  const { items: products, hasMore, loading: loadingMore, loadMore } = useLoadMore(
    'supply',
    {},
    initialProducts
  )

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
      const categoriaCoincide = categories.find((c) => normaliza(c.cat).includes(qNorm) || normaliza(c.name).includes(qNorm))
      const [porNombre, porCategoria] = await Promise.all([
        fetchCatalogPage('supply', { q, limit: 20 }),
        categoriaCoincide
          ? fetchCatalogPage('supply', { categoria: categoriaCoincide.cat, tipo: 'fisico', limit: 20 })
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

  // Separación limpia por tipo de oferta (igual que MobileHomeSupply, cero mezclas)
  const { productosFisicos, productosInternacionales, cursosAfiliados } = useMemo(() => {
    const fisicos = []
    const internacionales = []
    const cursos = []
    for (const p of products) {
      if (p.categoria === 'Cursos') cursos.push(p)
      else if (p.tipo === 'afiliado' && p.categoria !== 'Recursos') internacionales.push(p)
      else if (p.tipo !== 'afiliado') fisicos.push(p)
    }
    return {
      productosFisicos: fisicos,
      productosInternacionales: internacionales,
      cursosAfiliados: cursos,
    }
  }, [products])

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900 font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* ── HEADER ESTILO MERCADO LIBRE PC (2 NIVELES) ── */}
      <header className="sticky top-0 z-40 bg-white border-b border-zinc-200 shadow-xs">
        {/* Nivel 1: Logo + Buscador central ancho + Acciones */}
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-6">
          <Link to="/supply" className="flex items-center gap-2.5 shrink-0 group">
            <img
              src={logoSupply}
              alt="INKognito Supply"
              className="w-10 h-10 object-contain transition-transform group-hover:scale-105"
            />
            <div>
              <div className="text-lg font-black tracking-[0.12em] leading-tight text-zinc-900">
                <AnimatedWordmark moduleWord="SUPPLY" accentClassName="text-blue-600" />
              </div>
              <span className="block text-[9px] font-bold uppercase tracking-[0.22em] text-zinc-400">
                Insumos para tatuadores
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
              placeholder="Buscar máquinas, cartuchos, tintas, agujas, marcas..."
              className="w-full pl-11 pr-10 py-2.5 bg-zinc-100 hover:bg-zinc-100/80 focus:bg-white text-zinc-900 text-sm rounded-xl border border-zinc-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder:text-zinc-400"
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
              <span className="absolute right-10 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-blue-600 animate-pulse">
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
                className="flex items-center gap-1.5 px-2.5 py-2 text-zinc-700 hover:text-blue-600 text-xs font-semibold rounded-lg hover:bg-blue-50 transition-colors cursor-pointer"
              >
                <Package size={16} className="text-zinc-500" />
                <span>Mis compras ({misComprasCount})</span>
              </button>
            )}

            <div className="border-l border-zinc-200 pl-3.5">
              <InkognitoModuleMenu
                current="supply"
                only={['store']}
                extraLinks={[
                  { label: 'INK — Directorio de Artistas', to: '/tattoo-artist-colombia' },
                  { label: 'Suple — Suplementación', to: '/suplementos' },
                  { label: 'Gym System', to: '/gym' },
                ]}
                textClassName="text-zinc-700 hover:text-blue-600 font-semibold"
                label="Módulos"
                uppercase={false}
                textSize="text-xs"
              />
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs transition-all font-bold text-xs cursor-pointer"
            >
              <ShoppingCart size={16} />
              <span>Carrito</span>
              {count > 0 && (
                <span className="min-w-[18px] h-[18px] rounded-full bg-white text-blue-600 text-[10px] font-black flex items-center justify-center px-1">
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Nivel 2: Sub-barra con menú desplegable Categorías ▾ (exacto patrón Mercado Libre) */}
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
                    catMenuOpen ? 'text-blue-600' : 'text-zinc-800 hover:text-blue-600'
                  }`}
                >
                  <span>Categorías</span>
                  <ChevronDown size={14} className={`transition-transform duration-200 ${catMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {catMenuOpen && (
                  <div className="absolute left-0 top-full mt-1.5 w-[520px] bg-white border border-zinc-200 rounded-2xl shadow-xl p-4 z-50">
                    <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-zinc-100">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                        Categorías de insumos
                      </span>
                      <Link
                        to="/supply/categorias"
                        onClick={() => setCatMenuOpen(false)}
                        className="text-xs font-bold text-blue-600 hover:underline"
                      >
                        Ver explorador completo →
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {categories.map((cat) => {
                        const Icon = cat.icon
                        const c = counts[cat.cat] || 0
                        return (
                          <Link
                            key={cat.name}
                            to={cat.path}
                            onClick={() => setCatMenuOpen(false)}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-blue-50/70 text-zinc-700 hover:text-blue-700 transition-colors"
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <Icon size={15} className="text-zinc-400 flex-shrink-0" />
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

              <Link to="/supply/proveedores" className="font-medium hover:text-blue-600 transition-colors">
                Proveedores
              </Link>
              <Link to="/supply/aprende/kit" className="font-medium hover:text-blue-600 transition-colors">
                Equípate bien
              </Link>
              <Link to="/supply/aprende/cursos" className="font-medium hover:text-blue-600 transition-colors inline-flex items-center gap-1">
                <GraduationCap size={14} className="text-amber-500" /> Cursos
              </Link>
              <Link to="/supply/aprende/recursos" className="font-medium hover:text-blue-600 transition-colors inline-flex items-center gap-1">
                <BookOpen size={13} className="text-blue-500" /> Recursos gratis
              </Link>
            </div>

            <div className="flex items-center gap-4 text-[11px]">
              <button
                type="button"
                onClick={() => irAMiSupply(navigate)}
                className="font-semibold text-zinc-600 hover:text-blue-600 inline-flex items-center gap-1 cursor-pointer"
              >
                <Store size={12} /> Mi Supply
              </button>
              <Link
                to="/supply/proveedores/unete"
                className="font-bold text-blue-600 hover:text-blue-700 hover:underline"
              >
                Vender en Supply →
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
                <p className="text-zinc-500 text-xs">Prueba con otro término como &ldquo;cartuchos&rdquo;, &ldquo;dynamic&rdquo;, &ldquo;máquinas&rdquo; o &ldquo;spirit&rdquo;.</p>
              </div>
            ) : (
              <div className="grid grid-cols-4 lg:grid-cols-6 gap-3.5">
                {resultados.map((item) => (
                  <SupplyProductCard
                    key={item.variantes?.[0]?.id ?? `${item.name}-${item.estudio_id ?? 'x'}`}
                    item={item}
                    categoria={item.categoria || 'general'}
                    light
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      ) : (
        <main className="pb-14 space-y-6">
          {/* ── HERO + MARCAS HACIENDO SCROLL A LA DERECHA (SIN DUPLICAR ABAJO) ── */}
          <section className="bg-gradient-to-b from-blue-50/70 via-white to-zinc-100 pt-7 pb-2 border-b border-zinc-200/60">
            <div className="max-w-7xl mx-auto px-6 space-y-5">
              <div className="grid grid-cols-12 gap-8 items-center">
                {/* Izquierda: titular y acciones */}
                <div className="col-span-7">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100/80 border border-blue-200 text-blue-700 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                    INKognito Supply · Colombia
                  </span>
                  <h1 className="text-3xl lg:text-4xl font-black tracking-tight leading-[1.08] text-zinc-950">
                    Equipamiento e insumos <span className="text-blue-600">profesionales</span> para tatuadores
                  </h1>
                  <p className="text-zinc-600 text-sm lg:text-base leading-relaxed mt-2.5 max-w-xl">
                    Conectamos a tatuadores y estudios de Colombia con proveedores verificados, marcas originales, importación internacional y formación técnica.
                  </p>
                  <div className="flex items-center gap-3 mt-5">
                    <Link
                      to="/supply/categorias"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                    >
                      Explorar categorías <ArrowRight size={14} />
                    </Link>
                    <Link
                      to="/supply/proveedores"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-800 text-xs font-semibold transition-colors"
                    >
                      Ver proveedores verificados
                    </Link>
                  </div>
                </div>

                {/* Derecha: Marcas oficiales haciendo scroll (único lugar de marcas) */}
                <div className="col-span-5 bg-white border border-zinc-200/90 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-zinc-100">
                    <span className="text-[11px] font-black text-zinc-800">
                      Marcas oficiales verificadas
                    </span>
                    <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                      Catálogo en línea
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 mb-3">
                    Fabricantes y distribuidores referentes de la industria del tatuaje:
                  </p>
                  <div className="py-1.5 overflow-hidden">
                    <BrandsMarquee imgs={imgs} light />
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-zinc-100 flex items-center justify-between">
                    <span className="text-[11px] text-zinc-500 italic">&ldquo;De un tatuador, para tatuadores.&rdquo;</span>
                    <Link
                      to="/supply/proveedores"
                      className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                    >
                      Ver proveedores <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Tira de 4 beneficios estilo Mercado Libre (compacta) */}
              <div className="grid grid-cols-4 gap-3">
                {[
                  { icon: CreditCard, title: 'Pago seguro', desc: 'Tarjeta, PSE y Mercado Pago' },
                  { icon: BadgeCheck, title: 'Proveedores verificados', desc: 'Stock real y marcas originales' },
                  { icon: Truck, title: 'Envíos a Colombia', desc: 'Urabá y despacho nacional' },
                  { icon: ShieldCheck, title: 'Compra protegida', desc: 'Seguimiento directo sin contraseña' },
                ].map((b) => {
                  const Icon = b.icon
                  return (
                    <div key={b.title} className="bg-white rounded-xl border border-zinc-200/80 px-4 py-3 flex items-center gap-3 shadow-xs">
                      <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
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

          {/* ── CARRIL 1: PRODUCTOS DISPONIBLES (INVENTARIO FÍSICO REAL DE TIENDAS) ── */}
          <ProductCarouselRow
            subtitle="Catálogo verificado"
            title="Productos disponibles"
            linkTo="/supply/proveedores"
            linkLabel="Ver proveedores"
            items={productosFisicos}
            categoria="supply"
            emptyText="Aún no hay productos físicos cargados en esta vista. Explora las categorías arriba."
            extraAction={hasMore ? (
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="text-xs font-semibold text-zinc-600 hover:text-blue-600 cursor-pointer disabled:opacity-50"
              >
                {loadingMore ? 'Cargando…' : 'Cargar más'}
              </button>
            ) : null}
          />

          {/* ── CARRIL 2: SELECCIÓN INTERNACIONAL (AMAZON / MERCADO LIBRE) ── */}
          {productosInternacionales.length > 0 && (
            <ProductCarouselRow
              subtitle="Amazon · Mercado Libre"
              title="Selección internacional"
              linkTo="/supply/aprende/kit"
              linkLabel="Ver selección completa"
              items={productosInternacionales}
              categoria="Equípate bien"
              emptyText="Sin productos internacionales en esta vista."
            />
          )}

          {/* ── CARRIL 3: CURSOS Y RECURSOS PARA TATUADORES ── */}
          {cursosAfiliados.length > 0 && (
            <ProductCarouselRow
              subtitle="Formación para tatuadores"
              title="Cursos recomendados"
              linkTo="/supply/aprende/cursos"
              linkLabel="Ver todos los cursos"
              items={cursosAfiliados}
              categoria="Cursos"
              emptyText="Sin cursos disponibles."
              extraAction={(
                <Link to="/supply/aprende/recursos" className="text-xs font-semibold text-zinc-600 hover:text-blue-600">
                  Recursos gratis
                </Link>
              )}
            />
          )}

          {/* ── BANNER EDITORIAL HD PARA PROVEEDORES Y DISTRIBUIDORES (foto encuadrada + degradado fluido) ── */}
          <section className="max-w-7xl mx-auto px-6">
            <div className="relative rounded-2xl border border-blue-500/30 bg-[#09090b] overflow-hidden shadow-xs min-h-[215px] flex items-center">
              <div className="absolute inset-y-0 right-0 w-[50%] pointer-events-none select-none overflow-hidden">
                <img
                  src={bannerProveedoresSupply}
                  alt="INKognito Supply — Insumos y marcas profesionales para tatuadores"
                  className="w-full h-full object-cover object-right"
                />
                <div
                  className="absolute inset-y-0 left-0 w-32 pointer-events-none"
                  style={{
                    background: 'linear-gradient(90deg, #09090b 0%, rgba(9,9,11,0.82) 45%, transparent 100%)',
                  }}
                />
              </div>
              <div className="relative z-10 max-w-2xl p-6 lg:p-8 text-white">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-blue-400">
                  Para tiendas y distribuidores de insumos
                </p>
                <h2 className="text-xl lg:text-2xl font-black tracking-tight mt-1">
                  Publica tu catálogo en INKognito Supply y vende a tatuadores de todo el país
                </h2>
                <p className="text-xs lg:text-sm text-zinc-300 mt-1.5 max-w-xl leading-relaxed">
                  Administra inventario en tiempo real, recibe pagos directos con Mercado Pago y llega a estudios y artistas verificados sin comisiones ocultas.
                </p>
                <div className="flex items-center gap-3 mt-4">
                  <Link
                    to="/supply/proveedores/unete"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    Unirme como proveedor <ArrowRight size={14} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => irAMiSupply(navigate)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-black/30 backdrop-blur-xs border border-white/25 hover:border-white/50 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Mi Supply
                  </button>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      <TechMarquee light />
      <FooterSupply light mostrarInfo conTabBar={false} />

      <CartDrawerSupply open={drawerOpen} onClose={() => setDrawerOpen(false)} light />
      <MisComprasPanel open={comprasOpen} onClose={() => setComprasOpen(false)} />
      <LegalModal type={legalOpen} variant="ecosystem" onClose={() => setLegalOpen(null)} />
    </div>
  )
}
