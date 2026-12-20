import { useState, useMemo } from 'react'
import { Link, useLoaderData } from 'react-router'
import NavbarGym from '../NavbarGym'
import FooterGym from '../FooterGym'
import GymMobileNav from '../GymMobileNav'
import { ExternalLink, BookOpen, PlayCircle, ArrowLeft, ArrowRight, X, Star, Flame } from 'lucide-react'
import { fetchCatalogCategoriaItems } from '../../../hooks/useCatalog'
import { getAdjacentCategories } from '../../../data/gymCategoriesOrder'
import { getAffiliateMeta } from '../../../data/affiliateMeta'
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

const GYM_CURSO_FILTERS = [
  { id: 'todos', label: 'Todos', keywords: null },
  {
    id: 'transformacion',
    label: 'Bajar de peso',
    keywords: ['transformar', 'bajar de peso', 'flacida', 'tonifica', 'quemar grasa', 'desinflamar'],
  },
  {
    id: 'hipertrofia',
    label: 'Masa muscular',
    keywords: ['ectomorfo', 'hipertrofia', 'masa muscular', 'volumen', 'fuerza'],
  },
  {
    id: 'nutricion',
    label: 'Nutrición y recetas',
    keywords: ['recetas', 'alimentacion', 'nutricion', 'plan de 21', 'macros'],
  },
]

function matchesGymCursoFilter(curso, filter) {
  if (!filter.keywords) return true
  const hay = normaliza(`${curso.name || ''} ${curso.descripcion || ''}`)
  return filter.keywords.some((kw) => hay.includes(kw))
}

export async function loader() {
  return fetchCatalogCategoriaItems('gym', 'Cursos', { limit: 100 })
}

export function meta() {
  const title = 'Cursos de Entrenamiento, Hipertrofia y Nutrición | INKognito Gym System'
  const description = 'Selección verificada de cursos en español de entrenamiento, hipertrofia, tonificación y nutrición deportiva con acceso inmediato vía Hotmart.'
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/gym/cursos` },
  ]
}

export default function CursosPage() {
  const { items: cursos } = useLoaderData()
  const { prev, next } = getAdjacentCategories('cursos')
  const [filtro, setFiltro] = useState('todos')
  const [descItem, setDescItem] = useState(null)

  const filterTabs = useMemo(() => {
    return GYM_CURSO_FILTERS.map((f) => ({
      ...f,
      count: cursos.filter((c) => matchesGymCursoFilter(c, f)).length,
    })).filter((f) => f.id === 'todos' || f.count > 0)
  }, [cursos])

  const cursosFiltrados = useMemo(() => {
    const active = GYM_CURSO_FILTERS.find((f) => f.id === filtro) || GYM_CURSO_FILTERS[0]
    return cursos.filter((c) => matchesGymCursoFilter(c, active))
  }, [cursos, filtro])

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
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-orange-600 mb-1">
                Hotmart · Formación verificada · Acceso inmediato
              </p>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight leading-tight text-zinc-900">
                Formación y cursos de entrenamiento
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
            Programas en español de transformación física, hipertrofia natural, tonificación y nutrición práctica, seleccionados por resultados y respaldo en Hotmart.
          </p>

          {/* FILTROS RÁPIDOS POR OBJETIVO — estrictamente 1 sola fila horizontal */}
          {cursos.length > 0 && (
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

      {/* LISTADO DE CURSOS — mismo diseño enriquecido de Supply (estrellas, reseñas, temperatura Hotmart, precio) */}
      <section className="py-5 md:py-8 px-4 md:px-6 max-w-7xl mx-auto">
        {cursosFiltrados.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {cursosFiltrados.map((curso) => {
              const detailId = curso.variantes?.[0]?.id
              const detailPath = detailId ? `/gym/producto/${detailId}` : null
              const url = curso.url_ventas || curso.url_checkout || '#'
              const meta = getAffiliateMeta(curso)
              const cardInner = (
                <article className="h-full border border-orange-500/30 bg-orange-500/5 hover:border-orange-500/60 hover:shadow-sm rounded-2xl overflow-hidden flex flex-col transition-all duration-300">
                  <div className="w-full aspect-square bg-white overflow-hidden flex-shrink-0">
                    {curso.image_url ? (
                      <img
                        src={curso.image_url}
                        alt={curso.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-zinc-50">
                        <BookOpen size={28} className="text-zinc-300" strokeWidth={1.2} />
                      </div>
                    )}
                  </div>

                  <div className="p-2.5 sm:p-3 flex flex-col gap-1.5 flex-1 min-w-0">
                    <h2 className="text-[11.5px] sm:text-xs font-semibold text-zinc-900 leading-snug [text-wrap:pretty] break-words line-clamp-2">
                      {curso.name}
                    </h2>

                    {/* Métricas reales de Hotmart (estrellas, reseñas, temperatura °, precio) */}
                    {meta && (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px]">
                        {meta.rating && (
                          <span className="inline-flex items-center gap-0.5 font-bold text-zinc-800">
                            <Star size={11} className="text-amber-500 fill-amber-500" />
                            {meta.rating}
                            {meta.reviews && <span className="font-normal text-zinc-400">({meta.reviews})</span>}
                          </span>
                        )}
                        {meta.temperatura && (
                          <span className="inline-flex items-center gap-0.5 font-bold text-orange-600">
                            <Flame size={11} className="text-orange-500 fill-orange-500" />
                            {meta.temperatura}°
                          </span>
                        )}
                        {meta.priceLabel && (
                          <span className="font-black text-zinc-900">{meta.priceLabel}</span>
                        )}
                      </div>
                    )}

                    <div className="mt-auto pt-2">
                      <span className="w-full inline-flex items-center justify-center gap-1.5 bg-zinc-900 group-hover:bg-black text-white font-bold text-[11px] py-2 px-3 rounded-xl transition-colors">
                        Ver curso <ArrowRight size={11} />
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
                <a key={curso.name} href={url} target="_blank" rel="noopener noreferrer sponsored" className="group block h-full">
                  {cardInner}
                </a>
              )
            })}
          </div>
        ) : (
          <CategoriaVaciaCard
            categoria="Cursos"
            icono={BookOpen}
            titulo="Cursos en preparación"
            descripcion="Estamos curando la selección de cursos de entrenamiento y nutrición en español."
          />
        )}

        {/* BANNER DE CONFIANZA HOTMART (igual que Supply) */}
        {cursos.length > 0 && (
          <div className="mt-5 border border-zinc-200 rounded-2xl px-4 sm:px-6 py-3.5 text-center bg-zinc-50/70">
            <p className="text-zinc-600 text-xs leading-relaxed">
              Pagos 100% seguros. Accede a tu contenido desde cualquier dispositivo a través de la infraestructura oficial de Hotmart.
            </p>
          </div>
        )}
      </section>

      {/* PUENTE A TUTORIALES */}
      <section className="border-t border-zinc-200 bg-zinc-50 py-6 md:py-10 px-4 md:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-zinc-200 rounded-2xl p-5 md:p-7">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-zinc-400">
              <PlayCircle size={13} /> Contenido gratuito en video
            </span>
            <h2 className="text-xl md:text-2xl font-black text-zinc-900 mt-2">
              ¿Prefieres empezar con nuestros tutoriales gratuitos?
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed mt-2">
              Mira los videos paso a paso donde te muestro cómo construir máquinas caseras reales desde el taller.
            </p>
          </div>
          <Link
            to="/gym/tutoriales"
            className="inline-flex items-center justify-center gap-2 self-start md:self-center bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-bold px-5 py-3.5 rounded-xl transition-colors shrink-0"
          >
            Ver tutoriales <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* HOJA INFERIOR DE DESCRIPCIÓN */}
      {descItem && (
        <div
          className="fixed inset-0 z-[90] bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setDescItem(null)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-orange-600">
                  {descItem.plataforma || 'Hotmart'}
                </p>
                <h3 className="text-base font-black text-zinc-900 leading-snug mt-0.5">
                  {descItem.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDescItem(null)}
                aria-label="Cerrar"
                className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-600 shrink-0 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-sm text-zinc-600 leading-relaxed">{descItem.descripcion}</p>
            <a
              href={descItem.url_ventas || descItem.url_checkout || '#'}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="w-full inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-black text-white font-bold text-xs py-3 rounded-xl transition-colors"
            >
              Ir al curso en Hotmart <ExternalLink size={13} />
            </a>
          </div>
        </div>
      )}

      <FooterGym />
      <GymMobileNav active="inicio" />
    </div>
  )
}
