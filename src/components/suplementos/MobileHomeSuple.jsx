import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Search, Share2 } from 'lucide-react'
import FooterSuple from './FooterSuple'
import SupleMobileNav from './SupleMobileNav'
import { SuplCard } from './SuplCard'
import SupleCategoryRibbon from './SupleCategoryRibbon'
import { AfiliadosSuple, CoberturaMovilSuple } from './SupleHomeSections'
import { SUPLE_CATEGORIES_ORDER } from '../../data/supleCategoriesOrder'
import { fetchCatalogPage, useLoadMore } from '../../hooks/useCatalog'
import logoSuple from '../../assets/milogo/gym.webp'
import bannerSupleUraba from '../../assets/suple/banner-suplementos-uraba.webp'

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
        </div>
        <div className="relative flex-shrink-0">
          <button
            onClick={compartir}
            aria-label="Compartir"
            className="p-1.5 -mr-1.5 text-zinc-500 hover:text-zinc-900 transition-colors duration-200"
          >
            <Share2 size={20} />
          </button>
          {shareMsg && (
            <p className="absolute right-0 top-full mt-2 bg-zinc-900 text-white text-xs font-medium px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap">
              {shareMsg}
            </p>
          )}
        </div>
      </div>

      {/* CATEGORÍAS — listón grafito (SupleCategoryRibbon.jsx, el mismo de
          las páginas de categoría). "Todos" es solo indicador visual (no
          navega), igual que en MobileHomeStore.jsx: refleja que no hay
          búsqueda activa. */}
      <SupleCategoryRibbon todosActivo={!resultados} />

      {/* BANNER HD — fotografía atlética + textos y acciones interactivas nítidas */}
      <div className="relative overflow-hidden mx-2 mt-3 rounded-2xl bg-[#0B0D11] text-white shadow-sm">
        <img
          src={bannerSupleUraba}
          alt="INKognito Suple — Suplementos deportivos en Urabá"
          width={960}
          height={538}
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D11] via-[#0B0D11]/85 to-[#0B0D11]/20 pointer-events-none" />

        <div className="relative z-10 px-4 py-5">
          <p className="uppercase tracking-[0.22em] text-zinc-300 text-[9.5px] font-bold mb-1.5">
            INKognito Suple — Urabá
          </p>
          <h2 className="text-xl font-black uppercase leading-[1.15] mb-3 max-w-[15rem]">
            Potencia tus{' '}
            <span className="inline-block bg-white text-zinc-950 px-2 py-0.5 rounded-sm mt-0.5">
              Entrenamientos
            </span>
          </h2>

          <div className="flex flex-wrap gap-1.5 mb-4 max-w-[16rem]">
            {[
              { to: '/suplementos/proteinas', label: 'Ganar masa' },
              { to: '/suplementos/vitaminas', label: 'Definición' },
              { to: '/suplementos/pre-entreno', label: 'Rendimiento' },
            ].map(chip => (
              <Link
                key={chip.to}
                to={chip.to}
                className="px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-xs border border-white/30 text-white text-[10px] font-bold uppercase tracking-wider hover:bg-white/20 transition-colors"
              >
                {chip.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <Link
              to="/suplementos/categorias"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-white text-zinc-950 text-[11px] font-black uppercase tracking-[0.16em] shadow-sm hover:bg-zinc-100 transition-colors"
            >
              Ver catálogo
            </Link>
            <div className="flex divide-x divide-white/25 bg-black/35 backdrop-blur-xs rounded-lg px-2.5 py-1.5 border border-white/10">
              {[{ n: '4', l: 'Municipios' }, { n: '100%', l: 'Stock real' }].map(s => (
                <div key={s.l} className="px-2.5 first:pl-0 last:pr-0 text-center">
                  <p className="text-sm font-black leading-none [font-variant-numeric:tabular-nums]">{s.n}</p>
                  <p className="text-zinc-300 uppercase tracking-[0.12em] text-[8px] mt-1">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* GRID DE PRODUCTOS DE TIENDAS ALIADAS — mismo formato intercalado que Supply y Store */}
      <div id="grid-mobile-suple" className="px-4 mt-8 mb-10">
        {resultados !== null ? (
          <h2 className="text-lg font-black leading-tight mb-3 text-zinc-900">Resultados</h2>
        ) : (
          <div className="flex items-end justify-between gap-2 mb-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
                Tiendas verificadas
              </p>
              <h2 className="text-lg font-black leading-tight text-zinc-900">
                Descubre nuestras tiendas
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
            {!resultados && hayMas && (
              <div className="flex justify-center mt-5">
                <button
                  onClick={loadMore}
                  disabled={cargandoMas}
                  className="px-6 py-2.5 border border-zinc-300 text-zinc-700 text-xs font-bold uppercase tracking-[0.15em] rounded hover:border-zinc-700 transition-all duration-300 disabled:opacity-50"
                >
                  {cargandoMas ? 'Cargando…' : 'Cargar más'}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <AfiliadosSuple afiliados={afiliados} />
      <CoberturaMovilSuple />
      <FooterSuple mostrarInfo />

      {/* espacio para que el tab bar fijo no tape el último contenido */}
      <div className="h-16" />

      <SupleMobileNav active="inicio" />
    </div>
  )
}
