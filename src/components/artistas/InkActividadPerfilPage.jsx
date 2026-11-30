import { useEffect, useState, useCallback } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import {
  ArrowLeft, Heart, MessageCircle, Send, Trash2, LoaderCircle,
  BadgeCheck, ShieldCheck, X, Flame, MessageSquareText,
} from 'lucide-react'
import NavbarArtistas from './NavbarArtistas'
import { cloudinaryFill, cloudinaryLimit } from '../../lib/cloudinary'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#B3202F'

export function meta() {
  return [
    { title: 'Publicaciones en Comunidad INK | Tattoo Artist Colombia' },
    { name: 'description', content: 'Publicaciones, novedades y comentarios del perfil verificado en Comunidad INK.' },
  ]
}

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

export default function InkActividadPerfilPage() {
  const { tipo, id } = useParams()
  const [searchParams] = useSearchParams()
  const autorTipo = tipo === 'estudio' ? 'estudio' : 'artista'
  const autorId = id
  const nombreParam = searchParams.get('nombre') || ''

  const [tokenActivo, setTokenActivo] = useState(null)
  const [identidad, setIdentidad] = useState(null)

  const [items, setItems] = useState([])
  const [cargando, setCargando] = useState(true)
  const [hasMore, setHasMore] = useState(false)
  const [nextCursor, setNextCursor] = useState(null)
  const [cargandoMas, setCargandoMas] = useState(false)

  const [comentariosAbiertos, setComentariosAbiertos] = useState({})
  const [comentariosData, setComentariosData] = useState({})
  const [cargandoCom, setCargandoCom] = useState({})
  const [textoCom, setTextoCom] = useState({})
  const [enviandoCom, setEnviandoCom] = useState({})
  const [avisoSoloVerificados, setAvisoSoloVerificados] = useState(false)

  // Detectar si quien mira tiene sesión verificada (artista o estudio)
  useEffect(() => {
    let cancelado = false
    let token = null
    try {
      const art = localStorage.getItem('artista_edit_token') || null
      const est = localStorage.getItem('estudio_edit_token') || null
      const pref = localStorage.getItem('ink_comunidad_como') || autorTipo
      token = pref === 'estudio' ? (est || art) : (art || est)
    } catch {}
    if (!token) return
    setTokenActivo(token)
    fetch(`${PANEL_URL}/api/novedades-identidad?token=${encodeURIComponent(token)}`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!cancelado && data?.autenticado) setIdentidad(data)
      })
      .catch(() => {})
    return () => { cancelado = true }
  }, [])

  const cargarPublicaciones = useCallback(async ({ cursor = null, append = false } = {}) => {
    if (append) setCargandoMas(true)
    else setCargando(true)
    try {
      const qs = new URLSearchParams({
        categoria: 'comunidad',
        autor_tipo: autorTipo,
        autor_id: String(autorId || ''),
        limit: '20',
      })
      if (cursor) qs.set('cursor', String(cursor))
      if (tokenActivo) qs.set('token', tokenActivo)
      const res = await fetch(`${PANEL_URL}/api/novedades?${qs.toString()}`)
      if (!res.ok) {
        if (!append) setItems([])
        setHasMore(false)
        setNextCursor(null)
        return
      }
      const data = await res.json()
      const nuevos = Array.isArray(data.items) ? data.items : []
      setItems(prev => (append ? [...prev, ...nuevos] : nuevos))
      setHasMore(!!data.hasMore)
      setNextCursor(data.nextCursor || null)
    } catch {
      if (!append) setItems([])
      setHasMore(false)
    } finally {
      setCargando(false)
      setCargandoMas(false)
    }
  }, [autorTipo, autorId, tokenActivo])

  useEffect(() => {
    cargarPublicaciones({ append: false })
  }, [cargarPublicaciones])

  const eliminarPublicacion = async (postId) => {
    if (!tokenActivo) return
    try {
      const res = await fetch(`${PANEL_URL}/api/novedades-por-token/${postId}?token=${encodeURIComponent(tokenActivo)}`, {
        method: 'DELETE',
      })
      if (res.ok) setItems(prev => prev.filter(it => it.id !== postId))
    } catch {}
  }

  const toggleLike = async (novedadId) => {
    if (!identidad || !tokenActivo) {
      setAvisoSoloVerificados(true)
      return
    }
    setItems(prev => prev.map(it => {
      if (it.id !== novedadId) return it
      const liked = !it.liked_by_me
      return { ...it, liked_by_me: liked, likes_count: Math.max(0, (it.likes_count || 0) + (liked ? 1 : -1)) }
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
      cargarPublicaciones({ append: false })
    }
  }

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

  const nombreVisible = nombreParam || items[0]?.autor_nombre || (autorTipo === 'estudio' ? 'Estudio' : 'Artista')
  const fotoAutor = items[0]?.autor_foto || null
  const urlPerfil = autorTipo === 'estudio' ? `/tattoo-artist-colombia/estudio/${autorId}` : `/artista/${autorId}`
  const esMiPerfil = identidad && identidad.tipo === autorTipo && String(identidad.id) === String(autorId)

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <NavbarArtistas />

      <main className="flex-1 pt-20 md:pt-24 pb-10 px-4 md:px-6 max-w-3xl mx-auto w-full">
        <div className="flex items-center justify-between gap-3 mb-4">
          <Link
            to={urlPerfil}
            className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-gray-400 hover:text-gray-800 transition-colors"
          >
            <ArrowLeft size={13} /> Volver al perfil
          </Link>
          <Link
            to="/tattoo-artist-colombia/novedades"
            className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-stone-600 hover:text-stone-900 transition-colors"
          >
            <Flame size={12} className="text-[#B3202F]" /> Comunidad INK
          </Link>
        </div>

        {/* Encabezado limpio del perfil — abierto estilo muro social */}
        <div className="-mx-4 sm:mx-0 px-4 sm:px-2 pb-4 border-b border-gray-200 flex items-center gap-3.5">
          <Link to={urlPerfil} className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center">
            {fotoAutor ? (
              <img src={cloudinaryFill(fotoAutor, 120, 120)} alt={nombreVisible} className="w-full h-full object-cover" />
            ) : (
              <span className="text-base font-black text-gray-400">{nombreVisible?.[0]?.toUpperCase() || '?'}</span>
            )}
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
              Publicaciones en Comunidad INK
            </p>
            <h1 className="text-sm sm:text-base font-black text-gray-900 leading-snug break-words flex items-center gap-1.5 mt-0.5">
              <span>{nombreVisible}</span>
              <BadgeCheck size={14} className="text-stone-700 flex-shrink-0" />
            </h1>
          </div>
        </div>
        <div className="-mx-4 sm:mx-0 h-2 bg-gray-100 border-b border-gray-200/70" />

        {/* Aviso si un visitante no verificado intenta dar like o comentar */}
        {avisoSoloVerificados && (
          <div className="mb-5 rounded-xl border border-stone-300 bg-stone-50 p-4 flex items-start gap-3">
            <ShieldCheck size={18} className="text-stone-700 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black uppercase text-gray-900">Exclusivo para perfiles verificados</p>
              <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                Solo artistas y estudios registrados en INK pueden dar like o comentar.
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Link to="/tattoo-artist-colombia/mi-perfil" className="text-[11px] font-bold uppercase tracking-wide text-stone-900 underline underline-offset-2">
                  Soy artista
                </Link>
                <span className="text-gray-300">·</span>
                <Link to="/tattoo-artist-colombia/estudio/mi-perfil" className="text-[11px] font-bold uppercase tracking-wide text-stone-900 underline underline-offset-2">
                  Soy estudio
                </Link>
              </div>
            </div>
            <button type="button" onClick={() => setAvisoSoloVerificados(false)} aria-label="Cerrar" className="text-gray-400 hover:text-gray-700 cursor-pointer">
              <X size={16} />
            </button>
          </div>
        )}

        {/* Listado exclusivo de publicaciones de este perfil */}
        {cargando ? (
          <div className="py-12 flex items-center justify-center gap-2 text-xs text-gray-400">
            <LoaderCircle size={15} className="animate-spin" /> Cargando publicaciones...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-7 text-center">
            <div className="w-11 h-11 rounded-full bg-white border border-gray-200 flex items-center justify-center mx-auto mb-3 text-gray-400">
              <MessageSquareText size={18} />
            </div>
            <p className="font-black text-sm text-gray-900">
              {esMiPerfil ? 'Aún no has publicado en Comunidad INK' : `${nombreVisible} aún no tiene publicaciones`}
            </p>
            <p className="text-xs text-gray-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
              {esMiPerfil
                ? 'Cuando compartas una novedad, guest spot o flash day en Comunidad INK, aparecerá aquí y en tu perfil público.'
                : 'Cuando este perfil comparta novedades, guest spots o avisos en Comunidad INK, los verás reflejados aquí.'}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {esMiPerfil ? (
                <Link
                  to="/tattoo-artist-colombia/novedades"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-white text-[11px] font-black uppercase tracking-widest hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: ACCENT }}
                >
                  <Flame size={13} /> Hacer mi primera publicación
                </Link>
              ) : (
                <Link
                  to={urlPerfil}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-300 bg-white text-gray-700 text-[11px] font-bold uppercase tracking-widest hover:border-gray-500 transition-colors"
                >
                  Volver al perfil
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="-mx-4 sm:mx-0 bg-gray-100 space-y-2 border-b border-gray-200/70">
              {items.map((post) => {
                const esMio = identidad && identidad.tipo === post.autor_tipo && Number(identidad.id) === Number(post.autor_id)
                const abierto = !!comentariosAbiertos[post.id]
                const listaCom = comentariosData[post.id] || []
                return (
                  <article key={post.id} className="bg-white">
                    <div className="px-4 sm:px-2 pt-3.5 pb-3">
                      <div className="flex items-center justify-between gap-2">
                        <Link to={urlPerfil} className="flex items-center gap-2.5 min-w-0 group">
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
                              <span className="uppercase font-bold">{post.autor_tipo === 'estudio' ? 'Estudio' : 'Artista'}</span>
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

                      {post.titulo && (
                        <h2 className="font-black text-sm text-gray-900 mt-3 leading-snug">{post.titulo}</h2>
                      )}
                      <p className="text-[13.5px] sm:text-sm text-gray-800 mt-2.5 leading-relaxed whitespace-pre-line">{post.contenido}</p>
                    </div>

                    {post.imagen_url && (
                      <div className="bg-gray-100 max-h-[460px] overflow-hidden">
                        <img src={cloudinaryLimit(post.imagen_url, 900)} alt={post.titulo || 'Publicación'} className="w-full h-full object-cover" loading="lazy" />
                      </div>
                    )}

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

                    {abierto && (
                      <div className="px-4 sm:px-2 pb-4 pt-2.5 border-t border-gray-100 bg-white">
                        {cargandoCom[post.id] ? (
                          <p className="text-[11px] text-gray-400 py-2">Cargando comentarios...</p>
                        ) : listaCom.length === 0 ? (
                          <p className="text-[11px] text-gray-400 py-1.5">Aún no hay comentarios en esta publicación.</p>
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
                  onClick={() => cargarPublicaciones({ cursor: nextCursor, append: true })}
                  className="px-5 py-2 rounded-full border border-gray-300 text-gray-600 text-xs font-bold uppercase tracking-widest hover:border-gray-500 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {cargandoMas ? 'Cargando...' : 'Cargar más'}
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-gray-200 pt-6 pb-20 md:pb-6 px-4 mt-8">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-gray-400 text-[12px] gap-3">
          <p className="text-[9.5px] sm:text-[12px] whitespace-nowrap">© {new Date().getFullYear()} Tattoo Artist Colombia — Todos los derechos reservados.</p>
          <span className="text-gray-300">Desarrollado por INKognito</span>
        </div>
      </footer>
    </div>
  )
}
