import { useEffect, useRef, useState } from 'react'
import { X, Plus, Trash2, CalendarOff, ClipboardList, Settings, BedDouble, CreditCard, Copy, Check, Camera, LoaderCircle } from 'lucide-react'
import { AMENIDADES_HOTEL, TIPOS_ALOJAMIENTO, POLITICAS_CANCELACION } from '../../../lib/storeHotel'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export default function HotelOwnerPanel({ open, onClose, hotel, token, habitacionesIniciales = [], onRefresh }) {
  const [tab, setTab] = useState('habitaciones')
  const [habitaciones, setHabitaciones] = useState(habitacionesIniciales)
  const [bloqueos, setBloqueos] = useState([])
  const [reservas, setReservas] = useState([])
  const [copiado, setCopiado] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [subiendo, setSubiendo] = useState(false)
  const [msg, setMsg] = useState(null)

  const [nuevaHab, setNuevaHab] = useState({
    nombre: '', descripcion: '', capacidad_personas: 2, camas: '', precio_noche: '',
    unidades_totales: 1, incluye_desayuno: false, fotos: [],
  })
  const [nuevoBloqueo, setNuevoBloqueo] = useState({ habitacion_id: '', fecha: '', unidades_bloqueadas: 1, motivo: 'Reserva mostrador' })
  const [perfil, setPerfil] = useState({
    nombre: hotel?.nombre || '', bio: hotel?.bio || '', direccion: hotel?.direccion || '',
    whatsapp: hotel?.whatsapp || '', google_maps_url: hotel?.google_maps_url || '',
    rnt_numero: hotel?.rnt_numero || '', tipo_alojamiento: hotel?.tipo_alojamiento || 'hotel',
    amenidades: Array.isArray(hotel?.amenidades) ? hotel.amenidades : [],
    checkin_hora: hotel?.checkin_hora || '15:00', checkout_hora: hotel?.checkout_hora || '12:00',
    politica_cancelacion: hotel?.politica_cancelacion || 'moderada',
    modalidad_cobro: hotel?.modalidad_cobro || 'ambas',
    porcentaje_anticipo: hotel?.porcentaje_anticipo || 30,
  })
  const fotoHabRef = useRef(null)

  useEffect(() => { setHabitaciones(habitacionesIniciales) }, [habitacionesIniciales])

  useEffect(() => {
    if (!open || !token) return
    if (tab === 'bloqueos') {
      fetch(`${PANEL_URL}/api/hoteles-bloqueos-por-token?token=${encodeURIComponent(token)}`)
        .then((r) => r.ok ? r.json() : { items: [] })
        .then((d) => setBloqueos(d.items || []))
        .catch(() => {})
    }
    if (tab === 'reservas') {
      fetch(`${PANEL_URL}/api/hoteles-reservas-por-token?token=${encodeURIComponent(token)}`)
        .then((r) => r.ok ? r.json() : { items: [] })
        .then((d) => setReservas(d.items || []))
        .catch(() => {})
    }
  }, [open, tab, token])

  if (!open) return null

  const subirFotoHab = async (file) => {
    if (!file) return
    setSubiendo(true)
    try {
      const cfg = await fetch(`${PANEL_URL}/api/upload-config`).then((r) => r.json())
      const fd = new FormData()
      fd.append('file', file)
      fd.append('upload_preset', cfg.upload_preset)
      fd.append('folder', 'inkognito-hoteles')
      const up = await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloud_name}/image/upload`, { method: 'POST', body: fd }).then((r) => r.json())
      if (up.secure_url) {
        setNuevaHab((h) => ({ ...h, fotos: [...h.fotos, up.secure_url].slice(0, 4) }))
      }
    } catch {} finally {
      setSubiendo(false)
    }
  }

  const crearHabitacion = async (e) => {
    e.preventDefault()
    setGuardando(true)
    setMsg(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/hoteles-habitaciones-por-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...nuevaHab, token }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Error guardando habitación')
      setHabitaciones((prev) => [data.item, ...prev])
      setNuevaHab({ nombre: '', descripcion: '', capacidad_personas: 2, camas: '', precio_noche: '', unidades_totales: 1, incluye_desayuno: false, fotos: [] })
      setMsg('Habitación agregada correctamente.')
      onRefresh?.()
    } catch (err) {
      setMsg(err.message)
    } finally {
      setGuardando(false)
    }
  }

  const pausarHabitacion = async (id) => {
    if (!confirm('¿Ocultar esta habitación del catálogo público?')) return
    await fetch(`${PANEL_URL}/api/hoteles-habitaciones-por-token/${id}?token=${encodeURIComponent(token)}`, { method: 'DELETE' })
    setHabitaciones((prev) => prev.filter((h) => h.id !== id))
    onRefresh?.()
  }

  const crearBloqueo = async (e) => {
    e.preventDefault()
    if (!nuevoBloqueo.habitacion_id || !nuevoBloqueo.fecha) return
    setGuardando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/hoteles-bloqueos-por-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...nuevoBloqueo, token }),
      })
      if (res.ok) {
        const d = await fetch(`${PANEL_URL}/api/hoteles-bloqueos-por-token?token=${encodeURIComponent(token)}`).then((r) => r.json())
        setBloqueos(d.items || [])
        setNuevoBloqueo((b) => ({ ...b, fecha: '' }))
      }
    } finally { setGuardando(false) }
  }

  const quitarBloqueo = async (id) => {
    await fetch(`${PANEL_URL}/api/hoteles-bloqueos-por-token?token=${encodeURIComponent(token)}&id=${id}`, { method: 'DELETE' })
    setBloqueos((prev) => prev.filter((b) => b.id !== id))
  }

  const cambiarEstadoReserva = async (id, estado) => {
    const res = await fetch(`${PANEL_URL}/api/hoteles-reservas-estado-por-token/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, estado }),
    })
    if (res.ok) {
      setReservas((prev) => prev.map((r) => r.id === id ? { ...r, estado } : r))
    }
  }

  const guardarPerfil = async (e) => {
    e.preventDefault()
    setGuardando(true)
    setMsg(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/hoteles-perfil-por-token`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...perfil, token }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Error guardando perfil')
      setMsg('Perfil del hotel actualizado.')
      onRefresh?.()
    } catch (err) {
      setMsg(err.message)
    } finally {
      setGuardando(false)
    }
  }

  const linkPublico = `${typeof window !== 'undefined' ? window.location.origin : 'https://inkognito-ecosystem.com'}/store/hoteles/${hotel.slug || hotel.id}`
  const copiarLink = () => {
    navigator.clipboard?.writeText(linkPublico).then(() => {
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1800)
    }).catch(() => {})
  }

  const inputCls = 'w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs sm:text-sm text-zinc-900 focus:outline-none focus:border-[#C9A84C]'

  return (
    <div className="fixed inset-0 z-[80] bg-black/60 flex justify-end">
      <div className="w-full max-w-xl bg-white h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#9A7B2C]">Panel del Hotelero</p>
            <h2 className="text-base font-black text-zinc-900 truncate">{hotel.nombre}</h2>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={copiarLink} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer">
              {copiado ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
              {copiado ? 'Copiado' : 'Link público'}
            </button>
            <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-500 hover:text-zinc-900 cursor-pointer">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Estado RNT & MP */}
        <div className="px-5 py-2.5 bg-zinc-50 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className={`font-bold ${hotel.activo ? 'text-emerald-700' : 'text-amber-700'}`}>
            {hotel.activo ? '✓ Publicado en Store' : '⏳ Pendiente validación RNT'}
          </span>
          <a
            href={`${PANEL_URL}/api/estudios-mp-conectar?token=${encodeURIComponent(token)}`}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold text-[11px] ${
              hotel.mp_conectado ? 'bg-emerald-100 text-emerald-800' : 'bg-[#3483FA] text-white'
            }`}
          >
            <CreditCard size={12} />
            {hotel.mp_conectado ? 'Mercado Pago conectado' : 'Conectar Mercado Pago'}
          </a>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-4 border-b border-zinc-200 text-[11px] font-bold">
          {[
            ['habitaciones', 'Habitaciones', BedDouble],
            ['bloqueos', 'Bloqueos', CalendarOff],
            ['reservas', 'Reservas', ClipboardList],
            ['perfil', 'Mi Hotel', Settings],
          ].map(([k, lbl, Icon]) => (
            <button
              key={k}
              type="button"
              onClick={() => { setTab(k); setMsg(null) }}
              className={`py-3 flex flex-col items-center gap-1 border-b-2 transition-colors cursor-pointer ${
                tab === k ? 'border-[#9A7B2C] text-[#9A7B2C]' : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <Icon size={15} />
              <span>{lbl}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {msg && (
            <p className="text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-3.5 py-2.5">
              {msg}
            </p>
          )}

          {tab === 'habitaciones' && (
            <>
              <form onSubmit={crearHabitacion} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 space-y-3">
                <p className="text-xs font-black text-zinc-900 flex items-center gap-1.5"><Plus size={14} /> Agregar tipo de habitación</p>
                <input required placeholder="Nombre (Ej. Doble Estándar con A/C)" value={nuevaHab.nombre} onChange={(e) => setNuevaHab((h) => ({ ...h, nombre: e.target.value }))} className={inputCls} />
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 block mb-1">Tarifa / noche *</label>
                    <input required type="number" min={10000} step={1000} placeholder="120000" value={nuevaHab.precio_noche} onChange={(e) => setNuevaHab((h) => ({ ...h, precio_noche: e.target.value }))} className={inputCls} />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 block mb-1">Capacidad</label>
                    <input type="number" min={1} max={20} value={nuevaHab.capacidad_personas} onChange={(e) => setNuevaHab((h) => ({ ...h, capacidad_personas: e.target.value }))} className={inputCls} />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 block mb-1">Unidades</label>
                    <input type="number" min={1} max={200} value={nuevaHab.unidades_totales} onChange={(e) => setNuevaHab((h) => ({ ...h, unidades_totales: e.target.value }))} className={inputCls} />
                  </div>
                </div>
                <input placeholder="Camas (Ej. 1 cama doble + baño privado)" value={nuevaHab.camas} onChange={(e) => setNuevaHab((h) => ({ ...h, camas: e.target.value }))} className={inputCls} />
                <textarea rows={2} placeholder="Descripción breve..." value={nuevaHab.descripcion} onChange={(e) => setNuevaHab((h) => ({ ...h, descripcion: e.target.value }))} className={`${inputCls} resize-none`} />
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                    <input type="checkbox" checked={nuevaHab.incluye_desayuno} onChange={(e) => setNuevaHab((h) => ({ ...h, incluye_desayuno: e.target.checked }))} />
                    Incluye desayuno
                  </label>
                  <input ref={fotoHabRef} type="file" accept="image/*" className="hidden" onChange={(e) => subirFotoHab(e.target.files?.[0])} />
                  <button type="button" disabled={subiendo} onClick={() => fotoHabRef.current?.click()} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 bg-white text-xs font-semibold text-zinc-700 cursor-pointer">
                    {subiendo ? <LoaderCircle size={13} className="animate-spin" /> : <Camera size={13} />}
                    Foto ({nuevaHab.fotos.length}/4)
                  </button>
                </div>
                {nuevaHab.fotos.length > 0 && (
                  <div className="flex gap-2">
                    {nuevaHab.fotos.map((u, i) => <img key={i} src={u} alt="" className="w-14 h-14 rounded-lg object-cover border border-zinc-200" />)}
                  </div>
                )}
                <button type="submit" disabled={guardando} className="w-full py-2.5 rounded-full bg-zinc-900 text-[#E6C767] text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-50">
                  {guardando ? 'Guardando...' : 'Publicar habitación'}
                </button>
              </form>

              <div className="space-y-2.5">
                {habitaciones.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-4">Aún no has creado habitaciones.</p>
                ) : habitaciones.map((h) => (
                  <div key={h.id} className="rounded-xl border border-zinc-200 p-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-zinc-900 truncate">{h.nombre}</p>
                      <p className="text-xs text-zinc-500">
                        ${Number(h.precio_noche).toLocaleString('es-CO')} / noche · {h.capacidad_personas} pers. · {h.unidades_totales} u.
                      </p>
                    </div>
                    <button type="button" onClick={() => pausarHabitacion(h.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer" title="Ocultar habitación">
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'bloqueos' && (
            <>
              <form onSubmit={crearBloqueo} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 space-y-3">
                <p className="text-xs font-black text-zinc-900">Bloquear fecha (anti-overbooking)</p>
                <p className="text-[11px] text-zinc-500">Si llenaste habitaciones por mostrador o WhatsApp, bloquéalas aquí en 1 toque.</p>
                <select required value={nuevoBloqueo.habitacion_id} onChange={(e) => setNuevoBloqueo((b) => ({ ...b, habitacion_id: e.target.value }))} className={inputCls}>
                  <option value="">Selecciona habitación...</option>
                  {habitaciones.map((h) => <option key={h.id} value={h.id}>{h.nombre} ({h.unidades_totales} u.)</option>)}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input required type="date" value={nuevoBloqueo.fecha} onChange={(e) => setNuevoBloqueo((b) => ({ ...b, fecha: e.target.value }))} className={inputCls} />
                  <input type="number" min={1} placeholder="Unidades" value={nuevoBloqueo.unidades_bloqueadas} onChange={(e) => setNuevoBloqueo((b) => ({ ...b, unidades_bloqueadas: e.target.value }))} className={inputCls} />
                </div>
                <button type="submit" disabled={guardando} className="w-full py-2.5 rounded-full bg-zinc-900 text-[#E6C767] text-xs font-black uppercase tracking-wider cursor-pointer">
                  Bloquear fecha
                </button>
              </form>

              <div className="space-y-2">
                {bloqueos.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-4">No tienes fechas bloqueadas manualmente.</p>
                ) : bloqueos.map((b) => (
                  <div key={b.id} className="rounded-xl border border-zinc-200 p-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-zinc-900">{b.habitacion_nombre}</p>
                      <p className="text-[11px] text-zinc-500">{String(b.fecha).slice(0, 10)} · {b.unidades_bloqueadas} u. bloqueadas</p>
                    </div>
                    <button type="button" onClick={() => quitarBloqueo(b.id)} className="text-xs font-bold text-red-600 hover:underline cursor-pointer">Liberar</button>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'reservas' && (
            <div className="space-y-3">
              {reservas.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-8">Todavía no tienes reservas confirmadas.</p>
              ) : reservas.map((r) => (
                <div key={r.id} className="rounded-xl border border-zinc-200 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-zinc-900">{r.codigo_corto} · {r.habitacion_nombre}</span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700">{r.estado}</span>
                  </div>
                  <p className="text-xs text-zinc-600">
                    {String(r.fecha_checkin).slice(0, 10)} → {String(r.fecha_checkout).slice(0, 10)} ({r.noches} noches · {r.huespedes} pers.)
                  </p>
                  <p className="text-xs text-zinc-700 font-semibold">
                    Huésped: {r.cliente_nombre} · {r.cliente_telefono}
                  </p>
                  <p className="text-xs text-emerald-700 font-bold">
                    Pagado online: ${Number(r.monto_cobro_hotel).toLocaleString('es-CO')}
                    {r.saldo_en_sitio > 0 ? ` · Cobrar en recepción: $${Number(r.saldo_en_sitio).toLocaleString('es-CO')}` : ' (100% pagado)'}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {['checkin', 'completado', 'no_show'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => cambiarEstadoReserva(r.id, st)}
                        className="px-2.5 py-1 rounded-lg border border-zinc-200 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                      >
                        Marcar {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'perfil' && (
            <form onSubmit={guardarPerfil} className="space-y-3">
              <div>
                <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Nombre</label>
                <input value={perfil.nombre} onChange={(e) => setPerfil((p) => ({ ...p, nombre: e.target.value }))} className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">RNT</label>
                  <input value={perfil.rnt_numero} onChange={(e) => setPerfil((p) => ({ ...p, rnt_numero: e.target.value }))} className={inputCls} />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Tipo</label>
                  <select value={perfil.tipo_alojamiento} onChange={(e) => setPerfil((p) => ({ ...p, tipo_alojamiento: e.target.value }))} className={inputCls}>
                    {TIPOS_ALOJAMIENTO.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Modalidad cobro</label>
                  <select value={perfil.modalidad_cobro} onChange={(e) => setPerfil((p) => ({ ...p, modalidad_cobro: e.target.value }))} className={inputCls}>
                    <option value="ambas">Anticipo o 100%</option>
                    <option value="anticipo">Solo anticipo</option>
                    <option value="total">Solo 100%</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">% Anticipo</label>
                  <select value={perfil.porcentaje_anticipo} onChange={(e) => setPerfil((p) => ({ ...p, porcentaje_anticipo: Number(e.target.value) }))} className={inputCls}>
                    {[20, 30, 40, 50, 60, 70].map((v) => <option key={v} value={v}>{v}%</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Hora de entrada</label>
                  <input type="time" value={perfil.checkin_hora} onChange={(e) => setPerfil((p) => ({ ...p, checkin_hora: e.target.value }))} className={inputCls} />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Hora de salida</label>
                  <input type="time" value={perfil.checkout_hora} onChange={(e) => setPerfil((p) => ({ ...p, checkout_hora: e.target.value }))} className={inputCls} />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Política de cancelación</label>
                <select value={perfil.politica_cancelacion} onChange={(e) => setPerfil((p) => ({ ...p, politica_cancelacion: e.target.value }))} className={inputCls}>
                  {POLITICAS_CANCELACION.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Amenidades</label>
                <div className="flex flex-wrap gap-1.5">
                  {AMENIDADES_HOTEL.map((a) => {
                    const act = perfil.amenidades.includes(a.key)
                    return (
                      <button
                        key={a.key}
                        type="button"
                        onClick={() => setPerfil((p) => ({ ...p, amenidades: act ? p.amenidades.filter((x) => x !== a.key) : [...p.amenidades, a.key] }))}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${act ? 'bg-zinc-900 text-[#E6C767] border-zinc-900' : 'bg-white text-zinc-600 border-zinc-200'}`}
                      >
                        {a.label}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Descripción</label>
                <textarea rows={3} value={perfil.bio} onChange={(e) => setPerfil((p) => ({ ...p, bio: e.target.value }))} className={`${inputCls} resize-none`} />
              </div>
              <button type="submit" disabled={guardando} className="w-full py-3 rounded-full bg-zinc-900 text-[#E6C767] text-xs font-black uppercase tracking-wider cursor-pointer">
                {guardando ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
