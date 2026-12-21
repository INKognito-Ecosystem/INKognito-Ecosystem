import { Link, useLoaderData } from 'react-router'
import { Award, MapPin, Users, ArrowLeft, ChevronRight, BadgeCheck, BookOpen } from 'lucide-react'
import NavbarArtistas from './NavbarArtistas'
import { cloudinaryFill } from '../../lib/cloudinary'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export async function loader() {
  try {
    const res = await fetch(`${PANEL_URL}/api/marcas`)
    if (!res.ok) return { marcas: [] }
    const data = await res.json()
    return { marcas: Array.isArray(data?.items) ? data.items : [] }
  } catch {
    return { marcas: [] }
  }
}

export function meta() {
  const title = 'Marcas de la industria | Tattoo Artist Colombia — INKognito'
  const description = 'Descubre marcas profesionales de la industria del tatuaje, sus artistas patrocinados y sus reseñas oficiales en INKognito Supply.'
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/tattoo-artist-colombia/marcas` },
  ]
}

function MarcaCard({ marca }) {
  const tieneResena = Boolean(marca.catalogo_url)
  return (
    <Link
      to={`/tattoo-artist-colombia/estudio/${marca.id}`}
      className="group block bg-white border border-zinc-200/90 hover:border-zinc-300 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all active:scale-[0.99]"
    >
      <div className="relative h-28 sm:h-32 bg-zinc-50 border-b border-zinc-100 flex items-center justify-center p-4">
        {marca.logo_url ? (
          <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-full border-2 border-white bg-white shadow-sm ring-1 ring-zinc-200/80 overflow-hidden flex items-center justify-center">
            <img
              src={cloudinaryFill(marca.logo_url, 260, 260)}
              alt={marca.nombre}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </div>
        ) : (
          <div className="w-20 h-20 rounded-full bg-zinc-200/70 flex items-center justify-center text-zinc-400 text-2xl font-black">
            {marca.nombre?.[0]?.toUpperCase() || 'M'}
          </div>
        )}
        {marca.distribuidor_oficial && (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-900/90 text-white text-[10px] font-bold">
            <BadgeCheck size={10} /> Oficial
          </span>
        )}
      </div>

      <div className="p-3 sm:p-3.5">
        <div className="flex items-center gap-1 text-[10px] font-semibold text-zinc-400 mb-0.5">
          <Award size={10} className="flex-shrink-0" />
          <span>Marca profesional</span>
        </div>
        <h2 className="text-[13.5px] sm:text-sm font-black text-zinc-900 leading-snug line-clamp-2 group-hover:text-zinc-700 transition-colors">
          {marca.nombre}
        </h2>

        {marca.municipio && (
          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-zinc-500 max-w-full">
            <MapPin size={10} className="flex-shrink-0 text-zinc-400" />
            <span className="truncate">
              {marca.municipio}{marca.departamento ? `, ${marca.departamento}` : ''}
            </span>
          </p>
        )}

        <div className="mt-2.5 pt-2 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-1.5">
          {marca.n_artistas > 0 ? (
            <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-zinc-600">
              <Users size={11} className="text-zinc-400 flex-shrink-0" />
              {marca.n_artistas} {marca.n_artistas === 1 ? 'patrocinado' : 'patrocinados'}
            </span>
          ) : tieneResena ? (
            <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-zinc-600">
              <BookOpen size={11} className="text-zinc-400 flex-shrink-0" />
              Reseña Supply
            </span>
          ) : (
            <span className="text-[10.5px] font-medium text-zinc-400">Perfil INK</span>
          )}
          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-zinc-800 group-hover:translate-x-0.5 transition-transform">
            Ver <ChevronRight size={12} />
          </span>
        </div>
      </div>
    </Link>
  )
}

export default function InkMarcasPage() {
  const { marcas = [] } = useLoaderData()
  const colIzq = marcas.filter((_, idx) => idx % 2 === 0)
  const colDer = marcas.filter((_, idx) => idx % 2 === 1)

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
      <NavbarArtistas titulo="Marcas" />

      <main className="flex-1 pt-20 md:pt-24 pb-24 md:pb-14">
        <div className="max-w-3xl mx-auto px-4">
          <Link
            to="/tattoo-artist-colombia"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors mb-4"
          >
            <ArrowLeft size={13} /> Volver al directorio INK
          </Link>

          <div className="mb-6">
            <p className="text-[11px] font-black uppercase tracking-[0.12em] text-zinc-400 mb-1">
              Industria del tatuaje
            </p>
            <h1 className="text-xl sm:text-2xl font-black text-zinc-900 leading-tight">
              Marcas profesionales
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1 leading-relaxed">
              Conoce las marcas aliadas, los artistas que patrocinan y su reseña oficial en INKognito Supply.
            </p>
          </div>

          {marcas.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-5 py-10 text-center">
              <Award size={28} className="mx-auto text-zinc-300 mb-2.5" />
              <p className="text-sm font-bold text-zinc-700">Aún no hay marcas activas publicadas</p>
              <p className="text-xs text-zinc-500 mt-1">
                Muy pronto verás aquí a las marcas profesionales que respaldan a la comunidad INK.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 items-start">
              <div className="flex flex-col gap-3 sm:gap-4">
                {colIzq.map((m) => (
                  <MarcaCard key={m.id} marca={m} />
                ))}
              </div>
              <div className="flex flex-col gap-3 sm:gap-4 mt-5 sm:mt-6">
                {colDer.map((m) => (
                  <MarcaCard key={m.id} marca={m} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
