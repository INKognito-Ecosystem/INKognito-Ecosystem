import { useEffect, useRef, useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import { Search, MapPin, Palette, BadgeCheck, ChevronRight, LoaderCircle, Share2, Sparkles, Check, Building2 } from 'lucide-react'
import NavbarArtistas from './NavbarArtistas'
import FavoritoButton from './FavoritoButton'
import LegalModal from '../legal/LegalModal'
import { municipioDesdeNombreIP, getCoordsMunicipio } from '../../data/colombiaGeo'
import { useDirectorioBusqueda, fetchArtistasPage, RADIO_CERCA_KM, PAGE_SIZE } from '../../hooks/useDirectorio'
import { artistaUrl } from './artistaSlug'
import { cloudinaryFill } from '../../lib/cloudinary'
import { withRouteCache } from '../../lib/routeCache'
import inkognitoLogo from '../../assets/artistas-logo-mark.png'
import bannerBg from '../../assets/supply/banner-tattoo-swirl.jpg'
import inkognitoInkMark from '../../assets/artistas-ink-mark.png'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#B3202F'

// Puntitos oscuros y muy sutiles sobre fondo blanco (antes eran claros
// sobre negro) — mismo recurso visual, paleta invertida.
const DOT_PATTERN = {
  backgroundImage: 'radial-gradient(rgba(0,0,0,1) 1px, transparent 1px)',
  backgroundSize: '18px 18px',
}

export async function loader({ request }) {
  const categoriaParam = new URL(request.url).searchParams.get('categoria')
  const categoriaInicial = categoriaParam === 'estudios' ? 'estudios' : 'artistas'

  let ciudadDetectada = null
  try {
    const ipCity = request.headers.get('x-vercel-ip-city')
    if (ipCity) ciudadDetectada = municipioDesdeNombreIP(decodeURIComponent(ipCity))
  } catch {
    ciudadDetectada = null
  }

  let marcasCount = 0
  try {
    const resMarcas = await fetch(`${PANEL_URL}/api/marcas`, { signal: AbortSignal.timeout(2500) })
    if (resMarcas.ok) {
      const dataMarcas = await resMarcas.json()
      marcasCount = Number(dataMarcas?.total ?? (Array.isArray(dataMarcas?.items) ? dataMarcas.items.length : 0))
    }
  } catch {
    marcasCount = 0
  }

  return { ciudadDetectada, categoriaInicial, marcasCount }
}

export async function clientLoader({ request, serverLoader }) {
  const key = `home:ink:${new URL(request.url).search}`
  return withRouteCache(key, () => serverLoader(), 60_000)
}

export function meta() {
  const title = 'Tattoo Artist Colombia | Directorio de tatuadores — INKognito'
  const description = 'Encuentra tatuadores en toda Colombia. Portafolio, estilo y contacto directo por WhatsApp.'
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/tattoo-artist-colombia` },
  ]
}

const CERCA_COORDS_KEY = 'kg_cerca_de_mi_coords'

// Resuelve el municipio real de Colombia a partir de coordenadas GPS precisas
// (evita que la IP de operadores móviles en Colombia marque siempre "Bogotá").
async function resolverCiudadDesdeCoords(lat, lng) {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lng)}&localityLanguage=es`,
      { signal: AbortSignal.timeout(5000) }
    )
    if (!res.ok) return null
    const data = await res.json()
    const nombre = data.city || data.locality || data.principalSubdivision || ''
    if (!nombre) return null
    // Primero intenta empatar con el catálogo oficial DIVIPOLA de colombiaGeo.js
    const match = municipioDesdeNombreIP(nombre)
    if (match) return match
    return {
      municipio: nombre,
      departamento: data.principalSubdivision || '',
    }
  } catch {
    return null
  }
}

const DIAS_ARTISTA_NUEVO = 14

function esArtistaNuevo(createdAt) {
  if (!createdAt) return false
  const dias = (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24)
  return dias >= 0 && dias <= DIAS_ARTISTA_NUEVO
}

const ESTILO_BOTON_MIN = 18
const BIO_BOTON_MIN = 45

function ArtistaCercanoCard({ a, distanciaTexto, onVerInfo, full = false, sesionNuevo = false }) {
  const fotos = [a.foto_trabajo_1, a.foto_trabajo_2].filter(Boolean)
  const nuevo = esArtistaNuevo(a.created_at)
  const abrirInfo = (e) => { e.preventDefault(); e.stopPropagation(); onVerInfo() }

  return (
    <Link
      to={artistaUrl(a)}
      className={`${full ? 'w-full' : 'flex-shrink-0 w-56 snap-start'} rounded-xl border border-gray-200 hover:border-gray-300 bg-white overflow-hidden transition-colors`}
    >
      <div className={`relative bg-gray-100 flex gap-0.5 ${full ? 'h-48 sm:h-56' : 'h-28'}`}>
        {fotos.length > 0 ? fotos.map((f, i) => (
          <img key={i} src={cloudinaryFill(f, Math.round((full ? 500 : 250) / fotos.length), full ? 320 : 150)} alt="" className="flex-1 h-full object-cover" loading="lazy" />
        )) : (
          <div className="flex-1 h-full flex items-center justify-center text-gray-300 text-3xl font-black">
            {a.nombre?.[0]?.toUpperCase() || '?'}
          </div>
        )}
        {sesionNuevo ? (
          <span className="absolute top-2 left-2 flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-full text-white" style={{ backgroundColor: ACCENT }}>
            Nuevo en tu zona
          </span>
        ) : nuevo && (
          <span className="absolute top-2 left-2 flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-full text-white bg-gray-600">
            Nuevo artista
          </span>
        )}
        <FavoritoButton
          tipo="artistas"
          item={{
            id: a.id,
            nombre: a.nombre,
            municipio: a.municipio,
            departamento: a.departamento,
            estilo: a.estilo,
            foto_url: a.foto_url || a.foto_trabajo_1 || null,
            url: artistaUrl(a),
          }}
          size={14}
          className="absolute top-2 right-2 z-10 w-7 h-7"
        />
      </div>
      <div className="p-3">
        <div className="flex items-center gap-2 flex-nowrap">
          <div className="w-7 h-7 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center">
            {a.foto_url
              ? <img src={cloudinaryFill(a.foto_url, 80, 80)} alt={a.nombre} className="w-full h-full object-cover" loading="lazy" />
              : <span className="text-gray-300 text-[10px] font-black">{a.nombre?.[0]?.toUpperCase() || '?'}</span>}
          </div>
          <p className="font-black text-xs leading-tight truncate text-gray-900 min-w-0 flex-1">{a.nombre}</p>
          <BadgeCheck size={13} className="flex-shrink-0 text-gray-600" />
        </div>
        <p className="text-gray-500 text-[11px] mt-1.5 truncate">
          {a.municipio}{a.departamento ? `, ${a.departamento}` : ''}
        </p>
        {(a.nivel_experiencia === 'aprendiz' || a.bioseguridad_verificada) && (
          <div className="flex flex-wrap gap-1 mt-1">
            {a.nivel_experiencia === 'aprendiz' && (
              <span className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[9.5px] font-bold">
                Aprendiz
              </span>
            )}
            {a.bioseguridad_verificada && (
              <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9.5px] font-bold">
                Bioseguridad ✓
              </span>
            )}
          </div>
        )}
        {a.estilo && (
          a.estilo.length > ESTILO_BOTON_MIN ? (
            <button type="button" onClick={abrirInfo} className="text-[11px] font-semibold underline underline-offset-2 mt-1 text-gray-600">
              Especialidades
            </button>
          ) : (
            <p className="text-gray-500 text-[11px] mt-1 truncate">{a.estilo}</p>
          )
        )}
        {a.bio && (
          a.bio.length > BIO_BOTON_MIN ? (
            <button type="button" onClick={abrirInfo} className="block w-full text-left text-gray-400 text-[10px] mt-1 truncate underline underline-offset-2 decoration-gray-300">
              {a.bio}
            </button>
          ) : (
            <p className="text-gray-400 text-[10px] mt-1 truncate">{a.bio}</p>
          )
        )}
        {distanciaTexto && (
          <p className="text-gray-400 text-[10px] mt-1">A {distanciaTexto} km de distancia</p>
        )}
      </div>
    </Link>
  )
}

function EstudioCercanoCard({ e, distanciaTexto, onVerInfo, full = false }) {
  const abrirInfo = (e_) => { e_.preventDefault(); e_.stopPropagation(); onVerInfo() }
  return (
    <Link
      to={`/tattoo-artist-colombia/estudio/${e.id}`}
      className={`${full ? 'w-full' : 'flex-shrink-0 w-56 snap-start'} rounded-xl border border-gray-200 hover:border-gray-300 bg-white overflow-hidden transition-colors`}
    >
      <div className={`relative bg-gray-100 ${full ? 'h-48 sm:h-56' : 'h-28'}`}>
        {e.foto_portada ? (
          <img src={cloudinaryFill(e.foto_portada, full ? 500 : 250, full ? 320 : 150)} alt="" className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300 text-3xl font-black">{e.nombre?.[0]?.toUpperCase() || '?'}</div>
        )}
        <span className="absolute top-2 left-2 flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-full text-white bg-gray-600">
          Estudio
        </span>
        <FavoritoButton
          tipo="estudios"
          item={{
            id: e.id,
            nombre: e.nombre,
            municipio: e.municipio,
            departamento: e.departamento,
            logo_url: e.logo_url || e.foto_portada || null,
            foto_portada: e.foto_portada || null,
            url: `/tattoo-artist-colombia/estudio/${e.id}`,
          }}
          size={14}
          className="absolute top-2 right-2 z-10 w-7 h-7"
        />
      </div>
      <div className="p-3">
        <div className="flex items-center gap-2 flex-nowrap">
          <div className="w-7 h-7 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center">
            {e.logo_url
              ? <img src={cloudinaryFill(e.logo_url, 80, 80)} alt={e.nombre} className="w-full h-full object-cover" loading="lazy" />
              : <span className="text-gray-300 text-[10px] font-black">{e.nombre?.[0]?.toUpperCase() || '?'}</span>}
          </div>
          <p className="font-black text-xs leading-tight truncate text-gray-900 min-w-0 flex-1">{e.nombre}</p>
        </div>
        <p className="text-gray-500 text-[11px] mt-1.5 truncate">
          {e.municipio}{e.departamento ? `, ${e.departamento}` : ''}
        </p>
        {e.bio && (
          e.bio.length > BIO_BOTON_MIN ? (
            <button type="button" onClick={abrirInfo} className="block w-full text-left text-gray-400 text-[10px] mt-1 truncate underline underline-offset-2 decoration-gray-300">
              {e.bio}
            </button>
          ) : (
            <p className="text-gray-400 text-[10px] mt-1 truncate">{e.bio}</p>
          )
        )}
        {distanciaTexto && (
          <p className="text-gray-400 text-[10px] mt-1">A {distanciaTexto} km de distancia</p>
        )}
      </div>
    </Link>
  )
}

function VerifiedBadge() {
  return (
    <span
      className="absolute top-2 right-2 flex items-center justify-center w-5 h-5 rounded-full flex-shrink-0 bg-gray-600"
      title="Verificado"
    >
      <BadgeCheck size={11} className="text-white" />
    </span>
  )
}

function ListingRow({ to, nombre, municipio, estilo, bio, foto, onVerInfo, kicker }) {
  // Los botones de "ver más" viven DENTRO de un <Link> que navega al
  // perfil completo — sin esto, tocarlos también dispara la navegación.
  const abrirInfo = (e) => { e.preventDefault(); e.stopPropagation(); onVerInfo() }

  return (
    <Link
      to={to}
      className="group relative flex items-center gap-4 p-3 md:p-4 rounded-lg border border-gray-200 hover:border-gray-300 bg-gray-50/60 hover:bg-gray-50 transition-all duration-200"
    >
      <VerifiedBadge />
      <div className="w-24 h-24 md:w-28 md:h-28 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center">
        {foto
          ? <img src={cloudinaryFill(foto, 250, 250)} alt={nombre} className="w-full h-full object-cover" loading="lazy" />
          : <span className="text-gray-300 text-3xl font-black">{nombre?.[0]?.toUpperCase() || '?'}</span>}
      </div>
      <div className="flex-1 min-w-0 pr-5">
        {/* pr-5 en el contenedor de texto le deja espacio a la insignia de
            la esquina — sin esto el nombre largo quedaba debajo del ícono. */}
        {kicker && <p className="text-gray-400 text-[9px] font-black uppercase tracking-widest leading-tight">{kicker}</p>}
        <p className="font-black text-sm leading-tight truncate text-gray-900">{nombre}</p>
        <div className="flex items-center gap-3 mt-0.5 flex-nowrap min-w-0">
          <span className="flex items-center gap-1 text-gray-500 text-[11.5px] leading-snug flex-shrink-0">
            <MapPin size={11} />
            {municipio}
          </span>
          {estilo && (
            estilo.length > ESTILO_BOTON_MIN ? (
              <button
                type="button"
                onClick={abrirInfo}
                className="flex items-center gap-1 text-[11px] font-bold flex-shrink-0 underline underline-offset-2 text-gray-600"
              >
                <Palette size={11} />
                Especialidades
              </button>
            ) : (
              <span className="flex items-center gap-1 text-gray-500 text-[11.5px] leading-snug min-w-0">
                <Palette size={11} className="flex-shrink-0" />
                <span className="truncate">{estilo}</span>
              </span>
            )
          )}
        </div>
        {bio && (
          bio.length > BIO_BOTON_MIN ? (
            <button
              type="button"
              onClick={abrirInfo}
              className="text-gray-400 text-xs mt-0.5 leading-snug truncate text-left underline underline-offset-2 decoration-gray-300 block w-full"
            >
              {bio}
            </button>
          ) : (
            <p className="text-gray-400 text-xs mt-0.5 leading-snug truncate">{bio}</p>
          )
        )}
      </div>
      <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-500 flex-shrink-0 transition-colors" />
    </Link>
  )
}

function TarjetaReclutamiento({ query, hayResultados, compartir }) {
  const encabezado = !query
    ? '¿Eres tatuador? Únete gratis'
    : hayResultados
      ? `Ya hay artistas en "${query}"`
      : `Todavía no hay tatuadores para "${query}"`
  const subtitulo = !query
    ? 'Crea tu perfil en minutos y empieza a aparecer en las búsquedas de tu zona.'
    : hayResultados
      ? 'Súmate y aparece junto a ellos.'
      : 'Sé el primero en aparecer aquí.'

  return (
    <div className="mt-6 rounded-xl border-2 border-gray-200 bg-gray-50 p-5 md:p-6">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-gray-600">
          <Sparkles size={18} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-black text-sm text-gray-900 leading-tight">{encabezado}</p>
          <p className="text-gray-500 text-xs mt-0.5">{subtitulo}</p>
        </div>
      </div>

      <ul className="mt-3 space-y-1.5">
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Apareces en las búsquedas de tu municipio
        </li>
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Contacto directo por WhatsApp, sin intermediarios
        </li>
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Vende tus diseños y láminas directo desde tu perfil
        </li>
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Agenda citas y cobra el abono en línea, sin negociar por WhatsApp
        </li>
      </ul>

      <div className="mt-4 flex flex-col sm:flex-row gap-2">
        <Link
          to="/tattoo-artist-colombia/unete"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-white text-xs font-black hover:opacity-90 transition-opacity"
          style={{ backgroundColor: ACCENT }}
        >
          Unirme como artista
        </Link>
        <button
          onClick={compartir}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-gray-300 text-gray-600 text-xs font-bold hover:border-gray-500 transition-colors"
        >
          <Share2 size={13} />
          Compartir
        </button>
      </div>
    </div>
  )
}

function TarjetaReclutamientoEstudio({ query, hayResultados, compartir }) {
  const encabezado = !query
    ? '¿Tienes un estudio de tatuajes? Únete gratis'
    : hayResultados
      ? `Ya hay estudios en "${query}"`
      : `Todavía no hay estudios para "${query}"`
  const subtitulo = !query
    ? 'Crea el perfil de tu estudio, suma a tu equipo de artistas y abre tu propia tienda en INKognito Supply.'
    : hayResultados
      ? 'Súmate y aparece junto a ellos.'
      : 'Sé el primer estudio en aparecer aquí.'

  return (
    <div className="mt-6 rounded-xl border-2 border-gray-200 bg-gray-50 p-5 md:p-6">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-gray-600">
          <Building2 size={18} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-black text-sm text-gray-900 leading-tight">{encabezado}</p>
          <p className="text-gray-500 text-xs mt-0.5">{subtitulo}</p>
        </div>
      </div>

      <ul className="mt-3 space-y-1.5">
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Perfil profesional del estudio, visible en las búsquedas de tu municipio
        </li>
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Suma a los artistas de tu equipo bajo el mismo perfil
        </li>
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Tienda propia en INKognito Supply — cobras directo por Mercado Pago, sin que te retengamos tu dinero
        </li>
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Subes tu propio catálogo cuando quieras, sin depender de nadie más
        </li>
      </ul>

      <div className="mt-4 flex flex-col sm:flex-row gap-2">
        <Link
          to="/tattoo-artist-colombia/estudio/unete"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-white text-xs font-black hover:opacity-90 transition-opacity"
          style={{ backgroundColor: ACCENT }}
        >
          Registrar mi estudio
        </Link>
        <button
          onClick={compartir}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-gray-300 text-gray-600 text-xs font-bold hover:border-gray-500 transition-colors"
        >
          <Share2 size={13} />
          Compartir
        </button>
      </div>
    </div>
  )
}

function TarjetaInfoVisitante({ categoria }) {
  const config = {
    todos: {
      icon: Search,
      titulo: 'Qué vas a encontrar acá',
      texto: 'Un directorio de tatuadores y estudios verificados en toda Colombia. Portafolio real, estilo, disponibilidad y qué tan cerca está cada uno de ti. Compra sus diseños y láminas o agenda tu cita en línea, sin escribir primero — y si prefieres, escríbele directo por WhatsApp.',
    },
    artistas: {
      icon: Palette,
      titulo: 'Qué vas a encontrar en cada perfil de artista',
      texto: 'Portafolio de trabajos reales, estilo, disponibilidad y ubicación exacta — no aproximada. Compra sus diseños y láminas o agenda tu cita en línea directo desde su perfil, con contacto por WhatsApp si lo necesitas.',
    },
    estudios: {
      icon: Building2,
      titulo: 'Qué vas a encontrar en cada perfil de estudio',
      texto: 'El equipo completo de artistas que trabaja ahí, su ubicación, y — si el estudio vende insumos — su propio catálogo de INKognito Supply. Entra al perfil de cada artista para ver sus diseños, láminas y agendar en línea.',
    },
  }
  const { icon: Icon, titulo, texto } = config[categoria] || config.todos

  return (
    <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5 md:p-6">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-gray-100">
          <Icon size={18} className="text-gray-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-black text-sm text-gray-900 leading-tight">{titulo}</p>
          <p className="text-gray-500 text-xs mt-1 leading-relaxed">{texto}</p>
        </div>
      </div>
    </div>
  )
}

function ModalInfoArtista({ artista, onClose }) {
  if (!artista) return null
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white border-t border-gray-200 rounded-t-2xl p-5 max-h-[75vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-black tracking-wide text-gray-900">{artista.nombre}</h4>
          <button onClick={onClose} aria-label="Cerrar" className="text-gray-400 text-lg leading-none px-1">✕</button>
        </div>
        {artista.bio && (
          <div className="mb-4">
            <p className="text-gray-400 text-[10px] uppercase tracking-widest mb-1">Sobre mí</p>
            <p className="text-gray-700 text-sm leading-relaxed">{artista.bio}</p>
          </div>
        )}
        {artista.estilo && (
          <div>
            <p className="text-gray-400 text-[10px] uppercase tracking-widest mb-1">Especialidades</p>
            <p className="text-gray-700 text-sm leading-relaxed">{artista.estilo}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function ArtistasColombiaPage() {
  const { ciudadDetectada, categoriaInicial, marcasCount = 0 } = useLoaderData()
  const [query, setQuery] = useState('')
  const [ubicando, setUbicando] = useState(false)
  const [ubicacionError, setUbicacionError] = useState(null)
  const [tooltipInkVisible, setTooltipInkVisible] = useState(false)
  const [tooltipUbicacionVisible, setTooltipUbicacionVisible] = useState(false)
  useEffect(() => {
    try {
      if (!localStorage.getItem('kg_tooltip_ink_visto')) {
        setTooltipInkVisible(true)
      } else if (!localStorage.getItem('kg_tooltip_cerca_de_ti_visto')) {
        setTooltipUbicacionVisible(true)
      }
    } catch {
      // localStorage puede fallar en navegación privada — sin tooltips, no rompe nada
    }
  }, [])
  const cerrarTooltipInk = () => {
    try {
      localStorage.setItem('kg_tooltip_ink_visto', '1')
      setTooltipInkVisible(false)
      if (!localStorage.getItem('kg_tooltip_cerca_de_ti_visto')) setTooltipUbicacionVisible(true)
    } catch {
      setTooltipInkVisible(false)
    }
  }
  const cerrarTooltipUbicacion = () => {
    try { localStorage.setItem('kg_tooltip_cerca_de_ti_visto', '1') } catch {}
    setTooltipUbicacionVisible(false)
  }
  const [modalArtista, setModalArtista] = useState(null)
  const [legalOpen, setLegalOpen] = useState(null)
  const [cercaDeTiActivo, setCercaDeTiActivo] = useState(false)
  const [categoria, setCategoria] = useState(categoriaInicial) // 'artistas' | 'estudios'
  const [ciudadActiva, setCiudadActiva] = useState(ciudadDetectada)
  const [misCoords, setMisCoords] = useState(() =>
    ciudadDetectada ? getCoordsMunicipio(ciudadDetectada.departamento, ciudadDetectada.municipio) : null
  )
  const listadoRef = useRef(null)
  const prevVacioRef = useRef(true)

  // Aplica coordenadas GPS frescas, resuelve el municipio real y persiste en localStorage.
  const aplicarCoordsGPS = async (coords, { activarCerca = true } = {}) => {
    setMisCoords(coords)
    if (activarCerca) setCercaDeTiActivo(true)
    const ciudadGps = await resolverCiudadDesdeCoords(coords.lat, coords.lng)
    if (ciudadGps) setCiudadActiva(ciudadGps)
    try {
      localStorage.setItem(CERCA_COORDS_KEY, JSON.stringify({
        lat: coords.lat,
        lng: coords.lng,
        ciudad: ciudadGps || null,
        ts: Date.now(),
      }))
    } catch {}
  }

  // Restaura la última ubicación guardada (solo si es reciente, <6 horas) Y
  // refresca automáticamente el GPS en segundo plano al abrir la página o al
  // volver a la pestaña tras >5 min (clave cuando el usuario viaja de ciudad,
  // ej. de Quimbaya a Chigorodó). Usa lectura rápida por red/antenas primero
  // (`enableHighAccuracy: false, maximumAge: 0`) con fallback a alta precisión
  // para no fallar por timeout en interiores.
  useEffect(() => {
    let cancelado = false
    const MAX_AGE_CACHE_MS = 6 * 60 * 60 * 1000 // 6 horas
    const STALE_REFRESH_MS = 5 * 60 * 1000 // 5 minutos
    let habiaGuardado = false
    let ultimoTs = 0

    try {
      const guardado = JSON.parse(localStorage.getItem(CERCA_COORDS_KEY) || 'null')
      if (guardado && Number.isFinite(guardado.lat) && Number.isFinite(guardado.lng)) {
        habiaGuardado = true
        ultimoTs = Number(guardado.ts || 0)
        const esReciente = ultimoTs > 0 && (Date.now() - ultimoTs) < MAX_AGE_CACHE_MS
        if (esReciente) {
          setMisCoords({ lat: guardado.lat, lng: guardado.lng })
          setCercaDeTiActivo(true)
          if (guardado.ciudad?.municipio) {
            setCiudadActiva(guardado.ciudad)
          } else {
            resolverCiudadDesdeCoords(guardado.lat, guardado.lng).then((c) => {
              if (!cancelado && c) setCiudadActiva(c)
            })
          }
        }
      }
    } catch {}

    const pedirGpsFresco = () => {
      if (cancelado || typeof navigator === 'undefined' || !navigator.geolocation) return
      const onPos = (pos) => {
        if (cancelado) return
        ultimoTs = Date.now()
        aplicarCoordsGPS(
          { lat: pos.coords.latitude, lng: pos.coords.longitude },
          { activarCerca: true }
        )
      }
      navigator.geolocation.getCurrentPosition(
        onPos,
        () => {
          if (cancelado) return
          navigator.geolocation.getCurrentPosition(
            onPos,
            () => {},
            { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
          )
        },
        { enableHighAccuracy: false, maximumAge: 0, timeout: 8000 }
      )
    }

    const refrescarSiTienePermiso = () => {
      if (cancelado || typeof navigator === 'undefined' || !navigator.geolocation) return
      if (navigator.permissions?.query) {
        navigator.permissions.query({ name: 'geolocation' }).then((perm) => {
          if (cancelado) return
          if (perm.state === 'granted') pedirGpsFresco()
        }).catch(() => {
          if (habiaGuardado) pedirGpsFresco()
        })
      } else if (habiaGuardado) {
        pedirGpsFresco()
      }
    }

    refrescarSiTienePermiso()

    const onVisible = () => {
      if (document.visibilityState === 'visible' && (Date.now() - ultimoTs) > STALE_REFRESH_MS) {
        refrescarSiTienePermiso()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelado = true
      document.removeEventListener('visibilitychange', onVisible)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [cercaSesion, setCercaSesion] = useState(null)
  const cercaSesionRef = useRef(null)
  useEffect(() => { cercaSesionRef.current = cercaSesion }, [cercaSesion])

  const {
    artistas: filtrados, hasMoreArtistas, cargandoMasArtistas, cargarMasArtistas,
    estudios: estudiosData, hasMoreEstudios, cargandoMasEstudios, cargarMasEstudios,
    cargando,
  } = useDirectorioBusqueda({ query, misCoords, cercaDeTiActivo })
  const hayBusqueda = query.trim().length >= 2

  // Siembra del carrusel "Cerca de ti" — se toma directo de `filtrados`
  // (el hook ya trae artistas por distancia mientras `cercaDeTiActivo` esté
  // activo y no haya texto de búsqueda), sin disparar un fetch aparte. Si
  // las coords cambian (la persona vuelve a tocar "Cerca de ti" desde otro
  // punto) se trata como sesión nueva: se descarta la anterior y se resiembra
  // desde cero, sin arrastrar ids "vistos" de un radio que ya no aplica.
  useEffect(() => {
    if (!cercaDeTiActivo || hayBusqueda || !misCoords || filtrados.length === 0) return
    setCercaSesion(prev => {
      if (prev && prev.coords.lat === misCoords.lat && prev.coords.lng === misCoords.lng) return prev
      return { coords: misCoords, items: filtrados, vistos: new Set(filtrados.map(a => a.id)) }
    })
  }, [cercaDeTiActivo, hayBusqueda, misCoords, filtrados])

  // Actualización en vivo del carrusel — mientras exista una sesión activa,
  // reconsulta el mismo radio cada 2 minutos directo con `fetchArtistasPage`
  // (sin pasar por el hook de búsqueda, para no interferir con lo que el
  // visitante esté haciendo en ese momento) y compara ids contra `vistos`.
  // Los nuevos se agregan al inicio con `_nuevo: true` (ver insignia "Nuevo
  // en tu zona" en ArtistaCercanoCard). Usa `cercaSesionRef` para leer el
  // estado más reciente dentro del intervalo sin reiniciarlo en cada
  // actualización — el efecto solo se reinicia si cambian las coords (nueva
  // sesión), no en cada resultado nuevo. Se salta la consulta si la pestaña
  // no está visible, para no gastar llamadas de balde.
  useEffect(() => {
    if (!cercaSesion) return
    let detenido = false
    const consultar = async () => {
      if (document.hidden) return
      const actual = cercaSesionRef.current
      if (!actual) return
      const pagina = await fetchArtistasPage({ lat: actual.coords.lat, lng: actual.coords.lng, radioKm: RADIO_CERCA_KM, orden: 'distancia', limit: PAGE_SIZE })
      if (detenido) return
      const nuevos = pagina.items.filter(a => !actual.vistos.has(a.id))
      if (nuevos.length === 0) return
      setCercaSesion(prev => {
        if (!prev) return prev
        const vistos = new Set(prev.vistos)
        nuevos.forEach(a => vistos.add(a.id))
        return { ...prev, items: [...nuevos.map(a => ({ ...a, _nuevo: true })), ...prev.items], vistos }
      })
    }
    const intervalo = setInterval(consultar, 120000)
    return () => { detenido = true; clearInterval(intervalo) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cercaSesion?.coords?.lat, cercaSesion?.coords?.lng])

  const estudiosFiltrados = estudiosData.filter(e => e.tipo !== 'empresa')
  const proveedoresFiltrados = estudiosData.filter(e => e.tipo === 'empresa')

  const conteoVisible = categoria === 'artistas' ? filtrados.length : estudiosFiltrados.length + proveedoresFiltrados.length
  const hayMasVisible = categoria === 'artistas' ? hasMoreArtistas : hasMoreEstudios
  const hayResultadosVisible = conteoVisible > 0
  const listaActiva = categoria === 'estudios' ? estudiosFiltrados : filtrados
  const hayEnRadio = listaActiva.some(it => it.distancia_km != null && it.distancia_km <= RADIO_CERCA_KM)
  const fueraDeRadio = cercaDeTiActivo && !cargando && conteoVisible > 0 && !hayEnRadio

  useEffect(() => {
    if (prevVacioRef.current && hayBusqueda) {
      listadoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    prevVacioRef.current = !hayBusqueda
  }, [hayBusqueda])

  const usarMiUbicacion = () => {
    cerrarTooltipUbicacion()
    setUbicacionError(null)
    if (!navigator.geolocation) {
      setUbicacionError('Tu navegador no soporta geolocalización.')
      return
    }
    setUbicando(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setQuery('')
        await aplicarCoordsGPS(coords, { activarCerca: true })
        setUbicando(false)
      },
      () => {
        setUbicacionError('No pudimos acceder a tu ubicación — actívala en el navegador o escribe tu municipio.')
        setUbicando(false)
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
    )
  }

  // Filtro de categoría (fase 6.3) — elegir "Artistas"/"Estudios" solo
  // cambia qué se muestra; ni trae datos ni cambia el estado de búsqueda.
  const cambiarCategoria = (nueva) => {
    setCategoria(nueva)
    listadoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const compartir = () => {
    const texto = 'Encuentra tatuadores en toda Colombia — el buscador que conecta clientes con artistas de tatuaje.'
    const url = 'https://inkognito-ecosystem.com/tattoo-artist-colombia'
    if (navigator.share) {
      navigator.share({ title: 'Tattoo Artist Colombia', text: texto, url }).catch(() => {})
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} ${url}`)}`, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <NavbarArtistas
        ciudadDetectada={ciudadActiva}
        searchValue={query}
        onSearchChange={(v) => { setQuery(v); setCercaDeTiActivo(false) }}
        searchPlaceholder="Nombre, municipio o estilo..."
        categoria={categoria}
        onCategoriaChange={cambiarCategoria}
        ubicando={ubicando}
        onUbicacion={usarMiUbicacion}
        cercaDeTiActivo={cercaDeTiActivo}
        tooltipUbicacion={tooltipUbicacionVisible}
        onCerrarTooltipUbicacion={cerrarTooltipUbicacion}
        mostrarMarcas={marcasCount > 0}
      />

      <section className="relative pt-[108px] md:pt-[124px] pb-8 md:pb-10 px-4 md:px-6 bg-gray-300 border-b border-gray-300">
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={DOT_PATTERN} />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <div className="pt-5 md:pt-7">
            <div className="relative -mx-4 sm:mx-auto sm:max-w-2xl">
              <div
                className="relative overflow-hidden rounded-none sm:rounded-2xl border border-gray-700/30 px-4 py-4 sm:px-8 sm:py-6 text-left text-white"
                style={{ background: 'linear-gradient(145deg,#1c1c1e,#050505)' }}
              >
                <img src={bannerBg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-35 brightness-50" />
                <img
                  src={inkognitoLogo}
                  alt=""
                  className="absolute left-0 top-0 h-full w-auto -translate-x-1/2 opacity-40 pointer-events-none"
                  style={{ filter: 'brightness(0) invert(1)' }}
                />
                <div
                  className="absolute inset-0"
                  style={{ background: 'linear-gradient(to right, rgba(5,5,5,0.68) 0%, rgba(5,5,5,0.40) 30%, rgba(5,5,5,0) 65%)' }}
                />
                <img
                  src={inkognitoInkMark}
                  alt=""
                  className="absolute left-2 sm:left-3 top-0 h-full w-auto pointer-events-none"
                />
                <div className="relative z-10 pl-20 sm:pl-24">
                  <h1 className="text-sm sm:text-xl md:text-2xl font-black leading-tight whitespace-nowrap">
                    Encuentra tu{' '}
                    <span className="inline-block px-2 sm:px-3 py-0.5 rounded-lg text-white bg-gray-600">
                      tatuador
                    </span>
                  </h1>
                  <p className="text-zinc-300 text-xs sm:text-base leading-relaxed mt-1.5 sm:mt-2 max-w-md">
                    Busca por municipio, nombre o estilo. Revisa portafolios reales y agenda tu cita en línea, sin intermediarios.
                  </p>
                  <div className="flex items-center gap-3 mt-3.5 sm:mt-4 text-zinc-400 text-[9px] sm:text-[11px] font-bold">
                    <span className="flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full flex-shrink-0 bg-zinc-400" />
                      Artistas verificados
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full flex-shrink-0 bg-zinc-400" />
                      Reserva fácil
                    </span>
                  </div>
                </div>
              </div>

              {tooltipInkVisible && (
                <div className="absolute z-40 top-full mt-3 left-4 sm:left-0 w-72 max-w-[calc(100vw-2rem)] bg-gray-900 rounded-xl p-4 shadow-xl text-left normal-case font-normal">
                  <span className="absolute -top-1.5 left-8 sm:left-10 w-3 h-3 bg-gray-900 rotate-45" />
                  <p className="text-xs leading-relaxed text-gray-200">
                    Es un buscador inteligente, pensado para resolver algo simple pero importante: encontrarte con el tatuador correcto. Te muestra el trabajo real de cada artista, qué tan cerca está de ti, y te conecta directo con él — sin vueltas.
                  </p>
                  <button
                    onClick={cerrarTooltipInk}
                    className="mt-2.5 text-[10px] font-black uppercase tracking-widest text-white hover:opacity-80 transition-opacity"
                  >
                    Entendido
                  </button>
                </div>
              )}
            </div>
          </div>

          {ubicacionError && (
            <p className="text-gray-400 text-xs mt-4 max-w-md mx-auto">{ubicacionError}</p>
          )}
          {/* Sugerencia por geolocalización de IP/GPS — solo aparece antes
              de que la persona busque algo. Si no hay artistas/estudios en
              el radio cercano (50 km), el aviso vive justo debajo en esta
              misma franja gris. */}
          {ciudadActiva && !query && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-gray-500">
              <button
                type="button"
                onClick={() => setQuery(ciudadActiva.municipio)}
                className="inline-flex items-center gap-1.5 hover:text-gray-800 transition-colors cursor-pointer"
              >
                <MapPin size={12} />
                ¿Buscas tatuadores en {ciudadActiva.municipio}?
              </button>
              {!cercaDeTiActivo && (
                <>
                  <span className="text-gray-300" aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={usarMiUbicacion}
                    disabled={ubicando}
                    className="font-semibold text-gray-700 underline underline-offset-2 hover:text-gray-950 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {ubicando ? 'Ubicando…' : 'Usar mi ubicación'}
                  </button>
                </>
              )}
            </div>
          )}
          {fueraDeRadio && (
            <p className="text-[11px] font-semibold text-gray-700 mt-1.5 max-w-md mx-auto leading-snug">
              Aún no hay {categoria === 'estudios' ? 'estudios' : 'artistas'} registrados en {ciudadActiva?.municipio || 'tu zona'} ({RADIO_CERCA_KM} km).
            </p>
          )}
        </div>
      </section>

      <section ref={listadoRef} className="flex-1 px-4 md:px-6 pb-6 max-w-3xl mx-auto scroll-mt-20 w-full">

        {(hayBusqueda || cercaDeTiActivo) && (() => {
          const tipoPlural = categoria === 'estudios' ? (conteoVisible !== 1 ? 'estudios' : 'estudio') : (conteoVisible !== 1 ? 'artistas' : 'artista')
          return (
            <p className={cercaDeTiActivo
              ? 'flex items-center gap-1.5 text-gray-500 text-[10px] font-black uppercase tracking-widest mt-4 mb-4'
              : 'text-gray-400 text-xs mt-4 mb-4'
            }>
              {cercaDeTiActivo ? (
                fueraDeRadio ? (
                  <><MapPin size={12} className="flex-shrink-0" />Te mostramos los más cercanos disponibles en Colombia</>
                ) : (
                  <><MapPin size={12} className="flex-shrink-0" />{conteoVisible}{hayMasVisible ? '+' : ''} {tipoPlural} cerca de ti{ciudadActiva?.municipio ? ` (${ciudadActiva.municipio})` : ''}</>
                )
              ) : (
                <>{conteoVisible}{hayMasVisible ? '+' : ''} resultado{conteoVisible !== 1 ? 's' : ''} para <span className="text-gray-600">"{query}"</span></>
              )}
            </p>
          )
        })()}

        {categoria !== 'artistas' && proveedoresFiltrados.length > 0 && (
          <div className="mb-5">
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2 px-1">Proveedores Oficiales</p>
            <div className="flex flex-col gap-3">
              {proveedoresFiltrados.map(e => (
                <ListingRow
                  key={`proveedor-${e.id}`}
                  to={`/tattoo-artist-colombia/estudio/${e.id}`}
                  nombre={e.nombre}
                  municipio={e.municipio}
                  estilo={null}
                  bio={e.bio}
                  foto={e.logo_url}
                  onVerInfo={() => setModalArtista(e)}
                  kicker="Marca Profesional"
                />
              ))}
            </div>
          </div>
        )}

        {categoria !== 'artistas' && estudiosFiltrados.length > 0 && (
          <div className="mb-5">
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2 px-1">Estudios</p>
            <div className={categoria === 'estudios' ? 'grid grid-cols-2 gap-3' : 'flex flex-col gap-3'}>
              {estudiosFiltrados.map(e => (
                categoria === 'estudios' ? (() => {
                  const distanciaTexto = e.distancia_km != null ? e.distancia_km.toFixed(1) : null
                  return <EstudioCercanoCard key={`estudio-${e.id}`} e={e} distanciaTexto={distanciaTexto} full onVerInfo={() => setModalArtista(e)} />
                })() : (
                  <ListingRow
                    key={`estudio-${e.id}`}
                    to={`/tattoo-artist-colombia/estudio/${e.id}`}
                    nombre={e.nombre}
                    municipio={e.municipio}
                    estilo={null}
                    bio={e.bio}
                    foto={e.logo_url}
                    onVerInfo={() => setModalArtista(e)}
                  />
                )
              ))}
            </div>
          </div>
        )}

        {categoria !== 'artistas' && hasMoreEstudios && (
          <div className="flex justify-center mb-5">
            <button
              onClick={cargarMasEstudios}
              disabled={cargandoMasEstudios}
              className="px-5 py-2 rounded-full border border-gray-400 text-gray-600 text-xs font-bold hover:border-gray-600 transition-colors disabled:opacity-50"
            >
              {cargandoMasEstudios ? 'Cargando…' : 'Cargar más'}
            </button>
          </div>
        )}

        {categoria !== 'estudios' && (
          <div className={
            categoria === 'artistas'
              ? `grid grid-cols-2 gap-3 ${query ? '' : 'mt-1'}`
              : `flex flex-col gap-3 ${query ? '' : 'mt-1'}`
          }>
            {filtrados.map(a => (
              categoria === 'artistas' ? (() => {
                const distanciaTexto = a.distancia_km != null ? a.distancia_km.toFixed(1) : null
                return <ArtistaCercanoCard key={a.id} a={a} distanciaTexto={distanciaTexto} full onVerInfo={() => setModalArtista(a)} />
              })() : (
                <ListingRow
                  key={a.id}
                  to={artistaUrl(a)}
                  nombre={a.nombre}
                  municipio={a.municipio}
                  estilo={a.estilo}
                  bio={a.bio}
                  foto={a.foto_url}
                  onVerInfo={() => setModalArtista(a)}
                />
              )
            ))}
          </div>
        )}

        {categoria !== 'estudios' && hasMoreArtistas && (
          <div className="flex justify-center mb-5">
            <button
              onClick={cargarMasArtistas}
              disabled={cargandoMasArtistas}
              className="px-5 py-2 rounded-full border border-gray-400 text-gray-600 text-xs font-bold hover:border-gray-600 transition-colors disabled:opacity-50"
            >
              {cargandoMasArtistas ? 'Cargando…' : 'Cargar más'}
            </button>
          </div>
        )}

        {/* Se muestra mientras se trae el directorio la primera vez (ver
            useDirectorioBusqueda) — evita que un "No hay resultados"
            parpadee antes de tiempo. */}
        {cargando && (hayBusqueda || cercaDeTiActivo) && !hayResultadosVisible && (
          <div className="text-center py-6 text-gray-400 text-sm flex items-center justify-center gap-2">
            <LoaderCircle size={14} className="animate-spin" />
            Buscando...
          </div>
        )}

        {!cargando && (hayBusqueda || cercaDeTiActivo) && !hayResultadosVisible && (
          <div className="text-center py-6 text-gray-400 text-sm">
            No hay resultados por ahora.
          </div>
        )}

        {cercaSesion && cercaSesion.items.length > 0 && !(categoria === 'artistas' && cercaDeTiActivo && !hayBusqueda) && (
          <div className="mb-5">
            <p className="flex items-center gap-1.5 text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2 px-1">
              <MapPin size={12} />
              {cercaSesion.items.some(a => a.distancia_km != null && a.distancia_km <= RADIO_CERCA_KM)
                ? 'Artistas cerca de ti'
                : 'Artistas más cercanos en Colombia'}
            </p>
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {cercaSesion.items.map(a => {
                const distanciaTexto = a.distancia_km != null ? a.distancia_km.toFixed(1) : null
                return (
                  <ArtistaCercanoCard
                    key={a.id}
                    a={a}
                    distanciaTexto={distanciaTexto}
                    onVerInfo={() => setModalArtista(a)}
                    sesionNuevo={!!a._nuevo}
                  />
                )
              })}
            </div>
          </div>
        )}

        <TarjetaInfoVisitante categoria={categoria} />

        {categoria !== 'estudios' && (
          <TarjetaReclutamiento query={query} hayResultados={filtrados.length > 0} compartir={compartir} />
        )}

        {categoria === 'estudios' && (
          <TarjetaReclutamientoEstudio query={query} hayResultados={estudiosFiltrados.length > 0} compartir={compartir} />
        )}
      </section>

      <footer className="border-t border-gray-200 py-3.5 px-4">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-gray-400 text-[12px] gap-1.5 sm:gap-3">
          <p className="text-[9.5px] sm:text-[12px] whitespace-nowrap">© {new Date().getFullYear()} Tattoo Artist Colombia — Todos los derechos reservados.</p>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => setLegalOpen('terminos')} className="text-gray-400 hover:text-gray-700 transition-colors">Términos</button>
            <button type="button" onClick={() => setLegalOpen('privacidad')} className="text-gray-400 hover:text-gray-700 transition-colors">Privacidad</button>
            <span className="text-gray-300">Desarrollado por INKognito</span>
          </div>
        </div>
      </footer>

      <ModalInfoArtista artista={modalArtista} onClose={() => setModalArtista(null)} />
      <LegalModal type={legalOpen} variant="artistas" onClose={() => setLegalOpen(null)} />
    </div>
  )
}
