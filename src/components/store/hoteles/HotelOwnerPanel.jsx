import { useEffect, useRef, useState } from 'react'
import { ecosystemConfirm } from '../../common/EcosystemConfirmHost'
import {
  X, Plus, Trash2, CalendarOff, ClipboardList, Settings, BedDouble,
  CreditCard, Camera, LoaderCircle, Pencil, ChevronDown, Info, ImagePlus, Building2,
} from 'lucide-react'
import { AMENIDADES_HOTEL, TIPOS_ALOJAMIENTO, POLITICAS_CANCELACION } from '../../../lib/storeHotel'
import { subirImagenMedia } from '../../../lib/mediaUpload'
import SelectLimpio from '../../common/SelectLimpio'
import { SelectorPinMapa } from '../../common/MapaUbicacion'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

const ESTADO_RESERVA_UI = {
  aprobado: { label: 'Confirmada', cls: 'bg-blue-100 text-blue-800' },
  checkin: { label: 'Huésped ingresó', cls: 'bg-emerald-100 text-emerald-800' },
  completado: { label: 'Estadía finalizada', cls: 'bg-zinc-200 text-zinc-800' },
  no_show: { label: 'No se presentó', cls: 'bg-red-100 text-red-700' },
  cancelado: { label: 'Cancelada', cls: 'bg-zinc-100 text-zinc-500' },
}

export default function HotelOwnerPanel({ open, onClose, hotel, token, habitacionesIniciales = [], onRefresh }) {
  const esDemo = import.meta.env.DEV && token === 'demo-token'
  const [tab, setTab] = useState('habitaciones')
  const [habitaciones, setHabitaciones] = useState(habitacionesIniciales)
  const [bloqueos, setBloqueos] = useState([])
  const [reservas, setReservas] = useState([])
  const [guardando, setGuardando] = useState(false)
  const [subiendo, setSubiendo] = useState(false)
  const [msg, setMsg] = useState(null)

  // Habitación expandida para ver/editar su configuración
  const [editHabId, setEditHabId] = useState(null)
  const [editForm, setEditForm] = useState(null)

  const [nuevaHab, setNuevaHab] = useState({
    nombre: '', descripcion: '', capacidad_personas: 2, camas: '', precio_noche: '',
    unidades_totales: 1, incluye_desayuno: false, fotos: [],
  })
  const [nuevoBloqueo, setNuevoBloqueo] = useState({
    habitacion_id: '', fecha: '', unidades_bloqueadas: 1, motivo: 'Reserva por mostrador',
  })
  const [perfil, setPerfil] = useState({
    nombre: hotel?.nombre || '', bio: hotel?.bio || '', direccion: hotel?.direccion || '',
    lat: hotel?.lat ?? null, lng: hotel?.lng ?? null,
    whatsapp: hotel?.whatsapp || '', google_maps_url: hotel?.google_maps_url || '',
    logo_url: hotel?.logo_url || '', foto_portada: hotel?.foto_portada || '',
    rnt_numero: hotel?.rnt_numero || '', tipo_alojamiento: hotel?.tipo_alojamiento || 'hotel',
    amenidades: Array.isArray(hotel?.amenidades) ? hotel.amenidades : [],
    checkin_hora: hotel?.checkin_hora || '15:00', checkout_hora: hotel?.checkout_hora || '12:00',
    politica_cancelacion: hotel?.politica_cancelacion || 'moderada',
    modalidad_cobro: hotel?.modalidad_cobro || 'ambas',
    porcentaje_anticipo: hotel?.porcentaje_anticipo || 30,
  })
  const fotoHabRef = useRef(null)
  const fotoEditRef = useRef(null)
  const logoPerfilRef = useRef(null)
  const portadaPerfilRef = useRef(null)

  useEffect(() => { setHabitaciones(habitacionesIniciales) }, [habitacionesIniciales])

  useEffect(() => {
    if (!open || !token) return
    if (esDemo) {
      if (tab === 'bloqueos' && bloqueos.length === 0) {
        setBloqueos([
          {
            id: 1,
            habitacion_nombre: habitacionesIniciales[0]?.nombre || 'Habitación Sencilla Ejecutiva',
            fecha: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
            unidades_bloqueadas: 1,
            motivo: 'Reserva por mostrador',
          },
        ])
      }
      if (tab === 'reservas' && reservas.length === 0) {
        const hoy = new Date()
        const d1 = new Date(hoy.getTime() + 86400000).toISOString().slice(0, 10)
        const d2 = new Date(hoy.getTime() + 86400000 * 3).toISOString().slice(0, 10)
        setReservas([
          {
            id: 501,
            codigo_corto: 'HTL-48219',
            habitacion_nombre: habitacionesIniciales[0]?.nombre || 'Habitación Sencilla Ejecutiva',
            estado: 'aprobado',
            fecha_checkin: d1,
            fecha_checkout: d2,
            noches: 2,
            huespedes: 2,
            cliente_nombre: 'Camila Restrepo',
            cliente_telefono: '573115550192',
            monto_cobro_hotel: 75000,
            saldo_en_sitio: 175000,
          },
          {
            id: 502,
            codigo_corto: 'HTL-73904',
            habitacion_nombre: habitacionesIniciales[1]?.nombre || 'Suite Doble Superior',
            estado: 'checkin',
            fecha_checkin: hoy.toISOString().slice(0, 10),
            fecha_checkout: d1,
            noches: 1,
            huespedes: 3,
            cliente_nombre: 'Andrés Morales',
            cliente_telefono: '573004449812',
            monto_cobro_hotel: 185000,
            saldo_en_sitio: 0,
          },
        ])
      }
      return
    }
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
  }, [open, tab, token, esDemo])

  if (!open) return null

  const subirFotoCloudinary = async (file, onUrl) => {
    if (!file) return
    if (esDemo) {
      const localUrl = URL.createObjectURL(file)
      onUrl(localUrl)
      return
    }
    setSubiendo(true)
    try {
      const cfg = await fetch(`${PANEL_URL}/api/upload-config`).then((r) => r.ok ? r.json() : {}).catch(() => ({}))
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-hoteles',
        cloud_name: cfg.cloud_name,
        upload_preset: cfg.upload_preset,
        maxDimension: 1600,
      })
      if (url) onUrl(url)
    } catch {} finally {
      setSubiendo(false)
    }
  }

  const crearHabitacion = async (e) => {
    e.preventDefault()
    setGuardando(true)
    setMsg(null)
    try {
      if (esDemo) {
        const fake = {
          ...nuevaHab,
          id: Date.now(),
          precio_noche: Number(nuevaHab.precio_noche) || 100000,
          capacidad_personas: Number(nuevaHab.capacidad_personas) || 2,
          unidades_totales: Number(nuevaHab.unidades_totales) || 1,
        }
        setHabitaciones((prev) => [fake, ...prev])
        setNuevaHab({ nombre: '', descripcion: '', capacidad_personas: 2, camas: '', precio_noche: '', unidades_totales: 1, incluye_desayuno: false, fotos: [] })
        setMsg('Habitación agregada (vista previa local).')
        return
      }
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

  const abrirEdicionHab = (h) => {
    if (editHabId === h.id) {
      setEditHabId(null)
      setEditForm(null)
      return
    }
    setEditHabId(h.id)
    setEditForm({
      nombre: h.nombre || '',
      descripcion: h.descripcion || '',
      capacidad_personas: h.capacidad_personas || 2,
      camas: h.camas || '',
      precio_noche: h.precio_noche || '',
      unidades_totales: h.unidades_totales || 1,
      incluye_desayuno: !!h.incluye_desayuno,
      fotos: Array.isArray(h.fotos) ? h.fotos : [],
    })
  }

  const guardarEdicionHab = async (e) => {
    e.preventDefault()
    if (!editHabId || !editForm) return
    setGuardando(true)
    setMsg(null)
    try {
      if (esDemo) {
        setHabitaciones((prev) => prev.map((h) => h.id === editHabId ? {
          ...h,
          ...editForm,
          precio_noche: Number(editForm.precio_noche) || h.precio_noche,
          capacidad_personas: Number(editForm.capacidad_personas) || h.capacidad_personas,
          unidades_totales: Number(editForm.unidades_totales) || h.unidades_totales,
        } : h))
        setEditHabId(null)
        setEditForm(null)
        setMsg('Cambios guardados en la habitación (vista previa local).')
        return
      }
      const res = await fetch(`${PANEL_URL}/api/hoteles-habitaciones-por-token/${editHabId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editForm, token }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No se pudo actualizar la habitación.')
      setHabitaciones((prev) => prev.map((h) => h.id === editHabId ? data.item : h))
      setEditHabId(null)
      setEditForm(null)
      setMsg('Habitación actualizada correctamente.')
      onRefresh?.()
    } catch (err) {
      setMsg(err.message)
    } finally {
      setGuardando(false)
    }
  }

  const pausarHabitacion = async (id) => {
    if (!(await ecosystemConfirm('¿Ocultar esta habitación del catálogo público?', { title: 'Ocultar habitación', confirmText: 'Ocultar', danger: true }))) return
    if (!esDemo) {
      await fetch(`${PANEL_URL}/api/hoteles-habitaciones-por-token/${id}?token=${encodeURIComponent(token)}`, { method: 'DELETE' })
    }
    setHabitaciones((prev) => prev.filter((h) => h.id !== id))
    if (editHabId === id) { setEditHabId(null); setEditForm(null) }
    onRefresh?.()
  }

  const crearBloqueo = async (e) => {
    e.preventDefault()
    if (!nuevoBloqueo.habitacion_id || !nuevoBloqueo.fecha) return
    setGuardando(true)
    try {
      if (esDemo) {
        const hab = habitaciones.find((h) => String(h.id) === String(nuevoBloqueo.habitacion_id))
        setBloqueos((prev) => [
          { id: Date.now(), habitacion_nombre: hab?.nombre || 'Habitación', fecha: nuevoBloqueo.fecha, unidades_bloqueadas: Number(nuevoBloqueo.unidades_bloqueadas) || 1, motivo: nuevoBloqueo.motivo },
          ...prev,
        ])
        setNuevoBloqueo((b) => ({ ...b, fecha: '' }))
        return
      }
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
    if (!esDemo) {
      await fetch(`${PANEL_URL}/api/hoteles-bloqueos-por-token?token=${encodeURIComponent(token)}&id=${id}`, { method: 'DELETE' })
    }
    setBloqueos((prev) => prev.filter((b) => b.id !== id))
  }

  const cambiarEstadoReserva = async (id, estado) => {
    if (esDemo) {
      setReservas((prev) => prev.map((r) => r.id === id ? { ...r, estado } : r))
      return
    }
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
      if (esDemo) {
        setMsg('Perfil actualizado (vista previa local).')
        return
      }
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

  const inputCls = 'w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs sm:text-sm text-zinc-900 focus:outline-none focus:border-[#C9A84C]'
  const habSeleccionadaBloqueo = habitaciones.find((h) => String(h.id) === String(nuevoBloqueo.habitacion_id))

  return (
    <div className="fixed inset-0 z-[80] bg-black/60 flex justify-end">
      <div className="w-full max-w-xl bg-white h-full flex flex-col shadow-2xl">
        {/* Header limpio con identidad (logo + nombre del hotel) */}
        <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {perfil.logo_url ? (
              <img
                src={perfil.logo_url}
                alt={`Logo ${perfil.nombre || hotel.nombre}`}
                className="w-11 h-11 rounded-xl object-cover border border-zinc-200 bg-zinc-50 flex-shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl bg-zinc-900 text-[#E6C767] flex items-center justify-center flex-shrink-0">
                <Building2 size={20} />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#9A7B2C]">
                Panel administrativo del hotel
              </p>
              <h2 className="text-base font-black text-zinc-900 truncate">{perfil.nombre || hotel.nombre}</h2>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar panel" className="w-8 h-8 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-500 hover:text-zinc-900 flex-shrink-0 cursor-pointer">
            <X size={16} />
          </button>
        </div>

        {/* Estado RNT & Mercado Pago */}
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
                <textarea rows={2} placeholder="Descripción breve de esta habitación..." value={nuevaHab.descripcion} onChange={(e) => setNuevaHab((h) => ({ ...h, descripcion: e.target.value }))} className={`${inputCls} resize-none`} />

                <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                  <input type="checkbox" checked={nuevaHab.incluye_desayuno} onChange={(e) => setNuevaHab((h) => ({ ...h, incluye_desayuno: e.target.checked }))} className="accent-zinc-900" />
                  Incluye desayuno
                </label>

                {/* Carga clara de fotos de la habitación */}
                <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-3 space-y-2">
                  <input
                    ref={fotoHabRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => subirFotoCloudinary(e.target.files?.[0], (url) => setNuevaHab((h) => ({ ...h, fotos: [...h.fotos, url].slice(0, 4) })))}
                  />
                  <button
                    type="button"
                    disabled={subiendo || nuevaHab.fotos.length >= 4}
                    onClick={() => fotoHabRef.current?.click()}
                    className="w-full py-2 px-3 rounded-lg bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-xs font-bold text-zinc-800 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {subiendo ? <LoaderCircle size={14} className="animate-spin" /> : <Camera size={14} className="text-[#9A7B2C]" />}
                    {subiendo ? 'Subiendo foto...' : `Subir fotos de la habitación (${nuevaHab.fotos.length}/4)`}
                  </button>
                  <p className="text-[10.5px] text-zinc-400 text-center">
                    Agrega fotos reales de la cama, el baño y la vista (máximo 4 fotos por tipo de habitación).
                  </p>
                  {nuevaHab.fotos.length > 0 && (
                    <div className="flex gap-2 pt-1 flex-wrap">
                      {nuevaHab.fotos.map((u, i) => (
                        <div key={i} className="relative">
                          <img src={u} alt="" className="w-14 h-14 rounded-lg object-cover border border-zinc-200" />
                          <button
                            type="button"
                            onClick={() => setNuevaHab((h) => ({ ...h, fotos: h.fotos.filter((_, idx) => idx !== i) }))}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[10px] cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button type="submit" disabled={guardando} className="w-full py-2.5 rounded-full bg-zinc-900 text-[#E6C767] text-xs font-black cursor-pointer disabled:opacity-50">
                  {guardando ? 'Guardando...' : 'Publicar habitación'}
                </button>
              </form>

              {/* Listado de habitaciones existentes — clickeables para ver y editar */}
              <div className="space-y-2.5">
                <p className="text-[11px] font-bold text-zinc-400">
                  Tus habitaciones publicadas ({habitaciones.length})
                </p>
                {habitaciones.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-4">Aún no has creado habitaciones.</p>
                ) : habitaciones.map((h) => {
                  const abierta = editHabId === h.id
                  const fotosHab = Array.isArray(h.fotos) ? h.fotos : []
                  return (
                    <div key={h.id} className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
                      <div className="p-3 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => abrirEdicionHab(h)}
                          className="flex-1 min-w-0 text-left flex items-center gap-3 cursor-pointer"
                        >
                          {fotosHab[0] ? (
                            <img src={fotosHab[0]} alt="" className="w-11 h-11 rounded-lg object-cover border border-zinc-200 flex-shrink-0" />
                          ) : (
                            <div className="w-11 h-11 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-400 flex-shrink-0">
                              <BedDouble size={18} />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-zinc-900 truncate">{h.nombre}</p>
                            <p className="text-xs text-zinc-500">
                              ${Number(h.precio_noche).toLocaleString('es-CO')} / noche · {h.capacidad_personas} pers. · {h.unidades_totales} u.
                            </p>
                          </div>
                        </button>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => abrirEdicionHab(h)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 text-[11px] font-bold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                          >
                            <Pencil size={12} />
                            <span>{abierta ? 'Cerrar' : 'Ver / Editar'}</span>
                            <ChevronDown size={12} className={`transition-transform ${abierta ? 'rotate-180' : ''}`} />
                          </button>
                          <button type="button" onClick={() => pausarHabitacion(h.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer" title="Ocultar habitación">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Panel desplegable de edición completa de la habitación */}
                      {abierta && editForm && (
                        <form onSubmit={guardarEdicionHab} className="p-3.5 pt-3 border-t border-zinc-200 bg-zinc-50 space-y-2.5">
                          <div>
                            <label className="text-[10px] font-bold text-zinc-500 block mb-1">Nombre de la habitación</label>
                            <input required value={editForm.nombre} onChange={(e) => setEditForm((f) => ({ ...f, nombre: e.target.value }))} className={inputCls} />
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="text-[10px] font-bold text-zinc-500 block mb-1">Tarifa / noche</label>
                              <input required type="number" min={10000} step={1000} value={editForm.precio_noche} onChange={(e) => setEditForm((f) => ({ ...f, precio_noche: e.target.value }))} className={inputCls} />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-zinc-500 block mb-1">Capacidad</label>
                              <input type="number" min={1} max={20} value={editForm.capacidad_personas} onChange={(e) => setEditForm((f) => ({ ...f, capacidad_personas: e.target.value }))} className={inputCls} />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-zinc-500 block mb-1">Unidades</label>
                              <input type="number" min={1} max={200} value={editForm.unidades_totales} onChange={(e) => setEditForm((f) => ({ ...f, unidades_totales: e.target.value }))} className={inputCls} />
                            </div>
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-zinc-500 block mb-1">Camas</label>
                            <input value={editForm.camas} onChange={(e) => setEditForm((f) => ({ ...f, camas: e.target.value }))} className={inputCls} />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-zinc-500 block mb-1">Descripción</label>
                            <textarea rows={2} value={editForm.descripcion} onChange={(e) => setEditForm((f) => ({ ...f, descripcion: e.target.value }))} className={`${inputCls} resize-none`} />
                          </div>
                          <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                            <input type="checkbox" checked={editForm.incluye_desayuno} onChange={(e) => setEditForm((f) => ({ ...f, incluye_desayuno: e.target.checked }))} className="accent-zinc-900" />
                            Incluye desayuno
                          </label>

                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold uppercase text-zinc-500">Fotos ({editForm.fotos.length}/4)</span>
                              <input
                                ref={fotoEditRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => subirFotoCloudinary(e.target.files?.[0], (url) => setEditForm((f) => ({ ...f, fotos: [...f.fotos, url].slice(0, 4) })))}
                              />
                              <button
                                type="button"
                                disabled={subiendo || editForm.fotos.length >= 4}
                                onClick={() => fotoEditRef.current?.click()}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#9A7B2C] hover:underline cursor-pointer disabled:opacity-40"
                              >
                                <Camera size={12} /> Agregar foto
                              </button>
                            </div>
                            {editForm.fotos.length > 0 && (
                              <div className="flex gap-2 flex-wrap">
                                {editForm.fotos.map((u, i) => (
                                  <div key={i} className="relative">
                                    <img src={u} alt="" className="w-14 h-14 rounded-lg object-cover border border-zinc-200" />
                                    <button
                                      type="button"
                                      onClick={() => setEditForm((f) => ({ ...f, fotos: f.fotos.filter((_, idx) => idx !== i) }))}
                                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[10px] cursor-pointer"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex gap-2 pt-1">
                            <button type="button" onClick={() => { setEditHabId(null); setEditForm(null) }} className="flex-1 py-2 rounded-full border border-zinc-300 bg-white text-zinc-700 text-xs font-bold cursor-pointer">
                              Cancelar
                            </button>
                            <button type="submit" disabled={guardando} className="flex-1 py-2 rounded-full bg-zinc-900 text-[#E6C767] text-xs font-bold cursor-pointer disabled:opacity-50">
                              {guardando ? 'Guardando...' : 'Guardar cambios'}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  )
                })}
              </div>
            </>
          )}

          {tab === 'bloqueos' && (
            <>
              <form onSubmit={crearBloqueo} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 space-y-3">
                <p className="text-xs font-black text-zinc-900">Bloquear fecha manualmente</p>
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Si ya ocupaste habitaciones por mostrador o WhatsApp, bloquéalas aquí para evitar que se vendan dos veces en la plataforma.
                </p>

                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">1. Tipo de habitación</label>
                  <SelectLimpio
                    value={nuevoBloqueo.habitacion_id}
                    onChange={(v) => setNuevoBloqueo((b) => ({ ...b, habitacion_id: v }))}
                    options={habitaciones.map((h) => ({
                      value: h.id,
                      label: `${h.nombre} (tienes ${h.unidades_totales} ${h.unidades_totales === 1 ? 'unidad' : 'unidades'})`,
                    }))}
                    placeholder="Selecciona una habitación..."
                    className={inputCls}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5 items-end">
                  <div className="min-w-0">
                    <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">2. Fecha a bloquear</label>
                    <input required type="date" value={nuevoBloqueo.fecha} onChange={(e) => setNuevoBloqueo((b) => ({ ...b, fecha: e.target.value }))} className={inputCls} />
                  </div>
                  <div className="min-w-0">
                    <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">
                      3. Habitaciones a bloquear
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={habSeleccionadaBloqueo?.unidades_totales || 100}
                      value={nuevoBloqueo.unidades_bloqueadas}
                      onChange={(e) => setNuevoBloqueo((b) => ({ ...b, unidades_bloqueadas: e.target.value }))}
                      className={inputCls}
                    />
                  </div>
                </div>
                <p className="text-[10.5px] text-zinc-500">
                  Ejemplo: si tienes 4 habitaciones dobles y 1 se ocupó por mostrador, escribe <strong>1</strong> para dejar solo 3 disponibles ese día.
                </p>

                <button type="submit" disabled={guardando} className="w-full py-2.5 rounded-full bg-zinc-900 text-[#E6C767] text-xs font-black cursor-pointer">
                  Bloquear disponibilidad
                </button>
              </form>

              <div className="space-y-2">
                {bloqueos.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-4">No tienes fechas bloqueadas manualmente.</p>
                ) : bloqueos.map((b) => (
                  <div key={b.id} className="rounded-xl border border-zinc-200 p-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-zinc-900">{b.habitacion_nombre}</p>
                      <p className="text-[11px] text-zinc-500">
                        {String(b.fecha).slice(0, 10)} · {b.unidades_bloqueadas} {b.unidades_bloqueadas === 1 ? 'habitación bloqueada' : 'habitaciones bloqueadas'}
                      </p>
                    </div>
                    <button type="button" onClick={() => quitarBloqueo(b.id)} className="text-xs font-bold text-red-600 hover:underline cursor-pointer">Liberar</button>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'reservas' && (
            <div className="space-y-3">
              {/* Guía clara de para qué sirve cada botón */}
              <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3 text-[11px] text-zinc-600 space-y-1">
                <p className="font-bold text-zinc-800 flex items-center gap-1.5">
                  <Info size={13} className="text-[#9A7B2C]" /> ¿Cómo gestionar cada reserva?
                </p>
                <p>• <strong>Registrar ingreso:</strong> márcalo cuando el huésped llegue a recepción y reciba la habitación.</p>
                <p>• <strong>Finalizar estadía:</strong> márcalo cuando entregue la habitación al terminar su estancia.</p>
                <p>• <strong>No se presentó:</strong> úsalo si el huésped nunca llegó en la fecha reservada (deja constancia en tu historial).</p>
              </div>

              {reservas.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-8">Todavía no tienes reservas confirmadas.</p>
              ) : reservas.map((r) => {
                const badge = ESTADO_RESERVA_UI[r.estado] || { label: r.estado, cls: 'bg-zinc-100 text-zinc-700' }
                return (
                  <div key={r.id} className="rounded-xl border border-zinc-200 p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-zinc-900">{r.codigo_corto} · {r.habitacion_nombre}</span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full flex-shrink-0 ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-600">
                      Entrada: <strong>{String(r.fecha_checkin).slice(0, 10)}</strong> · Salida: <strong>{String(r.fecha_checkout).slice(0, 10)}</strong> ({r.noches} {r.noches === 1 ? 'noche' : 'noches'} · {r.huespedes} pers.)
                    </p>
                    <p className="text-xs text-zinc-700 font-semibold">
                      Huésped: {r.cliente_nombre} · Tel: {r.cliente_telefono}
                    </p>
                    <p className="text-xs text-emerald-700 font-bold">
                      Pagado online: ${Number(r.monto_cobro_hotel).toLocaleString('es-CO')}
                      {r.saldo_en_sitio > 0 ? ` · Cobrar en recepción: $${Number(r.saldo_en_sitio).toLocaleString('es-CO')}` : ' (Estadía pagada al 100%)'}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-zinc-100">
                      <button
                        type="button"
                        onClick={() => cambiarEstadoReserva(r.id, 'checkin')}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                          r.estado === 'checkin' ? 'bg-emerald-600 text-white border-emerald-600' : 'border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                        }`}
                      >
                        ✓ Registrar ingreso
                      </button>
                      <button
                        type="button"
                        onClick={() => cambiarEstadoReserva(r.id, 'completado')}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                          r.estado === 'completado' ? 'bg-zinc-900 text-white border-zinc-900' : 'border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                        }`}
                      >
                        ✓ Finalizar estadía
                      </button>
                      <button
                        type="button"
                        onClick={() => cambiarEstadoReserva(r.id, 'no_show')}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                          r.estado === 'no_show' ? 'bg-red-600 text-white border-red-600' : 'border-zinc-200 text-red-700 hover:bg-red-50'
                        }`}
                      >
                        ✕ No se presentó
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {tab === 'perfil' && (
            <form onSubmit={guardarPerfil} className="space-y-3.5">
              {/* Cuenta de cobros — Mercado Pago */}
              <div className={`rounded-2xl border p-3.5 space-y-2.5 ${hotel.mp_conectado ? 'border-emerald-200 bg-emerald-50/60' : 'border-blue-200 bg-blue-50/70'}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-black uppercase tracking-wider text-zinc-800 flex items-center gap-1.5">
                    <CreditCard size={13} className={hotel.mp_conectado ? 'text-emerald-700' : 'text-[#3483FA]'} />
                    Cuenta de cobros · Mercado Pago
                  </p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${hotel.mp_conectado ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {hotel.mp_conectado ? 'Conectada' : 'Pendiente'}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-600 leading-relaxed">
                  {hotel.mp_conectado
                    ? 'Tu cuenta de Mercado Pago está vinculada. Los anticipos y pagos de reservas se acreditan directo a tu cuenta (tarifa fija de plataforma: $3.000 COP por reserva).'
                    : 'Vincula tu cuenta de Mercado Pago con un clic para poder recibir reservas online. El dinero de cada reserva llega directo a tu cuenta (tarifa fija de plataforma: $3.000 COP por reserva).'}
                </p>
                <p className="text-[10.5px] text-zinc-500 leading-relaxed">
                  <strong>Comisión de pasarela:</strong> Mercado Pago descuenta aparte su tarifa estándar de procesamiento (~3.29% + $800 COP + IVA según método de pago). Tenlo en cuenta al definir tus tarifas por noche.
                </p>
                <a
                  href={esDemo ? '#mp-conectar' : `${PANEL_URL}/api/estudios-mp-conectar?token=${encodeURIComponent(token)}`}
                  onClick={esDemo ? (e) => { e.preventDefault(); setMsg('Vista previa local: aquí se abre la autorización oficial de Mercado Pago.') } : undefined}
                  className={`inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-full text-xs font-bold transition-colors ${
                    hotel.mp_conectado
                      ? 'bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100/60'
                      : 'bg-[#3483FA] hover:bg-[#2968C8] text-white'
                  }`}
                >
                  <CreditCard size={14} />
                  {hotel.mp_conectado ? 'Cambiar o reconectar cuenta de Mercado Pago' : 'Conectar mi cuenta de Mercado Pago'}
                </a>
              </div>

              {/* Identidad visual: Logo + Foto de portada */}
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3.5 space-y-3">
                <p className="text-[10px] font-black uppercase tracking-wider text-zinc-700">Identidad visual del hotel</p>
                <div className="flex items-center gap-3">
                  <input
                    ref={logoPerfilRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => subirFotoCloudinary(e.target.files?.[0], (url) => setPerfil((p) => ({ ...p, logo_url: url })))}
                  />
                  {perfil.logo_url ? (
                    <div className="relative flex-shrink-0">
                      <img src={perfil.logo_url} alt="Logo" className="w-16 h-16 rounded-xl object-cover border border-zinc-200 bg-white" />
                      <button
                        type="button"
                        onClick={() => setPerfil((p) => ({ ...p, logo_url: '' }))}
                        aria-label="Quitar logo"
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[10px] cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={subiendo}
                      onClick={() => logoPerfilRef.current?.click()}
                      className="w-16 h-16 rounded-xl border border-dashed border-zinc-300 bg-white hover:border-[#C9A84C] flex items-center justify-center text-[#9A7B2C] flex-shrink-0 cursor-pointer"
                    >
                      <ImagePlus size={18} />
                    </button>
                  )}
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      disabled={subiendo}
                      onClick={() => logoPerfilRef.current?.click()}
                      className="text-xs font-bold text-zinc-900 hover:text-[#9A7B2C] cursor-pointer"
                    >
                      {perfil.logo_url ? 'Cambiar logo del hotel' : 'Subir logo del hotel'}
                    </button>
                    <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">
                      Se muestra en el encabezado de tu panel administrativo y en tu ficha pública.
                    </p>
                  </div>
                </div>

                <div>
                  <input
                    ref={portadaPerfilRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => subirFotoCloudinary(e.target.files?.[0], (url) => setPerfil((p) => ({ ...p, foto_portada: url })))}
                  />
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase text-zinc-500">Foto principal (fachada)</span>
                    <button
                      type="button"
                      disabled={subiendo}
                      onClick={() => portadaPerfilRef.current?.click()}
                      className="text-[11px] font-bold text-[#9A7B2C] hover:underline cursor-pointer"
                    >
                      {perfil.foto_portada ? 'Cambiar foto' : 'Subir foto'}
                    </button>
                  </div>
                  {perfil.foto_portada && (
                    <img src={perfil.foto_portada} alt="Fachada" className="w-full h-24 rounded-xl object-cover border border-zinc-200" />
                  )}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Nombre del hotel</label>
                <input value={perfil.nombre} onChange={(e) => setPerfil((p) => ({ ...p, nombre: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Dirección</label>
                <input value={perfil.direccion} onChange={(e) => setPerfil((p) => ({ ...p, direccion: e.target.value }))} placeholder="Ej. Calle 98 #102-15" className={inputCls} />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Ubicación exacta en el mapa</label>
                <SelectorPinMapa
                  lat={perfil.lat}
                  lng={perfil.lng}
                  departamento={hotel?.departamento}
                  municipio={hotel?.municipio}
                  accentColor="#9A7B2C"
                  onChange={({ lat, lng }) => setPerfil((p) => ({ ...p, lat, lng }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Número de RNT</label>
                  <input value={perfil.rnt_numero} onChange={(e) => setPerfil((p) => ({ ...p, rnt_numero: e.target.value }))} className={inputCls} />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Tipo de alojamiento</label>
                  <SelectLimpio
                    value={perfil.tipo_alojamiento}
                    onChange={(v) => setPerfil((p) => ({ ...p, tipo_alojamiento: v }))}
                    options={TIPOS_ALOJAMIENTO}
                    className={inputCls}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Modalidad de cobro</label>
                  <SelectLimpio
                    value={perfil.modalidad_cobro}
                    onChange={(v) => setPerfil((p) => ({ ...p, modalidad_cobro: v }))}
                    options={[
                      { value: 'ambas', label: 'Anticipo o 100%' },
                      { value: 'anticipo', label: 'Solo anticipo' },
                      { value: 'total', label: 'Solo 100%' },
                    ]}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">% de anticipo</label>
                  <SelectLimpio
                    value={perfil.porcentaje_anticipo}
                    onChange={(v) => setPerfil((p) => ({ ...p, porcentaje_anticipo: Number(v) }))}
                    options={[20, 30, 40, 50, 60, 70].map((v) => ({ value: v, label: `${v}%` }))}
                    className={inputCls}
                  />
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
                <SelectLimpio
                  value={perfil.politica_cancelacion}
                  onChange={(v) => setPerfil((p) => ({ ...p, politica_cancelacion: v }))}
                  options={POLITICAS_CANCELACION}
                  className={inputCls}
                />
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
              <button type="submit" disabled={guardando} className="w-full py-3 rounded-full bg-zinc-900 text-[#E6C767] text-xs font-black cursor-pointer">
                {guardando ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
