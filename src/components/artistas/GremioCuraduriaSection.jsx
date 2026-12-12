import { useEffect, useState, useCallback } from 'react'
import {
  ShieldCheck, UserCheck, Copy, Check, ExternalLink, LoaderCircle,
  Users, Award, XCircle, CheckCircle2, Clock, Sparkles, ArrowUpRight,
} from 'lucide-react'
import { FaWhatsapp, FaInstagram, FaFacebook } from 'react-icons/fa'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

const MOTIVOS_RECHAZO = [
  'Fotos no verificables o posiblemente no propias',
  'Nivel técnico o evidencia de bioseguridad insuficiente',
  'Perfil incompleto o sin red social verificable',
]

export function GremioAvalesSection({ token }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [generando, setGenerando] = useState(false)
  const [solicitandoAscenso, setSolicitandoAscenso] = useState(false)
  const [ascensoNota, setAscensoNota] = useState('')
  const [ascensoMsg, setAscensoMsg] = useState(null)
  const [error, setError] = useState(null)
  const [copiadoId, setCopiadoId] = useState(null)

  const cargar = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-gremio/resumen?token=${encodeURIComponent(token)}`)
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'No se pudo cargar tu estatus en INK.')
      setData(json)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    cargar()
  }, [cargar])

  const generarAval = async () => {
    setGenerando(true)
    setError(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-gremio/generar-aval`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'No se pudo generar el aval.')
      await cargar()
    } catch (e) {
      setError(e.message)
    } finally {
      setGenerando(false)
    }
  }

  const solicitarAscenso = async (e) => {
    e.preventDefault()
    setSolicitandoAscenso(true)
    setError(null)
    setAscensoMsg(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-gremio/solicitar-ascenso`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, nota: ascensoNota }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'No se pudo enviar tu solicitud de ascenso.')
      setAscensoMsg('Solicitud enviada a la Mesa de Curadores del Gremio INK. Te avisaremos por correo al completarse los 2 votos.')
      setAscensoNota('')
      await cargar()
    } catch (e) {
      setError(e.message)
    } finally {
      setSolicitandoAscenso(false)
    }
  }

  const copiar = async (id, texto) => {
    try {
      await navigator.clipboard.writeText(texto)
      setCopiadoId(id)
      setTimeout(() => setCopiadoId(null), 2000)
    } catch {}
  }

  if (loading) {
    return (
      <div className="py-12 text-center text-xs text-gray-500 flex items-center justify-center gap-2">
        <LoaderCircle size={15} className="animate-spin" /> Cargando información del gremio…
      </div>
    )
  }

  if (!data) {
    return (
      <div className="py-10 text-center text-xs text-red-600">
        {error || 'No pudimos cargar tu información del gremio.'}
      </div>
    )
  }

  const esAprobado = data.estado_revision === 'aprobado'
  const esAprendiz = data.nivel_experiencia === 'aprendiz'

  return (
    <div className="w-full space-y-8 pb-6">
      {/* ── BLOQUE 1: CABECERA ABIERTA DE PERTENENCIA Y RESPALDO ── */}
      <section className="pb-6 border-b border-gray-200 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gray-400">
              Comunidad de Tatuadores · Colombia
            </p>
            {/* En móvil el título ya aparece junto al botón de secciones arriba; solo se muestra h2 en escritorio para evitar redundancia */}
            <h2 className="hidden lg:block text-2xl md:text-3xl font-black tracking-tight text-gray-900 mt-1">
              Gremio Tattoo Artist Colombia
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed mt-1.5 lg:mt-2">
              {esAprobado
                ? esAprendiz
                  ? 'Haces parte del directorio curado por el gremio como Aprendiz en formación. Tu trabajo y buenas prácticas te respaldan ante los clientes, y desde aquí podrás solicitar tu ascenso a Tatuador Profesional cuando estés listo.'
                  : 'Haces parte del directorio curado por el gremio del tatuaje en Colombia. Tu perfil está activo, respaldado y cuentas con la confianza del gremio para avalar colegas o aprendices serios.'
                : data.estado_revision === 'rechazado'
                  ? 'Tu solicitud no fue aprobada en esta ocasión por la Mesa del Gremio. Puedes mejorar tus fotos o reforzar bases y volver a intentarlo.'
                  : 'Tu perfil está siendo validado por la Mesa de Curadores del Gremio. Apenas reciba 2 votos de aprobación quedará visible públicamente y te avisaremos por correo.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className={`px-3 py-1.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 ${
              esAprobado
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : data.estado_revision === 'rechazado'
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}>
              <span className={`w-2 h-2 rounded-full ${esAprobado ? 'bg-emerald-500' : data.estado_revision === 'rechazado' ? 'bg-red-500' : 'bg-amber-500'}`} />
              {esAprobado ? 'Perfil aprobado' : data.estado_revision === 'rechazado' ? 'No aprobado' : 'En revisión del gremio'}
            </span>

            <span className="px-3 py-1.5 rounded-full bg-zinc-900 text-white text-[11px] font-bold">
              {esAprendiz ? 'Aprendiz en formación' : 'Tatuador profesional'}
            </span>

            {data.bioseguridad_verificada && (
              <span className="px-3 py-1.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold inline-flex items-center gap-1">
                <ShieldCheck size={13} /> Bioseguridad verificada
              </span>
            )}

            {data.es_curador && (
              <span className="px-3 py-1.5 rounded-full bg-zinc-100 border border-zinc-300 text-zinc-900 text-[11px] font-bold inline-flex items-center gap-1">
                <UserCheck size={13} /> Curador del gremio
              </span>
            )}
          </div>
        </div>

        {/* Resumen rápido de lo que incluye tu nivel actual */}
        <div className="grid sm:grid-cols-3 gap-4 pt-2">
          <div className="py-2 border-l-2 border-zinc-900 pl-3.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Visibilidad pública</p>
            <p className="text-xs font-bold text-gray-900 mt-0.5">
              {esAprobado ? 'Activo en el buscador nacional' : 'Oculto hasta aprobación (2 votos)'}
            </p>
          </div>
          <div className="py-2 border-l-2 border-zinc-300 pl-3.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Categoría actual</p>
            <p className="text-xs font-bold text-gray-900 mt-0.5">
              {esAprendiz ? 'Aprendiz · Puedes solicitar ascenso aquí' : 'Profesional · Habilitado para avalar'}
            </p>
          </div>
          <div className="py-2 border-l-2 border-zinc-300 pl-3.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Sello de bioseguridad</p>
            <p className="text-xs font-bold text-gray-900 mt-0.5">
              {data.bioseguridad_verificada ? 'Certificado validado ✓' : 'Opcional — sube tu certificado'}
            </p>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}
      {ascensoMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 size={14} /> {ascensoMsg}
        </div>
      )}

      {/* ── BLOQUE 2 (SOLO APRENDICES APROBADOS): SOLICITAR ASCENSO A PROFESIONAL ── */}
      {esAprobado && esAprendiz && (
        <section className="pb-6 border-b border-gray-200 space-y-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-700">
              Crecimiento profesional
            </p>
            <h3 className="text-lg font-black text-gray-900 mt-0.5">
              Solicitar ascenso a Tatuador Profesional
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed max-w-2xl mt-1">
              Cuando ya tengas un portafolio consolidado y tus 3 mejores trabajos actualizados en tu perfil, puedes pedirle a la Mesa de Curadores del Gremio INK (2 votos) que evalúe tu ascenso a <strong>Tatuador Profesional</strong>. Mientras te evalúan, tu perfil sigue activo como Aprendiz.
            </p>
          </div>

          {data.solicitud_ascenso_pendiente ? (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3.5 text-xs text-amber-900 flex items-start gap-2.5 max-w-2xl">
              <Clock size={16} className="flex-shrink-0 mt-0.5 text-amber-700" />
              <div>
                <p className="font-bold">Tu solicitud de ascenso está en revisión</p>
                <p className="text-amber-800 mt-0.5">
                  La Mesa de Curadores revisará tus trabajos recientes y tu red social. Te avisaremos por correo apenas se completen los 2 votos.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={solicitarAscenso} className="max-w-xl space-y-3">
              <textarea
                rows={2}
                value={ascensoNota}
                onChange={(e) => setAscensoNota(e.target.value)}
                placeholder="Opcional: cuéntale brevemente a la Mesa cuánto llevas tatuando o qué trabajos recientes subiste..."
                className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-zinc-900"
              />
              <button
                type="submit"
                disabled={solicitandoAscenso}
                className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                {solicitandoAscenso ? <LoaderCircle size={13} className="animate-spin" /> : <ArrowUpRight size={14} />}
                Solicitar evaluación para Profesional
              </button>
            </form>
          )}
        </section>
      )}

      {/* ── BLOQUE 3: AVALES (DOS RECUADROS COMPACTOS A ANCHO COMPLETO) ── */}
      <section className="space-y-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
            Respaldo entre colegas
          </p>
          <h3 className="text-lg font-black text-gray-900 mt-0.5">
            Avalar a un colega o aprendiz
          </h3>
          <p className="text-xs text-gray-600 leading-relaxed max-w-2xl mt-1">
            Si conoces a un tatuador o aprendiz responsable que respeta la bioseguridad y el oficio, puedes respaldarlo con un aval de 1 solo uso para que ingrese directo a INK sin esperar fila de curaduría.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-4 items-start">
          {/* Recuadro compacto 1: Avales disponibles este mes */}
          <div className="border border-gray-200 rounded-xl bg-white p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Cupo mensual</p>
                <p className="text-sm font-black text-gray-900 mt-0.5">
                  Avales disponibles este mes:{' '}
                  <span className={data.puede_avalar ? 'text-emerald-700' : 'text-gray-400'}>
                    {data.puede_avalar ? `${data.avales_restantes_mes} / ${data.avales_limite_mes}` : '0'}
                  </span>
                </p>
              </div>
              {data.puede_avalar && (
                <button
                  type="button"
                  onClick={generarAval}
                  disabled={generando || data.avales_restantes_mes <= 0}
                  className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer flex-shrink-0"
                >
                  {generando ? <LoaderCircle size={13} className="animate-spin" /> : <Sparkles size={13} />}
                  Generar aval
                </button>
              )}
            </div>

            {!data.puede_avalar ? (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3 leading-relaxed">
                {esAprendiz
                  ? 'Los avales están reservados exclusivamente para tatuadores profesionales aprobados. Cuando asciendas a Profesional podrás avalar colegas y aprendices.'
                  : 'Los avales se habilitan cuando tu perfil profesional está aprobado y activo.'}
              </p>
            ) : data.avales_activos?.length > 0 ? (
              <div className="space-y-2 pt-1 border-t border-gray-100">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                  Invitaciones activas ({data.avales_activos.length})
                </p>
                {data.avales_activos.map((av) => {
                  const waText = encodeURIComponent(
                    `Hola colega, te paso mi aval para que te registres directo en Tattoo Artist Colombia (INK) sin esperar revisión:\n${av.link}\nCódigo: ${av.codigo}`
                  )
                  return (
                    <div
                      key={av.id}
                      className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0">
                        <p className="font-mono font-black text-sm text-zinc-900 tracking-wider">{av.codigo}</p>
                        <p className="text-[11px] text-gray-500 truncate">{av.link}</p>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => copiar(av.id, av.link)}
                          className="px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white hover:border-gray-600 text-[11px] font-bold text-gray-800 inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiadoId === av.id ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                          {copiadoId === av.id ? 'Copiado' : 'Copiar'}
                        </button>
                        <a
                          href={`https://wa.me/?text=${waText}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 rounded-lg bg-[#25D366] hover:brightness-95 text-white text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <FaWhatsapp size={12} /> WhatsApp
                        </a>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-xs text-gray-500">
                Cada código es de 1 solo uso y genera un enlace directo para enviar por WhatsApp.
              </p>
            )}
          </div>

          {/* Recuadro compacto 2: Colegas que avalaste */}
          <div className="border border-gray-200 rounded-xl bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-black text-gray-700 flex items-center gap-1.5">
                <Users size={14} /> Colegas que avalaste ({data.colegas_avalados?.length || 0})
              </p>
            </div>
            {!data.colegas_avalados?.length ? (
              <p className="text-xs text-gray-500 leading-relaxed">
                Aún no has avalado a ningún artista. Aquí verás el historial de colegas y aprendices que ingresaron con tu respaldo.
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {data.colegas_avalados.map((c) => (
                  <div
                    key={`${c.id}-${c.codigo}`}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-900 truncate">{c.nombre}</p>
                      <p className="text-[11px] text-gray-500 truncate">
                        {c.municipio}, {c.departamento} · <span className="font-mono">{c.codigo}</span>
                      </p>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex-shrink-0">
                      {c.nivel_experiencia === 'aprendiz' ? 'Aprendiz' : 'Profesional'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export function CuraduriaGremioSection({ token, onVotoRegistrado }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [votandoId, setVotandoId] = useState(null)
  const [rechazandoId, setRechazandoId] = useState(null)
  const [motivoSel, setMotivoSel] = useState(MOTIVOS_RECHAZO[0])
  const [bioChecks, setBioChecks] = useState({})
  const [feedback, setFeedback] = useState(null)

  const cargar = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-curaduria/pendientes?token=${encodeURIComponent(token)}`)
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'No se pudo cargar la bandeja de curaduría.')
      setItems(json.items || [])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    cargar()
  }, [cargar])

  const votar = async (artistaId, decision, motivo = null) => {
    setVotandoId(artistaId)
    setError(null)
    setFeedback(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-curaduria/votar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          artista_id: artistaId,
          decision,
          motivo,
          validar_bioseguridad: !!bioChecks[artistaId],
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'No se pudo registrar tu voto.')
      setRechazandoId(null)
      setFeedback(
        json.resuelto
          ? `Decisión completada (2 votos alcanzados).`
          : 'Voto registrado (1/2). Se resolverá al completarse el 2do voto de otro curador.'
      )
      await cargar()
      onVotoRegistrado?.()
    } catch (e) {
      setError(e.message)
    } finally {
      setVotandoId(null)
    }
  }

  if (loading) {
    return (
      <div className="py-12 text-center text-xs text-gray-500 flex items-center justify-center gap-2">
        <LoaderCircle size={15} className="animate-spin" /> Cargando solicitudes pendientes…
      </div>
    )
  }

  return (
    <div className="w-full space-y-6 pb-6">
      <div className="pb-5 border-b border-gray-200 space-y-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gray-400">
            Mesa de Curadores · Gremio Tattoo Artist Colombia
          </p>
          {/* En móvil el título ya aparece junto al botón de secciones arriba */}
          <h2 className="hidden lg:block text-2xl md:text-3xl font-black tracking-tight text-gray-900 mt-1">
            Curaduría del gremio ({items.length})
          </h2>
          <p className="text-sm text-gray-600 mt-1.5 max-w-3xl leading-relaxed">
            Como <strong>Curador del Gremio</strong> ayudas a cuidar la calidad y credibilidad del directorio nacional. Tu voto no juzga gustos ni estilos: valida que quien ingresa o asciende a Profesional sea un tatuador real que respeta la piel y la bioseguridad.
          </p>
        </div>

        {/* Qué evalúa el curador y cómo opera el consenso de 2 votos */}
        <div className="grid sm:grid-cols-3 gap-4 pt-1">
          <div className="py-2 border-l-2 border-zinc-900 pl-3.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">1. Autenticidad</p>
            <p className="text-xs text-gray-700 mt-0.5 leading-snug">
              Verifica que los 3 trabajos coincidan con su red social y no sean fotos robadas.
            </p>
          </div>
          <div className="py-2 border-l-2 border-zinc-300 pl-3.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">2. Nivel e higiene</p>
            <p className="text-xs text-gray-700 mt-0.5 leading-snug">
              Si está en formación, apruébalo como Aprendiz en lugar de cerrarle la puerta.
            </p>
          </div>
          <div className="py-2 border-l-2 border-zinc-300 pl-3.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">3. Consenso de 2 votos</p>
            <p className="text-xs text-gray-700 mt-0.5 leading-snug">
              Nadie decide solo: se requieren <strong>2 votos</strong> de curadores distintos para aprobar, ascender o rechazar.
            </p>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 size={14} /> {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {items.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-gray-200 rounded-xl">
          <CheckCircle2 size={28} className="mx-auto text-emerald-600 mb-2" />
          <p className="text-sm font-bold text-gray-900">Bandeja al día</p>
          <p className="text-xs text-gray-500 mt-0.5">No hay solicitudes pendientes por revisar en este momento.</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-200">
          {items.map((a) => {
            const fotos = [a.foto_trabajo_1, a.foto_trabajo_2, a.foto_trabajo_3].filter(Boolean)
            const yaVoto = !!a.mi_voto
            const esAscenso = !!a.solicitud_ascenso_pendiente
            return (
              <div key={a.id} className="py-6 first:pt-0 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {a.foto_url ? (
                      <img src={a.foto_url} alt={a.nombre} className="w-12 h-12 rounded-full object-cover border border-gray-200 flex-shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-zinc-200 flex items-center justify-center font-black text-zinc-600 flex-shrink-0">
                        {a.nombre?.[0]?.toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h4 className="text-base font-black text-gray-900 truncate">{a.nombre}</h4>
                      <p className="text-xs text-gray-500 truncate">
                        {a.municipio}, {a.departamento} {a.estilo ? `· ${a.estilo}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {esAscenso ? (
                      <span className="px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-[10px] font-bold uppercase">
                        Ascenso a Profesional
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-800 text-[10px] font-bold uppercase">
                        Nuevo ingreso: {a.nivel_experiencia === 'aprendiz' ? 'Aprendiz' : 'Profesional'}
                      </span>
                    )}
                    {a.nivel_experiencia === 'aprendiz' && a.test_bioseguridad_ok && (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                        ✓ Test bioseguridad 5/5
                      </span>
                    )}
                  </div>
                </div>

                {esAscenso && a.ascenso_nota && (
                  <p className="text-xs text-indigo-900 bg-indigo-50/70 border border-indigo-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
                    <strong>Nota del aprendiz:</strong> {a.ascenso_nota}
                  </p>
                )}

                {a.bio && (
                  <p className="text-xs text-gray-600 leading-relaxed max-w-3xl">{a.bio}</p>
                )}

                {/* 3 trabajos */}
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5 max-w-3xl">
                  {fotos.map((src, i) => (
                    <a
                      key={i}
                      href={src}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-100 block group"
                    >
                      <img
                        src={src}
                        alt={`Trabajo ${i + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </a>
                  ))}
                </div>

                {/* Enlaces verificables */}
                <div className="flex flex-wrap items-center gap-2">
                  {a.instagram && (
                    <a
                      href={a.instagram.startsWith('http') ? a.instagram : `https://instagram.com/${a.instagram.replace(/^@/, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pink-50 border border-pink-200 text-pink-700 text-xs font-bold hover:bg-pink-100"
                    >
                      <FaInstagram size={13} /> Ver Instagram <ExternalLink size={11} />
                    </a>
                  )}
                  {a.facebook && (
                    <a
                      href={a.facebook.startsWith('http') ? a.facebook : `https://facebook.com/${a.facebook}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold hover:bg-blue-100"
                    >
                      <FaFacebook size={13} /> Ver Facebook <ExternalLink size={11} />
                    </a>
                  )}
                  {a.certificado_bioseguridad_url && (
                    <a
                      href={a.certificado_bioseguridad_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold hover:bg-emerald-100"
                    >
                      <ShieldCheck size={13} /> Ver certificado bioseguridad <ExternalLink size={11} />
                    </a>
                  )}
                </div>

                {a.certificado_bioseguridad_url && (
                  <label className="flex items-center gap-2 text-xs text-gray-700 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!bioChecks[a.id]}
                      onChange={(e) => setBioChecks((b) => ({ ...b, [a.id]: e.target.checked }))}
                      className="rounded border-gray-300"
                    />
                    Validar sello de Bioseguridad Verificada para este artista
                  </label>
                )}

                <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-gray-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} /> Votos acumulados:
                  </span>
                  <span className="text-emerald-700">Aprobar: {a.votos_aprobar}/2</span>
                  {!esAscenso && <span className="text-amber-700">Como Aprendiz: {a.votos_aprendiz}/2</span>}
                  <span className="text-red-600">Rechazar: {a.votos_rechazar}/2</span>
                  {yaVoto && (
                    <span className="px-2 py-0.5 rounded-full bg-zinc-900 text-white text-[10px]">
                      Tu voto: {a.mi_voto.replace('_', ' ')}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={votandoId === a.id}
                    onClick={() => votar(a.id, 'aprobar')}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <UserCheck size={14} /> {esAscenso ? 'Aprobar ascenso a Profesional' : 'Aprobar'}
                  </button>
                  {!esAscenso && a.nivel_experiencia !== 'aprendiz' && (
                    <button
                      type="button"
                      disabled={votandoId === a.id}
                      onClick={() => votar(a.id, 'aprobar_aprendiz')}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-black text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      <Award size={14} /> Aprobar como Aprendiz
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={votandoId === a.id}
                    onClick={() => setRechazandoId(rechazandoId === a.id ? null : a.id)}
                    className="px-4 py-2 rounded-xl border border-red-300 text-red-700 hover:bg-red-50 text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <XCircle size={14} /> {esAscenso ? 'Mantener como Aprendiz' : 'Rechazar'}
                  </button>
                </div>

                {rechazandoId === a.id && (
                  <div className="bg-red-50/70 border border-red-200 rounded-xl p-3.5 space-y-2.5 max-w-xl">
                    <p className="text-xs font-bold text-red-800">Elige un motivo objetivo:</p>
                    <div className="space-y-1.5">
                      {MOTIVOS_RECHAZO.map((m) => (
                        <label key={m} className="flex items-center gap-2 text-xs text-gray-800 cursor-pointer">
                          <input
                            type="radio"
                            name={`motivo-${a.id}`}
                            checked={motivoSel === m}
                            onChange={() => setMotivoSel(m)}
                          />
                          {m}
                        </label>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={votandoId === a.id}
                        onClick={() => votar(a.id, 'rechazar', motivoSel)}
                        className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Confirmar voto
                      </button>
                      <button
                        type="button"
                        onClick={() => setRechazandoId(null)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
