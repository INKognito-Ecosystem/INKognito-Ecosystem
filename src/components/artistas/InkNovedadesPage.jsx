import { useEffect, useState, useCallback, useRef } from 'react'
import { Link, useLoaderData, useSearchParams } from 'react-router'
import {
  Flame, Calendar, Award, MessageCircle, Heart, ShieldCheck, Megaphone,
  UserCircle, Building2, Send, ImagePlus, Trash2, MapPin, ExternalLink,
  LoaderCircle, X, BadgeCheck, GraduationCap,
} from 'lucide-react'
import NavbarArtistas from './NavbarArtistas'
import { cloudinaryFill, cloudinaryLimit } from '../../lib/cloudinary'
import { subirImagenMedia } from '../../lib/mediaUpload'
import { safeHttpUrl } from '../../utils/safeUrl'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#B3202F'
const FEED_CACHE = new Map()
const FEED_CACHE_TTL_MS = 60 * 1000

async function fetchNovedadesIniciales(urlStr) {
  try {
    const u = new URL(urlStr, 'https://inkognito-ecosystem.com')
    const autorTipo = u.searchParams.get('autor') || null
    const autorId = u.searchParams.get('autor_id') || null
    const qs = new URLSearchParams({ categoria: 'comunidad', limit: '20' })
    if (autorTipo && autorId) {
      qs.set('autor_tipo', autorTipo)
      qs.set('autor_id', autorId)
    }
    const res = await fetch(`${PANEL_URL}/api/novedades?${qs.toString()}`)
    if (!res.ok) return { items: [], hasMore: false, nextCursor: null }
    const data = await res.json()
    return {
      items: Array.isArray(data.items) ? data.items : [],
      hasMore: !!data.hasMore,
      nextCursor: data.nextCursor || null,
    }
  } catch {
    return { items: [], hasMore: false, nextCursor: null }
  }
}

export async function loader({ request }) {
  return fetchNovedadesIniciales(request.url)
}

export async function clientLoader({ request, serverLoader }) {
  const u = new URL(request.url)
  const key = `comunidad:${u.searchParams.get('autor') || ''}:${u.searchParams.get('autor_id') || ''}`
  const hit = FEED_CACHE.get(key)
  if (hit && Date.now() - hit.ts < FEED_CACHE_TTL_MS) return hit.data
  const data = await serverLoader()
  FEED_CACHE.set(key, { ts: Date.now(), data })
  return data
}
clientLoader.hydrate = false

export function meta() {
  return [
    { title: 'Novedades y Eventos de Tatuaje | Tattoo Artist Colombia — INK' },
    { name: 'description', content: 'Convenciones, seminarios y novedades publicadas por artistas y estudios verificados de tatuaje en Colombia.' },
  ]
}

const FILTROS = [
  { key: 'comunidad', label: 'Comunidad' },
  { key: 'convencion', label: 'Convenciones' },
  { key: 'seminario', label: 'Seminarios' },
]

function tiempoRelativo(iso) {
  if (!iso) return ''
  const diff = Math.max(0, Date.now() - new Date(iso).getTime())
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'Ahora'
  if (min < 60) return `Hace ${min} min`
  const hrs = Math.floor(min / 60)
  if (hrs < 24) return `Hace ${hrs} h`
  const dias = Math.floor(hrs / 24)
  if (dias < 30) return `Hace ${dias} d`
  return new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })
}

function etiquetaCategoria(cat) {
  if (cat === 'convencion') return 'Convención'
  if (cat === 'seminario') return 'Seminario'
  if (cat === 'evento') return 'Evento oficial'
  return 'Comunidad'
}

export default function InkNovedadesPage() {
  const initialFeed = useLoaderData() || { items: [], hasMore: false, nextCursor: null }
  const [searchParams, setSearchParams] = useSearchParams()
  const autorFiltroTipo = searchParams.get('autor') || null // 'artista' | 'estudio'
  const autorFiltroId = searchParams.get('autor_id') || null
  const autorFiltroNombre = searchParams.get('nombre') || null
  const filtrandoPorAutor = !!(autorFiltroTipo && autorFiltroId)

  const [filtro, setFiltro] = useState('comunidad')
  const [identidades, setIdentidades] = useState({}) // { artista?: { token, data }, estudio?: { token, data } }
  const [perfilActivoKey, setPerfilActivoKey] = useState(null) // 'artista' | 'estudio'
  const tokenActivo = perfilActivoKey ? identidades[perfilActivoKey]?.token || null : null
  const identidad = perfilActivoKey ? identidades[perfilActivoKey]?.data || null : null
  const [ciudadAuto, setCiudadAuto] = useState(null)

  const [items, setItems] = useState(() => initialFeed.items || [])
  const [cargando, setCargando] = useState(() => !(initialFeed.items && initialFeed.items.length > 0))
  const [hasMore, setHasMore] = useState(() => !!initialFeed.hasMore)
  const [nextCursor, setNextCursor] = useState(() => initialFeed.nextCursor || null)
  const [cargandoMas, setCargandoMas] = useState(false)
  const hydratedInitialRef = useRef(true)

  // Composer estilo Facebook (solo artistas/estudios verificados):
  // una sola caja de texto + foto opcional; la ubicación se resuelve sola.
  const [contenidoPost, setContenidoPost] = useState('')
  const [imagenPost, setImagenPost] = useState(null)
  const [subiendoImg, setSubiendoImg] = useState(false)
  const [publicando, setPublicando] = useState(false)
  const [errorPost, setErrorPost] = useState(null)
  const fileInputRef = useRef(null)

  // Comentarios desplegados por publicación
  const [comentariosAbiertos, setComentariosAbiertos] = useState({})
  const [comentariosData, setComentariosData] = useState({})
  const [cargandoCom, setCargandoCom] = useState({})
  const [textoCom, setTextoCom] = useState({})
  const [enviandoCom, setEnviandoCom] = useState({})

  // Aviso cuando un visitante anónimo intenta dar like o comentar
  const [avisoSoloVerificados, setAvisoSoloVerificados] = useState(false)

  const comoParam = searchParams.get('como') // 'artista' | 'estudio' | null

  // 1. Detectar AMBOS tokens (artista y estudio) y respetar desde qué perfil entró (?como=...)
  useEffect(() => {
    let cancelado = false
    let artToken = null
    let estToken = null
    let ultimoComo = null
    try {
      const gps = JSON.parse(localStorage.getItem('kg_cerca_de_mi_coords') || 'null')
      if (gps?.ciudad?.municipio) setCiudadAuto(gps.ciudad.municipio)
      artToken = localStorage.getItem('artista_edit_token') || null
      estToken = localStorage.getItem('estudio_edit_token') || null
      ultimoComo = localStorage.getItem('ink_comunidad_como') || null
    } catch {}

    const cargarIdentidad = async (tok) => {
      if (!tok) return null
      try {
        const r = await fetch(`${PANEL_URL}/api/novedades-identidad?token=${encodeURIComponent(tok)}`)
        const d = r.ok ? await r.json() : null
        return d?.autenticado ? { token: tok, data: d } : null
      } catch {
        return null
      }
    }

    Promise.all([cargarIdentidad(artToken), cargarIdentidad(estToken)]).then(([art, est]) => {
      if (cancelado) return
      const disponibles = {}
      if (art) disponibles.artista = art
      if (est) disponibles.estudio = est
      setIdentidades(disponibles)

      const preferencia = comoParam === 'estudio' || comoParam === 'artista' ? comoParam : ultimoComo
      let elegido = null
      if (preferencia && disponibles[preferencia]) elegido = preferencia
      else if (disponibles.estudio && !disponibles.artista) elegido = 'estudio'
      else if (disponibles.artista) elegido = 'artista'
      else if (disponibles.estudio) elegido = 'estudio'

      setPerfilActivoKey(elegido)
      if (elegido) {
        try { localStorage.setItem('ink_comunidad_como', elegido) } catch {}
        const mun = disponibles[elegido]?.data?.municipio
        if (mun) setCiudadAuto(prev => prev || mun)
      }
    })

    return () => { cancelado = true }
  }, [comoParam])

  const cambiarIdentidadActiva = (nuevoTipo) => {
    if (!identidades[nuevoTipo]) return
    setPerfilActivoKey(nuevoTipo)
    try { localStorage.setItem('ink_comunidad_como', nuevoTipo) } catch {}
    if (identidades[nuevoTipo]?.data?.municipio) {
      setCiudadAuto(prev => prev || identidades[nuevoTipo].data.municipio)
    }
  }

  // 2. Cargar feed de novedades (con caché instantáneo en memoria para cero spinner al cambiar pestaña)
  const cargarFeed = useCallback(async ({ cursor = null, append = false, silent = false } = {}) => {
    const cacheKey = `${filtro}:${filtro === 'comunidad' && filtrandoPorAutor ? `${autorFiltroTipo}:${autorFiltroId}` : ':'}`
    if (append) {
      setCargandoMas(true)
    } else if (!silent) {
      const cached = FEED_CACHE.get(cacheKey)
      if (cached && cached.data?.items?.length) {
        setItems(cached.data.items)
        setHasMore(!!cached.data.hasMore)
        setNextCursor(cached.data.nextCursor || null)
        setCargando(false)
      } else {
        setCargando(true)
      }
    }
    try {
      const qs = new URLSearchParams({ categoria: filtro, limit: '20' })
      if (cursor) qs.set('cursor', String(cursor))
      if (tokenActivo) qs.set('token', tokenActivo)
      if (filtro === 'comunidad' && filtrandoPorAutor) {
        qs.set('autor_tipo', autorFiltroTipo)
        qs.set('autor_id', autorFiltroId)
      }
      const res = await fetch(`${PANEL_URL}/api/novedades?${qs.toString()}`)
      if (!res.ok) {
        if (!append && !silent) setItems([])
        setHasMore(false)
        setNextCursor(null)
        return
      }
      const data = await res.json()
      const nuevos = Array.isArray(data.items) ? data.items : []
      setItems(prev => (append ? [...prev, ...nuevos] : nuevos))
      setHasMore(!!data.hasMore)
      setNextCursor(data.nextCursor || null)
      if (!append) {
        FEED_CACHE.set(cacheKey, { ts: Date.now(), data: { items: nuevos, hasMore: !!data.hasMore, nextCursor: data.nextCursor || null } })
      }
    } catch {
      if (!append && !silent) setItems([])
      setHasMore(false)
    } finally {
      setCargando(false)
      setCargandoMas(false)
    }
  }, [filtro, tokenActivo, filtrandoPorAutor, autorFiltroTipo, autorFiltroId])

  useEffect(() => {
    if (hydratedInitialRef.current && filtro === 'comunidad' && !tokenActivo && initialFeed.items?.length > 0) {
      hydratedInitialRef.current = false
      const cacheKey = `comunidad:${filtrandoPorAutor ? `${autorFiltroTipo}:${autorFiltroId}` : ':'}`
      FEED_CACHE.set(cacheKey, { ts: Date.now(), data: initialFeed })
      return
    }
    hydratedInitialRef.current = false
    cargarFeed({ append: false, silent: filtro === 'comunidad' && items.length > 0 && Boolean(tokenActivo) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargarFeed])

  // 3. Subir foto opcional a Cloudflare R2
  const subirImagen = async (file) => {
    if (!file) return
    setSubiendoImg(true)
    setErrorPost(null)
    try {
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-novedades',
        maxDimension: 1600,
      })
      setImagenPost(url)
    } catch (err) {
      setErrorPost(err.message || 'Error subiendo la imagen.')
    } finally {
      setSubiendoImg(false)
    }
  }

  // 4. Publicar en Comunidad
  const publicarNovedad = async (e) => {
    e.preventDefault()
    if (!identidad || !tokenActivo) {
      setAvisoSoloVerificados(true)
      return
    }
    const texto = contenidoPost.trim()
    if (texto.length < 5) {
      setErrorPost('Escribe al menos 5 caracteres para publicar.')
      return
    }
    setPublicando(true)
    setErrorPost(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/novedades-por-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: tokenActivo,
          titulo: null,
          contenido: texto,
          imagen_url: imagenPost,
          ciudad: ciudadAuto || identidad.municipio || null,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No pudimos publicar en este momento.')
      setItems(prev => [data, ...prev])
      setContenidoPost('')
      setImagenPost(null)
    } catch (err) {
      setErrorPost(err.message || 'No pudimos publicar en este momento.')
    } finally {
      setPublicando(false)
    }
  }

  // 5. Eliminar publicación propia
  const eliminarPublicacion = async (id) => {
    if (!tokenActivo) return
    try {
      const res = await fetch(`${PANEL_URL}/api/novedades-por-token/${id}?token=${encodeURIComponent(tokenActivo)}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setItems(prev => prev.filter(it => it.id !== id))
      }
    } catch {}
  }

  // 6. Toggle Like (exclusivo artistas y estudios verificados)
  const toggleLike = async (novedadId) => {
    if (!identidad || !tokenActivo) {
      setAvisoSoloVerificados(true)
      return
    }
    // Optimista
    setItems(prev => prev.map(it => {
      if (it.id !== novedadId) return it
      const liked = !it.liked_by_me
      return {
        ...it,
        liked_by_me: liked,
        likes_count: Math.max(0, (it.likes_count || 0) + (liked ? 1 : -1)),
      }
    }))
    try {
      const res = await fetch(`${PANEL_URL}/api/novedades/${novedadId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tokenActivo }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setItems(prev => prev.map(it => (it.id === novedadId ? { ...it, liked_by_me: data.liked, likes_count: data.likes_count } : it)))
    } catch {
      cargarFeed({ append: false })
    }
  }

  // 7. Abrir y cargar comentarios
  const toggleComentarios = async (novedadId) => {
    const abrir = !comentariosAbiertos[novedadId]
    setComentariosAbiertos(prev => ({ ...prev, [novedadId]: abrir }))
    if (abrir && !comentariosData[novedadId]) {
      setCargandoCom(prev => ({ ...prev, [novedadId]: true }))
      try {
        const res = await fetch(`${PANEL_URL}/api/novedades/${novedadId}/comentarios`)
        const data = res.ok ? await res.json() : { items: [] }
        setComentariosData(prev => ({ ...prev, [novedadId]: data.items || [] }))
      } catch {
        setComentariosData(prev => ({ ...prev, [novedadId]: [] }))
      } finally {
        setCargandoCom(prev => ({ ...prev, [novedadId]: false }))
      }
    }
  }

  // 8. Enviar comentario (exclusivo artistas y estudios verificados)
  const enviarComentario = async (e, novedadId) => {
    e.preventDefault()
    if (!identidad || !tokenActivo) {
      setAvisoSoloVerificados(true)
      return
    }
    const contenido = (textoCom[novedadId] || '').trim()
    if (contenido.length < 2) return
    setEnviandoCom(prev => ({ ...prev, [novedadId]: true }))
    try {
      const res = await fetch(`${PANEL_URL}/api/novedades/${novedadId}/comentarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tokenActivo, contenido }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || '')
      setComentariosData(prev => ({
        ...prev,
        [novedadId]: [...(prev[novedadId] || []), data.comentario],
      }))
      setItems(prev => prev.map(it => (it.id === novedadId ? { ...it, comments_count: data.comments_count } : it)))
      setTextoCom(prev => ({ ...prev, [novedadId]: '' }))
    } catch {}
    finally {
      setEnviandoCom(prev => ({ ...prev, [novedadId]: false }))
    }
  }

  const eventosOficiales = items.filter(it => it.categoria !== 'comunidad')
  const postsComunidad = items.filter(it => it.categoria === 'comunidad')

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <NavbarArtistas />

      <main className="flex-1 pt-20 md:pt-24 pb-6 px-4 md:px-6 max-w-3xl mx-auto w-full">
        {/* Cabecera */}
        <div className="mb-5">
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Escena del tatuaje en Colombia</p>
          <h1 className="text-lg sm:text-xl font-black tracking-tight text-gray-900 flex items-center gap-2 mt-0.5">
            <Flame size={18} className="text-[#B3202F]" />
            Novedades y Eventos
          </h1>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            Convenciones, seminarios oficiales y avisos en tiempo real de artistas y estudios verificados.
          </p>
        </div>

        {/* Filtros */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {FILTROS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setFiltro(key)}
              className={`flex-shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                filtro === key
                  ? 'bg-stone-800 text-white border-stone-800'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Aviso modal/banner si un visitante intenta interactuar sin ser artista/estudio */}
        {avisoSoloVerificados && (
          <div className="mb-5 rounded-xl border border-stone-300 bg-stone-50 p-4 flex items-start gap-3">
            <ShieldCheck size={18} className="text-stone-700 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black text-gray-900">Exclusivo para perfiles verificados</p>
              <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                Solo artistas y estudios registrados en INK pueden publicar, dar like o comentar. Si ya tienes perfil, ábrelo una vez en este dispositivo para activarte automáticamente.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <Link to="/tattoo-artist-colombia/mi-perfil" className="text-[11px] font-bold text-stone-900 underline underline-offset-2">
                  Soy artista
                </Link>
                <span className="text-gray-300">·</span>
                <Link to="/tattoo-artist-colombia/estudio/mi-perfil" className="text-[11px] font-bold text-stone-900 underline underline-offset-2">
                  Soy estudio
                </Link>
                <span className="text-gray-300">·</span>
                <Link to="/tattoo-artist-colombia/unete" className="text-[11px] font-bold text-[#B3202F] underline underline-offset-2">
                  Unirme gratis
                </Link>
              </div>
            </div>
            <button type="button" onClick={() => setAvisoSoloVerificados(false)} aria-label="Cerrar" className="text-gray-400 hover:text-gray-700 cursor-pointer">
              <X size={16} />
            </button>
          </div>
        )}

        {/* BLOQUE 1: Comunidad (Artistas y Estudios verificados) */}
        {filtro === 'comunidad' && (
          <section className="mb-7">
            {filtrandoPorAutor ? (
              <div className="mb-4 rounded-xl border border-stone-300 bg-stone-50 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                <div className="min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Actividad en Comunidad INK</p>
                  <p className="text-xs sm:text-sm font-black text-gray-900 leading-snug break-words mt-0.5">
                    Publicaciones de {autorFiltroNombre || 'este perfil'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setSearchParams({}); setFiltro('comunidad') }}
                  className="self-start sm:self-auto flex-shrink-0 px-3 py-1.5 rounded-full border border-gray-300 bg-white text-[10px] font-bold uppercase tracking-wide text-gray-700 hover:border-gray-500 transition-colors cursor-pointer"
                >
                  Ver toda la comunidad
                </button>
              </div>
            ) : (
              /* Card rectangular editorial que presenta la pestaña Comunidad INK */
              <div className="mb-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 sm:px-5 sm:py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-stone-800 text-white flex items-center justify-center flex-shrink-0">
                      <MessageCircle size={14} />
                    </span>
                    <h2 className="text-xs sm:text-sm font-black text-gray-900">
                      Comunidad INK
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-gray-200 text-[10px] font-bold uppercase tracking-wide text-stone-700">
                    <ShieldCheck size={11} className="text-stone-700" />
                    Solo perfiles verificados
                  </span>
                </div>
                <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                  El punto de encuentro del gremio del tatuaje en Colombia. Aquí los artistas y estudios verificados comparten guest spots, flash days, apertura de agenda y novedades reales — lectura abierta para todos, interacción exclusiva de perfiles verificados.
                </p>
              </div>
            )}

            {/* Composer estilo Facebook: abierto, sin recuadros ni bordes encerrando el texto */}
            {identidad && (
              <>
                <form onSubmit={publicarNovedad} className="-mx-4 sm:mx-0 bg-white border-t border-gray-200 px-4 sm:px-2 pt-3 pb-3">
                  {/* Indicador claro del perfil activo + selector rápido si tiene Artista y Estudio */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] text-gray-500 truncate">
                      Publicando como <strong className="text-gray-900">{identidad.nombre}</strong>{' '}
                      <span className="text-gray-400">({identidad.tipo === 'estudio' ? 'Estudio' : 'Artista'})</span>
                    </span>
                    {identidades.artista && identidades.estudio && (
                      <div className="inline-flex items-center rounded-full bg-gray-100 p-0.5 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => cambiarIdentidadActiva('artista')}
                          className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold transition-colors cursor-pointer ${
                            perfilActivoKey === 'artista' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-800'
                          }`}
                        >
                          Artista
                        </button>
                        <button
                          type="button"
                          onClick={() => cambiarIdentidadActiva('estudio')}
                          className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold transition-colors cursor-pointer ${
                            perfilActivoKey === 'estudio' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-800'
                          }`}
                        >
                          Estudio
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex-shrink-0 flex items-center justify-center">
                      {identidad.foto ? (
                        <img src={cloudinaryFill(identidad.foto, 96, 96)} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-sm font-black text-gray-500">{identidad.nombre?.[0]?.toUpperCase()}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <textarea
                        value={contenidoPost}
                        onChange={(e) => setContenidoPost(e.target.value)}
                        rows={2}
                        maxLength={1500}
                        placeholder={`¿Qué novedad quieres compartir, ${identidad.nombre}?`}
                        className="w-full bg-transparent border-0 p-0 pt-1 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-0 resize-none leading-relaxed"
                      />
                    </div>
                  </div>

                  {imagenPost && (
                    <div className="relative mt-3 ml-[52px] w-36 h-36 rounded-xl overflow-hidden bg-gray-100">
                      <img src={cloudinaryFill(imagenPost, 280, 280)} alt="Vista previa" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setImagenPost(null)}
                        aria-label="Quitar imagen"
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  )}

                  {errorPost && <p className="text-xs text-[#B3202F] font-semibold mt-2 ml-[52px]">{errorPost}</p>}

                  <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => subirImagen(e.target.files?.[0])}
                      />
                      <button
                        type="button"
                        disabled={subiendoImg}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-gray-600 hover:bg-gray-100 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {subiendoImg ? <LoaderCircle size={15} className="animate-spin text-[#B3202F]" /> : <ImagePlus size={16} className="text-emerald-600" />}
                        {subiendoImg ? 'Subiendo...' : 'Foto'}
                      </button>
                      {(ciudadAuto || identidad.municipio) && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-gray-400 truncate">
                          <MapPin size={11} className="flex-shrink-0" />
                          <span className="truncate">{ciudadAuto || identidad.municipio}</span>
                        </span>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={publicando || subiendoImg || contenidoPost.trim().length < 5}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-white text-[11px] font-black hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-35"
                      style={{ backgroundColor: ACCENT }}
                    >
                      {publicando ? <LoaderCircle size={13} className="animate-spin" /> : <Send size={12} />}
                      Publicar
                    </button>
                  </div>
                </form>
                <div className="-mx-4 sm:mx-0 h-2 bg-gray-100 border-y border-gray-200/70" />
              </>
            )}

            {/* Listado de publicaciones */}
            {cargando ? (
              <div className="py-10 flex items-center justify-center gap-2 text-xs text-gray-400">
                <LoaderCircle size={15} className="animate-spin" /> Cargando novedades...
              </div>
            ) : postsComunidad.length === 0 ? (
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 sm:p-6">
                <p className="font-black text-sm text-gray-900">
                  Aún no hay publicaciones recientes en Comunidad
                </p>
                <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
                  Espacio activo para que los artistas y estudios registrados en INK compartan guest spots, flash days, apertura de agenda y novedades del gremio.
                </p>

                <div className="mt-4 grid sm:grid-cols-2 gap-2.5 text-xs text-gray-600">
                  <div className="flex items-start gap-2 rounded-xl bg-white border border-gray-200 p-3">
                    <Heart size={14} className="text-[#B3202F] flex-shrink-0 mt-0.5" />
                    <span><strong>Likes y comentarios verificados:</strong> solo perfiles registrados de artistas y estudios pueden dar like o comentar, manteniendo el espacio profesional y libre de spam.</span>
                  </div>
                  <div className="flex items-start gap-2 rounded-xl bg-white border border-gray-200 p-3">
                    <ShieldCheck size={14} className="text-stone-700 flex-shrink-0 mt-0.5" />
                    <span><strong>Lectura abierta:</strong> cualquier visitante puede leer las novedades, descubrir eventos y entrar directo al perfil de cada artista o estudio.</span>
                  </div>
                </div>

                {!identidad && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      to="/tattoo-artist-colombia/mi-perfil"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-stone-800 text-white text-[11px] font-bold hover:bg-stone-900 transition-colors"
                    >
                      <UserCircle size={14} /> Soy artista
                    </Link>
                    <Link
                      to="/tattoo-artist-colombia/estudio/mi-perfil"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-300 bg-white text-gray-700 text-[11px] font-bold hover:border-gray-500 transition-colors"
                    >
                      <Building2 size={14} /> Soy estudio
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="-mx-4 sm:mx-0 bg-gray-100 space-y-2 border-b border-gray-200/70">
                  {postsComunidad.map((post) => {
                    const esMio = identidad && identidad.tipo === post.autor_tipo && Number(identidad.id) === Number(post.autor_id)
                    const abierto = !!comentariosAbiertos[post.id]
                    const listaCom = comentariosData[post.id] || []
                    return (
                      <article key={post.id} className="bg-white">
                        <div className="px-4 sm:px-2 pt-3.5 pb-3">
                          {/* Autor */}
                          <div className="flex items-center justify-between gap-2">
                            <Link to={post.autor_url || '/tattoo-artist-colombia'} className="flex items-center gap-2.5 min-w-0 group">
                              <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center">
                                {post.autor_foto ? (
                                  <img src={cloudinaryFill(post.autor_foto, 96, 96)} alt={post.autor_nombre} className="w-full h-full object-cover" loading="lazy" />
                                ) : (
                                  <span className="text-xs font-black text-gray-400">{post.autor_nombre?.[0]?.toUpperCase() || '?'}</span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-[13px] font-black text-gray-900 truncate flex items-center gap-1 group-hover:underline">
                                  {post.autor_nombre}
                                  <BadgeCheck size={13} className="text-stone-700 flex-shrink-0" />
                                </p>
                                <p className="text-[11px] text-gray-400 flex items-center gap-1.5">
                                  <span className="font-bold">{post.autor_tipo === 'estudio' ? 'Estudio' : 'Artista'}</span>
                                  {post.ciudad && <><span>·</span><span>{post.ciudad}</span></>}
                                  <span>·</span>
                                  <span>{tiempoRelativo(post.created_at)}</span>
                                </p>
                              </div>
                            </Link>

                            {esMio && (
                              <button
                                type="button"
                                onClick={() => eliminarPublicacion(post.id)}
                                aria-label="Eliminar publicación"
                                className="p-1.5 text-gray-400 hover:text-[#B3202F] transition-colors cursor-pointer"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>

                          {/* Contenido */}
                          {post.titulo && (
                            <h3 className="font-black text-sm text-gray-900 mt-3 leading-snug">{post.titulo}</h3>
                          )}
                          <p className="text-[13.5px] sm:text-sm text-gray-800 mt-2.5 leading-relaxed whitespace-pre-line">{post.contenido}</p>
                        </div>

                        {post.imagen_url && (
                          <div className="bg-gray-100 max-h-[460px] overflow-hidden">
                            <img src={cloudinaryLimit(post.imagen_url, 900)} alt={post.titulo || 'Novedad'} className="w-full h-full object-cover" loading="lazy" />
                          </div>
                        )}

                        {/* Acciones: Like y Comentarios */}
                        <div className="px-4 sm:px-2 py-2 border-t border-gray-100 flex items-center gap-6">
                          <button
                            type="button"
                            onClick={() => toggleLike(post.id)}
                            className={`inline-flex items-center gap-1.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                              post.liked_by_me ? 'text-[#B3202F]' : 'text-gray-500 hover:text-gray-900'
                            }`}
                          >
                            <Heart size={16} fill={post.liked_by_me ? ACCENT : 'none'} />
                            <span>{post.likes_count || 0}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleComentarios(post.id)}
                            className="inline-flex items-center gap-1.5 py-1 text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
                          >
                            <MessageCircle size={16} />
                            <span>{post.comments_count || 0}</span>
                          </button>
                        </div>

                        {/* Sección desplegable de comentarios */}
                        {abierto && (
                          <div className="px-4 sm:px-2 pb-4 pt-2.5 border-t border-gray-100 bg-white">
                            {cargandoCom[post.id] ? (
                              <p className="text-[11px] text-gray-400 py-2">Cargando comentarios...</p>
                            ) : listaCom.length === 0 ? (
                              <p className="text-[11px] text-gray-400 py-1.5">Aún no hay comentarios. Sé el primer perfil verificado en comentar.</p>
                            ) : (
                              <div className="space-y-2.5 mb-3">
                                {listaCom.map((c) => (
                                  <div key={c.id} className="flex items-start gap-2">
                                    <Link to={c.autor_url || '/tattoo-artist-colombia'} className="w-7 h-7 rounded-full overflow-hidden bg-gray-200 flex-shrink-0 flex items-center justify-center mt-0.5">
                                      {c.autor_foto ? (
                                        <img src={cloudinaryFill(c.autor_foto, 60, 60)} alt={c.autor_nombre} className="w-full h-full object-cover" />
                                      ) : (
                                        <span className="text-[9px] font-black text-gray-500">{c.autor_nombre?.[0]?.toUpperCase()}</span>
                                      )}
                                    </Link>
                                    <div className="flex-1 min-w-0 bg-gray-100 rounded-2xl px-3 py-2">
                                      <div className="flex items-center gap-1.5">
                                        <Link to={c.autor_url || '/tattoo-artist-colombia'} className="text-[11px] font-black text-gray-900 hover:underline truncate">
                                          {c.autor_nombre}
                                        </Link>
                                        <BadgeCheck size={11} className="text-stone-600 flex-shrink-0" />
                                        <span className="text-[9px] text-gray-400 ml-auto">{tiempoRelativo(c.created_at)}</span>
                                      </div>
                                      <p className="text-xs text-gray-800 mt-0.5 leading-snug whitespace-pre-line">{c.contenido}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}

                            {identidad ? (
                              <form onSubmit={(e) => enviarComentario(e, post.id)} className="flex items-center gap-2 mt-2">
                                <input
                                  type="text"
                                  value={textoCom[post.id] || ''}
                                  onChange={(e) => setTextoCom(prev => ({ ...prev, [post.id]: e.target.value }))}
                                  maxLength={600}
                                  placeholder={`Comentar como ${identidad.nombre}...`}
                                  className="flex-1 rounded-full bg-gray-100 px-3.5 py-2 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-stone-400"
                                />
                                <button
                                  type="submit"
                                  disabled={enviandoCom[post.id] || !(textoCom[post.id] || '').trim()}
                                  className="w-8 h-8 rounded-full text-white flex items-center justify-center flex-shrink-0 hover:opacity-90 disabled:opacity-40 cursor-pointer"
                                  style={{ backgroundColor: ACCENT }}
                                  aria-label="Enviar comentario"
                                >
                                  {enviandoCom[post.id] ? <LoaderCircle size={13} className="animate-spin" /> : <Send size={13} />}
                                </button>
                              </form>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setAvisoSoloVerificados(true)}
                                className="mt-1 text-[11px] font-bold text-gray-500 hover:text-gray-900 underline underline-offset-2 cursor-pointer"
                              >
                                Inicia en tu perfil de artista o estudio para comentar
                              </button>
                            )}
                          </div>
                        )}
                      </article>
                    )
                  })}
                </div>

                {hasMore && (
                  <div className="flex justify-center pt-5">
                    <button
                      type="button"
                      disabled={cargandoMas}
                      onClick={() => cargarFeed({ cursor: nextCursor, append: true })}
                      className="px-5 py-2 rounded-full border border-gray-300 text-gray-600 text-xs font-bold hover:border-gray-500 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {cargandoMas ? 'Cargando...' : 'Cargar más'}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* BLOQUE 2: Convenciones vs Seminarios — cada pestaña con su propia identidad */}
        {(filtro === 'convencion' || filtro === 'seminario') && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-1.5">
                {filtro === 'convencion' ? (
                  <><Award size={12} /> Convenciones y Expos</>
                ) : (
                  <><GraduationCap size={12} /> Seminarios y Masterclasses</>
                )}
              </p>
              <span className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                {filtro === 'convencion' ? 'Eventos oficiales y aliados' : 'Formación presencial y en vivo'}
              </span>
            </div>

            {eventosOficiales.length > 0 && (
              <div className="space-y-3 md:space-y-4 mb-5">
                {eventosOficiales.map((ev) => (
                  <article key={ev.id} className="-mx-4 md:mx-0 rounded-none md:rounded-2xl border-y md:border border-gray-200 bg-white overflow-hidden md:shadow-sm">
                    {(ev.imagen_url || ev.banner_url) && (
                      <div className="bg-zinc-950 overflow-hidden">
                        <img
                          src={/\.gif(\?|$)/i.test(ev.imagen_url || ev.banner_url) ? (ev.imagen_url || ev.banner_url) : cloudinaryLimit(ev.imagen_url || ev.banner_url, 1000)}
                          alt={ev.titulo || 'Evento'}
                          className="w-full h-auto max-h-96 object-contain mx-auto block"
                          loading="lazy"
                        />
                      </div>
                    )}
                    <div className="p-4 sm:p-5">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full text-white bg-stone-800">
                          {etiquetaCategoria(ev.categoria)}
                        </span>
                        {ev.patrocinado && (
                          <span className="text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full text-white" style={{ backgroundColor: ACCENT }}>
                            {filtro === 'convencion' ? 'Evento aliado' : 'Seminario destacado'}
                          </span>
                        )}
                        {ev.fecha_evento && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-500">
                            <Calendar size={12} />
                            {new Date(ev.fecha_evento).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </span>
                        )}
                        {ev.ciudad && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-gray-500">
                            <MapPin size={12} /> {ev.ciudad}
                          </span>
                        )}
                      </div>
                      {ev.titulo && <h2 className="font-black text-base text-gray-900 leading-snug">{ev.titulo}</h2>}
                      <p className="text-xs sm:text-sm text-gray-600 mt-1.5 leading-relaxed whitespace-pre-line">{ev.contenido}</p>
                      {safeHttpUrl(ev.url_externa) && (
                        <a
                          href={safeHttpUrl(ev.url_externa)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3.5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-white text-[11px] font-black hover:opacity-90 transition-opacity"
                          style={{ backgroundColor: ACCENT }}
                        >
                          {filtro === 'convencion' ? 'Boletas / Inscripción' : 'Reservar cupo'} <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}

            {filtro === 'convencion' ? (
              /* Bloque de Convenciones y Expos — ancho completo en móvil, tarjeta en PC */
              <div className="-mx-4 md:mx-0 rounded-none md:rounded-2xl border-y md:border border-gray-200 bg-gradient-to-br from-stone-900 via-gray-900 to-black text-white px-4 py-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0">
                    <Megaphone size={18} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="inline-block text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/15 text-gray-200 mb-1.5">
                      Alianzas y patrocinio de eventos
                    </span>
                    <h2 className="font-black text-sm sm:text-base leading-tight">
                      ¿Organizas una convención o expo de tatuaje en Colombia?
                    </h2>
                    <p className="text-xs text-gray-300 mt-1.5 leading-relaxed">
                      Conecta tu convención con tatuadores, estudios y público activo en todo el país. Ofrecemos difusión oficial destacada, patrocinio de marca INKognito y venta aliada de boletas o stands.
                    </p>
                    <div className="mt-4">
                      <Link
                        to="/tattoo-artist-colombia/promocionar-evento?tipo=convencion"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-white text-[11px] font-black hover:opacity-90 transition-opacity"
                        style={{ backgroundColor: ACCENT }}
                      >
                        <Award size={13} />
                        Promocionar mi convención
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Bloque de Seminarios y Masterclasses — ancho completo en móvil, tarjeta en PC */
              <div className="-mx-4 md:mx-0 rounded-none md:rounded-2xl border-y md:border border-gray-200 bg-gray-50 px-4 py-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-stone-800 text-white flex items-center justify-center flex-shrink-0">
                    <GraduationCap size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="inline-block text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-white border border-gray-200 text-stone-700 mb-1.5">
                      Formación para tatuadores
                    </span>
                    <h2 className="font-black text-sm sm:text-base text-gray-900 leading-tight">
                      ¿Dictas un seminario, taller o masterclass de tatuaje?
                    </h2>
                    <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
                      Llena tus cupos llegando directo a artistas y estudios verificados. Publicamos fecha, ciudad, temario e inscripciones de seminarios presenciales o en vivo (sombras, realismo, color, lettering, bioseguridad).
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Link
                        to="/tattoo-artist-colombia/promocionar-evento?tipo=seminario"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-white text-[11px] font-black hover:opacity-90 transition-opacity"
                        style={{ backgroundColor: ACCENT }}
                      >
                        <Calendar size={13} />
                        Publicar mi seminario
                      </Link>
                      <Link
                        to="/supply/aprende/cursos"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-300 bg-white text-gray-700 text-[11px] font-bold hover:border-gray-500 transition-colors"
                      >
                        Ver cursos online
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="border-t border-gray-200 py-3.5 px-4">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-gray-400 text-[12px] gap-3">
          <p className="text-[9.5px] sm:text-[12px] whitespace-nowrap">© {new Date().getFullYear()} Tattoo Artist Colombia — Todos los derechos reservados.</p>
          <span className="text-gray-300">Desarrollado por INKognito</span>
        </div>
      </footer>
    </div>
  )
}
