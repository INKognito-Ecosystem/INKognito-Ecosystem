import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLoaderData, useSearchParams } from 'react-router'
import {
  MapPin, ShieldCheck, Clock, Users, BedDouble, ArrowLeft, Settings,
  Check, Calendar, ExternalLink, X, Coffee, ChevronLeft, ChevronRight, Images,
} from 'lucide-react'
import NavbarCategoryStore from '../NavbarCategoryStore'
import StoreMobileNav from '../StoreMobileNav'
import FooterStore from '../FooterStore'
import HotelOwnerPanel from './HotelOwnerPanel'
import SelectLimpio from '../../common/SelectLimpio'
import ReportarContenidoButton from '../../common/ReportarContenidoButton'
import MapaUbicacion from '../../common/MapaUbicacion'
import {
  AMENIDADES_HOTEL, POLITICAS_CANCELACION, TEXTO_ESCNNA,
  guardarSesionHotel, leerTokenHotel,
} from '../../../lib/storeHotel'
import { safeHttpUrl } from '../../../utils/safeUrl'
import { DEMO_HOTELES } from '../../../data/demoHoteles'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export async function loader({ params, request }) {
  const url = new URL(request.url)
  if (import.meta.env.DEV) {
    const demo = DEMO_HOTELES.find((h) => h.slug === params.slug || String(h.id) === String(params.slug))
    if (demo) {
      const esDemoDueno = url.searchParams.get('demo_dueno') === '1'
      return {
        hotel: demo,
        habitaciones: demo.habitaciones || [],
        es_dueno: esDemoDueno,
        tarifa_servicio: 3000,
      }
    }
  }
  const token = url.searchParams.get('token') || ''
  const checkin = url.searchParams.get('checkin') || ''
  const checkout = url.searchParams.get('checkout') || ''
  const qs = new URLSearchParams()
  if (token) qs.set('token', token)
  if (checkin) qs.set('checkin', checkin)
  if (checkout) qs.set('checkout', checkout)
  try {
    const res = await fetch(`${PANEL_URL}/api/hoteles/${encodeURIComponent(params.slug)}?${qs.toString()}`)
    if (!res.ok) return { hotel: null, habitaciones: [], es_dueno: false, tarifa_servicio: 3000 }
    return await res.json()
  } catch {
    return { hotel: null, habitaciones: [], es_dueno: false, tarifa_servicio: 3000 }
  }
}

export function meta({ data }) {
  const h = data?.hotel
  return [
    { title: h ? `${h.nombre} | Hoteles INKognito Store` : 'Hotel | INKognito Store' },
    { name: 'description', content: h?.bio || 'Reserva tu estadía de forma directa y segura en INKognito Store.' },
  ]
}

function addDaysISO(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00`)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export default function HotelDetallePage() {
  const loaderData = useLoaderData() || {}
  const [searchParams] = useSearchParams()
  const [hotel, setHotel] = useState(loaderData.hotel)
  const [habitaciones, setHabitaciones] = useState(loaderData.habitaciones || [])
  const [esDueno, setEsDueno] = useState(!!loaderData.es_dueno)
  const [tokenActivo, setTokenActivo] = useState(
    searchParams.get('token') || (import.meta.env.DEV && searchParams.get('demo_dueno') === '1' ? 'demo-token' : '')
  )
  const [panelAbierto, setPanelAbierto] = useState(
    import.meta.env.DEV && searchParams.get('demo_dueno') === '1'
  )
  const tarifaServicio = loaderData.tarifa_servicio || 3000

  const hoy = useMemo(() => new Date().toISOString().slice(0, 10), [])
  const [checkin, setCheckin] = useState(searchParams.get('checkin') || hoy)
  const [checkout, setCheckout] = useState(searchParams.get('checkout') || addDaysISO(hoy, 1))
  const [huespedes, setHuespedes] = useState(Number(searchParams.get('huespedes')) || 2)

  const [habReserva, setHabReserva] = useState(null)
  const autoAbiertoRef = useRef(false)
  const [modalidadPago, setModalidadPago] = useState('anticipo')
  const [unidadesRes, setUnidadesRes] = useState(1)
  const [cliente, setCliente] = useState({ nombre: '', documento: '', telefono: '', email: '', notas: '' })
  const [aceptaLegal, setAceptaLegal] = useState(false)
  const [pagando, setPagando] = useState(false)
  const [errorPago, setErrorPago] = useState(null)
  const [lightbox, setLightbox] = useState(null) // { fotos: string[], idx: number, titulo: string }

  const noches = useMemo(() => {
    const d1 = new Date(`${checkin}T00:00:00`)
    const d2 = new Date(`${checkout}T00:00:00`)
    const diff = Math.round((d2 - d1) / 86400000)
    return diff > 0 ? diff : 0
  }, [checkin, checkout])

  // Recordar sesión del hotelero en localStorage
  useEffect(() => {
    if (!hotel || (import.meta.env.DEV && tokenActivo === 'demo-token')) return
    const key = hotel.slug || String(hotel.id)
    if (esDueno && tokenActivo) {
      guardarSesionHotel(key, tokenActivo)
      if (searchParams.get('bienvenida') === '1') setPanelAbierto(true)
    } else if (!tokenActivo) {
      const guardado = leerTokenHotel(key)
      if (guardado) {
        fetch(`${PANEL_URL}/api/hoteles/${encodeURIComponent(key)}?token=${encodeURIComponent(guardado)}`)
          .then((r) => r.ok ? r.json() : null)
          .then((d) => {
            if (d?.es_dueno) {
              setHotel(d.hotel)
              setHabitaciones(d.habitaciones || [])
              setEsDueno(true)
              setTokenActivo(guardado)
            }
          }).catch(() => {})
      }
    }
  }, [hotel?.id, esDueno, tokenActivo, searchParams])

  const esDemoLocal = import.meta.env.DEV && hotel && Number(hotel.id) >= 9000

  const refrescar = async (ci = checkin, co = checkout) => {
    if (!hotel || esDemoLocal) return
    const qs = new URLSearchParams()
    if (tokenActivo) qs.set('token', tokenActivo)
    if (ci) qs.set('checkin', ci)
    if (co) qs.set('checkout', co)
    const r = await fetch(`${PANEL_URL}/api/hoteles/${encodeURIComponent(hotel.slug || hotel.id)}?${qs.toString()}`)
    if (r.ok) {
      const d = await r.json()
      setHotel(d.hotel)
      setHabitaciones(d.habitaciones || [])
    }
  }

  useEffect(() => {
    if (hotel && noches > 0) refrescar(checkin, checkout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkin, checkout])

  // Si el usuario viene de validar disponibilidad en el directorio y tocó
  // "Elegir habitación y reservar" (?reservar=1), abre el modal de pago con
  // selector de habitación inmediatamente sin obligarlo a hacer doble clic.
  useEffect(() => {
    if (autoAbiertoRef.current) return
    if (searchParams.get('reservar') !== '1') return
    if (!hotel || !hotel.mp_conectado || noches < 1 || !habitaciones.length) return
    const disponibles = habitaciones.filter((hab) => {
      const disp = Number(hab.unidades_disponibles ?? hab.unidades_totales ?? 1)
      const cap = Math.max(1, Number(hab.capacidad_personas) || 1)
      return disp >= Math.ceil(huespedes / cap)
    })
    if (!disponibles.length) return
    autoAbiertoRef.current = true
    const primera = disponibles[0]
    const cap = Math.max(1, Number(primera.capacidad_personas) || 1)
    setHabReserva(primera)
    setUnidadesRes(Math.max(1, Math.ceil(huespedes / cap)))
    setModalidadPago((hotel.modalidad_cobro || 'ambas') === 'total' ? 'total' : 'anticipo')
    setErrorPago(null)
  }, [hotel, habitaciones, huespedes, noches, searchParams])

  if (!hotel) {
    return (
      <div className="min-h-screen bg-white text-zinc-900 flex flex-col items-center justify-center p-6 text-center">
        <BedDouble size={40} className="text-zinc-300 mb-3" />
        <h1 className="text-lg font-black mb-1">Alojamiento no disponible</h1>
        <p className="text-xs text-zinc-500 mb-5">Este hotel puede estar aún en verificación de RNT o ya no existe.</p>
        <Link to="/store/hoteles" className="px-5 py-2.5 rounded-full bg-zinc-900 text-[#E6C767] text-xs font-bold">
          Ver hoteles disponibles
        </Link>
      </div>
    )
  }

  const pctAnticipo = Number(hotel.porcentaje_anticipo) || 30
  const modPermitida = hotel.modalidad_cobro || 'ambas'

  const abrirReserva = (hab, unidadesSugeridas = 1) => {
    setHabReserva(hab)
    setUnidadesRes(Math.max(1, unidadesSugeridas))
    setModalidadPago(modPermitida === 'total' ? 'total' : 'anticipo')
    setErrorPago(null)
  }

  const iniciarPago = async (e) => {
    e.preventDefault()
    if (!habReserva || noches < 1) return
    setErrorPago(null)
    setPagando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/hoteles-reserva-iniciar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          habitacion_id: habReserva.id,
          fecha_checkin: checkin,
          fecha_checkout: checkout,
          huespedes,
          unidades_reservadas: unidadesRes,
          modalidad_pago: modalidadPago,
          cliente_nombre: cliente.nombre,
          cliente_documento: cliente.documento,
          cliente_telefono: cliente.telefono,
          cliente_email: cliente.email,
          notas: cliente.notas,
          acepta_legal: aceptaLegal,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.init_point) throw new Error(data.error || 'No pudimos iniciar el pago.')
      window.location.href = data.init_point
    } catch (err) {
      setErrorPago(err.message)
      setPagando(false)
    }
  }

  const subtotal = habReserva ? habReserva.precio_noche * noches * unidadesRes : 0
  const cobroHotel = habReserva
    ? (modalidadPago === 'total' ? subtotal : Math.max(10000, Math.round((subtotal * pctAnticipo) / 100)))
    : 0
  const saldoRecepcion = Math.max(0, subtotal - cobroHotel)
  const totalHoy = cobroHotel + tarifaServicio
  const amenidadesMap = Object.fromEntries(AMENIDADES_HOTEL.map((a) => [a.key, a.label]))
  const politicaLabel = POLITICAS_CANCELACION.find((p) => p.value === hotel.politica_cancelacion)?.label || 'Moderada'

  // Galería unificada del hotel: portada + todas las fotos de sus habitaciones (sin duplicados)
  const galeriaHotel = useMemo(() => {
    const set = new Set()
    if (hotel.foto_portada) set.add(hotel.foto_portada)
    for (const h of habitaciones) {
      if (Array.isArray(h.fotos)) {
        for (const u of h.fotos) if (u) set.add(u)
      }
    }
    return [...set]
  }, [hotel.foto_portada, habitaciones])

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
      <NavbarCategoryStore pageName={hotel.nombre} hideMenu={esDueno} hideMobileActions logoOnly showShare />

      <main className="flex-1 pt-20 md:pt-24 pb-8 md:pb-10 px-4 max-w-4xl mx-auto w-full">
        <div className="flex items-center justify-between gap-2 mb-4">
          <Link to="/store/hoteles" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900">
            <ArrowLeft size={14} /> Hoteles
          </Link>
          {/* Lightbox visor de fotos del hotel / habitaciones */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[95] bg-black/92 flex flex-col items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div className="w-full max-w-3xl flex items-center justify-between text-white mb-3" onClick={(e) => e.stopPropagation()}>
            <p className="text-xs sm:text-sm font-bold truncate">
              {lightbox.titulo} ({lightbox.idx + 1} / {lightbox.fotos.length})
            </p>
            <button type="button" onClick={() => setLightbox(null)} className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer">
              <X size={18} />
            </button>
          </div>
          <div className="relative w-full max-w-3xl flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={lightbox.fotos[lightbox.idx]}
              alt={lightbox.titulo}
              className="max-h-[75vh] max-w-full rounded-xl object-contain"
            />
            {lightbox.fotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setLightbox((lb) => ({ ...lb, idx: (lb.idx - 1 + lb.fotos.length) % lb.fotos.length }))}
                  className="absolute left-2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={() => setLightbox((lb) => ({ ...lb, idx: (lb.idx + 1) % lb.fotos.length }))}
                  className="absolute right-2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {esDueno && (
            <button
              type="button"
              onClick={() => setPanelAbierto(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-zinc-900 text-[#E6C767] text-xs font-bold shadow-sm cursor-pointer"
            >
              <Settings size={14} /> Gestionar Mi Hotel
            </button>
          )}
        </div>

        {/* Galería principal del hotel (clickeable para abrir visor de todas las fotos) */}
        <div className="mb-5">
          <div
            onClick={() => galeriaHotel.length > 0 && setLightbox({ fotos: galeriaHotel, idx: 0, titulo: hotel.nombre })}
            className={`rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-100 aspect-[16/9] max-h-72 w-full relative ${galeriaHotel.length > 0 ? 'cursor-pointer group' : ''}`}
          >
            {galeriaHotel[0] ? (
              <img src={galeriaHotel[0]} alt={hotel.nombre} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-zinc-400">
                <BedDouble size={48} strokeWidth={1.3} />
              </div>
            )}
            {hotel.rnt_numero && (
              <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-zinc-900 text-[11px] font-bold shadow-sm">
                <ShieldCheck size={13} className="text-emerald-600" />
                RNT #{hotel.rnt_numero}{hotel.rnt_verificado ? ' · Verificado' : ''}
              </span>
            )}
            {galeriaHotel.length > 1 && (
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/75 text-white text-[11px] font-bold">
                <Images size={13} /> Ver las {galeriaHotel.length} fotos
              </span>
            )}
          </div>
          {galeriaHotel.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {galeriaHotel.map((u, idx) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setLightbox({ fotos: galeriaHotel, idx, titulo: hotel.nombre })}
                  className="w-20 h-14 rounded-xl overflow-hidden border border-zinc-200 hover:border-[#C9A84C] flex-shrink-0 cursor-pointer"
                >
                  <img src={u} alt={`${hotel.nombre} foto ${idx + 1}`} className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info principal + Mini-mapa lateral en PC (estilo Booking.com) */}
        <div className="grid lg:grid-cols-12 gap-6 items-start mb-6">
          <div className="lg:col-span-7 min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A7B2C]">
              {hotel.tipo_alojamiento || 'Hotel'} · {hotel.municipio}{hotel.departamento ? `, ${hotel.departamento}` : ''}
            </p>
            <div className="flex items-center gap-3 mt-1">
              {hotel.logo_url && (
                <img
                  src={hotel.logo_url}
                  alt={`Logo ${hotel.nombre}`}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover border border-zinc-200 bg-white flex-shrink-0"
                />
              )}
              <h1 className="text-2xl sm:text-3xl font-black text-zinc-900">{hotel.nombre}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              {hotel.direccion && (
                <p className="text-xs sm:text-sm text-zinc-600 inline-flex items-center gap-1.5">
                  <MapPin size={14} className="text-[#9A7B2C] flex-shrink-0" />
                  <span>{hotel.direccion}</span>
                </p>
              )}
              <button
                type="button"
                onClick={() => document.getElementById('mapa-hotel')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-900 hover:bg-black text-[#E6C767] text-[11px] font-bold transition-colors cursor-pointer"
              >
                <MapPin size={11} />
                <span>Ver ubicación en el mapa</span>
              </button>
            </div>
            {hotel.bio && <p className="text-sm text-zinc-600 mt-3 leading-relaxed">{hotel.bio}</p>}

            <div className="flex flex-wrap gap-3 mt-4 text-xs text-zinc-600">
              <span className="inline-flex items-center gap-1 bg-zinc-50 border border-zinc-200 px-3 py-1.5 rounded-full">
                <Clock size={13} className="text-[#9A7B2C]" /> Entrada {hotel.checkin_hora || '15:00'} · Salida {hotel.checkout_hora || '12:00'}
              </span>
            </div>

            {Array.isArray(hotel.amenidades) && hotel.amenidades.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {hotel.amenidades.map((a) => (
                  <span key={a} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-700 text-[11px] font-semibold">
                    <Check size={11} className="text-[#9A7B2C]" /> {amenidadesMap[a] || a}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="hidden lg:block lg:col-span-5">
            <MapaUbicacion
              lat={hotel.lat}
              lng={hotel.lng}
              departamento={hotel.departamento}
              municipio={hotel.municipio}
              nombre={hotel.nombre}
              direccion={hotel.direccion}
              googleMapsUrl={safeHttpUrl(hotel.google_maps_url) || ''}
              accentColor="#9A7B2C"
              heightClass="h-44"
            />
          </div>
        </div>

        {/* Selector de fechas */}
        <section className="-mx-4 sm:mx-0 rounded-none sm:rounded-2xl border-y sm:border border-[#C9A84C]/40 bg-amber-50/40 px-4 py-4 sm:p-4 mb-6">
          <p className="text-xs font-black text-zinc-900 flex items-center gap-1.5 mb-3">
            <Calendar size={14} className="text-[#9A7B2C]" /> Consulta disponibilidad para tu estadía
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 items-end">
            <div className="min-w-0">
              <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Fecha de entrada</label>
              <input type="date" min={hoy} value={checkin} onChange={(e) => { setCheckin(e.target.value); if (e.target.value >= checkout) setCheckout(addDaysISO(e.target.value, 1)) }} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs sm:text-sm" />
            </div>
            <div className="min-w-0">
              <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Fecha de salida</label>
              <input type="date" min={addDaysISO(checkin, 1)} value={checkout} onChange={(e) => setCheckout(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs sm:text-sm" />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Huéspedes</label>
              <SelectLimpio
                value={huespedes}
                onChange={(v) => setHuespedes(Number(v))}
                options={[1, 2, 3, 4, 5, 6, 8].map((n) => ({ value: n, label: `${n} ${n === 1 ? 'persona' : 'personas'}` }))}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs sm:text-sm"
              />
            </div>
          </div>
          {noches > 0 && (() => {
            const cumplen = habitaciones.filter((h) => {
              const disp = h.unidades_disponibles ?? h.unidades_totales
              const cap = Math.max(1, Number(h.capacidad_personas) || 1)
              const necesarias = Math.ceil(huespedes / cap)
              return disp >= necesarias
            })
            return (
              <div className={`mt-3 rounded-xl px-3 py-2.5 border flex flex-wrap items-center justify-between gap-2 ${
                cumplen.length > 0
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}>
                <p className="text-xs font-semibold">
                  {cumplen.length > 0
                    ? `✓ ${cumplen.length} ${cumplen.length === 1 ? 'opción de habitación disponible' : 'opciones de habitación disponibles'} para ${huespedes} ${huespedes === 1 ? 'persona' : 'personas'} (${noches} ${noches === 1 ? 'noche' : 'noches'}).`
                    : `✕ No hay cupo suficiente en ${hotel.nombre} para ${huespedes} personas en estas fechas.`}
                </p>
                {cumplen.length > 0 && (
                  <button
                    type="button"
                    disabled={!hotel.mp_conectado}
                    onClick={() => {
                      const primera = cumplen[0]
                      const cap = Math.max(1, Number(primera.capacidad_personas) || 1)
                      abrirReserva(primera, Math.ceil(huespedes / cap))
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    {hotel.mp_conectado ? 'Elegir habitación y reservar →' : 'Sin pago online'}
                  </button>
                )}
              </div>
            )
          })()}
        </section>

        {/* Habitaciones disponibles */}
        <section id="habitaciones-hotel" className="space-y-3 mb-8 scroll-mt-24">
          <h2 className="text-lg font-black text-zinc-900">Habitaciones disponibles en {hotel.nombre}</h2>
          {habitaciones.length === 0 ? (
            <div className="-mx-4 sm:mx-0 rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 p-6 text-center text-xs text-zinc-500">
              Este hotel aún no ha publicado habitaciones.
            </div>
          ) : habitaciones.map((h) => {
            const disp = h.unidades_disponibles ?? h.unidades_totales
            const cap = Math.max(1, Number(h.capacidad_personas) || 1)
            const unidadesNecesarias = Math.ceil(huespedes / cap)
            const alcanzaCupo = disp >= unidadesNecesarias
            const puedeReservar = alcanzaCupo && noches > 0 && hotel.mp_conectado
            const fotosHab = Array.isArray(h.fotos) ? h.fotos.filter(Boolean) : []
            const foto = fotosHab[0] || null
            return (
              <div key={h.id} className={`rounded-2xl border bg-white overflow-hidden flex flex-col sm:flex-row transition-opacity ${alcanzaCupo ? 'border-zinc-200' : 'border-zinc-200/70 opacity-65'}`}>
                <button
                  type="button"
                  disabled={fotosHab.length === 0}
                  onClick={() => fotosHab.length > 0 && setLightbox({ fotos: fotosHab, idx: 0, titulo: `${hotel.nombre} · ${h.nombre}` })}
                  className="relative sm:w-48 h-44 sm:h-auto bg-zinc-100 flex-shrink-0 flex items-center justify-center overflow-hidden cursor-pointer group"
                >
                  {foto ? <img src={foto} alt={h.nombre} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /> : <BedDouble size={28} className="text-zinc-300" />}
                  {fotosHab.length > 1 && (
                    <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/75 text-white text-[10px] font-bold">
                      <Images size={10} /> {fotosHab.length} fotos
                    </span>
                  )}
                </button>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A7B2C] mb-0.5">
                      Habitación · {hotel.nombre}
                    </p>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-black text-zinc-900">{h.nombre}</h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
                        !alcanzaCupo
                          ? 'bg-red-50 text-red-700'
                          : disp > 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-zinc-100 text-zinc-500'
                      }`}>
                        {!alcanzaCupo
                          ? `Cupo máx. ${disp * cap} pers.`
                          : unidadesNecesarias > 1
                          ? `Sugerido: ${unidadesNecesarias} hab. (quedan ${disp})`
                          : `Quedan ${disp}`}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-1.5 text-xs text-zinc-500">
                      <span className="inline-flex items-center gap-1"><Users size={12} /> Hasta {cap} {cap === 1 ? 'persona' : 'personas'} / hab.</span>
                      {h.camas && <span>· {h.camas}</span>}
                      {h.incluye_desayuno && <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">· <Coffee size={12} /> Desayuno incluido</span>}
                    </div>
                    {h.descripcion && <p className="text-xs text-zinc-600 mt-2 leading-relaxed">{h.descripcion}</p>}
                  </div>
                  <div className="flex items-end justify-between gap-3 pt-2 border-t border-zinc-100">
                    <div>
                      <p className="text-lg font-black text-zinc-900">
                        ${Number(h.precio_noche).toLocaleString('es-CO')} <span className="text-xs font-normal text-zinc-500">/ noche</span>
                      </p>
                      {noches > 0 && (
                        <p className="text-[11px] text-zinc-500">
                          {unidadesNecesarias > 1 ? `${unidadesNecesarias} hab. × ` : ''}{noches} {noches === 1 ? 'noche' : 'noches'}: ${(h.precio_noche * noches * unidadesNecesarias).toLocaleString('es-CO')} COP
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={!puedeReservar}
                      onClick={() => abrirReserva(h, unidadesNecesarias)}
                      className="px-4 py-2.5 rounded-full bg-zinc-900 hover:bg-black text-[#E6C767] text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      {!hotel.mp_conectado
                        ? 'Sin pago online'
                        : !alcanzaCupo
                        ? 'Sin cupo suficiente'
                        : unidadesNecesarias > 1
                        ? `Reservar ${unidadesNecesarias} hab.`
                        : 'Reservar ahora'}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </section>

        {/* Política y ESCNNA */}
        {/* Mapa interactivo en móvil/tablet (en PC ya vive arriba a la derecha estilo Booking) */}
        <section id="mapa-hotel" className="lg:hidden mb-6 scroll-mt-24">
          <MapaUbicacion
            lat={hotel.lat}
            lng={hotel.lng}
            departamento={hotel.departamento}
            municipio={hotel.municipio}
            nombre={hotel.nombre}
            direccion={hotel.direccion}
            googleMapsUrl={safeHttpUrl(hotel.google_maps_url) || ''}
            accentColor="#9A7B2C"
          />
        </section>

        <section className="-mx-4 sm:mx-0 rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-zinc-50 px-4 py-4 sm:p-4 space-y-2 text-xs text-zinc-600">
          <p><strong>Política de cancelación:</strong> {politicaLabel}.</p>
          <p><strong>Derecho de retracto (Ley 1480):</strong> Aplica dentro de los 5 días hábiles posteriores a la compra siempre que la fecha de entrada sea posterior a 5 días.</p>
          <p className="text-[11px] text-zinc-500 pt-1 border-t border-zinc-200">{TEXTO_ESCNNA}</p>
        </section>
      </main>

      {/* Modal Checkout */}
      {habReserva && (
        <div className="fixed inset-0 z-[85] bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-lg bg-white rounded-t-2xl sm:rounded-2xl max-h-[92vh] overflow-y-auto p-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#9A7B2C]">Confirmar reserva</p>
                <h3 className="text-base font-black text-zinc-900">{habReserva.nombre}</h3>
              </div>
              <button type="button" onClick={() => setHabReserva(null)} className="w-8 h-8 rounded-lg border border-zinc-200 flex items-center justify-center cursor-pointer"><X size={16} /></button>
            </div>

            <form onSubmit={iniciarPago} className="space-y-3.5 mt-4">
              {/* Selector rápido de habitación dentro del mismo modal de pago */}
              {habitaciones.length > 1 && (
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1.5">Elige tu habitación</label>
                  <div className="space-y-1.5">
                    {habitaciones.map((op) => {
                      const dispOp = op.unidades_disponibles ?? op.unidades_totales
                      const capOp = Math.max(1, Number(op.capacidad_personas) || 1)
                      const necOp = Math.ceil(huespedes / capOp)
                      const okOp = dispOp >= necOp
                      const sel = habReserva.id === op.id
                      return (
                        <button
                          key={op.id}
                          type="button"
                          disabled={!okOp}
                          onClick={() => { setHabReserva(op); setUnidadesRes(necOp) }}
                          className={`w-full text-left rounded-xl border px-3 py-2 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:opacity-45 ${
                            sel ? 'border-zinc-900 bg-zinc-900 text-[#E6C767] font-bold' : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400'
                          }`}
                        >
                          <span className="truncate">
                            {op.nombre}{necOp > 1 ? ` (${necOp} hab.)` : ''}
                          </span>
                          <span className="flex-shrink-0 font-black">
                            ${(op.precio_noche * noches * necOp).toLocaleString('es-CO')}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3 text-xs space-y-1">
                <p className="font-bold text-zinc-900">
                  {checkin} → {checkout} ({noches} {noches === 1 ? 'noche' : 'noches'}{unidadesRes > 1 ? ` · ${unidadesRes} habitaciones` : ''})
                </p>
                <div className="flex justify-between"><span>Estadía hotel</span><span>${subtotal.toLocaleString('es-CO')}</span></div>
                <div className="flex justify-between"><span>Tarifa de servicio INKognito</span><span>${tarifaServicio.toLocaleString('es-CO')}</span></div>
                <div className="flex justify-between font-black text-sm text-zinc-900 pt-1.5 border-t border-zinc-200">
                  <span>Pagas hoy online</span><span>${totalHoy.toLocaleString('es-CO')} COP</span>
                </div>
                {saldoRecepcion > 0 && (
                  <p className="text-[11px] text-amber-800 font-semibold">
                    Saldo pendiente en recepción al llegar: ${saldoRecepcion.toLocaleString('es-CO')} COP
                  </p>
                )}
              </div>

              {modPermitida === 'ambas' && (
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setModalidadPago('anticipo')} className={`p-2.5 rounded-xl border text-left text-xs cursor-pointer ${modalidadPago === 'anticipo' ? 'border-zinc-900 bg-zinc-900 text-[#E6C767] font-bold' : 'border-zinc-200 text-zinc-700'}`}>
                    Anticipo ({pctAnticipo}%) + saldo en hotel
                  </button>
                  <button type="button" onClick={() => setModalidadPago('total')} className={`p-2.5 rounded-xl border text-left text-xs cursor-pointer ${modalidadPago === 'total' ? 'border-zinc-900 bg-zinc-900 text-[#E6C767] font-bold' : 'border-zinc-200 text-zinc-700'}`}>
                    Pago total (100% online)
                  </button>
                </div>
              )}

              <input required placeholder="Nombre completo del titular *" value={cliente.nombre} onChange={(e) => setCliente((c) => ({ ...c, nombre: e.target.value }))} className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Cédula o Pasaporte" value={cliente.documento} onChange={(e) => setCliente((c) => ({ ...c, documento: e.target.value }))} className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm" />
                <input required placeholder="WhatsApp *" value={cliente.telefono} onChange={(e) => setCliente((c) => ({ ...c, telefono: e.target.value }))} className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm" />
              </div>
              <input required type="email" placeholder="Correo electrónico (enviamos tu voucher) *" value={cliente.email} onChange={(e) => setCliente((c) => ({ ...c, email: e.target.value }))} className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm" />
              <input placeholder="Hora estimada de llegada o nota (opcional)" value={cliente.notas} onChange={(e) => setCliente((c) => ({ ...c, notas: e.target.value }))} className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm" />

              <label className="flex items-start gap-2 text-[11px] text-zinc-600 cursor-pointer">
                <input type="checkbox" checked={aceptaLegal} onChange={(e) => setAceptaLegal(e.target.checked)} className="mt-0.5 accent-zinc-900" />
                <span>Acepto las políticas de cancelación, derecho de retracto (Ley 1480) y la advertencia legal de prevención ESCNNA (Ley 679/2001).</span>
              </label>

              {errorPago && <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">{errorPago}</p>}

              <button type="submit" disabled={pagando} className="w-full py-3.5 rounded-full bg-zinc-900 hover:bg-black text-[#E6C767] text-xs font-black cursor-pointer disabled:opacity-50">
                {pagando ? 'Conectando con Mercado Pago...' : `Pagar $${totalHoy.toLocaleString('es-CO')} COP`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox visor de fotos del hotel / habitaciones */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[95] bg-black/92 flex flex-col items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div className="w-full max-w-3xl flex items-center justify-between text-white mb-3" onClick={(e) => e.stopPropagation()}>
            <p className="text-xs sm:text-sm font-bold truncate">
              {lightbox.titulo} ({lightbox.idx + 1} / {lightbox.fotos.length})
            </p>
            <button type="button" onClick={() => setLightbox(null)} className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer">
              <X size={18} />
            </button>
          </div>
          <div className="relative w-full max-w-3xl flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={lightbox.fotos[lightbox.idx]}
              alt={lightbox.titulo}
              className="max-h-[75vh] max-w-full rounded-xl object-contain"
            />
            {lightbox.fotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setLightbox((lb) => ({ ...lb, idx: (lb.idx - 1 + lb.fotos.length) % lb.fotos.length }))}
                  className="absolute left-2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={() => setLightbox((lb) => ({ ...lb, idx: (lb.idx + 1) % lb.fotos.length }))}
                  className="absolute right-2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {esDueno && (
        <HotelOwnerPanel
          open={panelAbierto}
          onClose={() => setPanelAbierto(false)}
          hotel={hotel}
          token={tokenActivo}
          habitacionesIniciales={habitaciones}
          onRefresh={() => refrescar()}
        />
      )}

      <div className="max-w-5xl mx-auto px-4 pb-5 flex justify-end">
        <ReportarContenidoButton
          tipoEntidad="hotel"
          entidadId={hotel.id}
          entidadNombre={hotel.nombre}
          label="Reportar alojamiento"
        />
      </div>

      <FooterStore />
      <StoreMobileNav active="inicio" />
    </div>
  )
}
