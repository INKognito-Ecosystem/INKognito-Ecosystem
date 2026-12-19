import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import EcosystemAppLauncher from '../common/EcosystemAppLauncher'
import { Search, X, Share2 } from 'lucide-react'
import FooterSuple from './FooterSuple'
import SupleMobileNav from './SupleMobileNav'
import { SuplCard } from './SuplCard'
import SupleCategoryRibbon from './SupleCategoryRibbon'
import { AfiliadosSuple, CoberturaMovilSuple } from './SupleHomeSections'
import { SUPLE_CATEGORIES_ORDER } from '../../data/supleCategoriesOrder'
import { fetchCatalogPage, useLoadMore } from '../../hooks/useCatalog'
import logoSuple from '../../assets/milogo/gym.webp'
import GymSupleMobileBanner from '../gym/GymSupleMobileBanner'

const normaliza = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// Home móvil de Suple en formato marketplace (2026-09-19, migración de Suple
// a fondo blanco) — mismo patrón que MobileHomeStore.jsx / MobileHomeSupply.jsx:
// barra superior con buscador, listón de categorías, banner, grid de
// productos y tab bar inferior (SupleMobileNav, compartido con las demás
// páginas de Suple). Acento grafito. El banner se arma en CSS con el mismo
// copy del hero de escritorio (titular, chips por objetivo, stats) — no hay
// imagen de banner propia todavía. Debajo del grid se conservan las
// secciones que ya tenía el home (afiliados y cobertura) y el footer.
export default function MobileHomeSuple({ afiliados = [], products = [], nextCursor = null, hasMore = false }) {
  const [busqueda, setBusqueda] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [resultados, setResultados] = useState(null) // null = sin búsqueda activa
  const yaHizoScroll = useRef(false)

  const { items: destacados, hasMore: hayMas, loading: cargandoMas, loadMore } =
    useLoadMore('suplementos', { tipo: 'fisico' }, { items: products, nextCursor, hasMore })

  // Busca por nombre de producto Y por categoría (si el texto calza con una
  // de las 5 categorías, suma también sus productos, no solo los que
  // calzan por nombre) — mismo criterio que MobileHomeStore.jsx.
  useEffect(() => {
    const q = busqueda.trim()
    if (q.length < 2) { setResultados(null); setBuscando(false); yaHizoScroll.current = false; return }
    setBuscando(true)
    let vigente = true
    const t = setTimeout(async () => {
      const qNorm = normaliza(q)
      const categoriaCoincide = SUPLE_CATEGORIES_ORDER.find(c => normaliza(c.name).includes(qNorm))
      const [porNombre, porCategoria] = await Promise.all([
        fetchCatalogPage('suplementos', { tipo: 'fisico', q, limit: 12 }),
        categoriaCoincide
          ? fetchCatalogPage('suplementos', { tipo: 'fisico', categoria: categoriaCoincide.categoria, limit: 12 })
          : Promise.resolve({ items: [] }),
      ])
      if (!vigente) return
      const mapa = new Map()
      for (const item of [...porCategoria.items, ...porNombre.items]) mapa.set(item.name, item)
      const nuevos = [...mapa.values()]
      setResultados(nuevos)
      setBuscando(false)
      if (nuevos.length > 0 && !yaHizoScroll.current) {
        const el = document.getElementById('grid-mobile-suple')
        const bar = document.querySelector('.sticky.top-0')
        if (el) {
          const barH = bar?.getBoundingClientRect().height ?? 0
          window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - barH, behavior: 'smooth' })
        }
        yaHizoScroll.current = true
      }
    }, 300)
    return () => { vigente = false; clearTimeout(t) }
  }, [busqueda])

  const gridItems = resultados ?? destacados

  // Compartir el home — Web Share API; sin ella, copia el link (mismo
  // comportamiento que el botón de NavbarSuple.jsx).
  const [shareMsg, setShareMsg] = useState(null)
  const compartir = async () => {
    const url = `${import.meta.env.VITE_SITE_URL || window.location.origin}/suplementos`
    if (navigator.share) {
      try { await navigator.share({ title: 'INKognito Suple', url }) } catch {}
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareMsg('Link copiado')
      setTimeout(() => setShareMsg(null), 2000)
    } catch {}
  }

  return (
    <div className="md:hidden bg-white text-zinc-900">

      {/* TOP BAR — logo + buscador + compartir (2026-09-19, Jose: "agrega el
          icono de compartir, al lado derecho del buscador") */}
      <div className="sticky top-0 z-40 flex items-center gap-2 px-4 py-3 bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <Link to="/suplementos" className="flex-shrink-0">
          <img src={logoSuple} alt="INKognito Suple" className="w-12 h-12 object-contain" />
        </Link>
        <div className="flex-1 flex items-center gap-2 bg-zinc-50 border border-zinc-200 rounded-full px-3 py-2 min-w-0">
          <Search size={14} className="text-zinc-400 flex-shrink-0" />
          <input
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            placeholder="Buscar proteína, creatina, pre-entreno..."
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
          <EcosystemAppLauncher current="suple" theme="light" />
          <div className="relative">
            <button
              onClick={compartir}
              aria-label="Compartir"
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

      {(() => {
        const enBusqueda = busqueda.trim().length >= 2 || resultados !== null
        const catResNorm = enBusqueda && resultados?.length ? normaliza(resultados[0].categoria) : ''
        const slugResultado = catResNorm
          ? SUPLE_CATEGORIES_ORDER.find(c =>
              normaliza(c.name) === catResNorm ||
              normaliza(c.name).includes(catResNorm) ||
              catResNorm.includes(normaliza(c.name))
            )?.slug || null
          : null
        return (
          <>
            <SupleCategoryRibbon activeSlug={slugResultado} todosActivo={!enBusqueda} />

            {/* BANNER MÓVIL ROTATIVO — oculto mientras hay búsqueda activa (modo Mercado Libre) */}
            {!enBusqueda && <GymSupleMobileBanner initial="suple" className="mt-3" />}

            {/* GRID DE PRODUCTOS DE TIENDAS ALIADAS */}
            <div id="grid-mobile-suple" className={`px-4 ${enBusqueda ? 'mt-4' : 'mt-8'} mb-10`}>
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
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
                Catálogo verificado
              </p>
              <h2 className="text-lg font-black leading-tight text-zinc-900">
                Productos disponibles
              </h2>
            </div>
            <Link
              to="/suplementos/tiendas"
              className="text-[11px] font-bold text-zinc-700 hover:text-zinc-900 whitespace-nowrap pb-0.5"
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
              <Link to="/suplementos/tiendas" className="text-xs font-bold text-zinc-900 hover:underline">
                Explorar tiendas verificadas →
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* 2 columnas escalonadas tipo Mercado Libre (igual que Supply y Store) */}
            <div className="flex gap-3 items-start">
              <div className="flex-1 min-w-0 flex flex-col gap-3">
                {gridItems.filter((_, i) => i % 2 === 0).map(item => (
                  <SuplCard key={item.variantes?.[0]?.id ?? `${item.categoria}-${item.name}`} item={item} />
                ))}
              </div>
              <div className="flex-1 min-w-0 flex flex-col gap-3 pt-5">
                {gridItems.filter((_, i) => i % 2 === 1).map(item => (
                  <SuplCard key={item.variantes?.[0]?.id ?? `${item.categoria}-${item.name}`} item={item} />
                ))}
              </div>
            </div>
            {!resultados && gridItems.length >= 20 && (
              <div className="flex justify-center mt-5">
                <Link
                  to="/suplementos/tiendas"
                  className="px-5 py-2.5 border border-zinc-300 text-zinc-800 text-xs font-bold rounded-xl hover:border-zinc-700 hover:bg-zinc-50 transition-all duration-200"
                >
                  Explorar todas las tiendas →
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      {!(busqueda.trim().length >= 2 || resultados !== null) && (
        <>
          <AfiliadosSuple afiliados={afiliados} />
          <CoberturaMovilSuple />
        </>
      )}
          </>
        )
      })()}
      <FooterSuple mostrarInfo />
      <SupleMobileNav active="inicio" />
    </div>
  )
}
