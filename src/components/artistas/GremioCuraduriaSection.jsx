import { useEffect, useState, useCallback } from 'react'
import {
  ShieldCheck, UserCheck, Copy, Check, ExternalLink, LoaderCircle,
  Users, Award, XCircle, CheckCircle2, Clock, Sparkles,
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
  const [error, setError] = useState(null)
  const [copiadoId, setCopiadoId] = useState(null)

  const cargar = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-gremio/resumen?token=${encodeURIComponent(token)}`)
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'No se pudo cargar tu información del gremio.')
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

  const copiar = async (id, texto) => {
    try {
      await navigator.clipboard.writeText(texto)
      setCopiadoId(id)
      setTimeout(() => setCopiadoId(null), 2000)
    } catch {}
  }

  if (loading) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 text-center text-xs text-gray-500 flex items-center justify-center gap-2">
        <LoaderCircle size={15} className="animate-spin" /> Cargando Gremio y Avales…
      </div>
    )
  }

  if (!data) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 text-center text-xs text-red-600">
        {error || 'No pudimos cargar tu resumen del gremio.'}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Estado actual del artista */}
      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-200">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Estatus en INK</p>
            <h3 className="text-base font-black text-gray-900">Gremio y Avales</h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${
              data.estado_revision === 'aprobado'
                ? 'bg-emerald-100 text-emerald-800'
                : data.estado_revision === 'rechazado'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-amber-100 text-amber-800'
            }`}>
              {data.estado_revision === 'aprobado'
                ? 'Perfil aprobado'
                : data.estado_revision === 'rechazado'
                  ? 'Rechazado'
                  : 'En revisión del gremio'}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-zinc-200 text-zinc-800 text-[10px] font-bold uppercase tracking-wide">
              {data.nivel_experiencia === 'aprendiz' ? 'Aprendiz' : 'Profesional'}
            </span>
            {data.bioseguridad_verificada && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold inline-flex items-center gap-1">
                <ShieldCheck size={11} /> Bioseguridad verificada
              </span>
            )}
          </div>
        </div>

        <p className="text-xs text-gray-600 leading-relaxed">
          Con tu aval puedes respaldar a colegas serios que conoces personalmente. El invitado entra directo al directorio sin esperar fila de curaduría, y queda registrado bajo tu respaldo.
        </p>

        {error && <p className="text-xs text-red-600 font-semibold">{error}</p>}

        {data.puede_avalar ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-gray-200 rounded-xl p-4">
            <div>
              <p className="text-xs font-black text-gray-900">
                Avales disponibles este mes: <span className="text-emerald-700">{data.avales_restantes_mes} / {data.avales_limite_mes}</span>
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Cada código es de 1 solo uso y genera un enlace directo para enviar por WhatsApp.
              </p>
            </div>
            <button
              type="button"
              onClick={generarAval}
              disabled={generando || data.avales_restantes_mes <= 0}
              className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer flex-shrink-0"
            >
              {generando ? <LoaderCircle size={13} className="animate-spin" /> : <Sparkles size={13} />}
              Generar enlace y código
            </button>
          </div>
        ) : (
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
            {data.nivel_experiencia === 'aprendiz'
              ? 'Los avales para invitar colegas están reservados exclusivamente para tatuadores profesionales aprobados. Cuando asciendas a Profesional podrás generar avales.'
              : 'Los avales están disponibles únicamente para perfiles profesionales aprobados y habilitados por el gremio.'}
          </p>
        )}
      </div>

      {/* Códigos activos sin usar */}
      {data.avales_activos?.length > 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 space-y-3">
          <h4 className="text-xs font-black uppercase tracking-widest text-gray-700">
            Invitaciones listas para compartir ({data.avales_activos.length})
          </h4>
          <div className="space-y-2.5">
            {data.avales_activos.map((av) => {
              const waText = encodeURIComponent(
                `Hola colega, te paso mi aval para que te registres directo en Tattoo Artist Colombia (INK) sin esperar revisión:\n${av.link}\nCódigo: ${av.codigo}`
              )
              return (
                <div
                  key={av.id}
                  className="bg-white border border-gray-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-mono font-black text-sm text-zinc-900 tracking-wider">{av.codigo}</p>
                    <p className="text-[11px] text-gray-500 truncate mt-0.5">{av.link}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => copiar(av.id, av.link)}
                      className="px-3 py-1.5 rounded-lg border border-gray-300 bg-gray-50 hover:border-gray-600 text-xs font-bold text-gray-800 inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiadoId === av.id ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                      {copiadoId === av.id ? 'Copiado' : 'Copiar link'}
                    </button>
                    <a
                      href={`https://wa.me/?text=${waText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-[#25D366] hover:brightness-95 text-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <FaWhatsapp size={13} /> WhatsApp
                    </a>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Colegas avalados */}
      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 space-y-3">
        <h4 className="text-xs font-black uppercase tracking-widest text-gray-700 flex items-center gap-1.5">
          <Users size={13} /> Colegas que avalaste ({data.colegas_avalados?.length || 0})
        </h4>
        {!data.colegas_avalados?.length ? (
          <p className="text-xs text-gray-500">Aún no has avalado a ningún artista.</p>
        ) : (
          <div className="space-y-2">
            {data.colegas_avalados.map((c) => (
              <div
                key={`${c.id}-${c.codigo}`}
                className="bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-gray-900 truncate">{c.nombre}</p>
                  <p className="text-[11px] text-gray-500 truncate">
                    {c.municipio}, {c.departamento} · Código <span className="font-mono">{c.codigo}</span>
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
          ? `Decisión completada (2 votos alcanzados): perfil ${json.estado_revision}.`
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
      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 text-center text-xs text-gray-500 flex items-center justify-center gap-2">
        <LoaderCircle size={15} className="animate-spin" /> Cargando solicitudes pendientes…
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="bg-zinc-900 text-white rounded-2xl p-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
          Mesa de Curadores del Gremio INK
        </p>
        <h3 className="text-lg font-black mt-0.5">Solicitudes pendientes ({items.length})</h3>
        <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
          Regla de consenso: se requieren <strong>2 votos</strong> de curadores distintos para aprobar o rechazar cada perfil. Evalúa autenticidad de las fotos, higiene y coherencia del nivel (no gustos personales).
        </p>
      </div>

      {feedback && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 size={14} /> {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-8 text-center">
          <CheckCircle2 size={28} className="mx-auto text-emerald-600 mb-2" />
          <p className="text-sm font-bold text-gray-900">Bandeja al día</p>
          <p className="text-xs text-gray-500 mt-0.5">No hay solicitudes pendientes por revisar en este momento.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((a) => {
            const fotos = [a.foto_trabajo_1, a.foto_trabajo_2, a.foto_trabajo_3].filter(Boolean)
            const yaVoto = !!a.mi_voto
            return (
              <div key={a.id} className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4 shadow-xs">
                {/* Cabecera del aspirante */}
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
                    <span className="px-2.5 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-800 text-[10px] font-bold uppercase">
                      Aplicó: {a.nivel_experiencia === 'aprendiz' ? 'Aprendiz' : 'Profesional'}
                    </span>
                    {a.nivel_experiencia === 'aprendiz' && a.test_bioseguridad_ok && (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                        ✓ Test bioseguridad 5/5
                      </span>
                    )}
                  </div>
                </div>

                {a.bio && (
                  <p className="text-xs text-gray-600 leading-relaxed bg-gray-50 rounded-xl p-3 border border-gray-100">
                    {a.bio}
                  </p>
                )}

                {/* 3 trabajos en grande */}
                <div className="grid grid-cols-3 gap-2.5">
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

                {/* Enlaces verificables + Certificado bioseguridad */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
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

                {/* Conteo de votos acumulados */}
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-gray-500 border-t border-gray-100 pt-3">
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} /> Votos acumulados:
                  </span>
                  <span className="text-emerald-700">Aprobar: {a.votos_aprobar}/2</span>
                  <span className="text-amber-700">Como Aprendiz: {a.votos_aprendiz}/2</span>
                  <span className="text-red-600">Rechazar: {a.votos_rechazar}/2</span>
                  {yaVoto && (
                    <span className="ml-auto px-2 py-0.5 rounded-full bg-zinc-900 text-white text-[10px]">
                      Tu voto: {a.mi_voto.replace('_', ' ')}
                    </span>
                  )}
                </div>

                {/* Botones de decisión */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={votandoId === a.id}
                    onClick={() => votar(a.id, 'aprobar')}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <UserCheck size={14} /> Aprobar
                  </button>
                  {a.nivel_experiencia !== 'aprendiz' && (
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
                    <XCircle size={14} /> Rechazar
                  </button>
                </div>

                {rechazandoId === a.id && (
                  <div className="bg-red-50/70 border border-red-200 rounded-xl p-3.5 space-y-2.5">
                    <p className="text-xs font-bold text-red-800">Elige un motivo objetivo para el rechazo:</p>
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
                        Confirmar voto de rechazo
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
