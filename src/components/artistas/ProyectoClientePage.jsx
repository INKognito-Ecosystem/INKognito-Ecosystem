import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import {
  ArrowLeft, Send, Image as ImageIcon, LoaderCircle, CalendarCheck,
  CheckCircle2, FileText, HeartHandshake, ChevronDown, ChevronUp, Sparkles, Clock, XCircle, ClipboardCheck, X,
} from 'lucide-react'
import NavbarArtistas from './NavbarArtistas'
import { cloudinaryFill } from '../../lib/cloudinary'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const MP_BLUE = '#3483FA'

const ESTADO_META = {
  nuevo: { label: 'Esperando respuesta del artista', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  en_conversacion: { label: 'En conversación', cls: 'bg-blue-50 text-blue-800 border-blue-200' },
  valoracion_propuesta: { label: 'Propuesta de valoración recibida', cls: 'bg-purple-50 text-purple-800 border-purple-200' },
  valoracion_agendada: { label: 'Valoración confirmada', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  propuesta_enviada: { label: 'Propuesta de tatuaje recibida', cls: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  confirmado: { label: 'Cita confirmada', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  declinado: { label: 'Proyecto cerrado', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
}

export function meta() {
  return [{ title: 'Tu proyecto de tatuaje | Tattoo Artist Colombia' }]
}

export default function ProyectoClientePage() {
  const { token } = useParams()
  const [searchParams] = useSearchParams()
  const pagoStatus = searchParams.get('pago')

  const [proyecto, setProyecto] = useState(null)
  const [mensajes, setMensajes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [verIdea, setVerIdea] = useState(false)
  const [mostrarPreparacion, setMostrarPreparacion] = useState(false)
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [subiendoImg, setSubiendoImg] = useState(false)
  const [uploadConfig, setUploadConfig] = useState(null)
  const [pagando, setPagando] = useState(false)
  const [accionMsg, setAccionMsg] = useState('')

  const finChatRef = useRef(null)

  const cargarProyecto = useCallback(async (silencioso = false) => {
    if (!token) return
    if (!silencioso) setCargando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-proyectos/cliente/${encodeURIComponent(token)}`)
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'No encontramos este proyecto.')
      } else {
        setProyecto(data.proyecto)
        setMensajes(data.mensajes || [])
        setError('')
      }
    } catch {
      if (!silencioso) setError('No pudimos conectar con el servidor.')
    } finally {
      if (!silencioso) setCargando(false)
    }
  }, [token])

  useEffect(() => {
    cargarProyecto(false)
    fetch(`${PANEL_URL}/api/upload-config`)
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => { if (cfg?.cloud_name) setUploadConfig(cfg) })
      .catch(() => {})
  }, [cargarProyecto])

  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') cargarProyecto(true)
    }, 12000)
    return () => clearInterval(id)
  }, [cargarProyecto])

  useEffect(() => {
    finChatRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [mensajes.length])

  const enviarMensaje = async (e, imagenUrl = null) => {
    if (e) e.preventDefault()
    if ((!texto.trim() && !imagenUrl) || enviando) return
    setEnviando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-proyectos/cliente/${encodeURIComponent(token)}/mensaje`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto: texto.trim() || null, imagen_url: imagenUrl }),
      })
      if (res.ok) {
        setTexto('')
        await cargarProyecto(true)
      }
    } finally {
      setEnviando(false)
    }
  }

  const subirImagenChat = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !uploadConfig?.cloud_name) return
    setSubiendoImg(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('upload_preset', uploadConfig.upload_preset)
      fd.append('folder', 'inkognito/proyectos')
      const res = await fetch(`https://api.cloudinary.com/v1_1/${uploadConfig.cloud_name}/image/upload`, {
        method: 'POST',
        body: fd,
      })
      const data = await res.json()
      if (res.ok && data.secure_url) {
        await enviarMensaje(null, data.secure_url)
      }
    } finally {
      setSubiendoImg(false)
      e.target.value = ''
    }
  }

  const aceptarPropuesta = async () => {
    setPagando(true)
    setAccionMsg('')
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-proyectos/cliente/${encodeURIComponent(token)}/pagar-propuesta`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
      const data = await res.json()
      if (!res.ok) {
        setAccionMsg(data.error || 'No pudimos procesar la confirmación.')
        setPagando(false)
        return
      }
      if (data.init_point) {
        window.location.href = data.init_point
        return
      }
      if (data.confirmado_gratis) {
        setAccionMsg('¡Listo! Tu sesión de valoración quedó confirmada.')
        await cargarProyecto(true)
      }
    } catch {
      setAccionMsg('Error de conexión. Intenta de nuevo.')
    } finally {
      setPagando(false)
    }
  }

  if (cargando) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <NavbarArtistas />
        <div className="flex-1 flex items-center justify-center pt-20">
          <LoaderCircle size={24} className="animate-spin text-gray-400" />
        </div>
      </div>
    )
  }

  if (error || !proyecto) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <NavbarArtistas />
        <div className="flex-1 flex flex-col items-center justify-center px-6 pt-20 text-center">
          <XCircle size={36} className="text-gray-300 mb-3" />
          <h1 className="text-base font-black text-gray-900">Enlace no encontrado</h1>
          <p className="text-sm text-gray-500 mt-1 max-w-sm">{error || 'Este proyecto ya no está disponible.'}</p>
          <Link to="/tattoo-artist-colombia" className="mt-5 px-4 py-2 rounded-xl bg-gray-900 text-white text-xs font-bold">
            Volver a Tattoo Artist Colombia
          </Link>
        </div>
      </div>
    )
  }

  const estadoInfo = ESTADO_META[proyecto.estado] || ESTADO_META.nuevo
  const tienePropuestaActiva = proyecto.estado === 'valoracion_propuesta' || proyecto.estado === 'propuesta_enviada'
  const estaConfirmado = proyecto.estado === 'confirmado' || proyecto.estado === 'valoracion_agendada'
  const estaDeclinado = proyecto.estado === 'declinado'
  const fotosIniciales = Array.isArray(proyecto.fotos_urls) ? proyecto.fotos_urls : []
  const montoPagar = Number(proyecto.propuesta_anticipo || 0)

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <NavbarArtistas />

      <div className="max-w-2xl w-full mx-auto px-3 sm:px-4 pt-20 pb-24 md:pb-8 flex-1 flex flex-col">
        {/* Cabecera con artista */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {proyecto.artista_foto ? (
                <img
                  src={cloudinaryFill(proyecto.artista_foto, 96, 96)}
                  alt={proyecto.artista_nombre}
                  className="w-11 h-11 rounded-full object-cover border border-gray-200 flex-shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-gray-900 text-white font-black text-sm flex items-center justify-center flex-shrink-0">
                  {proyecto.artista_nombre?.charAt(0) || 'A'}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Chat privado de proyecto
                </p>
                <h1 className="text-sm sm:text-base font-black text-gray-900 truncate">
                  {proyecto.artista_nombre}
                </h1>
                {proyecto.artista_municipio && (
                  <p className="text-xs text-gray-500 truncate">{proyecto.artista_municipio}</p>
                )}
              </div>
            </div>
            <Link
              to={`/artista/${proyecto.artista_id}`}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 flex-shrink-0 transition-colors"
            >
              <ArrowLeft size={13} /> Perfil
            </Link>
          </div>

          <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${estadoInfo.cls}`}>
              <Clock size={12} />
              {estadoInfo.label}
            </span>
            <button
              type="button"
              onClick={() => setVerIdea((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-bold text-gray-600 hover:text-gray-900 cursor-pointer"
            >
              Tu idea inicial {verIdea ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>

          {verIdea && (
            <div className="mt-3 p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700 space-y-2">
              <p className="whitespace-pre-wrap leading-relaxed">{proyecto.historia}</p>
              <div className="flex flex-wrap gap-2 text-[11px] text-gray-500">
                {proyecto.zona_cuerpo && <span className="px-2 py-0.5 rounded-md bg-white border border-gray-200">Zona: {proyecto.zona_cuerpo}</span>}
                {proyecto.tamano_aprox && <span className="px-2 py-0.5 rounded-md bg-white border border-gray-200">Tamaño: {proyecto.tamano_aprox}</span>}
                {proyecto.primer_tatuaje && <span className="px-2 py-0.5 rounded-md bg-white border border-gray-200">Primer tatuaje</span>}
              </div>
              {fotosIniciales.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {fotosIniciales.map((u, idx) => (
                    <a key={u} href={u} target="_blank" rel="noreferrer" className="w-16 h-16 rounded-lg overflow-hidden border border-gray-200 block">
                      <img src={u} alt={`Referencia ${idx + 1}`} className="w-full h-full object-cover" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Avisos de retorno de Mercado Pago */}
        {pagoStatus === 'ok' && (
          <div className="mt-3 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2.5">
            <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0" />
            <span>¡Pago recibido! En unos segundos tu cita quedará confirmada automáticamente.</span>
          </div>
        )}
        {pagoStatus === 'fallo' && (
          <div className="mt-3 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            El pago no se completó. Puedes volver a intentarlo desde la tarjeta de propuesta cuando estés listo.
          </div>
        )}

        {/* Tarjeta destacada de propuesta */}
        {tienePropuestaActiva && (() => {
          const det = (proyecto.propuesta_detalles && typeof proyecto.propuesta_detalles === 'object') ? proyecto.propuesta_detalles : {}
          const esTatuaje = proyecto.estado === 'propuesta_enviada'
          const saldoRestante = esTatuaje && Number(proyecto.propuesta_valor_total || 0) > 0
            ? Math.max(0, Number(proyecto.propuesta_valor_total) - montoPagar)
            : null
          return (
          <div className="mt-3 rounded-2xl bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-950 text-white p-4 sm:p-5 shadow-lg border border-white/10">
            <div className="flex items-center gap-2 text-amber-300 text-[10px] font-black uppercase tracking-widest">
              <Sparkles size={13} />
              {proyecto.estado === 'valoracion_propuesta' ? 'Propuesta de sesión de valoración' : 'Propuesta formal de tatuaje'}
            </div>
            <h2 className="text-base font-black mt-1">
              {esTatuaje && det.titulo_pieza ? det.titulo_pieza : `${proyecto.artista_nombre} te envió una propuesta`}
            </h2>

            {esTatuaje && (det.zona_final || det.tamano_final || det.duracion_sesiones) && (
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
                {det.zona_final && (
                  <span className="px-2.5 py-1 rounded-lg bg-white/10 text-zinc-200 font-medium">
                    Zona: {det.zona_final}
                  </span>
                )}
                {det.tamano_final && (
                  <span className="px-2.5 py-1 rounded-lg bg-white/10 text-zinc-200 font-medium">
                    Tamaño: {det.tamano_final}
                  </span>
                )}
                {det.duracion_sesiones && (
                  <span className="px-2.5 py-1 rounded-lg bg-white/10 text-zinc-200 font-medium">
                    {det.duracion_sesiones}
                  </span>
                )}
              </div>
            )}

            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
              {proyecto.propuesta_fecha && (
                <div className="p-2.5 rounded-xl bg-white/10">
                  <p className="text-[10px] text-zinc-400">Fecha</p>
                  <p className="font-bold mt-0.5">{proyecto.propuesta_fecha}</p>
                </div>
              )}
              {proyecto.propuesta_hora && (
                <div className="p-2.5 rounded-xl bg-white/10">
                  <p className="text-[10px] text-zinc-400">Hora</p>
                  <p className="font-bold mt-0.5">{proyecto.propuesta_hora}</p>
                </div>
              )}
              {proyecto.propuesta_modalidad && (
                <div className="p-2.5 rounded-xl bg-white/10">
                  <p className="text-[10px] text-zinc-400">Modalidad</p>
                  <p className="font-bold mt-0.5 capitalize">{proyecto.propuesta_modalidad}</p>
                </div>
              )}
              {proyecto.propuesta_valor_total > 0 && (
                <div className="p-2.5 rounded-xl bg-white/10">
                  <p className="text-[10px] text-zinc-400">Valor total estimado</p>
                  <p className="font-bold mt-0.5">${Number(proyecto.propuesta_valor_total).toLocaleString('es-CO')}</p>
                </div>
              )}
            </div>

            {saldoRestante !== null && (
              <div className="mt-2.5 flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs">
                <span className="text-zinc-300">Saldo restante el día de la sesión:</span>
                <span className="font-black text-emerald-300">${saldoRestante.toLocaleString('es-CO')}</span>
              </div>
            )}

            {proyecto.propuesta_nota && (
              <p className="mt-3 text-xs text-zinc-200 bg-black/30 rounded-xl p-3 leading-relaxed">
                {proyecto.propuesta_nota}
              </p>
            )}

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">
                  {montoPagar > 0 ? 'Anticipo para confirmar' : 'Costo'}
                </p>
                <p className="text-lg font-black">
                  {montoPagar > 0 ? `$${montoPagar.toLocaleString('es-CO')}` : 'Gratuita'}
                </p>
              </div>
              <button
                type="button"
                disabled={pagando}
                onClick={aceptarPropuesta}
                style={montoPagar > 0 ? { backgroundColor: MP_BLUE } : undefined}
                className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60 ${
                  montoPagar > 0 ? 'text-white hover:opacity-95' : 'bg-white text-zinc-950 hover:bg-zinc-100'
                }`}
              >
                {pagando ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <CalendarCheck size={15} />
                )}
                {montoPagar > 0 ? 'Aceptar y pagar con Mercado Pago' : 'Confirmar asistencia'}
              </button>
            </div>

            {accionMsg && (
              <p className="mt-2.5 text-xs text-amber-300 font-medium">{accionMsg}</p>
            )}
          </div>
          )
        })()}

        {/* Banner confirmado: si es valoración solo muestra resumen; si es cita de tatuaje muestra consentimiento, preparación previa y enlace post-tatuaje */}
        {estaConfirmado && (
          <div className="mt-3 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 size={20} className="text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-black text-emerald-950">
                  {proyecto.estado === 'valoracion_agendada' ? '¡Tu sesión de valoración está confirmada!' : '¡Tu cita de tatuaje está confirmada!'}
                </p>
                <p className="text-xs text-emerald-800 mt-0.5">
                  {proyecto.propuesta_fecha ? `${proyecto.propuesta_fecha}` : ''}
                  {proyecto.propuesta_hora ? ` · ${proyecto.propuesta_hora}` : ''}
                  {proyecto.propuesta_modalidad ? ` · ${proyecto.propuesta_modalidad}` : ''}
                </p>
              </div>
            </div>
            {proyecto.estado === 'confirmado' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Link
                    to={`/tattoo-artist-colombia/consentimiento/artista/${proyecto.artista_id}`}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-emerald-200 text-xs font-bold text-emerald-900 hover:bg-emerald-100/60 transition-colors"
                  >
                    <FileText size={14} /> Firmar consentimiento informado
                  </Link>
                  <button
                    type="button"
                    onClick={() => setMostrarPreparacion(true)}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-emerald-200 text-xs font-bold text-emerald-900 hover:bg-emerald-100/60 transition-colors cursor-pointer"
                  >
                    <ClipboardCheck size={14} /> Cómo prepararte antes de tu sesión
                  </button>
                </div>
                <p className="text-[11px] text-emerald-900/80 pt-1 border-t border-emerald-200/70 flex flex-wrap items-center justify-between gap-2">
                  <span>¿Ya terminaste tu tatuaje?</span>
                  <Link
                    to={`/tattoo-artist-colombia/cuidados/artista/${proyecto.artista_id}`}
                    className="inline-flex items-center gap-1 font-bold text-emerald-900 underline underline-offset-2 hover:text-emerald-950"
                  >
                    <HeartHandshake size={12} /> Guía de cuidados post-tatuaje →
                  </Link>
                </p>
              </>
            )}
          </div>
        )}

        {/* Hilo de mensajes */}
        <div className="mt-3 flex-1 bg-white border border-gray-200 rounded-2xl flex flex-col overflow-hidden min-h-[340px]">
          <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[55vh]">
            {mensajes.map((m) => {
              if (m.remitente === 'sistema') {
                return (
                  <div key={m.id} className="flex justify-center">
                    <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-500 text-[11px] font-medium text-center">
                      {m.texto}
                    </span>
                  </div>
                )
              }
              const esCliente = m.remitente === 'cliente'
              return (
                <div key={m.id} className={`flex ${esCliente ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      esCliente
                        ? 'bg-gray-900 text-white rounded-br-sm'
                        : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                    }`}
                  >
                    {m.imagen_url && (
                      <a href={m.imagen_url} target="_blank" rel="noreferrer" className="block mb-2">
                        <img src={m.imagen_url} alt="Adjunto" className="rounded-xl max-h-56 object-cover" />
                      </a>
                    )}
                    {m.texto && <p className="whitespace-pre-wrap">{m.texto}</p>}
                    <p className={`text-[10px] mt-1 ${esCliente ? 'text-gray-400 text-right' : 'text-gray-400'}`}>
                      {new Date(m.created_at).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              )
            })}
            <div ref={finChatRef} />
          </div>

          {/* Barra de envío */}
          {!estaDeclinado ? (
            <form onSubmit={enviarMensaje} className="p-3 border-t border-gray-100 bg-gray-50 flex items-center gap-2">
              <label className="w-9 h-9 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 flex items-center justify-center text-gray-600 cursor-pointer flex-shrink-0">
                {subiendoImg ? <LoaderCircle size={16} className="animate-spin" /> : <ImageIcon size={16} />}
                <input
                  type="file"
                  accept="image/*"
                  onChange={subirImagenChat}
                  disabled={subiendoImg}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder={`Escríbele a ${proyecto.artista_nombre}...`}
                className="flex-1 bg-white border border-gray-200 rounded-xl px-3.5 py-2 text-sm text-gray-900 focus:outline-none focus:border-gray-700"
              />
              <button
                type="submit"
                disabled={enviando || !texto.trim()}
                className="w-9 h-9 rounded-xl bg-gray-900 hover:bg-black text-white flex items-center justify-center flex-shrink-0 disabled:opacity-40 cursor-pointer transition-colors"
                aria-label="Enviar mensaje"
              >
                {enviando ? <LoaderCircle size={15} className="animate-spin" /> : <Send size={15} />}
              </button>
            </form>
          ) : (
            <div className="p-3 border-t border-gray-100 bg-gray-50 text-center text-xs text-gray-500">
              Esta conversación ha sido cerrada por el artista.
            </div>
          )}
        </div>
      </div>

      {/* Modal de preparación previa a la sesión de tatuaje */}
      {mostrarPreparacion && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setMostrarPreparacion(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-gray-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Antes de tatuarte
                </p>
                <h3 className="text-base font-black text-gray-900">
                  Cómo prepararte para tu sesión
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMostrarPreparacion(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 cursor-pointer"
                aria-label="Cerrar"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs text-gray-700 leading-relaxed">
              {[
                { titulo: 'Descansa bien la noche anterior', desc: 'Dormir al menos 7–8 horas ayuda a que tu cuerpo tolere mucho mejor la sesión.' },
                { titulo: 'Come bien antes de llegar', desc: 'Nunca llegues en ayunas; una comida completa evita mareos o bajones de azúcar.' },
                { titulo: 'Evita alcohol y anticoagulantes 24 h antes', desc: 'El alcohol, bebidas energizantes o aspirina aumentan el sangrado y dificultan que la tinta fije bien.' },
                { titulo: 'Hidrata tu piel y toma agua', desc: 'Mantén la zona limpia e hidratada los días previos, pero el día de la cita llega con la piel sin cremas ni aceites.' },
                { titulo: 'No expongas la zona al sol fuerte', desc: 'La piel quemada o irritada por el sol no se puede tatuar con seguridad.' },
                { titulo: 'Lleva ropa cómoda', desc: 'Usa prendas holgadas que permitan acceder fácilmente a la zona del tatuaje y que no te importe si se manchan un poco.' },
              ].map((item) => (
                <div key={item.titulo} className="flex items-start gap-2.5">
                  <CheckCircle2 size={15} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-gray-900">{item.titulo}</p>
                    <p className="text-gray-600 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setMostrarPreparacion(false)}
                className="w-full mt-2 py-2.5 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-xs cursor-pointer transition-colors"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
