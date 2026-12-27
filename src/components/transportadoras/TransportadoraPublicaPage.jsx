import { useMemo, useState } from 'react'
import { useLoaderData, Link } from 'react-router'
import { CheckCircle2, MapPin, ShieldCheck, Share2, Check, Truck, Clock, Package, Navigation, MessageCircle, LoaderCircle, ChevronDown } from 'lucide-react'
import logoRutaDelGolfo from '../../assets/milogo/rutadelgolfologo.png'
import SelectLimpio from '../common/SelectLimpio'
import { SelectorPinMapa } from '../common/MapaUbicacion'
import ReportarContenidoButton from '../common/ReportarContenidoButton'
import { ZONAS_FLETE } from '../../data/colombiaGeo'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#0057D9'
const inputClass = 'w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 transition-colors'
const labelClass = 'text-xs font-bold text-zinc-600 mb-1 block'

export async function loader({ params }) {
  try {
    const [transRes, fleteRes] = await Promise.all([
      fetch(`${PANEL_URL}/api/transportadoras`),
      fetch(`${PANEL_URL}/api/visual/flete`),
    ])
    const lista = transRes.ok ? await transRes.json() : []
    const fleteData = fleteRes.ok ? await fleteRes.json() : {}
    let fleteRef = {}
    try { fleteRef = JSON.parse(fleteData.flete_tabla || '{}') } catch {}
    const transportadora = lista.find((t) => String(t.id) === String(params.id)) || null
    return { transportadora, fleteRef }
  } catch {
    return { transportadora: null, fleteRef: {} }
  }
}

export function meta({ data }) {
  const t = data?.transportadora
  if (!t) return [{ title: 'Transportadora | Ruta del Golfo' }]
  const title = `${t.nombre} | Red Logística Ruta del Golfo`
  const description = t.bio || `Solicita un envío directo con ${t.nombre}, transportadora verificada de la red Ruta del Golfo en Urabá.`
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    ...(t.foto_portada || t.logo_url ? [{ property: 'og:image', content: t.foto_portada || t.logo_url }] : []),
  ]
}

export default function TransportadoraPublicaPage() {
  const { transportadora, fleteRef } = useLoaderData()
  const [copiado, setCopiado] = useState(false)

  const zonasDisponibles = useMemo(() => {
    if (!transportadora) return []
    const arr = Array.isArray(transportadora.zonas_cobertura) && transportadora.zonas_cobertura.length > 0
      ? transportadora.zonas_cobertura.filter((z) => ZONAS_FLETE[z])
      : Object.keys(ZONAS_FLETE)
    return arr.map((key) => ({ value: key, label: ZONAS_FLETE[key] || key }))
  }, [transportadora])

  const [modo, setModo] = useState('enviar') // 'enviar' (yo entrego) | 'recoger' (mandar recoger para mí)
  const [origen, setOrigen] = useState(() => {
    const base = transportadora?.municipio_base
    if (base && ZONAS_FLETE[base]) return base
    return zonasDisponibles[0]?.value || 'chigorodo'
  })
  const [destino, setDestino] = useState(() => {
    const segunda = zonasDisponibles.find((z) => z.value !== (transportadora?.municipio_base || 'chigorodo'))
    return segunda?.value || zonasDisponibles[0]?.value || 'apartado'
  })

  const [form, setForm] = useState({
    remitente_nombre: '',
    remitente_telefono: '',
    direccion_origen: '',
    lat_origen: null,
    lng_origen: null,
    destinatario_nombre: '',
    destinatario_telefono: '',
    direccion_destino: '',
    lat_destino: null,
    lng_destino: null,
    descripcion: '',
    cobra_flete_destinatario: false,
  })

  const [mapaOrigAbierto, setMapaOrigAbierto] = useState(false)
  const [mapaDestAbierto, setMapaDestAbierto] = useState(false)
  const [zonasAbiertas, setZonasAbiertas] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)
  const [confirmado, setConfirmado] = useState(null)

  if (!transportadora) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center px-4 text-center">
        <img src={logoRutaDelGolfo} alt="Ruta del Golfo" className="w-14 h-14 object-contain mb-3" />
        <h1 className="text-lg font-black text-zinc-900">Transportadora no encontrada</h1>
        <p className="text-xs text-zinc-500 mt-1 mb-5">Este perfil no está activo o el enlace cambió.</p>
        <Link to="/" className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-bold">
          Ir a INKognito Ecosystem
        </Link>
      </div>
    )
  }

  const fleteEstimado = useMemo(() => {
    const propio = Number(transportadora.flete_tabla?.[origen]?.[destino])
    if (Number.isFinite(propio) && propio > 0) return Math.round(propio)
    const ref = Number(fleteRef?.[origen]?.[destino])
    return Number.isFinite(ref) && ref > 0 ? Math.round(ref) : 0
  }, [transportadora, fleteRef, origen, destino])

  const compartirPerfil = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : ''
    if (!url) return
    if (navigator.share) {
      try {
        await navigator.share({ title: `${transportadora.nombre} · Ruta del Golfo`, url })
        return
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {}
  }

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))

  const enviarSolicitud = async (e) => {
    e.preventDefault()
    setError(null)
    if (!form.remitente_nombre.trim() || !form.remitente_telefono.trim()) {
      setError('Escribe el nombre y teléfono de quien entrega el paquete.')
      return
    }
    if (!form.destinatario_nombre.trim() || !form.destinatario_telefono.trim()) {
      setError('Escribe el nombre y teléfono de quien recibe el paquete.')
      return
    }
    if (!form.direccion_origen.trim() && !form.lat_origen) {
      setError('Fija el punto de recogida en el mapa o escribe una dirección de referencia.')
      return
    }
    if (!form.direccion_destino.trim() && !form.lat_destino) {
      setError('Fija el punto de entrega en el mapa o escribe una dirección de referencia.')
      return
    }

    setEnviando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/rutadelgolfo/solicitudes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transportadora_id: transportadora.id,
          origen,
          destino,
          remitente_nombre: form.remitente_nombre.trim(),
          remitente_telefono: form.remitente_telefono.trim(),
          direccion_origen: form.direccion_origen.trim(),
          lat_origen: form.lat_origen,
          lng_origen: form.lng_origen,
          destinatario_nombre: form.destinatario_nombre.trim(),
          destinatario_telefono: form.destinatario_telefono.trim(),
          direccion_destino: form.direccion_destino.trim(),
          lat_destino: form.lat_destino,
          lng_destino: form.lng_destino,
          descripcion: form.descripcion.trim(),
          contacto_principal: modo === 'recoger' ? 'destinatario' : 'remitente',
          cobra_flete_destinatario: Boolean(form.cobra_flete_destinatario),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No pudimos agendar tu envío.')
      setConfirmado(data)
    } catch (err) {
      setError(err.message || 'No pudimos agendar tu envío — intenta de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  const telTransp = String(transportadora.whatsapp || '').replace(/\D/g, '')

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
      {/* Navbar formal Ruta del Golfo */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-2xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          <a
            href="https://rutadelgolfo.inkognito-ecosystem.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 min-w-0"
          >
            <img src={logoRutaDelGolfo} alt="Ruta del Golfo" className="w-9 h-9 object-contain shrink-0" />
            <div className="min-w-0">
              <p className="font-black tracking-wide text-sm leading-tight truncate" style={{ color: ACCENT }}>
                Ruta del Golfo
              </p>
              <p className="text-[11px] font-medium text-zinc-500 truncate">
                Red logística oficial · INKognito Ecosystem
              </p>
            </div>
          </a>

          <button
            type="button"
            onClick={compartirPerfil}
            aria-label="Compartir perfil"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-bold text-zinc-700 cursor-pointer shrink-0"
          >
            {copiado ? <Check size={14} className="text-emerald-600" /> : <Share2 size={14} />}
            <span>{copiado ? 'Copiado' : 'Compartir'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-0 sm:px-4 pt-0 sm:pt-4 pb-12 space-y-4 sm:space-y-5">
        {/* Hero de la transportadora */}
        <div className="rounded-none sm:rounded-2xl border-b sm:border border-zinc-200 bg-white overflow-hidden sm:shadow-xs">
          <div className="relative h-32 sm:h-40 w-full bg-gradient-to-r from-[#003b99] via-[#0057D9] to-[#0ea5e9]">
            {transportadora.foto_portada && (
              <img src={transportadora.foto_portada} alt={transportadora.nombre} className="w-full h-full object-cover" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
            <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/90 text-white backdrop-blur-xs">
              <ShieldCheck size={12} /> Aliado oficial · Ruta del Golfo
            </span>
          </div>

          <div className="px-4 sm:px-5 pb-4">
            <div className="flex items-end gap-3.5 -mt-10 relative z-10 mb-2.5">
              <div className="w-20 h-20 rounded-full border-4 border-white bg-white shadow-md overflow-hidden shrink-0 flex items-center justify-center">
                {transportadora.logo_url ? (
                  <img src={transportadora.logo_url} alt={transportadora.nombre} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white font-black text-2xl" style={{ backgroundColor: ACCENT }}>
                    {(transportadora.nombre || 'T')[0].toUpperCase()}
                  </div>
                )}
              </div>
              <div className="min-w-0 pb-0.5">
                <h1 className="text-base sm:text-xl font-black text-zinc-900 leading-tight truncate">
                  {transportadora.nombre}
                </h1>
                <p className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5">
                  <MapPin size={12} style={{ color: ACCENT }} className="shrink-0" />
                  <span>Sede: {ZONAS_FLETE[transportadora.municipio_base] || transportadora.municipio_base || 'Urabá'}</span>
                </p>
              </div>
            </div>

            {transportadora.bio && (
              <p className="text-xs text-zinc-600 leading-relaxed mb-3">{transportadora.bio}</p>
            )}

            <div className="flex flex-wrap gap-2 text-[11px] text-zinc-600">
              {transportadora.nit && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 font-bold">
                  <ShieldCheck size={11} /> NIT verificado
                </span>
              )}
              {transportadora.horario_texto && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-100 font-semibold">
                  <Clock size={11} /> {transportadora.horario_texto}
                </span>
              )}
              {transportadora.tiempo_entrega_estimado && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-100 font-semibold">
                  <Truck size={11} /> {transportadora.tiempo_entrega_estimado}
                </span>
              )}
              {transportadora.acepta_contraentrega !== false && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 font-bold">
                  <CheckCircle2 size={11} /> Acepta contraentrega
                </span>
              )}
              {zonasDisponibles.length > 0 && (
                <button
                  type="button"
                  onClick={() => setZonasAbiertas((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 font-bold hover:bg-blue-100 transition-colors cursor-pointer"
                >
                  <MapPin size={11} />
                  <span>
                    {zonasDisponibles.length} {zonasDisponibles.length === 1 ? 'zona cubierta' : 'zonas cubiertas'}
                  </span>
                  <ChevronDown size={12} className={`transition-transform duration-200 ${zonasAbiertas ? 'rotate-180' : ''}`} />
                </button>
              )}
            </div>

            {zonasAbiertas && zonasDisponibles.length > 0 && (
              <div className="mt-3 pt-3 border-t border-zinc-100">
                <p className="text-[11px] font-bold text-zinc-500 mb-2">Zonas de cobertura activas:</p>
                <div className="flex flex-wrap gap-1.5">
                  {zonasDisponibles.map((z) => (
                    <span key={z.value} className="px-2.5 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-800 text-[11px] font-semibold">
                      {z.label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Confirmación o Formulario de solicitud directa */}
        {confirmado ? (
          <div className="rounded-none sm:rounded-2xl border-y sm:border border-emerald-200 bg-white px-4 py-6 sm:p-6 text-center space-y-3 sm:shadow-xs">
            <CheckCircle2 size={44} className="mx-auto text-emerald-600" />
            <h2 className="text-lg font-black text-zinc-900">¡Envío agendado (#{confirmado.id})!</h2>
            <p className="text-xs text-zinc-600 leading-relaxed max-w-md mx-auto">
              Ya le avisamos por WhatsApp a <strong>{transportadora.nombre}</strong> con los puntos de recogida y entrega.
              {confirmado.monto_flete > 0 && (
                <> Flete estimado: <strong>${Number(confirmado.monto_flete).toLocaleString('es-CO')} COP</strong>.</>
              )}
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {telTransp && (
                <a
                  href={`https://wa.me/${telTransp}?text=${encodeURIComponent(`Hola ${transportadora.nombre}, acabo de agendar el envío #${confirmado.id} desde Ruta del Golfo.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  <MessageCircle size={14} /> Escribir por WhatsApp
                </a>
              )}
              <button
                type="button"
                onClick={() => setConfirmado(null)}
                className="px-4 py-2.5 rounded-full border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-bold cursor-pointer"
              >
                Agendar otro envío
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={enviarSolicitud} className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white px-4 py-5 sm:p-5 space-y-5 sm:shadow-xs">
            <div>
              <h2 className="text-base font-black text-zinc-900 flex items-center gap-2">
                <Package size={17} style={{ color: ACCENT }} />
                Solicitar envío con {transportadora.nombre}
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Fija los puntos exactos en el mapa (o escribe una referencia) y el mensajero recibirá la ruta directa.
              </p>
            </div>

            {/* Selector de intención: enviar vs mandar recoger */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-zinc-100">
              <button
                type="button"
                onClick={() => {
                  setModo('enviar')
                  setForm((f) => ({ ...f, cobra_flete_destinatario: false }))
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  modo === 'enviar' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500'
                }`}
              >
                Quiero enviar un paquete
              </button>
              <button
                type="button"
                onClick={() => {
                  setModo('recoger')
                  setForm((f) => ({ ...f, cobra_flete_destinatario: true }))
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  modo === 'recoger' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500'
                }`}
              >
                Mandar recoger algo
              </button>
            </div>

            {/* Ruta y tarifa en vivo */}
            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3.5 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Zona de recogida *</label>
                  <SelectLimpio
                    value={origen}
                    onChange={setOrigen}
                    options={zonasDisponibles}
                    placeholder="Origen..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Zona de entrega *</label>
                  <SelectLimpio
                    value={destino}
                    onChange={setDestino}
                    options={zonasDisponibles}
                    placeholder="Destino..."
                    className={inputClass}
                  />
                </div>
              </div>
              {fleteEstimado > 0 && (
                <div className="flex items-center justify-between pt-2 border-t border-blue-200/60 text-xs">
                  <span className="font-semibold text-blue-900">Tarifa de flete ({ZONAS_FLETE[origen]} → {ZONAS_FLETE[destino]})</span>
                  <span className="text-sm font-black text-blue-700">${fleteEstimado.toLocaleString('es-CO')} COP</span>
                </div>
              )}
            </div>

            {/* Bloque 1: Punto de recogida */}
            <div className="rounded-xl border border-zinc-200 p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-black text-zinc-900 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-black inline-flex items-center justify-center">1</span>
                  {modo === 'recoger' ? 'Dónde recogen el paquete (quien entrega)' : 'Punto de recogida (quien entrega)'}
                </p>
                {form.lat_origen && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    ✓ Pin GPS listo
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Nombre de quien entrega *</label>
                  <input required className={inputClass} value={form.remitente_nombre} onChange={set('remitente_nombre')} placeholder="Ej: Juan Pérez" />
                </div>
                <div>
                  <label className={labelClass}>WhatsApp / Teléfono *</label>
                  <input required type="tel" className={inputClass} value={form.remitente_telefono} onChange={set('remitente_telefono')} placeholder="300 000 0000" />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMapaOrigAbierto((v) => !v)}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-zinc-300 bg-zinc-50 hover:bg-zinc-100 text-xs font-bold text-zinc-800 cursor-pointer"
              >
                <Navigation size={13} style={{ color: ACCENT }} />
                <span>{mapaOrigAbierto ? 'Ocultar mapa de recogida' : form.lat_origen ? 'Ajustar ubicación de recogida en el mapa' : 'Fijar ubicación exacta de recogida en el mapa'}</span>
              </button>

              {mapaOrigAbierto && (
                <SelectorPinMapa
                  lat={form.lat_origen}
                  lng={form.lng_origen}
                  departamento="Antioquia"
                  municipio={ZONAS_FLETE[origen] || origen}
                  accentColor={ACCENT}
                  onChange={({ lat, lng }) => setForm((f) => ({ ...f, lat_origen: lat, lng_origen: lng }))}
                />
              )}

              <div>
                <label className={labelClass}>Dirección o referencia {form.lat_origen ? '(opcional)' : '*'}</label>
                <input
                  className={inputClass}
                  value={form.direccion_origen}
                  onChange={set('direccion_origen')}
                  placeholder="Ej: Frente al parque, casa blanca segundo piso..."
                />
              </div>
            </div>

            {/* Bloque 2: Punto de entrega */}
            <div className="rounded-xl border border-zinc-200 p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-black text-zinc-900 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-black inline-flex items-center justify-center">2</span>
                  {modo === 'recoger' ? 'Dónde te lo entregan (tus datos)' : 'Punto de entrega (quien recibe)'}
                </p>
                {form.lat_destino && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    ✓ Pin GPS listo
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Nombre de quien recibe *</label>
                  <input required className={inputClass} value={form.destinatario_nombre} onChange={set('destinatario_nombre')} placeholder="Ej: María Gómez" />
                </div>
                <div>
                  <label className={labelClass}>WhatsApp / Teléfono *</label>
                  <input required type="tel" className={inputClass} value={form.destinatario_telefono} onChange={set('destinatario_telefono')} placeholder="300 000 0000" />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMapaDestAbierto((v) => !v)}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-zinc-300 bg-zinc-50 hover:bg-zinc-100 text-xs font-bold text-zinc-800 cursor-pointer"
              >
                <Navigation size={13} style={{ color: ACCENT }} />
                <span>{mapaDestAbierto ? 'Ocultar mapa de entrega' : form.lat_destino ? 'Ajustar ubicación de entrega en el mapa' : 'Fijar ubicación exacta de entrega en el mapa'}</span>
              </button>

              {mapaDestAbierto && (
                <SelectorPinMapa
                  lat={form.lat_destino}
                  lng={form.lng_destino}
                  departamento="Antioquia"
                  municipio={ZONAS_FLETE[destino] || destino}
                  accentColor={ACCENT}
                  onChange={({ lat, lng }) => setForm((f) => ({ ...f, lat_destino: lat, lng_destino: lng }))}
                />
              )}

              <div>
                <label className={labelClass}>Dirección o referencia {form.lat_destino ? '(opcional)' : '*'}</label>
                <input
                  className={inputClass}
                  value={form.direccion_destino}
                  onChange={set('direccion_destino')}
                  placeholder="Ej: Local 4, edificio azul..."
                />
              </div>
            </div>

            {/* Detalles opcionales y quién paga el flete (disponible en ambos modos) */}
            <div className="space-y-3">
              <div>
                <label className={labelClass}>¿Qué se envía? (opcional)</label>
                <input
                  className={inputClass}
                  value={form.descripcion}
                  onChange={set('descripcion')}
                  placeholder="Ej: Caja pequeña, documentos, ropa..."
                />
              </div>

              <div>
                <label className={labelClass}>¿Quién paga el flete? *</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, cobra_flete_destinatario: false }))}
                    className={`px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      !form.cobra_flete_destinatario
                        ? 'border-blue-600 bg-blue-50 text-blue-950'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    <p className="text-xs font-bold">
                      {modo === 'recoger' ? 'Paga quien entrega el paquete' : 'Pago yo (quien envía)'}
                    </p>
                    <p className="text-[10.5px] text-zinc-500 mt-0.5">Se cancela al mensajero al momento de recoger.</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, cobra_flete_destinatario: true }))}
                    className={`px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      form.cobra_flete_destinatario
                        ? 'border-blue-600 bg-blue-50 text-blue-950'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    <p className="text-xs font-bold">
                      {modo === 'recoger' ? 'Pago yo al recibir' : 'Paga quien recibe'}
                    </p>
                    <p className="text-[10.5px] text-zinc-500 mt-0.5">Se cancela al mensajero al momento de entregar.</p>
                  </button>
                </div>
              </div>
            </div>

            {error && <p className="text-xs font-semibold text-red-600 text-center">{error}</p>}

            <button
              type="submit"
              disabled={enviando}
              className="w-full py-3.5 rounded-xl text-white text-sm font-bold hover:opacity-90 transition-opacity disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
              style={{ backgroundColor: ACCENT }}
            >
              {enviando && <LoaderCircle size={15} className="animate-spin" />}
              <span>{enviando ? 'Agendando envío...' : 'Confirmar y solicitar recogida'}</span>
            </button>
          </form>
        )}

        <div className="flex justify-center pt-1">
          <ReportarContenidoButton
            modulo="transportadoras"
            entidadTipo="transportadora"
            entidadId={transportadora.id}
            entidadNombre={transportadora.nombre}
          />
        </div>
      </main>

      <footer className="border-t border-zinc-200 bg-white py-5 px-4">
        <div className="max-w-2xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-zinc-400 text-[12px] gap-2">
          <p className="text-[10px] sm:text-[12px] whitespace-nowrap">© {new Date().getFullYear()} Ruta del Golfo — Todos los derechos reservados.</p>
          <span className="text-zinc-300">Desarrollado por INKognito</span>
        </div>
      </footer>
    </div>
  )
}
