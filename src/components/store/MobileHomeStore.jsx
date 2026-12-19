import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router'
import EcosystemAppLauncher from '../common/EcosystemAppLauncher'
import { Search, X, BedDouble, Share2 } from 'lucide-react'
import { categories } from '../../data/storeCategories.jsx'
import StoreProductCard from './StoreProductCard'
import StoreMobileNav from './StoreMobileNav'
import { fetchCatalogPage, useLoadMore, toProdCard } from '../../hooks/useCatalog'
import logoStore from '../../assets/milogo/store.webp'
import bannerRopaCalzado from '../../assets/store/banner-ropa-calzado-uraba.webp'
import bannerHotelesUraba from '../../assets/store/banner-hoteles-hospedaje-uraba.webp'

// Banners promocionales (2026-09-16) — Jose terminó pidiendo la pieza ya
// armada completa (foto+titular+insignias+CTA, todo horneado en una sola
// imagen) en vez de recomponerla en CSS ("esa ya está armada, solo es
// ponerla") — mucho más simple y sin los ajustes de alineación/recorte que
// tomaba re-armarla a mano. "El primero de varios banners que pienso
// incluir, al igual que en supply" — por ahora es uno solo fijo (no hace
// falta rotación/carrusel todavía); esta lista es el punto de extensión
// para cuando llegue ese momento — agregar un banner nuevo será sumar un
// objeto acá, no rediseñar el componente.
const BANNERS = [
  {
    id: 'ropa-calzado-uraba',
    image: bannerRopaCalzado,
    alt: 'Ropa & Calzado para Urabá — 100% réplica premium, pago contraentrega, envío local rápido',
    ctaTo: '/store/categorias',
  },
  {
    id: 'hoteles-hospedaje-uraba',
    image: bannerHotelesUraba,
    alt: 'Hoteles & Hospedaje en Urabá — Reserva directa en alojamientos verificados con RNT',
    ctaTo: '/store/hoteles',
  },
]

const GOLD = '#C9A84C'
const SHOE_SIZES = ['35', '36', '37', '38', '39', '40', '41', '42', '43', '44']
const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

function toCard(item) {
  const prod = toProdCard(item)
  const sizes = item.variantes.map(v => v.variant).filter(Boolean)
  const isClothing = item.descripcion?.toLowerCase().includes('ropa') || item.name?.toLowerCase().includes('ropa')
  return { prod, sizes: sizes.length ? sizes : (isClothing ? CLOTHING_SIZES : SHOE_SIZES) }
}

// Home móvil de Store en formato marketplace (2026-09-16, Jose: "usaremos
// la misma lógica que aplicamos en Supply e INK") — mismo patrón que
// MobileHomeSupply.jsx (topbar con buscador, listón de categorías, banner,
// grid, tab bar inferior fijo, menú jerárquico a pantalla completa), pero
// con la paleta dorada de Store. El tab bar + menú viven en StoreMobileNav
// (compartido con StoreCategoriasPage.jsx y cualquier otra página no-home,
// mismo criterio que SupplyMobileNav/MobileHomeSupply). Sin "cargar más" a
// propósito — el desktop tampoco lo tiene en Destacados (selección curada,
// no el catálogo completo).
export default function MobileHomeStore({ initialProducts }) {
  const initialPage = Array.isArray(initialProducts)
    ? { items: initialProducts, nextCursor: null, hasMore: false }
    : (initialProducts || { items: [], nextCursor: null, hasMore: false })
  const { items: storeItems, hasMore, loading, loadMore } = useLoadMore('store', { limit: 24 }, initialPage)
  const [busqueda, setBusqueda] = useState('')
  const [shareMsg, setShareMsg] = useState(null)

  const compartirStore = async () => {
    const url = 'https://inkognito-ecosystem.com/store'
    if (navigator.share) {
      try { await navigator.share({ title: 'INKognito Store — Tiendas y Hoteles', url }) } catch {}
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareMsg('Link copiado')
      setTimeout(() => setShareMsg(null), 2000)
    } catch {}
  }
  const [buscando, setBuscando] = useState(false)
  const [resultados, setResultados] = useState(null)
  const [bannerIdx, setBannerIdx] = useState(0)
  const timersBannerRef = useRef([])

  // Un solo ciclo automático al entrar:
  // 0s: Principal (Ropa & Calzado) -> 5s: Hoteles & Hospedaje -> 10s: vuelve a Principal y se queda ahí.
  useEffect(() => {
    const t1 = setTimeout(() => setBannerIdx(1), 5000)
    const t2 = setTimeout(() => setBannerIdx(0), 10000)
    timersBannerRef.current = [t1, t2]
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  const seleccionarBannerManual = (idx) => {
    timersBannerRef.current.forEach(clearTimeout)
    timersBannerRef.current = []
    setBannerIdx(idx)
  } // null = sin búsqueda activa
  const yaHizoScroll = useRef(false)

  const normaliza = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

  // Mismo criterio que MobileHomeSupply.jsx: busca por nombre de producto Y
  // por categoría (si el texto calza con una de las 7 categorías reales,
  // suma también sus productos completos, no solo los que calzan por nombre).
  useEffect(() => {
    const q = busqueda.trim()
    if (q.length < 2) { setResultados(null); setBuscando(false); yaHizoScroll.current = false; return }
    setBuscando(true)
    const t = setTimeout(async () => {
      const qNorm = normaliza(q)
      const categoriaCoincide = categories.find(c => normaliza(c.name).includes(qNorm))
      const [porNombre, porCategoria] = await Promise.all([
        fetchCatalogPage('store', { q, limit: 12 }),
        categoriaCoincide
          ? fetchCatalogPage('store', { categoria: categoriaCoincide.name, limit: 12 })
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
        const el = document.getElementById('grid-mobile-store')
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

  const gridItems = resultados ?? storeItems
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

  return (
    <div className="md:hidden bg-white text-zinc-900">

      {/* TOP BAR — logo + buscador */}
      <div className="sticky top-0 z-40 flex items-center gap-2 px-4 py-3 bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <Link to="/store" className="flex-shrink-0">
          <img src={logoStore} alt="INKognito Store" className="w-12 h-12 object-contain" />
        </Link>
        <div className="flex-1 flex items-center gap-2 bg-zinc-50 border border-zinc-200 rounded-full px-3 py-2 min-w-0">
          <Search size={14} className="text-zinc-400 flex-shrink-0" />
          <input
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            placeholder="Buscar ropa, tenis, guayos..."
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
          <EcosystemAppLauncher current="store" theme="light" />
          <div className="relative">
            <button
              type="button"
              onClick={compartirStore}
              aria-label="Compartir Store"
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

      {/* CATEGORÍAS — listón dorado (2026-09-16, Jose: "agrega un listón...
          en este caso dorado" — mismo tratamiento que el listón azul de
          MobileHomeSupply.jsx). "Todos" es solo indicador visual (no
          clickable), igual que en MobileHomeSupply.jsx — no navega ni
          hace scroll, solo refleja que no hay búsqueda activa. Texto/borde
          en negro sobre el dorado, no blanco — mismo criterio de contraste
          que ya usa toda la página en sus botones dorados. */}
      <div ref={ribbonRef} className="flex gap-5 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ backgroundColor: GOLD }}>
        <span className={`flex-shrink-0 text-[13px] font-extrabold pb-1.5 border-b-2 whitespace-nowrap ${!enBusqueda ? 'text-black border-black' : 'text-black/50 border-transparent'}`}>
          Todos
        </span>
        <Link
          to="/store/hoteles"
          prefetch="viewport"
          className="flex-shrink-0 inline-flex items-center gap-1 text-[13px] font-extrabold text-black/80 pb-1.5 border-b-2 border-transparent whitespace-nowrap"
        >
          <BedDouble size={14} /> Hoteles
        </Link>
        {categories.map(cat => {
          const coincide = Boolean(categoriaResultadoNorm) && (
            normCat(cat.name) === categoriaResultadoNorm ||
            normCat(cat.name).includes(categoriaResultadoNorm) ||
            categoriaResultadoNorm.includes(normCat(cat.name))
          )
          return (
            <Link
              key={cat.id}
              to={cat.link}
              prefetch="viewport"
              data-cat-match={coincide ? 'true' : undefined}
              className={`flex-shrink-0 text-[13px] font-extrabold pb-1.5 border-b-2 whitespace-nowrap ${coincide ? 'text-black border-black' : 'text-black/60 border-transparent'}`}
            >
              {cat.name}
            </Link>
          )
        })}
      </div>

      {/* BANNER — oculto mientras hay búsqueda activa (modo Mercado Libre) */}
      {!enBusqueda && (
      <div className="w-full mt-3">
        <div className="relative rounded-2xl overflow-hidden border border-[#C9A84C]/30 aspect-[480/269] bg-[#1A2024]">
          <div
            className="flex w-full h-full transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${bannerIdx * 100}%)` }}
          >
            {BANNERS.map((banner) => (
              <Link
                key={banner.id}
                to={banner.ctaTo}
                className="w-full h-full flex-shrink-0 block"
              >
                <img src={banner.image} alt={banner.alt} className="w-full h-full object-cover block" />
              </Link>
            ))}
          </div>

          {/* Indicadores discretos para cambiar manualmente si el usuario lo desea */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/35 backdrop-blur-xs px-2 py-1 rounded-full">
            {BANNERS.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                aria-label={`Ver banner ${idx + 1}`}
                onClick={() => seleccionarBannerManual(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  bannerIdx === idx ? 'w-4 bg-[#E6C767]' : 'w-1.5 bg-white/50'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
      )}

      {/* GRID DE PRODUCTOS — en búsqueda aparece directo bajo la tira de categorías */}
      <div id="grid-mobile-store" className={`px-4 ${enBusqueda ? 'mt-4' : 'mt-8'}`}>
        {enBusqueda ? (
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="min-w-0">
              <h2 className="text-base font-black leading-tight text-zinc-900 truncate">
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
        ) : (
          <div className="flex items-end justify-between gap-2 mb-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A7B2C]">
                Catálogo verificado
              </p>
              <h2 className="text-lg font-black leading-tight text-zinc-900">
                Productos disponibles
              </h2>
            </div>
            <Link
              to="/store/tiendas"
              className="text-[11px] font-bold text-[#9A7B2C] hover:text-zinc-900 whitespace-nowrap pb-0.5"
            >
              Ver tiendas →
            </Link>
          </div>
        )}

        {buscando ? (
          <p className="text-zinc-500 text-xs">Buscando…</p>
        ) : gridItems.length === 0 ? (
          <div className="border border-zinc-200 rounded-xl p-5 text-center">
            <p className="text-zinc-500 text-xs mb-2.5">
              {resultados ? 'Ningún producto coincide con tu búsqueda.' : 'Aún no hay productos disponibles en tiendas.'}
            </p>
            {!resultados && (
              <Link to="/store/tiendas" className="text-xs font-bold text-[#9A7B2C] hover:underline">
                Explorar tiendas verificadas →
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* 2 columnas escalonadas tipo Mercado Libre (igual que Supply) */}
            <div className="flex gap-3 items-start">
              <div className="flex-1 min-w-0 flex flex-col gap-3">
                {gridItems.filter((_, i) => i % 2 === 0).map(item => {
                  const { prod, sizes } = toCard(item)
                  return (
                    <StoreProductCard
                      key={`${item.name}-${item.estudio_id ?? 'x'}`}
                      product={prod}
                      category={item.categoria || 'store'}
                      sizes={sizes}
                    />
                  )
                })}
              </div>
              <div className="flex-1 min-w-0 flex flex-col gap-3 pt-5">
                {gridItems.filter((_, i) => i % 2 === 1).map(item => {
                  const { prod, sizes } = toCard(item)
                  return (
                    <StoreProductCard
                      key={`${item.name}-${item.estudio_id ?? 'x'}`}
                      product={prod}
                      category={item.categoria || 'store'}
                      sizes={sizes}
                    />
                  )
                })}
              </div>
            </div>
            {resultados === null && gridItems.length >= 20 && (
              <div className="flex justify-center mt-5">
                <Link
                  to="/store/tiendas"
                  className="px-5 py-2.5 border border-[#C9A84C]/60 text-[#9A7B2C] text-xs font-bold rounded-xl hover:border-[#C9A84C] hover:bg-amber-50 transition-all duration-200"
                >
                  Explorar todas las tiendas →
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      {/* Pequeño respiro antes de la siguiente sección */}
      <div className="h-6" />

      <StoreMobileNav active="inicio" />
    </div>
  )
}
