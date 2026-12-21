import { useState, useEffect, useMemo } from 'react'
import { Link, useLoaderData, redirect, useSearchParams } from 'react-router'
import { FaFacebook, FaInstagram, FaWhatsapp } from 'react-icons/fa'
import { MapPin, Users, Building2, ShoppingBag, Award, MessageSquareText, ChevronRight, ArrowLeft, BookOpen, ArrowUpRight } from 'lucide-react'
import NavbarArtistas from './NavbarArtistas'
import FavoritoButton from './FavoritoButton'
import AvatarLightbox from './AvatarLightbox'
import SalidaExternaModal from '../SalidaExternaModal'
import ReportarContenidoButton from '../common/ReportarContenidoButton'
import MapaUbicacion from '../common/MapaUbicacion'
import { idDesdeParam } from './artistaSlug'
import { urlGoogleMaps } from './mapaUrl'
import { safeHttpUrl } from '../../utils/safeUrl'
import { cloudinaryFill } from '../../lib/cloudinary'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const BTN = '#374151'

// Página pública de estudio (fase 3 del directorio, 2026-08-06) — mucho
// más simple que ArtistaLandingPage.jsx a propósito: sin diseños en
// venta, sin agenda, sin Mercado Pago — esas son funciones exclusivas del
// perfil individual del artista. Esta página es solo identidad + roster,
// cada card sigue enlazando al perfil completo real del artista.
export async function loader({ params }) {
  const id = idDesdeParam(params.id)
  let estudio = null
  try {
    const res = await fetch(`${PANEL_URL}/api/estudios/${id}`)
    estudio = res.ok ? await res.json() : null
  } catch {
    estudio = null
  }
  // Store multitenant (2026-08-29) — una tienda (tipo='tienda') no tiene
  // perfil en este namespace de tatuadores, solo su catálogo en
  // /store/estudio/:id. Cierra el caso de una URL adivinada/compartida a
  // mano con el id numérico de una tienda — el redirect va FUERA del
  // try/catch de arriba a propósito (throw redirect() es un Response, no
  // un error, mismo criterio que EstudioSupplyPage.jsx).
  if (estudio?.tipo === 'tienda') throw redirect(`/store/estudio/${estudio.id}`)
  return { estudio }
}

export function meta({ data }) {
  const estudio = data?.estudio
  if (!estudio) return [{ title: 'Estudio no encontrado | Tattoo Artist Colombia' }]
  const title = `${estudio.nombre} — Estudio de tatuajes en ${estudio.municipio} | Tattoo Artist Colombia`
  const description = estudio.bio || `${estudio.nombre}, estudio de tatuajes en ${estudio.municipio}${estudio.departamento ? ', ' + estudio.departamento : ''}.`
  return [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/tattoo-artist-colombia/estudio/${estudio.id}` },
  ]
}

// CTA "Ver su catálogo" (empresa) / "Mi Supply en línea" (estudio real) —
// factorizado (2026-08-09) para no duplicarlo entre los dos heros de abajo.
// v4 (fase 6.1): ya no depende solo de vende_supply — una marca con landing
// propia (catalogo_url) también debe mostrar el link aunque no suba
// inventario acá. Parpadeo 3 veces al entrar (CSS puro sobre un solo
// elemento, sin costo relacionado al tamaño del catálogo) — respeta
// prefers-reduced-motion. ?flechas=0: quien entra desde este perfil no debe
// poder saltar a otra marca sin relación vía las flechas prev/next de
// marcasProfesionales/*.jsx.
function CatalogoCTA({ estudio }) {
  if (!(estudio.catalogo_url || (estudio.vende_supply && estudio.n_productos_supply > 0))) return null
  const base = estudio.catalogo_url || `/supply/${estudio.slug || `estudio/${estudio.id}`}`
  const externo = /^https?:\/\//.test(base)
  const destino = externo ? base : `${base}${base.includes('?') ? '&' : '?'}flechas=0`
  const texto = estudio.tipo === 'empresa' ? 'Ver su catálogo' : 'Mi Supply en línea'
  const claseComun = 'catalogo-cta-blink inline-flex items-center gap-1.5 text-[11px] font-bold text-white hover:opacity-90 active:scale-95 transition-all rounded-full px-3 py-1 w-fit'
  return (
    <>
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes catalogoCtaBlink { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
          .catalogo-cta-blink { animation: catalogoCtaBlink 0.45s ease-in-out 3; }
        }
      `}</style>
      {externo ? (
        <a href={destino} target="_blank" rel="noreferrer" className={claseComun} style={{ backgroundColor: BTN }}>
          <ShoppingBag size={11} className="flex-shrink-0" /> {texto}
        </a>
      ) : (
        <Link to={destino} className={claseComun} style={{ backgroundColor: BTN }}>
          <ShoppingBag size={11} className="flex-shrink-0" /> {texto}
        </Link>
      )}
    </>
  )
}

function MarcaResenaSupplyCard({ estudio }) {
  if (estudio.tipo !== 'empresa') return null
  if (!(estudio.catalogo_url || (estudio.vende_supply && estudio.n_productos_supply > 0))) return null
  const base = estudio.catalogo_url || `/supply/${estudio.slug || `estudio/${estudio.id}`}`
  const externo = /^https?:\/\//.test(base)
  const destino = externo ? base : `${base}${base.includes('?') ? '&' : '?'}flechas=0`

  const inner = (
    <div className="mt-4 rounded-2xl border border-zinc-200 bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 text-white p-4 sm:p-5 shadow-sm hover:shadow-md transition-all group">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0 mt-0.5">
            <BookOpen size={18} className="text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-zinc-400">
              INKognito Supply · Reseña oficial
            </p>
            <h2 className="text-sm sm:text-[15px] font-black text-white leading-snug mt-0.5">
              Conoce la reseña de {estudio.nombre} en Supply
            </h2>
            <p className="text-xs text-zinc-300 mt-0.5 leading-relaxed">
              Explora su trayectoria, línea profesional y productos destacados dentro de INKognito Supply.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-zinc-950 text-xs font-black whitespace-nowrap flex-shrink-0 group-hover:bg-zinc-100 active:scale-95 transition-all">
          Ver reseña en Supply
          <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </span>
      </div>
    </div>
  )

  return externo ? (
    <a href={destino} target="_blank" rel="noreferrer" className="block">
      {inner}
    </a>
  ) : (
    <Link to={destino} className="block">
      {inner}
    </Link>
  )
}

export default function EstudioLandingPage() {
  const { estudio } = useLoaderData()
  const [avatarOpen, setAvatarOpen] = useState(false)
  const [salidaExterna, setSalidaExterna] = useState(null)
  const [feedOffset, setFeedOffset] = useState(0)
  const [searchParams] = useSearchParams()
  const esVistaPrevia = searchParams.get('preview') === '1'

  const { trabajosEstudio, totalArtistasConTrabajo } = useMemo(() => {
    const artistasConFotos = (estudio?.artistas || [])
      .map((a) => {
        const fotos = [a.foto_trabajo_1, a.foto_trabajo_2, a.foto_trabajo_3].filter(Boolean)
        return fotos.length ? { artistaId: a.id, artistaNombre: a.nombre, fotos } : null
      })
      .filter(Boolean)

    // Si hay 3 o más artistas con trabajos: estrictamente 1 trabajo por artista (con rotación cada 5s si > 3).
    if (artistasConFotos.length >= 3) {
      return {
        trabajosEstudio: artistasConFotos.map((a) => ({
          artistaId: a.artistaId,
          artistaNombre: a.artistaNombre,
          foto: a.fotos[0],
        })),
        totalArtistasConTrabajo: artistasConFotos.length,
      }
    }

    // Si solo hay 1 o 2 artistas vinculados: completamos hasta 3 fotos en mosaico 1+2
    // tomando sus trabajos disponibles en ronda para mantener consistencia visual.
    const lista = []
    for (let ronda = 0; ronda < 3 && lista.length < 3; ronda++) {
      for (const a of artistasConFotos) {
        if (a.fotos[ronda] && lista.length < 3) {
          lista.push({
            artistaId: a.artistaId,
            artistaNombre: a.artistaNombre,
            foto: a.fotos[ronda],
          })
        }
      }
    }
    return { trabajosEstudio: lista, totalArtistasConTrabajo: artistasConFotos.length }
  }, [estudio?.artistas])

  useEffect(() => {
    setFeedOffset(0)
  }, [estudio?.id, trabajosEstudio.length])

  useEffect(() => {
    if (trabajosEstudio.length <= 3) return
    const timer = setInterval(() => {
      setFeedOffset((prev) => (prev + 1) % trabajosEstudio.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [trabajosEstudio.length])

  const trabajosVisibles = useMemo(() => {
    if (trabajosEstudio.length <= 3) return trabajosEstudio
    return [0, 1, 2].map((i) => trabajosEstudio[(feedOffset + i) % trabajosEstudio.length])
  }, [trabajosEstudio, feedOffset])

  if (!estudio) {
    return (
      <div className="min-h-screen bg-white text-gray-900 flex flex-col">
        <NavbarArtistas />
        <div className="flex-1 flex items-center justify-center px-4">
          <p className="text-gray-500 text-sm">No encontramos este estudio.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      {/* "Tattoo Studios Colombia" en vez del wordmark de artista
          individual (2026-08-07, Jose) — la insignia de abajo ya deja
          claro que es un estudio, así que el nombre del estudio en sí
          puede ser corto (ej. "INKognito") sin perder contexto. */}
      <NavbarArtistas titulo={estudio.tipo === 'empresa' ? 'Marca Profesional' : 'Tattoo Studios Colombia'} />

      {esVistaPrevia && (
        <Link
          to="/tattoo-artist-colombia/estudio/mi-perfil"
          className="fixed top-[72px] md:top-[88px] left-4 z-40 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-900/85 text-white text-xs font-semibold backdrop-blur-md shadow-lg hover:bg-gray-900 transition-colors"
        >
          <ArrowLeft size={12} /> Volver a editar
        </Link>
      )}

      <div className="flex-1 pt-16 md:pt-20">
        <div className="max-w-3xl mx-auto px-4 pt-2 sm:pt-4 pb-8">
          {/* HERO EDITORIAL DE ESTUDIO / MARCA:
              Estudios reales = fila superior con logo circular a la izquierda + portada al frente,
              y tarjeta de información de ancho completo debajo.
              Marcas profesionales (sin portada) = logo circular + tarjeta de información al lado. */}
          {estudio.tipo === 'empresa' ? (
            <div className="flex items-start sm:items-center gap-3 sm:gap-5">
              <button
                type="button"
                onClick={() => estudio.logo_url && setAvatarOpen(true)}
                aria-label={estudio.logo_url ? `Ver foto de ${estudio.nombre}` : undefined}
                className={`w-20 h-20 sm:w-28 sm:h-28 rounded-full border-4 border-white bg-gray-100 shadow-md ring-1 ring-gray-200/80 overflow-hidden flex-shrink-0 ${estudio.logo_url ? 'cursor-pointer active:scale-95 transition-transform' : 'cursor-default'}`}
              >
                {estudio.logo_url ? (
                  <img src={cloudinaryFill(estudio.logo_url, 260, 260)} alt={estudio.nombre} className="w-full h-full object-cover" loading="eager" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 text-3xl sm:text-4xl font-black">
                    {estudio.nombre?.[0]?.toUpperCase() || '?'}
                  </div>
                )}
              </button>

              <div className="flex-1 min-w-0 bg-zinc-50 border border-zinc-200/90 rounded-2xl px-3.5 py-2.5 sm:px-5 sm:py-3.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500 mb-0.5">
                  <Award size={12} className="text-zinc-500 flex-shrink-0" />
                  <span>Marca profesional</span>
                </div>
                <h1 className="text-base sm:text-xl md:text-2xl font-black leading-tight text-zinc-900 truncate">
                  {estudio.nombre}
                </h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {estudio.municipio && (
                    <a
                      href={urlGoogleMaps(estudio)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-zinc-600 hover:text-zinc-950 bg-white border border-zinc-200/90 hover:border-zinc-300 active:scale-95 transition-all rounded-full px-2.5 py-1"
                    >
                      <MapPin size={11} className="flex-shrink-0 text-zinc-400" />
                      <span className="truncate">
                        {estudio.municipio}{estudio.departamento ? `, ${estudio.departamento}` : ''}
                      </span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center -mr-4 sm:mr-0">
                <button
                  type="button"
                  onClick={() => estudio.logo_url && setAvatarOpen(true)}
                  aria-label={estudio.logo_url ? `Ver foto de ${estudio.nombre}` : undefined}
                  className={`relative z-10 w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 rounded-full border-[5px] border-white bg-gray-100 shadow-md overflow-hidden flex-shrink-0 ${estudio.logo_url ? 'cursor-pointer active:scale-95 transition-transform' : 'cursor-default'}`}
                >
                  {estudio.logo_url ? (
                    <img src={cloudinaryFill(estudio.logo_url, 320, 320)} alt={estudio.nombre} className="w-full h-full object-cover" loading="eager" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 text-3xl sm:text-4xl font-black">
                      {estudio.nombre?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                </button>

                <div className="flex-1 min-w-0 -ml-14 sm:-ml-[72px] md:-ml-20 relative h-28 sm:h-36 md:h-40 rounded-r-none sm:rounded-r-2xl overflow-hidden bg-zinc-100 border-y border-r-0 sm:border-r border-zinc-200/90 shadow-xs">
                  {estudio.foto_portada ? (
                    <img
                      src={cloudinaryFill(estudio.foto_portada, 850, 380)}
                      alt={`Portada de ${estudio.nombre}`}
                      className="w-full h-full object-cover"
                      loading="eager"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-1 pl-14 sm:pl-[72px] text-zinc-300">
                      <Building2 size={24} />
                      <span className="text-[11px] font-semibold">Portada del estudio</span>
                    </div>
                  )}

                  <FavoritoButton
                    tipo="estudios"
                    item={{
                      id: estudio.id,
                      nombre: estudio.nombre,
                      municipio: estudio.municipio,
                      departamento: estudio.departamento,
                      logo_url: estudio.logo_url || estudio.foto_portada || null,
                      foto_portada: estudio.foto_portada || null,
                      url: `/tattoo-artist-colombia/estudio/${estudio.id}`,
                    }}
                    size={15}
                    className="absolute top-2.5 right-3 z-10 w-8 h-8 sm:w-9 sm:h-9"
                  />
                </div>
              </div>

              <div className="mt-3 bg-zinc-50 border border-zinc-200/90 rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5">
                <h1 className="text-base sm:text-xl md:text-2xl font-black leading-tight text-zinc-900">
                  {estudio.nombre}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {estudio.nit && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                      <Award size={12} className="text-emerald-600" /> NIT verificado
                    </span>
                  )}
                  {estudio.municipio && (
                    <button
                      type="button"
                      onClick={() => document.getElementById('mapa-estudio')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                      className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-zinc-700 hover:text-zinc-950 bg-white border border-zinc-200/90 hover:border-zinc-400 active:scale-95 transition-all rounded-full px-2.5 py-1 cursor-pointer"
                    >
                      <MapPin size={11} className="flex-shrink-0 text-[#B3202F]" />
                      <span>
                        {estudio.municipio}{estudio.departamento ? `, ${estudio.departamento}` : ''} · Ver ubicación en el mapa
                      </span>
                    </button>
                  )}
                  <CatalogoCTA estudio={estudio} />
                </div>
              </div>
            </>
          )}

          <MarcaResenaSupplyCard estudio={estudio} />

          {estudio.bio && (
            <div className="relative mt-6 max-w-xl">
              <div className="bg-gray-100 border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3.5 pt-4">
                <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{estudio.bio}</p>
              </div>
              <span className="absolute -top-3 left-4 px-2.5 py-1 rounded-full bg-white border border-gray-300 shadow-sm text-[10px] font-bold text-gray-600">
                {estudio.tipo === 'empresa' ? 'Sobre la marca' : 'Sobre el estudio'}
              </span>
            </div>
          )}

          {(estudio.instagram || estudio.facebook || estudio.whatsapp) && (
            <div className="flex items-center gap-2.5 mt-4">
              {estudio.whatsapp && (
                <a
                  href={`https://wa.me/${estudio.whatsapp}`}
                  onClick={(e) => { e.preventDefault(); setSalidaExterna({ url: `https://wa.me/${estudio.whatsapp}`, canal: 'WhatsApp', nombre: estudio.nombre }) }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-white text-xs font-bold cursor-pointer hover:opacity-95 active:scale-95 transition-all"
                  style={{ backgroundColor: '#25D366' }}
                >
                  <FaWhatsapp size={13} /> WhatsApp
                </a>
              )}
              {safeHttpUrl(estudio.instagram) && (
                <a
                  href={safeHttpUrl(estudio.instagram)}
                  onClick={(e) => { e.preventDefault(); setSalidaExterna({ url: safeHttpUrl(estudio.instagram), canal: 'Instagram', nombre: estudio.nombre }) }}
                  aria-label="Instagram"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-white cursor-pointer hover:opacity-90 active:scale-95 transition-all"
                  style={{ backgroundColor: BTN }}
                >
                  <FaInstagram size={14} />
                </a>
              )}
              {safeHttpUrl(estudio.facebook) && (
                <a
                  href={safeHttpUrl(estudio.facebook)}
                  onClick={(e) => { e.preventDefault(); setSalidaExterna({ url: safeHttpUrl(estudio.facebook), canal: 'Facebook', nombre: estudio.nombre }) }}
                  aria-label="Facebook"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-white cursor-pointer hover:opacity-90 active:scale-95 transition-all"
                  style={{ backgroundColor: BTN }}
                >
                  <FaFacebook size={14} />
                </a>
              )}
            </div>
          )}

          {trabajosVisibles.length > 0 && (
            <div className="mt-7">
              <div className="flex items-center justify-between gap-2 mb-3">
                <p className="text-xs sm:text-sm font-bold text-zinc-700">
                  {estudio.tipo === 'empresa' ? 'Trabajos de artistas patrocinados' : 'Trabajos del estudio'}
                </p>
                {totalArtistasConTrabajo > 3 && (
                  <span className="text-[10.5px] font-medium text-zinc-400">
                    {totalArtistasConTrabajo} artistas · rotando
                  </span>
                )}
              </div>

              {trabajosVisibles.length === 3 ? (
                <div className="grid grid-cols-12 gap-2.5 sm:gap-3">
                  <Link
                    key={`${trabajosVisibles[0].artistaId}-0`}
                    to={`/artista/${trabajosVisibles[0].artistaId}`}
                    className="col-span-7 relative aspect-[4/5] rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200/80 group block"
                  >
                    <img
                      src={cloudinaryFill(trabajosVisibles[0].foto, 640, 800)}
                      alt={`Trabajo elaborado por ${trabajosVisibles[0].artistaNombre}`}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent pt-8 pb-2.5 px-3">
                      <p className="text-[11px] sm:text-xs text-white/90 leading-snug truncate">
                        Elaborado por <span className="font-bold text-white underline underline-offset-2 decoration-white/50">{trabajosVisibles[0].artistaNombre}</span>
                      </p>
                    </div>
                  </Link>
                  <div className="col-span-5 grid grid-rows-2 gap-2.5 sm:gap-3">
                    {trabajosVisibles.slice(1, 3).map((t, idx) => (
                      <Link
                        key={`${t.artistaId}-${idx + 1}`}
                        to={`/artista/${t.artistaId}`}
                        className="relative rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200/80 group block h-full"
                      >
                        <img
                          src={cloudinaryFill(t.foto, 450, 450)}
                          alt={`Trabajo elaborado por ${t.artistaNombre}`}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent pt-6 pb-2 px-2.5">
                          <p className="text-[10px] sm:text-[11px] text-white/90 leading-snug truncate">
                            Elaborado por <span className="font-bold text-white underline underline-offset-2 decoration-white/50">{t.artistaNombre}</span>
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : trabajosVisibles.length === 2 ? (
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  {trabajosVisibles.map((t, idx) => (
                    <Link
                      key={`${t.artistaId}-${idx}`}
                      to={`/artista/${t.artistaId}`}
                      className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200/80 group block"
                    >
                      <img
                        src={cloudinaryFill(t.foto, 500, 625)}
                        alt={`Trabajo elaborado por ${t.artistaNombre}`}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent pt-8 pb-2.5 px-3">
                        <p className="text-[11px] sm:text-xs text-white/90 leading-snug truncate">
                          Elaborado por <span className="font-bold text-white underline underline-offset-2 decoration-white/50">{t.artistaNombre}</span>
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <Link
                  to={`/artista/${trabajosVisibles[0].artistaId}`}
                  className="relative max-w-[240px] sm:max-w-[280px] aspect-[4/5] rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200/80 group block"
                >
                  <img
                    src={cloudinaryFill(trabajosVisibles[0].foto, 560, 700)}
                    alt={`Trabajo elaborado por ${trabajosVisibles[0].artistaNombre}`}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent pt-8 pb-2.5 px-3">
                    <p className="text-[11px] sm:text-xs text-white/90 leading-snug truncate">
                      Elaborado por <span className="font-bold text-white underline underline-offset-2 decoration-white/50">{trabajosVisibles[0].artistaNombre}</span>
                    </p>
                  </div>
                </Link>
              )}
            </div>
          )}

          <div className="mt-7">
            <p className="text-xs sm:text-sm font-bold text-zinc-700 mb-3 flex items-center gap-1.5">
              <Users size={14} className="text-zinc-400" />
              {estudio.tipo === 'empresa'
                ? `${estudio.artistas?.length || 0} artista${estudio.artistas?.length === 1 ? '' : 's'} patrocinado${estudio.artistas?.length === 1 ? '' : 's'}`
                : `${estudio.artistas?.length || 0} artista${estudio.artistas?.length === 1 ? '' : 's'} en este estudio`}
            </p>
            {!estudio.artistas || estudio.artistas.length === 0 ? (
              <p className="text-gray-400 text-sm">
                {estudio.tipo === 'empresa' ? 'Esta marca todavía no patrocina a ningún artista.' : 'Este estudio todavía no tiene artistas activos.'}
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4">
                {estudio.artistas.map((a) => (
                  <Link key={a.id} to={`/artista/${a.id}`} className="block group rounded-2xl border border-zinc-200/90 hover:border-zinc-400 overflow-hidden transition-colors bg-white">
                    <div className="w-full aspect-square bg-zinc-100">
                      {a.foto_url ? (
                        <img src={cloudinaryFill(a.foto_url, 350, 350)} alt={a.nombre} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300 text-2xl font-black">{a.nombre?.[0]?.toUpperCase() || '?'}</div>
                      )}
                    </div>
                    <div className="px-3 py-2.5">
                      <p className="text-sm font-bold text-zinc-900 truncate">{a.nombre}</p>
                      {a.estilo && <p className="text-[11px] text-zinc-500 truncate">{a.estilo}</p>}
                      {a.bio && <p className="text-zinc-400 text-[10px] mt-0.5 leading-snug truncate">{a.bio}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <Link
              to={`/tattoo-artist-colombia/actividad/estudio/${estudio.id}?nombre=${encodeURIComponent(estudio.nombre || '')}`}
              className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/90 bg-zinc-50 hover:bg-zinc-100/80 px-4 py-3.5 transition-colors mt-7"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-white border border-zinc-200 text-stone-700 flex items-center justify-center flex-shrink-0">
                  <MessageSquareText size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-black text-zinc-900 leading-tight">Publicaciones en Comunidad INK</p>
                  <p className="text-[11px] text-zinc-500 mt-0.5 truncate">Ver novedades y actividad de {estudio.nombre}</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-zinc-400 flex-shrink-0" />
            </Link>
          </div>
        </div>
      </div>

      <div id="mapa-estudio" className="w-full max-w-3xl mx-auto px-4 mt-2 mb-5 scroll-mt-24">
        <MapaUbicacion
          lat={estudio.lat}
          lng={estudio.lng}
          departamento={estudio.departamento}
          municipio={estudio.municipio}
          nombre={estudio.nombre}
          direccion={estudio.direccion || ''}
          googleMapsUrl={safeHttpUrl(estudio.google_maps_url) || ''}
          accentColor="#B3202F"
        />
      </div>

      <div className="max-w-3xl mx-auto px-4 pb-5 flex justify-end">
        <ReportarContenidoButton
          tipoEntidad="estudio"
          entidadId={estudio.id}
          entidadNombre={estudio.nombre}
          label="Reportar estudio"
        />
      </div>

      <footer className="border-t border-gray-200 py-3.5 px-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-gray-400 text-[12px] gap-3">
          <p className="text-[9.5px] sm:text-[12px] whitespace-nowrap">© {new Date().getFullYear()} Tattoo Artist Colombia — Todos los derechos reservados.</p>
          <div className="flex items-center gap-4">
            <Link to="/tattoo-artist-colombia/terminos" className="text-gray-400 hover:text-gray-700 transition-colors">Términos</Link>
            <Link to="/tattoo-artist-colombia/privacidad" className="text-gray-400 hover:text-gray-700 transition-colors">Privacidad</Link>
            <span className="text-gray-300">Desarrollado por INKognito</span>
          </div>
        </div>
      </footer>
      <AvatarLightbox src={avatarOpen ? estudio.logo_url : null} alt={estudio.nombre} onClose={() => setAvatarOpen(false)} />
      <SalidaExternaModal destino={salidaExterna} modulo="ink" onClose={() => setSalidaExterna(null)} />
    </div>
  )
}
