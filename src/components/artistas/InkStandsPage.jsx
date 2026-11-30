import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import {
  CalendarRange, Clock, Building2, ShieldCheck, Check, MapPin, Search, X,
  BadgeCheck, LoaderCircle, CheckCircle2, AlertCircle,
} from 'lucide-react'
import NavbarArtistas from './NavbarArtistas'
import { cloudinaryFill } from '../../lib/cloudinary'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#B3202F'
const MP_BLUE = '#3483FA'
const SERVICE_FEE_FALLBACK = 2000

export function meta() {
  return [
    { title: 'Arriendo de Stands en Estudios de Tatuaje | Tattoo Artist Colombia — INK' },
    { name: 'description', content: 'Alquila puestos y cabinas en estudios de tatuajes verificados en Colombia por horas o por días con reserva segura en línea.' },
  ]
}

const MODALIDADES = [
  { key: 'todos', label: 'Todos' },
  { key: 'hora', label: 'Por horas' },
  { key: 'dia', label: 'Por días' },
]

function hoyISO() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function InkStandsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const estadoRetorno = searchParams.get('estado')
  const [modalidad, setModalidad] = useState('todos')
  const [busqueda, setBusqueda] = useState('')
  const [stands, setStands] = useState([])
  const [tarifaServicio, setTarifaServicio] = useState(SERVICE_FEE_FALLBACK)
  const [cargando, setCargando] = useState(true)

  // Modal de reserva
  const [standSel, setStandSel] = useState(null)
  const [resModalidad, setResModalidad] = useState('dia')
  const [resFecha, setResFecha] = useState(hoyISO)
  const [resHora, setResHora] = useState('10:00')
  const [resCantidad, setResCantidad] = useState(1)
  const [resNombre, setResNombre] = useState('')
  const [resTelefono, setResTelefono] = useState('')
  const [resEmail, setResEmail] = useState('')
  const [resInstagram, setResInstagram] = useState('')
  const [resNotas, setResNotas] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [errorRes, setErrorRes] = useState(null)

  useEffect(() => {
    let cancelado = false
    setCargando(true)
    fetch(`${PANEL_URL}/api/stands`)
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (cancelado) return
        setStands(Array.isArray(data.items) ? data.items : [])
        if (data.tarifa_servicio) setTarifaServicio(Number(data.tarifa_servicio))
      })
      .catch(() => { if (!cancelado) setStands([]) })
      .finally(() => { if (!cancelado) setCargando(false) })
    return () => { cancelado = true }
  }, [])

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return stands.filter((s) => {
      if (modalidad === 'hora' && !(s.precio_hora > 0)) return false
      if (modalidad === 'dia' && !(s.precio_dia > 0)) return false
      if (!q) return true
      return `${s.titulo} ${s.estudio_nombre} ${s.municipio || ''} ${s.departamento || ''} ${s.incluye || ''}`.toLowerCase().includes(q)
    })
  }, [stands, modalidad, busqueda])

  const abrirReserva = (stand) => {
    setStandSel(stand)
    setResModalidad(stand.precio_dia > 0 ? 'dia' : 'hora')
    setResFecha(hoyISO())
    setResHora('10:00')
    setResCantidad(1)
    setErrorRes(null)
  }

  const enviarReserva = async (e) => {
    e.preventDefault()
    if (!standSel) return
    setErrorRes(null)
    setEnviando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/stands-reservar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stand_id: standSel.id,
          modalidad: resModalidad,
          fecha_inicio: resFecha,
          hora_inicio: resModalidad === 'hora' ? resHora : null,
          cantidad: Number(resCantidad) || 1,
          artista_nombre: resNombre.trim(),
          artista_telefono: resTelefono.trim(),
          artista_email: resEmail.trim(),
          artista_instagram: resInstagram.trim() || null,
          notas: resNotas.trim() || null,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.init_point) throw new Error(data.error || 'No pudimos iniciar el pago.')
      window.location.href = data.init_point
    } catch (err) {
      setErrorRes(err.message || 'No pudimos iniciar el pago — intenta de nuevo.')
      setEnviando(false)
    }
  }

  const tarifaUnit = standSel ? (resModalidad === 'hora' ? standSel.precio_hora : standSel.precio_dia) || 0 : 0
  const subtotalEstudio = tarifaUnit * (Number(resCantidad) || 1)
  const totalPagar = subtotalEstudio + tarifaServicio

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <NavbarArtistas />

      <main className="flex-1 pt-20 md:pt-24 pb-10 px-4 md:px-6 max-w-4xl mx-auto w-full">
        {/* Aviso al regresar de Mercado Pago */}
        {estadoRetorno && (
          <div className={`mb-5 rounded-2xl border p-4 flex items-start justify-between gap-3 ${
            estadoRetorno === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : estadoRetorno === 'pending'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-red-50 border-red-200 text-red-900'
          }`}>
            <div className="flex items-start gap-2.5">
              {estadoRetorno === 'success' ? <CheckCircle2 size={18} className="mt-0.5 flex-shrink-0 text-emerald-600" /> : <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />}
              <div className="text-xs leading-relaxed">
                <p className="font-bold">
                  {estadoRetorno === 'success'
                    ? '¡Pago aprobado! Tu stand quedó reservado.'
                    : estadoRetorno === 'pending'
                      ? 'Tu pago está en proceso de validación.'
                      : 'No se completó el pago de la reserva.'}
                </p>
                <p className="mt-0.5 opacity-85">
                  {estadoRetorno === 'success'
                    ? 'Te enviamos la confirmación y los datos del estudio a tu correo electrónico.'
                    : 'Si deseas intentarlo de nuevo, elige el stand nuevamente.'}
                </p>
              </div>
            </div>
            <button type="button" onClick={() => setSearchParams({})} aria-label="Cerrar" className="opacity-60 hover:opacity-100 cursor-pointer">
              <X size={15} />
            </button>
          </div>
        )}

        {/* Cabecera */}
        <div className="mb-5">
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Guest Spot & Booth Rental</p>
          <h1 className="text-lg sm:text-xl font-black tracking-tight text-gray-900 flex items-center gap-2 mt-0.5">
            <CalendarRange size={18} className="text-[#B3202F]" />
            Arriendo de Stands
          </h1>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            Encuentra puestos y cabinas equipadas en estudios verificados de Colombia. Reserva por horas o por días con pago directo al estudio.
          </p>
        </div>

        {/* Filtros + Buscador */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex-1">
            {MODALIDADES.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setModalidad(key)}
                className={`flex-shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  modalidad === key
                    ? 'bg-stone-800 text-white border-stone-800'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {stands.length > 0 && (
            <div className="relative sm:w-60">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar ciudad o estudio..."
                className="w-full pl-9 pr-8 py-2 rounded-full border border-gray-200 bg-gray-50 focus:bg-white focus:border-gray-400 focus:outline-none text-xs"
              />
              {busqueda && (
                <button type="button" onClick={() => setBusqueda('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer">
                  <X size={13} />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Listado de stands en vivo */}
        {cargando ? (
          <div className="py-12 flex items-center justify-center gap-2 text-xs text-gray-400">
            <LoaderCircle size={15} className="animate-spin" /> Cargando stands disponibles...
          </div>
        ) : filtrados.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {filtrados.map((s) => {
              const chips = (s.incluye || '').split(',').map((x) => x.trim()).filter(Boolean).slice(0, 6)
              const etiquetaModalidad = s.precio_dia > 0 && s.precio_hora > 0
                ? 'Por horas y días'
                : s.precio_dia > 0
                  ? 'Por días'
                  : 'Por horas'
              return (
                <article key={s.id} className="rounded-2xl border border-gray-200 bg-white overflow-hidden flex flex-col hover:border-gray-300 shadow-xs transition-all">
                  <div className="relative">
                    {s.foto_url ? (
                      <div className="h-36 bg-gray-100 overflow-hidden">
                        <img src={cloudinaryFill(s.foto_url, 720, 340)} alt={s.titulo} className="w-full h-full object-cover" loading="lazy" />
                      </div>
                    ) : (
                      <div className="h-24 bg-gray-50 border-b border-gray-100 flex items-center justify-center text-gray-300">
                        <Building2 size={24} />
                      </div>
                    )}
                    <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-semibold backdrop-blur-xs">
                      {etiquetaModalidad}
                    </span>
                  </div>

                  <div className="p-3.5 flex flex-col flex-1 gap-2.5">
                    {/* Título + Estudio anfitrión compactos en un solo bloque */}
                    <div className="flex items-start gap-2.5">
                      <Link to={`/tattoo-artist-colombia/estudio/${s.estudio_id}`} className="w-9 h-9 rounded-full overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0 flex items-center justify-center mt-0.5">
                        {s.estudio_logo ? (
                          <img src={cloudinaryFill(s.estudio_logo, 72, 72)} alt={s.estudio_nombre} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-[11px] font-black text-gray-400">{s.estudio_nombre?.[0]?.toUpperCase()}</span>
                        )}
                      </Link>
                      <div className="min-w-0 flex-1">
                        <h2 className="text-sm font-black text-gray-900 leading-snug truncate">{s.titulo}</h2>
                        <Link to={`/tattoo-artist-colombia/estudio/${s.estudio_id}`} className="text-[11px] text-gray-500 hover:underline flex items-center gap-1 truncate mt-0.5">
                          <span className="font-semibold text-gray-700 truncate">{s.estudio_nombre}</span>
                          <BadgeCheck size={11} className="text-stone-700 flex-shrink-0" />
                          {s.municipio && <span className="text-gray-400 truncate">· {s.municipio}</span>}
                        </Link>
                      </div>
                    </div>

                    {/* Qué incluye el stand — etiqueta clara + chips compactos */}
                    {chips.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="text-[10.5px] font-bold text-gray-500 mr-0.5">Incluye:</span>
                        {chips.map((c) => (
                          <span key={c} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/70 text-emerald-900 text-[10.5px] font-medium">
                            <Check size={10} className="text-emerald-600 flex-shrink-0" />
                            {c}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Reglas en una línea/dos limpia sin bloque pesado */}
                    {s.reglas && (
                      <p className="text-[11.5px] text-gray-500 leading-snug line-clamp-2">
                        <span className="font-semibold text-gray-700">Reglas: </span>
                        {s.reglas}
                      </p>
                    )}

                    {/* Pie balanceado: tarifas a la izquierda + botón a la derecha */}
                    <div className="mt-auto pt-2.5 border-t border-gray-100 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        {s.precio_dia > 0 && (
                          <p className="text-sm font-black text-gray-900 leading-tight">
                            ${Number(s.precio_dia).toLocaleString('es-CO')} <span className="text-[11px] font-normal text-gray-500">/ día</span>
                          </p>
                        )}
                        {s.precio_hora > 0 && (
                          <p className={s.precio_dia > 0 ? 'text-[11px] font-semibold text-gray-500' : 'text-sm font-black text-gray-900 leading-tight'}>
                            ${Number(s.precio_hora).toLocaleString('es-CO')} <span className="text-[11px] font-normal text-gray-500">/ hora</span>
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => abrirReserva(s)}
                        className="px-4 py-2 rounded-full text-white text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer flex-shrink-0"
                        style={{ backgroundColor: ACCENT }}
                      >
                        Reservar stand
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          /* Estado inicial o sin coincidencias + explicación del modelo */
          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 sm:p-6 mb-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-stone-800 text-white flex items-center justify-center flex-shrink-0">
                <Clock size={18} />
              </div>
              <div>
                <p className="font-black text-sm text-gray-900 leading-tight">
                  {stands.length === 0 ? 'Aún no hay stands publicados en tu zona' : 'No encontramos stands con ese filtro'}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Modalidad activa para estudios verificados: publica tus puestos o cabinas por horas o por días y recibe reservas pagadas en línea.
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 mt-4">
              <div className="rounded-xl bg-white border border-gray-200 p-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 flex items-center gap-1.5">
                  <MapPin size={12} /> Para tatuadores invitados
                </p>
                <ul className="space-y-1.5 text-xs text-gray-600">
                  <li className="flex items-start gap-2">
                    <Check size={13} className="text-stone-700 flex-shrink-0 mt-0.5" />
                    Elige estudio, fecha, modalidad y cantidad de horas o días.
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={13} className="text-stone-700 flex-shrink-0 mt-0.5" />
                    Reserva asegurada en línea con Mercado Pago (tarifa de servicio fija de $2.000 COP).
                  </li>
                </ul>
              </div>

              <div className="rounded-xl bg-white border border-gray-200 p-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 flex items-center gap-1.5">
                  <Building2 size={12} /> Para estudios de tatuaje
                </p>
                <ul className="space-y-1.5 text-xs text-gray-600">
                  <li className="flex items-start gap-2">
                    <Check size={13} className="text-stone-700 flex-shrink-0 mt-0.5" />
                    Publica tus stands libres desde <strong>Mi perfil → Arriendo de stands</strong>.
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={13} className="text-stone-700 flex-shrink-0 mt-0.5" />
                    Recibes el 100% de tu tarifa por adelantado directo en tu Mercado Pago.
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-2">
              <Link
                to="/tattoo-artist-colombia/estudio/mi-perfil"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-white text-xs font-black uppercase tracking-widest hover:opacity-90 transition-opacity"
                style={{ backgroundColor: ACCENT }}
              >
                <Building2 size={14} />
                Publicar mi stand
              </Link>
              <Link
                to="/tattoo-artist-colombia/estudio/unete"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-gray-300 bg-white text-gray-700 text-xs font-bold uppercase tracking-widest hover:border-gray-500 transition-colors"
              >
                Registrar mi estudio gratis
              </Link>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-gray-200 bg-white p-4 flex items-center gap-3 text-xs text-gray-500">
          <ShieldCheck size={18} className="text-stone-700 flex-shrink-0" />
          <p className="leading-relaxed">
            Todos los pagos se procesan mediante Mercado Pago conectado a la cuenta verificada de cada estudio.
          </p>
        </div>
      </main>

      {/* MODAL DE RESERVA DE STAND */}
      {standSel && (
        <div
          className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center px-4 py-6"
          onClick={() => !enviando && setStandSel(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md max-h-full overflow-y-auto p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{standSel.estudio_nombre}</p>
                <h2 className="text-base font-black text-gray-900 leading-tight">{standSel.titulo}</h2>
              </div>
              <button type="button" onClick={() => !enviando && setStandSel(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={enviarReserva} className="space-y-3">
              {/* Selector de modalidad */}
              {standSel.precio_hora > 0 && standSel.precio_dia > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'dia', label: `Por día ($${Number(standSel.precio_dia).toLocaleString('es-CO')})` },
                    { key: 'hora', label: `Por hora ($${Number(standSel.precio_hora).toLocaleString('es-CO')})` },
                  ].map((m) => (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setResModalidad(m.key)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                        resModalidad === m.key ? 'bg-gray-900 text-white border-gray-900' : 'bg-gray-50 text-gray-600 border-gray-200'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10.5px] font-bold text-gray-500 mb-1 block">Fecha de inicio *</label>
                  <input
                    required
                    type="date"
                    min={hoyISO()}
                    value={resFecha}
                    onChange={(e) => setResFecha(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label className="text-[10.5px] font-bold text-gray-500 mb-1 block">
                    Cantidad ({resModalidad === 'hora' ? 'horas' : 'días'}) *
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    max={resModalidad === 'hora' ? 12 : 30}
                    value={resCantidad}
                    onChange={(e) => setResCantidad(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs sm:text-sm"
                  />
                </div>
              </div>

              {resModalidad === 'hora' && (
                <div>
                  <label className="text-[10.5px] font-bold text-gray-500 mb-1 block">Hora de inicio *</label>
                  <input
                    required
                    type="time"
                    value={resHora}
                    onChange={(e) => setResHora(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs sm:text-sm"
                  />
                </div>
              )}

              <input
                required
                type="text"
                value={resNombre}
                onChange={(e) => setResNombre(e.target.value)}
                placeholder="Tu nombre artístico *"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  type="text"
                  value={resTelefono}
                  onChange={(e) => setResTelefono(e.target.value)}
                  placeholder="Tu WhatsApp *"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
                />
                <input
                  type="text"
                  value={resInstagram}
                  onChange={(e) => setResInstagram(e.target.value)}
                  placeholder="Instagram (opcional)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
                />
              </div>
              <input
                required
                type="email"
                value={resEmail}
                onChange={(e) => setResEmail(e.target.value)}
                placeholder="Tu correo electrónico *"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
              />
              <textarea
                rows={2}
                value={resNotas}
                onChange={(e) => setResNotas(e.target.value)}
                placeholder="Notas para el estudio (opcional)"
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs resize-none"
              />

              {/* Desglose transparente */}
              <div className="rounded-xl bg-gray-50 border border-gray-200 p-3 text-xs space-y-1">
                <div className="flex justify-between text-gray-600">
                  <span>Tarifa del estudio ({resCantidad} {resModalidad === 'hora' ? 'h' : 'd'})</span>
                  <span>${subtotalEstudio.toLocaleString('es-CO')} COP</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Tarifa de servicio INK</span>
                  <span>${tarifaServicio.toLocaleString('es-CO')} COP</span>
                </div>
                <div className="flex justify-between font-black text-gray-900 pt-1.5 border-t border-gray-200 text-sm">
                  <span>Total a pagar</span>
                  <span>${totalPagar.toLocaleString('es-CO')} COP</span>
                </div>
              </div>

              {errorRes && <p className="text-xs font-semibold text-[#B3202F]">{errorRes}</p>}

              <button
                type="submit"
                disabled={enviando}
                className="w-full py-3 rounded-xl text-white text-xs font-black uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                style={{ backgroundColor: MP_BLUE }}
              >
                {enviando ? <LoaderCircle size={14} className="animate-spin" /> : null}
                {enviando ? 'Conectando con Mercado Pago...' : 'Pagar y reservar con Mercado Pago'}
              </button>
            </form>
          </div>
        </div>
      )}

      <footer className="border-t border-gray-200 pt-6 pb-20 md:pb-6 px-4 mt-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-gray-400 text-[12px] gap-3">
          <p className="text-[9.5px] sm:text-[12px] whitespace-nowrap">© {new Date().getFullYear()} Tattoo Artist Colombia — Todos los derechos reservados.</p>
          <span className="text-gray-300">Desarrollado por INKognito</span>
        </div>
      </footer>
    </div>
  )
}
