import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router'
import EcosystemAppLauncher from '../common/EcosystemAppLauncher'
import { Search, X, Share2, Home, LayoutGrid, ShoppingCart, Menu as MenuIcon, Store, PlusCircle, GraduationCap, BookOpen, Globe, FileText, Shield, UserCircle, Package } from 'lucide-react'
import CategoriesGridIcon from '../CategoriesGridIcon'
import { categories } from './CategoriesSupply'
import BrandsMarquee from './BrandsMarquee'
import SupplyProductCard from './SupplyProductCard'
import MobileNavPerfilAvatar from '../common/MobileNavPerfilAvatar'
import CartDrawerSupply from './CartDrawerSupply'
import LegalModal from '../legal/LegalModal'
import MisComprasPanel from '../pedido/MisComprasPanel'
import BannerEventoPublicitario from '../artistas/BannerEventoPublicitario'
import { useSupplyCart } from '../../contexts/SupplyCartContext'
import { useLoadMore, fetchCatalogPage } from '../../hooks/useCatalog'
import logoSupply from '../../assets/milogo/supply.webp'
import bannerBg from '../../assets/supply/banner-tattoo-swirl.jpg'
import { irAMiSupply } from '../../lib/supplyTienda'
import { leerMisCompras } from '../../lib/misCompras'

export default function MobileHomeSupply({ imgs = {}, initialProducts, onOpenEducacionDesc }) {
  const navigate = useNavigate()
  const { count } = useSupplyCart()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [legalOpen, setLegalOpen] = useState(null)
  const [comprasOpen, setComprasOpen] = useState(false)
  const [misComprasCount, setMisComprasCount] = useState(0)
  useEffect(() => { setMisComprasCount(leerMisCompras().length) }, [])
  const [busqueda, setBusqueda] = useState('')
  const [shareMsg, setShareMsg] = useState(null)

  const compartirSupply = async () => {
    const url = 'https://inkognito-ecosystem.com/supply'
    if (navigator.share) {
      try { await navigator.share({ title: 'INKognito Supply — Insumos para Tatuaje', url }) } catch {}
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareMsg('Link copiado')
      setTimeout(() => setShareMsg(null), 2000)
    } catch {}
  }
  const [buscando, setBuscando] = useState(false)
  const [resultados, setResultados] = useState(null) // null = sin búsqueda activa

  const { items, hasMore, loading, loadMore } = useLoadMore('supply', {}, initialProducts)
  const yaHizoScroll = useRef(false)

  // Sin tildes/mayúsculas — mismo criterio que SupplyCategoryPage.jsx
  // (normaliza) para que "cartucho" encuentre "Cartuchos".
  const normaliza = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

  useEffect(() => {
    const q = busqueda.trim()
    if (q.length < 2) { setResultados(null); setBuscando(false); yaHizoScroll.current = false; return }
    setBuscando(true)
    const t = setTimeout(async () => {
      const qNorm = normaliza(q)
      const categoriaCoincide = categories.find(c => normaliza(c.cat).includes(qNorm))
      const [porNombre, porCategoria] = await Promise.all([
        fetchCatalogPage('supply', { q, limit: 12 }),
        categoriaCoincide
          ? fetchCatalogPage('supply', { categoria: categoriaCoincide.cat, tipo: 'fisico', limit: 12 })
          : Promise.resolve({ items: [] }),
      ])
      const mapa = new Map()
      for (const item of [...porCategoria.items, ...porNombre.items]) {
        mapa.set(`${item.name}-${item.estudio_id ?? 'x'}`, item)
      }
      const nuevosResultados = [...mapa.values()]
      setResultados(nuevosResultados)
      setBuscando(false)
      if (nuevosResultados.length > 0 && !yaHizoScroll.current) {
        const el = document.getElementById('grid-mobile')
        const bar = document.querySelector('.sticky.top-0')
        if (el) {
          const barH = bar?.getBoundingClientRect().height ?? 0
          const y = el.getBoundingClientRect().top + window.scrollY - barH
          window.scrollTo({ top: y, behavior: 'smooth' })
        }
        yaHizoScroll.current = true
      }
    }, 300)
    return () => clearTimeout(t)
  }, [busqueda])

  const gridItems = resultados ?? items
  const enBusqueda = busqueda.trim().length >= 2 || resultados !== null
  const normCat = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
  const categoriaResultadoNorm = enBusqueda && resultados?.length ? normCat(resultados[0].categoria) : ''
  const ribbonRef = useRef(null)
  useEffect(() => {
    if (!categoriaResultadoNorm || !ribbonRef.current) return
    const activo = ribbonRef.current.querySelector('[data-cat-match="true"]')
    if (!activo) return
    const lista = ribbonRef.current
    const izq = activo.getBoundingClientRect().left - lista.getBoundingClientRect().left + lista.scrollLeft
    lista.scrollTo({ left: Math.max(0, izq - (lista.clientWidth - activo.offsetWidth) / 2), behavior: 'smooth' })
  }, [categoriaResultadoNorm])

  const aliadosItems = items.filter(i => i.tipo !== 'afiliado')
  const cursosItems = items.filter(i => i.tipo === 'afiliado' && i.categoria === 'Cursos')
  const recursosItems = items.filter(i => i.tipo === 'afiliado' && i.categoria === 'Recursos')

  const renderStaggeredGrid = (list) => (
    <div className="flex gap-3 items-start">
      <div className="flex-1 min-w-0 flex flex-col gap-3">
        {list.filter((_, i) => i % 2 === 0).map(item => (
          <SupplyProductCard key={`${item.name}-${item.estudio_id ?? 'x'}`} item={item} categoria={item.categoria} light />
        ))}
      </div>
      <div className="flex-1 min-w-0 flex flex-col gap-3 pt-5">
        {list.filter((_, i) => i % 2 === 1).map(item => (
          <SupplyProductCard key={`${item.name}-${item.estudio_id ?? 'x'}`} item={item} categoria={item.categoria} light />
        ))}
      </div>
    </div>
  )

  return (
    <div className="md:hidden bg-white text-zinc-900">

      <div className="sticky top-0 z-40 flex items-center gap-2 px-4 py-3 bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <Link to="/supply" className="flex-shrink-0">
          <img src={logoSupply} alt="INKognito Supply" className="w-12 h-12 object-contain" />
        </Link>
        <div className="flex-1 flex items-center gap-2 bg-zinc-50 border border-zinc-200 rounded-full px-3 py-2 min-w-0">
          <Search size={14} className="text-zinc-400 flex-shrink-0" />
          <input
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            placeholder="Buscar tintas, agujas, máquinas..."
            className="flex-1 min-w-0 bg-transparent text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => setBusqueda('')}
              aria-label="Limpiar búsqueda"
              className="text-zinc-400 hover:text-zinc-700 flex-shrink-0"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <EcosystemAppLauncher current="supply" theme="light" />
          <div className="relative">
            <button
              type="button"
              onClick={compartirSupply}
              aria-label="Compartir Supply"
              className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 transition-colors cursor-pointer"
            >
              <Share2 size={17} />
            </button>
            {shareMsg && (
              <p className="absolute right-0 top-full mt-2 bg-zinc-900 text-white text-xs font-medium px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap z-50">
                {shareMsg}
              </p>
            )}
          </div>
        </div>
      </div>

      <div ref={ribbonRef} id="categorias-mobile" className="flex items-center gap-5 overflow-x-auto px-4 py-3 bg-blue-500 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <span className={`flex-shrink-0 text-[13px] font-extrabold pb-1.5 border-b-2 whitespace-nowrap ${!enBusqueda ? 'text-white border-white' : 'text-blue-100 border-transparent'}`}>
          Todos
        </span>
        <Link
          to="/supply/aprende/cursos"
          prefetch="viewport"
          data-cat-match={categoriaResultadoNorm === 'cursos' ? 'true' : undefined}
          className={`flex-shrink-0 text-[13px] font-extrabold pb-1.5 border-b-2 whitespace-nowrap ${categoriaResultadoNorm === 'cursos' ? 'text-white border-white' : 'text-blue-100 hover:text-white border-transparent'}`}
        >
          Cursos
        </Link>
        <Link
          to="/supply/aprende/recursos"
          prefetch="viewport"
          data-cat-match={categoriaResultadoNorm === 'recursos' ? 'true' : undefined}
          className={`flex-shrink-0 text-[13px] font-extrabold pb-1.5 border-b-2 whitespace-nowrap ${categoriaResultadoNorm === 'recursos' ? 'text-white border-white' : 'text-blue-100 hover:text-white border-transparent'}`}
        >
          Recursos
        </Link>
        <span className="flex-shrink-0 w-px h-3.5 bg-white/30 mb-1.5" aria-hidden="true" />
        {categories.map(cat => {
          const coincide = Boolean(categoriaResultadoNorm) && (
            normCat(cat.name) === categoriaResultadoNorm ||
            normCat(cat.cat) === categoriaResultadoNorm ||
            normCat(cat.name).includes(categoriaResultadoNorm) ||
            categoriaResultadoNorm.includes(normCat(cat.name))
          )
          return (
            <Link
              key={cat.name}
              to={cat.path}
              prefetch="viewport"
              data-cat-match={coincide ? 'true' : undefined}
              className={`flex-shrink-0 text-[13px] font-extrabold pb-1.5 border-b-2 whitespace-nowrap ${coincide ? 'text-white border-white' : 'text-blue-100 hover:text-white border-transparent'}`}
            >
              {cat.name}
            </Link>
          )
        })}
      </div>

      {!enBusqueda && (
        <>
      <div
        className="w-full mt-3 rounded-2xl border border-blue-500/30 px-4 py-6 relative overflow-hidden text-white"
        style={{ background: 'linear-gradient(145deg,#0e1626,#07090d)' }}
      >
        <img src={bannerBg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-35 brightness-50" />
        <div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 88% 28%, rgba(59,130,246,.28), transparent 55%)' }}
        />
        <div className="relative z-10">
          <p className="text-blue-500 text-[9px] font-bold uppercase tracking-[0.3em] mb-2">
            INKognito Supply — Colombia
          </p>
          <h2 className="text-lg font-black leading-[0.95]">
            Professional <span className="text-blue-500">Tattoo</span> Equipment
          </h2>
          <p className="text-zinc-400 text-[10.5px] mt-2 max-w-[230px] leading-snug">
            Ecosistema de distribución de insumos profesionales.
          </p>
        </div>
        <div className="absolute right-4 bottom-[26px] left-[108px] z-10 flex flex-nowrap justify-between gap-1">
          {['Stock verificado', 'Despacho directo', 'Cobertura nacional'].map(g => (
            <span key={g} className="flex items-center gap-0.5 text-[7.5px] font-bold text-zinc-300 whitespace-nowrap">
              <span className="text-green-500">✓</span> {g}
            </span>
          ))}
        </div>
      </div>

      {/* Banners publicitarios / tiras o GIFs de convenciones y seminarios
          aprobados para Supply (invisible si no hay campañas activas). */}
      <BannerEventoPublicitario modulo="supply" className="mx-2 mt-3" />

      {/* MARCAS — mismo BrandsMarquee y mismas frases del hero, justo debajo del banner */}
      <div className="mt-6">
        <p className="text-center text-[10px] uppercase tracking-[0.3em] text-zinc-500 font-semibold">
          Marcas referentes en la industria
        </p>
        <BrandsMarquee imgs={imgs} light />
        <p className="mt-4 text-center text-xs italic tracking-wide text-zinc-500">
          &ldquo;De un tatuador, para tatuadores.&rdquo;
        </p>

        {/* Tarjetas destacadas de formación: Domina tu oficio (Hotmart) + Conocimiento (Gratis) */}
        <div className="grid grid-cols-2 gap-3 px-4 mt-5">
          <div className="group relative overflow-hidden bg-white border border-zinc-200/90 rounded-2xl shadow-xs flex flex-col">
            <div className="h-1 w-full bg-gradient-to-r from-[#F04E23] to-amber-500" />
            <div className="p-3.5 flex flex-col flex-1">
              <div className="flex items-center justify-between gap-1.5 mb-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-50 border border-orange-200/70 flex items-center justify-center text-[#F04E23] flex-shrink-0">
                  <GraduationCap size={16} />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-50 text-[#C83E18] border border-orange-200/70">
                  Hotmart
                </span>
              </div>
              <h3 className="text-[13px] font-black leading-tight text-zinc-900 mb-1">
                Domina tu oficio
              </h3>
              <p className="text-zinc-500 text-[11px] leading-snug flex-1 line-clamp-2">
                Formación en técnica, higiene y gestión de estudio a tu propio ritmo.
              </p>
              {onOpenEducacionDesc && (
                <button
                  type="button"
                  onClick={() => onOpenEducacionDesc('cursos')}
                  className="self-start text-zinc-500 hover:text-zinc-900 text-[10px] font-semibold underline underline-offset-2 mt-1.5 mb-3 cursor-pointer"
                >
                  Ver detalles
                </button>
              )}
              <Link
                to="/supply/aprende/cursos"
                className="shrink-0 bg-[#F04E23] hover:bg-[#d9431b] text-white text-[11px] font-bold py-2 px-3 rounded-xl text-center shadow-xs transition-colors"
              >
                Ver cursos →
              </Link>
            </div>
          </div>

          <div className="group relative overflow-hidden bg-white border border-zinc-200/90 rounded-2xl shadow-xs flex flex-col">
            <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-500" />
            <div className="p-3.5 flex flex-col flex-1">
              <div className="flex items-center justify-between gap-1.5 mb-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center text-emerald-600 flex-shrink-0">
                  <BookOpen size={16} />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                  Gratis
                </span>
              </div>
              <h3 className="text-[13px] font-black leading-tight text-zinc-900 mb-1">
                Conocimiento
              </h3>
              <p className="text-zinc-500 text-[11px] leading-snug flex-1 line-clamp-2">
                Guías, plantillas y herramientas descargables para potenciar tu técnica.
              </p>
              {onOpenEducacionDesc && (
                <button
                  type="button"
                  onClick={() => onOpenEducacionDesc('recursos')}
                  className="self-start text-zinc-500 hover:text-zinc-900 text-[10px] font-semibold underline underline-offset-2 mt-1.5 mb-3 cursor-pointer"
                >
                  Ver detalles
                </button>
              )}
              <Link
                to="/supply/aprende/recursos"
                className="shrink-0 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold py-2 px-3 rounded-xl text-center shadow-xs transition-colors"
              >
                Ver recursos →
              </Link>
            </div>
          </div>
        </div>
      </div>
        </>
      )}

      {/* SECCIONES DE PRODUCTOS — en búsqueda aparecen directo bajo la tira de categorías */}
      <div id="grid-mobile" className={`px-4 ${enBusqueda ? 'mt-4' : 'mt-8'}`}>
        {enBusqueda ? (
          <>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="min-w-0">
                <h2 className="text-base font-black text-zinc-900 truncate">
                  Resultados para &ldquo;{busqueda.trim()}&rdquo;
                </h2>
                {!buscando && resultados && (
                  <p className="text-[11px] text-zinc-500">
                    {gridItems.length} producto{gridItems.length !== 1 ? 's' : ''}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setBusqueda('')}
                className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-zinc-100 text-zinc-700 hover:bg-zinc-200 flex-shrink-0"
              >
                Limpiar
              </button>
            </div>
            {buscando || resultados === null ? (
              <p className="text-zinc-500 text-xs py-6 text-center">Buscando…</p>
            ) : gridItems.length === 0 ? (
              <div className="border border-zinc-200 rounded-xl p-6 text-center bg-zinc-50">
                <p className="text-zinc-700 text-xs font-bold mb-1">Ningún producto coincide con tu búsqueda.</p>
                <p className="text-zinc-500 text-[11px]">Prueba con otro término o revisa las categorías arriba.</p>
              </div>
            ) : (
              renderStaggeredGrid(gridItems)
            )}
          </>
        ) : (
          <div className="flex flex-col gap-8">
            {/* 1. PRODUCTOS FÍSICOS DE TIENDAS ALIADAS */}
            {aliadosItems.length > 0 && (
              <section>
                <div className="flex items-end justify-between gap-2 mb-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">
                      Catálogo verificado
                    </p>
                    <h2 className="text-lg font-black leading-tight text-zinc-900">
                      Productos disponibles
                    </h2>
                  </div>
                  <Link
                    to="/supply/proveedores"
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-700 whitespace-nowrap pb-0.5"
                  >
                    Ver tiendas →
                  </Link>
                </div>
                {renderStaggeredGrid(aliadosItems)}
                {aliadosItems.length >= 20 && (
                  <div className="flex justify-center mt-5">
                    <Link
                      to="/supply/categorias"
                      className="px-5 py-2.5 border border-blue-500/40 text-blue-600 text-xs font-bold rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all duration-200"
                    >
                      Explorar catálogo completo →
                    </Link>
                  </div>
                )}
              </section>
            )}

            {/* 2. CURSOS (FORMACIÓN DIGITAL — HOTMART) */}
            {cursosItems.length > 0 && (
              <section className="pt-2 border-t border-zinc-100">
                <div className="flex items-end justify-between gap-2 mb-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-600">
                      Formación profesional
                    </p>
                    <h2 className="text-lg font-black leading-tight text-zinc-900">
                      Cursos
                    </h2>
                  </div>
                  <Link
                    to="/supply/aprende/cursos"
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-700 whitespace-nowrap pb-0.5"
                  >
                    Ver todo →
                  </Link>
                </div>
                {renderStaggeredGrid(cursosItems)}
              </section>
            )}

            {/* 4. RECURSOS (SI HAY PUBLICADOS) */}
            {recursosItems.length > 0 && (
              <section className="pt-2 border-t border-zinc-100">
                <div className="flex items-end justify-between gap-2 mb-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600">
                      Herramientas y guías
                    </p>
                    <h2 className="text-lg font-black leading-tight text-zinc-900">
                      Recursos
                    </h2>
                  </div>
                  <Link
                    to="/supply/aprende/recursos"
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-700 whitespace-nowrap pb-0.5"
                  >
                    Ver todo →
                  </Link>
                </div>
                {renderStaggeredGrid(recursosItems)}
              </section>
            )}
          </div>
        )}
      </div>

      {/* Pequeño respiro antes de la siguiente sección */}
      <div className="h-6" />

      <div data-mobile-bottom-nav="true" className={`fixed bottom-0 left-0 right-0 z-[60] flex justify-around items-center bg-white/95 backdrop-blur-md border-t border-blue-500/20 py-2.5`}>
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex flex-col items-center gap-1 text-blue-500">
          <Home size={19} />
          <span className="text-[9px] font-bold uppercase tracking-wide">Inicio</span>
        </button>
        <Link to="/supply/categorias" className="flex flex-col items-center gap-1 text-black">
          <CategoriesGridIcon open={false} size={19} />
          <span className="text-[9px] font-bold uppercase tracking-wide">Categorías</span>
        </Link>
        <MobileNavPerfilAvatar modulo="supply" onBeforeNavigate={() => setMenuOpen(false)} />
        <button data-cart-target="supply" onClick={() => setDrawerOpen(true)} className="relative flex flex-col items-center gap-1 text-black">
          <ShoppingCart size={19} />
          {count > 0 && (
            <span className="absolute -top-1 right-1 w-3.5 h-3.5 rounded-full bg-blue-500 text-white text-[8px] font-black flex items-center justify-center">
              {count > 9 ? '9+' : count}
            </span>
          )}
          <span className="text-[9px] font-bold uppercase tracking-wide">Carrito</span>
        </button>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
          className="flex flex-col items-center gap-1 text-black"
        >
          <span
            className="inline-flex transition-transform duration-300 ease-in-out"
            style={{ transform: menuOpen ? 'rotate(-90deg)' : 'rotate(0deg)' }}
          >
            <MenuIcon size={19} />
          </span>
          <span className="text-[9px] font-bold uppercase tracking-wide">Menú</span>
        </button>
      </div>

      <CartDrawerSupply open={drawerOpen} onClose={() => setDrawerOpen(false)} light />

      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-50 bg-white flex flex-col transition-transform duration-[350ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${menuOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'}`}
      >
          <div className="flex-shrink-0 flex items-center px-5 py-4 border-b border-zinc-200">
            <div className="flex items-center gap-2">
              <img src={logoSupply} alt="INKognito Supply" className="w-12 h-12 object-contain" />
              <span className="text-xs font-black text-zinc-900">Menú</span>
            </div>
          </div>
          {/* pb-[70px]: la barra inferior sigue visible encima del menú. */}
          <div className="flex-1 overflow-y-auto pb-[70px]">
            {misComprasCount > 0 && (
              <>
                <p className="px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.15em] text-zinc-400">Tus compras</p>
                <button type="button" onClick={() => { setMenuOpen(false); setComprasOpen(true) }} className="flex items-center gap-3 w-full text-left px-6 py-4 text-[15px] font-medium text-zinc-800">
                  <Package size={18} className="flex-shrink-0" />
                  Mis compras
                </button>
                <div className="border-t border-zinc-100" />
              </>
            )}
            <p className="px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.15em] text-zinc-400">Proveedores</p>
            <Link to="/supply/proveedores" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-6 py-4 text-[15px] font-medium text-zinc-800">
              <Store size={18} className="flex-shrink-0" />
              Tiendas verificadas
            </Link>
            <Link to="/supply/proveedores/unete" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-6 py-4 text-[15px] font-medium text-zinc-800">
              <PlusCircle size={18} className="flex-shrink-0" />
              Registrar mi Supply
            </Link>

            <div className="border-t border-zinc-100" />
            <p className="px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.15em] text-zinc-400">Aprende</p>
            <Link to="/supply/aprende/cursos" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-6 py-4 text-[15px] font-medium text-zinc-800">
              <GraduationCap size={18} className="flex-shrink-0" />
              Educación para el artista
            </Link>

            <div className="border-t border-zinc-100" />
            <p className="px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.15em] text-zinc-400">Mi cuenta/perfil</p>
            <button type="button" onClick={() => { setMenuOpen(false); irAMiSupply(navigate) }} className="flex items-center gap-3 w-full text-left px-6 py-4 text-[15px] font-medium text-zinc-800">
              <UserCircle size={18} className="flex-shrink-0" />
              Mi Supply
            </button>

            <div className="border-t border-zinc-100" />
            <p className="px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.15em] text-zinc-400">Ecosistema y legal</p>
            <Link to="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-6 py-4 text-[15px] font-medium text-zinc-800">
              <Globe size={18} className="flex-shrink-0" />
              Ecosistema
            </Link>
            <button type="button" onClick={() => { setMenuOpen(false); setLegalOpen('terminos') }} className="flex items-center gap-3 w-full text-left px-6 py-4 text-[15px] font-medium text-zinc-800">
              <FileText size={18} className="flex-shrink-0" />
              Términos
            </button>
            <button type="button" onClick={() => { setMenuOpen(false); setLegalOpen('privacidad') }} className="flex items-center gap-3 w-full text-left px-6 py-4 text-[15px] font-medium text-zinc-800">
              <Shield size={18} className="flex-shrink-0" />
              Privacidad
            </button>
          </div>
        </div>

      <LegalModal type={legalOpen} variant="ecosystem" onClose={() => setLegalOpen(null)} />
      <MisComprasPanel open={comprasOpen} onClose={() => setComprasOpen(false)} />
    </div>
  )
}
