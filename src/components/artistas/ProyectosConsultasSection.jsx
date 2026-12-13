import { useCallback, useEffect, useRef, useState } from 'react'
import {
  MessageSquareText, Send, Image as ImageIcon, LoaderCircle, CalendarCheck,
  Sparkles, XCircle, ArrowLeft, CheckCircle2, Clock, RefreshCw, Phone,
} from 'lucide-react'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

const ESTADO_BADGE = {
  nuevo: { label: 'Nuevo', cls: 'bg-amber-100 text-amber-900 border-amber-200' },
  en_conversacion: { label: 'En conversación', cls: 'bg-blue-50 text-blue-800 border-blue-200' },
  valoracion_propuesta: { label: 'Valoración propuesta', cls: 'bg-purple-50 text-purple-800 border-purple-200' },
  valoracion_agendada: { label: 'Valoración agendada', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  propuesta_enviada: { label: 'Propuesta enviada', cls: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  confirmado: { label: 'Cita confirmada', cls: 'bg-emerald-100 text-emerald-900 border-emerald-200' },
  declinado: { label: 'Declinado', cls: 'bg-gray-100 text-gray-500 border-gray-200' },
}

export default function ProyectosConsultasSection({ token, artista, cloudName, uploadPreset, onUnreadChange }) {
  const [lista, setLista] = useState([])
  const [cargando, setCargando] = useState(true)
  const [filtro, setFiltro] = useState('todos')
  const [seleccionadoId, setSeleccionadoId] = useState(null)

  const [detalle, setDetalle] = useState(null)
  const [mensajes, setMensajes] = useState([])
  const [cargandoDetalle, setCargandoDetalle] = useState(false)

  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [subiendoImg, setSubiendoImg] = useState(false)

  // Acción activa: null | 'valoracion' | 'tatuaje' | 'declinar'
  const [accionActiva, setAccionActiva] = useState(null)
  const [propFecha, setPropFecha] = useState('')
  const [propHora, setPropHora] = useState('')
  const [propModalidad, setPropModalidad] = useState('presencial')
  const [propValorTotal, setPropValorTotal] = useState('')
  const [propAnticipo, setPropAnticipo] = useState('')
  const [propNota, setPropNota] = useState('')
  const [propTituloPieza, setPropTituloPieza] = useState('')
  const [propZonaFinal, setPropZonaFinal] = useState('')
  const [propTamanoFinal, setPropTamanoFinal] = useState('')
  const [propDuracionSesiones, setPropDuracionSesiones] = useState('')
  const [motivoDeclinar, setMotivoDeclinar] = useState('')
  const [guardandoAccion, setGuardandoAccion] = useState(false)
  const [feedbackAccion, setFeedbackAccion] = useState('')

  const finChatRef = useRef(null)

  const cargarLista = useCallback(async (silencioso = false) => {
    if (!token) return
    if (!silencioso) setCargando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-proyectos/artista?token=${encodeURIComponent(token)}`)
      if (res.ok) {
        const data = await res.json()
        const items = Array.isArray(data.items) ? data.items : (Array.isArray(data.proyectos) ? data.proyectos : [])
        setLista(items)
        const totalSinLeer = items.reduce((acc, p) => {
          const n = Number(p.sin_leer || 0)
          if (n > 0) return acc + n
          return acc + (p.estado === 'nuevo' && !p.leido_artista_at ? 1 : 0)
        }, 0)
        onUnreadChange?.(totalSinLeer)
      }
    } finally {
      if (!silencioso) setCargando(false)
    }
  }, [token])

  const cargarDetalle = useCallback(async (id, silencioso = false) => {
    if (!token || !id) return
    if (!silencioso) setCargandoDetalle(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-proyectos/artista/${id}?token=${encodeURIComponent(token)}`)
      if (res.ok) {
        const data = await res.json()
        setDetalle(data.proyecto)
        setMensajes(data.mensajes || [])
        if (!silencioso) cargarLista(true)
      }
    } finally {
      if (!silencioso) setCargandoDetalle(false)
    }
  }, [token])

  useEffect(() => {
    cargarLista(false)
  }, [cargarLista])

  useEffect(() => {
    if (seleccionadoId) {
      cargarDetalle(seleccionadoId, false)
      setAccionActiva(null)
      setFeedbackAccion('')
    } else {
      setDetalle(null)
      setMensajes([])
    }
  }, [seleccionadoId, cargarDetalle])

  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') {
        cargarLista(true)
        if (seleccionadoId) cargarDetalle(seleccionadoId, true)
      }
    }, 12000)
    return () => clearInterval(id)
  }, [cargarLista, cargarDetalle, seleccionadoId])

  useEffect(() => {
    finChatRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [mensajes.length])

  const abrirAccion = (tipo) => {
    setFeedbackAccion('')
    setAccionActiva((prev) => (prev === tipo ? null : tipo))
    if (tipo === 'valoracion') {
      setPropModalidad(detalle?.preferencia_contacto === 'videollamada' ? 'videollamada' : 'presencial')
      setPropAnticipo(
        artista?.valoracion_tipo === 'paga' && artista?.valoracion_precio
          ? String(artista.valoracion_precio)
          : '0'
      )
      setPropValorTotal('')
      setPropNota('')
    } else if (tipo === 'tatuaje') {
      setPropModalidad('presencial')
      setPropAnticipo(artista?.precio_agendar ? String(artista.precio_agendar) : '')
      setPropValorTotal('')
      setPropTituloPieza('')
      setPropZonaFinal(detalle?.zona_cuerpo || '')
      setPropTamanoFinal(detalle?.tamano_aprox || '')
      setPropDuracionSesiones('')
      setPropNota('')
    } else if (tipo === 'declinar') {
      setMotivoDeclinar('')
    }
  }

  const enviarMensaje = async (e, imagenUrl = null) => {
    if (e) e.preventDefault()
    if ((!texto.trim() && !imagenUrl) || enviando || !seleccionadoId) return
    setEnviando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-proyectos/artista/${seleccionadoId}/mensaje`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, texto: texto.trim() || null, imagen_url: imagenUrl }),
      })
      if (res.ok) {
        setTexto('')
        await cargarDetalle(seleccionadoId, true)
        await cargarLista(true)
      }
    } finally {
      setEnviando(false)
    }
  }

  const subirBocetoChat = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !cloudName || !uploadPreset) return
    setSubiendoImg(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('upload_preset', uploadPreset)
      fd.append('folder', 'inkognito/proyectos')
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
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

  const enviarPropuesta = async (e) => {
    e.preventDefault()
    if (!seleccionadoId || !accionActiva) return
    setGuardandoAccion(true)
    setFeedbackAccion('')
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-proyectos/artista/${seleccionadoId}/propuesta`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          tipo: accionActiva,
          fecha: propFecha || null,
          hora: propHora || null,
          modalidad: propModalidad,
          valor_total: propValorTotal ? Number(propValorTotal) : null,
          anticipo: propAnticipo !== '' ? Number(propAnticipo) : 0,
          nota: propNota.trim() || null,
          titulo_pieza: accionActiva === 'tatuaje' ? (propTituloPieza.trim() || null) : null,
          zona_final: accionActiva === 'tatuaje' ? (propZonaFinal.trim() || null) : null,
          tamano_final: accionActiva === 'tatuaje' ? (propTamanoFinal.trim() || null) : null,
          duracion_sesiones: accionActiva === 'tatuaje' ? (propDuracionSesiones.trim() || null) : null,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setFeedbackAccion(data.error || 'No se pudo enviar la propuesta.')
      } else {
        setAccionActiva(null)
        await cargarDetalle(seleccionadoId, true)
        await cargarLista(true)
      }
    } finally {
      setGuardandoAccion(false)
    }
  }

  const declinarProyecto = async (e) => {
    e.preventDefault()
    if (!seleccionadoId) return
    setGuardandoAccion(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-proyectos/artista/${seleccionadoId}/declinar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, motivo: motivoDeclinar.trim() || null }),
      })
      if (res.ok) {
        setAccionActiva(null)
        await cargarDetalle(seleccionadoId, true)
        await cargarLista(true)
      }
    } finally {
      setGuardandoAccion(false)
    }
  }

  const listaFiltrada = lista.filter((p) => {
    if (filtro === 'nuevos') return p.estado === 'nuevo'
    if (filtro === 'activos') return ['en_conversacion', 'valoracion_propuesta', 'propuesta_enviada'].includes(p.estado)
    if (filtro === 'confirmados') return ['confirmado', 'valoracion_agendada'].includes(p.estado)
    return true
  })

  // Vista de conversación abierta
  if (seleccionadoId && detalle) {
    const badge = ESTADO_BADGE[detalle.estado] || ESTADO_BADGE.nuevo
    const fotos = Array.isArray(detalle.fotos_urls) ? detalle.fotos_urls : []
    const digitosWa = detalle.cliente_whatsapp ? detalle.cliente_whatsapp.replace(/\D/g, '') : ''
    const estaConfirmado = detalle.estado === 'confirmado' || detalle.estado === 'valoracion_agendada'
    const saldoRestante = Number(propValorTotal || 0) > 0 && Number(propAnticipo || 0) >= 0
      ? Math.max(0, Number(propValorTotal) - Number(propAnticipo || 0))
      : null

    return (
      <div className="space-y-4 pb-24 lg:pb-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSeleccionadoId(null)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 hover:text-gray-900 cursor-pointer"
          >
            <ArrowLeft size={15} /> Volver a todos los proyectos
          </button>
          <span className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${badge.cls}`}>
            {badge.label}
          </span>
        </div>

        {/* Ficha del cliente e historia */}
        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-black text-gray-900">{detalle.cliente_nombre}</h3>
              {estaConfirmado ? (
                <p className="text-xs text-gray-500">{detalle.cliente_email}</p>
              ) : (
                <p className="text-[11px] text-gray-400">Contacto directo disponible al confirmar cita o valoración</p>
              )}
            </div>
            {digitosWa && estaConfirmado && (
              <a
                href={`https://wa.me/${digitosWa}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold hover:bg-emerald-100 transition-colors"
              >
                <Phone size={12} /> WhatsApp
              </a>
            )}
          </div>

          <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap bg-white border border-gray-200 rounded-xl p-3">
            {detalle.historia}
          </p>

          <div className="flex flex-wrap gap-2 text-[11px] text-gray-600">
            {detalle.zona_cuerpo && <span className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 font-medium">Zona: {detalle.zona_cuerpo}</span>}
            {detalle.tamano_aprox && <span className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 font-medium">Tamaño: {detalle.tamano_aprox}</span>}
            {detalle.preferencia_contacto && <span className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 font-medium">Prefiere: {detalle.preferencia_contacto}</span>}
            {detalle.primer_tatuaje && <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-bold">Primer tatuaje</span>}
          </div>

          {fotos.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {fotos.map((u, idx) => (
                <a key={u} href={u} target="_blank" rel="noreferrer" className="w-16 h-16 rounded-xl overflow-hidden border border-gray-200 block">
                  <img src={u} alt={`Referencia ${idx + 1}`} className="w-full h-full object-cover" />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Botonera de acciones del artista */}
        {detalle.estado !== 'declinado' && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => abrirAccion('valoracion')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                accionActiva === 'valoracion'
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50'
              }`}
            >
              <Sparkles size={14} /> Proponer valoración
            </button>
            <button
              type="button"
              onClick={() => abrirAccion('tatuaje')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                accionActiva === 'tatuaje'
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50'
              }`}
            >
              <CalendarCheck size={14} /> Enviar propuesta de tatuaje
            </button>
            <button
              type="button"
              onClick={() => abrirAccion('declinar')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                accionActiva === 'declinar'
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-white text-gray-500 border-gray-200 hover:text-red-600 hover:border-red-200'
              }`}
            >
              <XCircle size={14} /> Declinar con respeto
            </button>
          </div>
        )}

        {/* Formulario inline de propuesta */}
        {(accionActiva === 'valoracion' || accionActiva === 'tatuaje') && (
          <form onSubmit={enviarPropuesta} className="bg-zinc-900 text-white rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-amber-300">
                {accionActiva === 'valoracion' ? 'Proponer sesión de valoración' : 'Propuesta formal de tatuaje'}
              </p>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                {accionActiva === 'valoracion'
                  ? 'Define cuándo y cómo se verán para hablar del diseño antes de tatuar.'
                  : 'Envía el resumen claro de la pieza, tiempos y condiciones para que el cliente confirme su cita.'}
              </p>
            </div>

            {accionActiva === 'tatuaje' && (
              <div className="space-y-2.5 pt-1">
                <div>
                  <label className="text-[11px] text-zinc-300 block mb-1">Concepto / título de la pieza *</label>
                  <input
                    type="text"
                    required
                    value={propTituloPieza}
                    onChange={(e) => setPropTituloPieza(e.target.value)}
                    placeholder="Ej: Composición botánica con sombras en blackwork"
                    className="w-full bg-zinc-800 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-500"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-[11px] text-zinc-300 block mb-1">Zona final</label>
                    <input
                      type="text"
                      value={propZonaFinal}
                      onChange={(e) => setPropZonaFinal(e.target.value)}
                      placeholder="Ej: Antebrazo interno"
                      className="w-full bg-zinc-800 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-zinc-300 block mb-1">Tamaño acordado</label>
                    <input
                      type="text"
                      value={propTamanoFinal}
                      onChange={(e) => setPropTamanoFinal(e.target.value)}
                      placeholder="Ej: 18 cm"
                      className="w-full bg-zinc-800 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-zinc-300 block mb-1">Sesiones / duración</label>
                    <input
                      type="text"
                      value={propDuracionSesiones}
                      onChange={(e) => setPropDuracionSesiones(e.target.value)}
                      placeholder="Ej: 1 sesión · 4 h aprox."
                      className="w-full bg-zinc-800 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-500"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="text-[11px] text-zinc-300 block mb-1">Fecha</label>
                <input
                  type="date"
                  value={propFecha}
                  onChange={(e) => setPropFecha(e.target.value)}
                  className="w-full bg-zinc-800 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-zinc-300 block mb-1">Hora</label>
                <input
                  type="time"
                  value={propHora}
                  onChange={(e) => setPropHora(e.target.value)}
                  className="w-full bg-zinc-800 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-zinc-300 block mb-1">Modalidad</label>
                <select
                  value={propModalidad}
                  onChange={(e) => setPropModalidad(e.target.value)}
                  className="w-full bg-zinc-800 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="presencial">Presencial en estudio</option>
                  {accionActiva === 'valoracion' && <option value="videollamada">Videollamada</option>}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {accionActiva === 'tatuaje' && (
                <div>
                  <label className="text-[11px] text-zinc-300 block mb-1">Valor total estimado (COP)</label>
                  <input
                    type="number"
                    min="0"
                    value={propValorTotal}
                    onChange={(e) => setPropValorTotal(e.target.value)}
                    placeholder="Ej: 450000"
                    className="w-full bg-zinc-800 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              )}
              <div>
                <label className="text-[11px] text-zinc-300 block mb-1">
                  {accionActiva === 'valoracion' ? 'Costo de valoración (0 = gratuita)' : 'Anticipo por Mercado Pago (COP)'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={propAnticipo}
                  onChange={(e) => setPropAnticipo(e.target.value)}
                  placeholder="0"
                  className="w-full bg-zinc-800 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            {accionActiva === 'tatuaje' && saldoRestante !== null && (
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs">
                <span className="text-zinc-400">Saldo restante el día de la sesión:</span>
                <span className="font-black text-emerald-300">${saldoRestante.toLocaleString('es-CO')} COP</span>
              </div>
            )}

            <div>
              <label className="text-[11px] text-zinc-300 block mb-1">
                {accionActiva === 'tatuaje' ? 'Condiciones y detalles del diseño (opcional)' : `Nota para ${detalle.cliente_nombre} (opcional)`}
              </label>
              <textarea
                rows={2}
                value={propNota}
                onChange={(e) => setPropNota(e.target.value)}
                placeholder={accionActiva === 'tatuaje'
                  ? 'Ej: Incluye diseño personalizado a medida; el día de la cita ajustamos últimos detalles del stencil juntos.'
                  : 'Ej: Revisamos tu idea en persona, tomamos medidas y definimos la composición final.'}
                className="w-full bg-zinc-800 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            {feedbackAccion && <p className="text-xs text-amber-300">{feedbackAccion}</p>}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAccionActiva(null)}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoAccion}
                className="px-4 py-2 rounded-xl bg-white text-zinc-950 hover:bg-zinc-100 text-xs font-black cursor-pointer disabled:opacity-60"
              >
                {guardandoAccion ? 'Enviando...' : 'Enviar propuesta al cliente'}
              </button>
            </div>
          </form>
        )}

        {/* Formulario inline de declinar */}
        {accionActiva === 'declinar' && (
          <form onSubmit={declinarProyecto} className="bg-red-50 border border-red-200 rounded-2xl p-4 space-y-3">
            <p className="text-xs font-bold text-red-900">
              Declinar proyecto con respeto
            </p>
            <textarea
              rows={2}
              value={motivoDeclinar}
              onChange={(e) => setMotivoDeclinar(e.target.value)}
              placeholder="Mensaje opcional para el cliente (ej: Gracias por compartir tu historia, este estilo no hace parte de mi especialidad actual...)"
              className="w-full bg-white border border-red-200 rounded-xl px-3 py-2 text-xs text-gray-900"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAccionActiva(null)}
                className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoAccion}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {guardandoAccion ? 'Cerrando...' : 'Confirmar cierre'}
              </button>
            </div>
          </form>
        )}

        {/* Chat */}
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden flex flex-col">
          <div className="p-4 space-y-3 max-h-[420px] overflow-y-auto">
            {cargandoDetalle ? (
              <div className="py-10 flex justify-center">
                <LoaderCircle size={20} className="animate-spin text-gray-400" />
              </div>
            ) : (
              mensajes.map((m) => {
                if (m.remitente === 'sistema') {
                  return (
                    <div key={m.id} className="flex justify-center">
                      <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-500 text-[11px] font-medium text-center">
                        {m.texto}
                      </span>
                    </div>
                  )
                }
                const esArtista = m.remitente === 'artista'
                return (
                  <div key={m.id} className={`flex ${esArtista ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        esArtista
                          ? 'bg-gray-900 text-white rounded-br-sm'
                          : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                      }`}
                    >
                      {m.imagen_url && (
                        <a href={m.imagen_url} target="_blank" rel="noreferrer" className="block mb-2">
                          <img src={m.imagen_url} alt="Boceto o referencia" className="rounded-xl max-h-56 object-cover" />
                        </a>
                      )}
                      {m.texto && <p className="whitespace-pre-wrap">{m.texto}</p>}
                      <p className="text-[10px] mt-1 text-gray-400 text-right">
                        {new Date(m.created_at).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                )
              })
            )}
            <div ref={finChatRef} />
          </div>

          {detalle.estado !== 'declinado' && (
            <form onSubmit={enviarMensaje} className="p-3 border-t border-gray-100 bg-gray-50 flex items-center gap-2">
              <label className="w-9 h-9 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 flex items-center justify-center text-gray-600 cursor-pointer flex-shrink-0" title="Enviar boceto o imagen">
                {subiendoImg ? <LoaderCircle size={16} className="animate-spin" /> : <ImageIcon size={16} />}
                <input
                  type="file"
                  accept="image/*"
                  onChange={subirBocetoChat}
                  disabled={subiendoImg}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder={`Responde a ${detalle.cliente_nombre}...`}
                className="flex-1 bg-white border border-gray-200 rounded-xl px-3.5 py-2 text-sm text-gray-900 focus:outline-none focus:border-gray-700"
              />
              <button
                type="submit"
                disabled={enviando || !texto.trim()}
                className="w-9 h-9 rounded-xl bg-gray-900 hover:bg-black text-white flex items-center justify-center flex-shrink-0 disabled:opacity-40 cursor-pointer"
              >
                {enviando ? <LoaderCircle size={15} className="animate-spin" /> : <Send size={15} />}
              </button>
            </form>
          )}
        </div>
      </div>
    )
  }

  // Vista de bandeja de proyectos
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
            Consulta previa y proyectos de autor
          </p>
          <h2 className="text-lg font-black text-gray-900 mt-0.5">
            Proyectos y consultas
          </h2>
          <p className="text-xs text-gray-500 mt-1 max-w-xl leading-relaxed">
            Aquí llegan las historias de clientes que quieren conversar contigo antes de reservar. Puedes escuchar su idea, enviar bocetos, proponer una sesión de valoración o mandar una propuesta con anticipo.
          </p>
        </div>
        <button
          type="button"
          onClick={() => cargarLista(false)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 cursor-pointer"
        >
          <RefreshCw size={13} /> Actualizar
        </button>
      </div>

      {!artista?.acepta_consulta_previa && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
          <strong>Aún no tienes activada la consulta previa.</strong> Si quieres que los clientes vean el botón <em>"Contar mi idea"</em> en tu perfil público, actívalo en <strong>Parámetros de servicio</strong>.
        </div>
      )}

      {/* Filtros */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'todos', label: `Todos (${lista.length})` },
          { id: 'nuevos', label: `Nuevos (${lista.filter((p) => p.estado === 'nuevo').length})` },
          { id: 'activos', label: 'En conversación' },
          { id: 'confirmados', label: 'Confirmados' },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFiltro(f.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              filtro === f.id
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Lista */}
      {cargando ? (
        <div className="py-12 flex justify-center">
          <LoaderCircle size={22} className="animate-spin text-gray-400" />
        </div>
      ) : listaFiltrada.length === 0 ? (
        <div className="py-12 px-4 text-center border border-dashed border-gray-300 rounded-2xl bg-gray-50/70">
          <MessageSquareText size={28} className="mx-auto text-gray-300 mb-2" />
          <p className="text-sm font-bold text-gray-700">Aún no tienes consultas en esta vista</p>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            Cuando un cliente te cuente su idea desde tu perfil, aparecerá aquí y te llegará un aviso por correo.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-200 border border-gray-200 rounded-2xl overflow-hidden bg-white">
          {listaFiltrada.map((p) => {
            const badge = ESTADO_BADGE[p.estado] || ESTADO_BADGE.nuevo
            const sinLeer = Number(p.sin_leer || 0)
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSeleccionadoId(p.id)}
                className="w-full text-left p-4 hover:bg-gray-50 transition-colors flex items-start justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-black text-gray-900 truncate">{p.cliente_nombre}</p>
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${badge.cls}`}>
                      {badge.label}
                    </span>
                    {sinLeer > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-gray-900 text-white text-[10px] font-black">
                        {sinLeer} nuevo{sinLeer > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2 leading-relaxed">
                    {p.ultimo_mensaje || p.historia}
                  </p>
                  <div className="mt-1.5 flex items-center gap-3 text-[11px] text-gray-400">
                    {p.zona_cuerpo && <span>{p.zona_cuerpo}</span>}
                    <span className="inline-flex items-center gap-1">
                      <Clock size={11} />
                      {new Date(p.updated_at).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-bold text-gray-400 self-center flex-shrink-0">Abrir →</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
