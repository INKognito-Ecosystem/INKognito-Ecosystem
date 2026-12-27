import { useState, useMemo } from 'react'
import { Link, useLoaderData } from 'react-router'
import NavbarGym from '../NavbarGym'
import FooterGym from '../FooterGym'
import GymMobileNav from '../GymMobileNav'
import { Wrench, ArrowLeft, ArrowRight, X, Star, Package } from 'lucide-react'
import { fetchCatalogCategoriaItems } from '../../../hooks/useCatalog'
import { getAdjacentCategories } from '../../../data/gymCategoriesOrder'
import { getAffiliateMeta } from '../../../data/affiliateMeta'
import { intercalarCatalogoJusto } from '../../../lib/homeVitrina'
import CategoriaVaciaCard from '../../CategoriaVaciaCard'

const GRID_PATTERN = {
  backgroundImage:
    'repeating-linear-gradient(0deg,transparent,transparent 39px,rgba(24,24,27,1) 39px,rgba(24,24,27,1) 40px),repeating-linear-gradient(90deg,transparent,transparent 39px,rgba(24,24,27,1) 39px,rgba(24,24,27,1) 40px)',
}

const normaliza = (s) =>
  (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const MATERIALES_FILTERS = [
  { id: 'todos', label: 'Todos', keywords: null },
  {
    id: 'agarres',
    label: 'Agarres y poleas',
    keywords: ['lazo', 'triceps', 'agarre', 'adaptador', 'adaptaciones', 'tipo v', 'polea'],
  },
  {
    id: 'cables',
    label: 'Guayas y herrajes',
    keywords: ['guaya', 'cable', 'mosqueton', 'bandola', 'acero'],
  },
  {
    id: 'barras',
    label: 'Barras y glúteos',
    keywords: ['seguro', 'collarin', 'olimpica', 'tobillera', 'arnes', 'gluteo'],
  },
]

function matchesMaterialFilter(item, filter) {
  if (!filter.keywords) return true
  const hay = normaliza(`${item.name || ''} ${item.descripcion || ''}`)
  return filter.keywords.some((kw) => hay.includes(kw))
}

export async function loader() {
  return fetchCatalogCategoriaItems('gym', 'Materiales', { limit: 100 })
}

export function meta() {
  const title = 'Piezas, Repuestos y Accesorios para Máquinas de Gym | INKognito Gym System'
  const description = 'Repuestos y accesorios verificados en Mercado Libre Colombia para máquinas de gimnasio: guayas aceradas, agarres de polea, mosquetones, collarines y tobilleras con envío nacional.'
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/gym/materiales` },
  ]
}

export default function MaterialesPage() {
  const { items: materiales } = useLoaderData()
  const { prev, next } = getAdjacentCategories('materiales')
  const [filtro, setFiltro] = useState('todos')

  const filterTabs = useMemo(() => {
    return MATERIALES_FILTERS.map((f) => ({
      ...f,
      count: materiales.filter((m) => matchesMaterialFilter(m, f)).length,
    })).filter((f) => f.id === 'todos' || f.count > 0)
  }, [materiales])

  const filtrados = useMemo(() => {
    const active = MATERIALES_FILTERS.find((f) => f.id === filtro) || MATERIALES_FILTERS[0]
    return intercalarCatalogoJusto(materiales.filter((m) => matchesMaterialFilter(m, active)))
  }, [materiales, filtro])

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <NavbarGym />

      {/* HERO COMPACTO Y EJECUTIVO */}
      <section className="relative pt-20 md:pt-24 pb-5 md:pb-6 px-4 md:px-6 border-b border-zinc-200 overflow-hidden bg-white">
        <div className="absolute inset-0 opacity-[0.035] pointer-events-none" style={GRID_PATTERN} />
        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="flex items-center justify-between gap-3 mb-3.5 pb-2.5 border-b border-zinc-100">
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

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700 mb-1">
                Mercado Libre Colombia · Envío nacional
              </p>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight leading-tight text-zinc-900">
                Piezas, repuestos y accesorios para máquinas
              </h1>
            </div>
            <Link
              to="/gym"
              aria-label="Volver a Gym System"
              className="w-8 h-8 rounded-full border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-600 hover:text-zinc-900 flex items-center justify-center flex-shrink-0 transition-colors"
            >
              <X size={16} />
            </Link>
          </div>

          <p className="mt-2.5 text-zinc-600 text-xs sm:text-sm leading-relaxed w-full md:max-w-3xl">
            Guayas aceradas, agarres de polea, mosquetones y accesorios con las mejores calificaciones en Colombia para mantener tu gimnasio o armar tus propios equipos.
          </p>

          {/* FILTROS EN 1 SOLA FILA */}
          {materiales.length > 0 && (
            <div className="mt-4 flex flex-nowrap items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {filterTabs.map((tab) => {
                const active = filtro === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFiltro(tab.id)}
                    className={`flex-shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-zinc-900 text-white shadow-xs'
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* GRILLA DE REPUESTOS Y ACCESORIOS */}
      <section className="py-5 md:py-8 px-4 md:px-6 max-w-7xl mx-auto">
        {filtrados.length > 0 ? (() => {
          const renderMaterialCard = (item) => {
            const detailId = item.variantes?.[0]?.id
            const detailPath = detailId ? `/gym/producto/${detailId}` : null
            const url = item.url_ventas || item.url_checkout || '#'
            const meta = getAffiliateMeta(item)
            const priceText =
              meta?.priceLabel ||
              (item.variantes?.[0]?.price ? `$${Number(item.variantes[0].price).toLocaleString('es-CO')} COP` : null)

            const cardInner = (
              <article className="h-full border border-zinc-200 bg-white hover:border-zinc-900 hover:shadow-sm rounded-2xl overflow-hidden flex flex-col transition-all duration-300">
                <div className="w-full aspect-square bg-white overflow-hidden flex-shrink-0 p-2 flex items-center justify-center border-b border-zinc-100">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  ) : (
                    <Package size={28} className="text-zinc-300" strokeWidth={1.2} />
                  )}
                </div>

                <div className="p-2.5 sm:p-3 flex flex-col gap-1.5 flex-1 min-w-0">
                  <h2 className="text-[11.5px] sm:text-xs font-semibold text-zinc-900 leading-snug [text-wrap:pretty] break-words line-clamp-2">
                    {item.name}
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px]">
                    {meta?.rating && (
                      <span className="inline-flex items-center gap-0.5 font-bold text-zinc-800">
                        <Star size={11} className="text-amber-500 fill-amber-500" />
                        {meta.rating}
                        {meta.reviews && <span className="font-normal text-zinc-400">({meta.reviews})</span>}
                      </span>
                    )}
                    {priceText && (
                      <span className="font-black text-zinc-900">{priceText}</span>
                    )}
                  </div>

                  <div className="mt-auto pt-2">
                    <span className="w-full inline-flex items-center justify-center gap-1.5 bg-zinc-900 group-hover:bg-black text-white font-bold text-[11px] py-2 px-3 rounded-xl transition-colors">
                      Ver producto <ArrowRight size={11} />
                    </span>
                  </div>
                </div>
              </article>
            )

            return detailPath ? (
              <Link key={detailId} to={detailPath} className="group block h-full">
                {cardInner}
              </Link>
            ) : (
              <a key={item.name} href={url} target="_blank" rel="noopener noreferrer sponsored" className="group block h-full">
                {cardInner}
              </a>
            )
          }

          return (
            <>
              {/* Móvil: 2 columnas escalonadas como en Supply */}
              <div className="md:hidden flex gap-3 items-start">
                <div className="flex-1 min-w-0 flex flex-col gap-3">
                  {filtrados.filter((_, i) => i % 2 === 0).map(renderMaterialCard)}
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-3 pt-5">
                  {filtrados.filter((_, i) => i % 2 === 1).map(renderMaterialCard)}
                </div>
              </div>
              {/* Desktop: grilla multi-columna */}
              <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-5 gap-4">
                {filtrados.map(renderMaterialCard)}
              </div>
            </>
          )
        })() : (
          <CategoriaVaciaCard
            categoria="Materiales"
            icono={Wrench}
            titulo="Repuestos en preparación"
            descripcion="Estamos actualizando nuestra selección de repuestos y accesorios para máquinas de gimnasio."
          />
        )}

        {materiales.length > 0 && (
          <div className="mt-5 border border-zinc-200 rounded-2xl px-4 sm:px-6 py-3.5 text-center bg-zinc-50/70">
            <p className="text-zinc-600 text-xs leading-relaxed">
              Compra protegida y envío a toda Colombia gestionados directamente por Mercado Libre Colombia.
            </p>
          </div>
        )}
      </section>

      {/* PUENTE A MÁQUINAS BAJO PEDIDO */}
      <section className="border-t border-zinc-200 bg-zinc-50 py-6 md:py-10 px-4 md:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-950 text-white rounded-2xl p-5 md:p-7">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-zinc-400">
              <Wrench size={13} /> INKognito Gym Equipment
            </span>
            <h2 className="text-lg md:text-2xl font-black mt-1.5">
              ¿Prefieres tu máquina ya fabricada con soldadura profesional?
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mt-1.5">
              Fabricamos equipos a medida en acero estructural Cal. 14 con envíos a toda Colombia y pago en línea por Mercado Pago.
            </p>
          </div>
          <Link
            to="/gym/maquinas-pedido"
            className="inline-flex items-center justify-center gap-2 self-start md:self-center bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-black px-5 py-3 rounded-xl transition-colors shrink-0"
          >
            Ver máquinas bajo pedido <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <FooterGym />
      <GymMobileNav active="inicio" />
    </div>
  )
}
