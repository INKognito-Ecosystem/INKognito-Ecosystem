import { useMemo, useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import { BedDouble, MapPin, ShieldCheck, Search, PlusCircle, Calendar, ChevronDown, X, Map as MapIcon, LayoutGrid } from 'lucide-react'
import NavbarCategoryStore from '../NavbarCategoryStore'
import StoreMobileNav from '../StoreMobileNav'
import FooterStore from '../FooterStore'
import SelectLimpio from '../../common/SelectLimpio'
import { MapaDirectorio } from '../../common/MapaUbicacion'
import { AMENIDADES_HOTEL, TEXTO_ESCNNA } from '../../../lib/storeHotel'
import { DEMO_HOTELES } from '../../../data/demoHoteles'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export async function loader() {
  try {
    const res = await fetch(`${PANEL_URL}/api/hoteles`)
    if (!res.ok) return { items: [] }
    return await res.json()
  } catch {
    return { items: [] }
  }
}

export function meta() {
  return [
    { title: 'Hoteles y Hospedaje | INKognito Store' },
    { name: 'description', content: 'Encuentra y reserva hoteles, hostales y cabañas verificadas con RNT en Urabá y Colombia.' },
  ]
}

export default function HotelesDirectorioPage() {
  const { items: hotelesIniciales = [] } = useLoaderData() || {}
  const usandoDemo = import.meta.env.DEV && hotelesIniciales.length === 0
  const [hoteles, setHoteles] = useState(usandoDemo ? DEMO_HOTELES : hotelesIniciales)
  const [busqueda, setBusqueda] = useState('')
  const [checkin, setCheckin] = useState('')
  const [checkout, setCheckout] = useState('')
  const [huespedes, setHuespedes] = useState(2)
  const [amenidadFiltro, setAmenidadFiltro] = useState([])
  const [vistaMapa, setVistaMapa] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [consultaAbiertaId, setConsultaAbiertaId] = useState(null)
  const [cardFechas, setCardFechas] = useState({})
  const [cardResultados, setCardResultados] = useState({})
  const [validandoCardId, setValidandoCardId] = useState(null)

  const hoy = useMemo(() => new Date().toISOString().slice(0, 10), [])
  const manana = useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() + 1)
    return d.toISOString().slice(0, 10)
  }, [])

  const getFechasCard = (hotelId) => cardFechas[hotelId] || {
    checkin: checkin || hoy,
    checkout: checkout || manana,
    huespedes,
  }

  const setCampoCard = (hotelId, campo, valor) => {
    setCardFechas((prev) => ({
      ...prev,
      [hotelId]: { ...getFechasCard(hotelId), [campo]: valor },
    }))
    // Al cambiar un dato, limpiamos el resultado previo para obligar a revalidar
    setCardResultados((prev) => {
      if (!prev[hotelId]) return prev
      const copy = { ...prev }
      delete copy[hotelId]
      return copy
    })
  }

  const validarDisponibilidadHotel = async (hotel) => {
    const cf = getFechasCard(hotel.id)
    const d1 = new Date(`${cf.checkin}T00:00:00`)
    const d2 = new Date(`${cf.checkout}T00:00:00`)
    const noches = Math.round((d2 - d1) / 86400000)
    if (noches < 1) {
      setCardResultados((prev) => ({
        ...prev,
        [hotel.id]: { ok: false, motivo: 'La fecha de salida debe ser posterior a la fecha de entrada.' },
      }))
      return
    }

    setValidandoCardId(hotel.id)
    try {
      let habs = []
      if (usandoDemo && Array.isArray(hotel.habitaciones)) {
        habs = hotel.habitaciones
      } else {
        const qs = new URLSearchParams({ checkin: cf.checkin, checkout: cf.checkout })
        const res = await fetch(`${PANEL_URL}/api/hoteles/${encodeURIComponent(hotel.slug || hotel.id)}?${qs.toString()}`)
        if (res.ok) {
          const data = await res.json()
          habs = data.habitaciones || []
        }
      }

      const maxPersonasTotal = habs.reduce((m, x) => {
        const disp = x.unidades_disponibles ?? x.unidades_totales ?? 0
        const cap = Math.max(1, Number(x.capacidad_personas) || 1)
        return Math.max(m, disp * cap)
      }, 0)

      const aptas = habs
        .map((x) => {
          const disp = x.unidades_disponibles ?? x.unidades_totales ?? 0
          const cap = Math.max(1, Number(x.capacidad_personas) || 1)
          const necesarias = Math.ceil(cf.huespedes / cap)
          return { ...x, disp, necesarias, totalEstadia: (Number(x.precio_noche) || 0) * noches * necesarias }
        })
        .filter((x) => x.disp >= x.necesarias)

      if (aptas.length === 0) {
        const motivo = maxPersonasTotal > 0 && cf.huespedes > maxPersonasTotal
          ? `No cuenta con cupo suficiente para ${cf.huespedes} personas en esas fechas (capacidad disponible: hasta ${maxPersonasTotal} personas).`
          : `Sin habitaciones disponibles para ${cf.huespedes} ${cf.huespedes === 1 ? 'persona' : 'personas'} en esas fechas.`
        setCardResultados((prev) => ({ ...prev, [hotel.id]: { ok: false, motivo } }))
      } else {
        const totalCupos = aptas.reduce((acc, x) => acc + x.disp, 0)
        const totalDesde = Math.min(...aptas.map((x) => x.totalEstadia))
        setCardResultados((prev) => ({
          ...prev,
          [hotel.id]: {
            ok: true,
            noches,
            huespedes: cf.huespedes,
            tiposDisponibles: aptas.length,
            totalCupos,
            totalDesde,
          },
        }))
      }
    } catch {
      setCardResultados((prev) => ({
        ...prev,
        [hotel.id]: { ok: false, motivo: 'No pudimos consultar disponibilidad en este momento.' },
      }))
    } finally {
      setValidandoCardId(null)
    }
  }

  const buscarDisponibilidad = async (e) => {
    e?.preventDefault()
    setCargando(true)
    try {
      const qs = new URLSearchParams()
      if (busqueda.trim()) qs.set('municipio', busqueda.trim())
      if (checkin && checkout) {
        qs.set('checkin', checkin)
        qs.set('checkout', checkout)
      }
      qs.set('huespedes', String(huespedes))
      const res = await fetch(`${PANEL_URL}/api/hoteles?${qs.toString()}`)
      if (res.ok) {
        const d = await res.json()
        setHoteles(d.items || [])
      }
    } catch {} finally {
      setCargando(false)
    }
  }

  const toggleAmenidad = (key) => {
    setAmenidadFiltro((prev) => prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key])
  }

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return hoteles.filter((h) => {
      if (q && !(h.nombre || '').toLowerCase().includes(q) && !(h.municipio || '').toLowerCase().includes(q)) return false
      if (amenidadFiltro.length > 0) {
        const am = Array.isArray(h.amenidades) ? h.amenidades : []
        if (!amenidadFiltro.every((a) => am.includes(a))) return false
      }
      return true
    })
  }, [hoteles, busqueda, amenidadFiltro])

  const amenidadesMap = Object.fromEntries(AMENIDADES_HOTEL.map((a) => [a.key, a.label]))

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
      <NavbarCategoryStore pageName="Hoteles y Hospedaje" hideMobileActions logoOnly showShare />

      <main className="flex-1 pt-20 md:pt-24 pb-8 md:pb-10 px-4 max-w-6xl mx-auto w-full">
        {/* Cabecera pensada 100% para el huésped */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 flex items-center gap-2">
              <BedDouble size={24} className="text-[#9A7B2C] flex-shrink-0" />
              Hoteles y Hospedaje
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 mt-1.5 leading-relaxed max-w-2xl">
              Elige el municipio, tus fechas de entrada y salida y el número de personas para ver las habitaciones disponibles. Separa tu estadía en minutos con anticipo online o pago total directo al hotel.
            </p>
          </div>
          <Link
            to="/store"
            aria-label="Cerrar y volver a Store"
            className="w-9 h-9 rounded-full border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-600 hover:text-zinc-900 flex items-center justify-center flex-shrink-0 transition-colors"
          >
            <X size={17} />
          </Link>
        </div>

        {/* Buscador por destino y fechas */}
        <form onSubmit={buscarDisponibilidad} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3.5 sm:p-4 mb-4">
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 items-end">
            <div className="col-span-2 sm:col-span-2">
              <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Municipio o hotel</label>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Apartadó, Necoclí, Turbo, Chigorodó..."
                  className="w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none focus:border-[#C9A84C]"
                />
              </div>
            </div>
            <div className="min-w-0">
              <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Fecha de entrada</label>
              <input type="date" min={hoy} value={checkin} onChange={(e) => setCheckin(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-xs sm:text-sm" />
            </div>
            <div className="min-w-0">
              <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Fecha de salida</label>
              <input type="date" min={checkin || hoy} value={checkout} onChange={(e) => setCheckout(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-xs sm:text-sm" />
            </div>
            <div className="min-w-0">
              <label className="text-[10px] font-bold uppercase text-zinc-500 block mb-1">Huéspedes</label>
              <SelectLimpio
                value={huespedes}
                onChange={(v) => setHuespedes(Number(v))}
                options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: `${n} ${n === 1 ? 'persona' : 'personas'}` }))}
                className="w-full rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-xs sm:text-sm"
              />
            </div>
            <div className="min-w-0">
              <button type="submit" disabled={cargando} className="w-full py-2.5 px-3 rounded-xl bg-zinc-900 text-[#E6C767] text-xs font-bold cursor-pointer">
                {cargando ? '...' : 'Buscar'}
              </button>
            </div>
          </div>
        </form>

        {/* Chips de amenidades */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {AMENIDADES_HOTEL.slice(0, 6).map((a) => {
            const act = amenidadFiltro.includes(a.key)
            return (
              <button
                key={a.key}
                type="button"
                onClick={() => toggleAmenidad(a.key)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  act ? 'bg-zinc-900 text-[#E6C767] border-zinc-900' : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
                }`}
              >
                {a.label}
              </button>
            )
          })}
        </div>

        {usandoDemo && (
          <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 mb-4">
            Vista previa local con 4 hoteles de demostración (solo visible en modo desarrollo; no aparece en producción).
          </p>
        )}

        {/* Barra de cambio de vista: Lista vs Mapa estilo Airbnb */}
        {filtrados.length > 0 && (
          <div className="flex items-center justify-between gap-2 mb-4">
            <p className="text-xs font-semibold text-zinc-500">
              {filtrados.length} {filtrados.length === 1 ? 'alojamiento disponible' : 'alojamientos disponibles'}
            </p>
            <button
              type="button"
              onClick={() => setVistaMapa((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-zinc-900 hover:bg-black text-[#E6C767] text-xs font-black transition-colors cursor-pointer"
            >
              {vistaMapa ? <LayoutGrid size={13} /> : <MapIcon size={13} />}
              <span>{vistaMapa ? 'Ver en lista' : 'Ver todos en el mapa'}</span>
            </button>
          </div>
        )}

        {/* Listado o Mapa de hoteles */}
        {filtrados.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-8 text-center">
            <BedDouble size={36} className="mx-auto mb-3 text-zinc-300" />
            <p className="text-sm font-bold text-zinc-900">Aún no hay alojamientos disponibles con estos filtros</p>
            <p className="text-xs text-zinc-500 mt-1 max-w-md mx-auto">
              ¿Tienes un hotel, hostal o cabaña con RNT en Urabá o Colombia? Regístralo gratis y recibe reservas directas.
            </p>
            <Link to="/store/hoteles/unete" className="mt-4 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-zinc-900 text-[#E6C767] text-xs font-bold">
              <PlusCircle size={14} /> Registrar mi hotel ahora
            </Link>
          </div>
        ) : vistaMapa ? (
          <MapaDirectorio items={filtrados} accentColor="#9A7B2C" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtrados.map((h) => {
              const qs = new URLSearchParams()
              if (checkin && checkout) { qs.set('checkin', checkin); qs.set('checkout', checkout) }
              qs.set('huespedes', String(huespedes))
              const to = `/store/hoteles/${h.slug || h.id}${qs.toString() ? `?${qs.toString()}` : ''}`
              const abierta = consultaAbiertaId === h.id
              const cf = getFechasCard(h.id)
              const qsCard = new URLSearchParams({
                checkin: cf.checkin,
                checkout: cf.checkout,
                huespedes: String(cf.huespedes),
              })
              const toConConsulta = `/store/hoteles/${h.slug || h.id}?${qsCard.toString()}`
              return (
                <div
                  key={h.id}
                  className="group rounded-2xl border border-zinc-200 bg-white overflow-hidden hover:border-[#C9A84C] hover:shadow-md transition-all flex flex-col"
                >
                  <Link to={to} className="block">
                    <div className="relative aspect-[16/10] bg-zinc-100 overflow-hidden flex items-center justify-center">
                      {h.foto_destacada ? (
                        <img src={h.foto_destacada} alt={h.nombre} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                      ) : (
                        <BedDouble size={34} className="text-zinc-300" />
                      )}
                      {h.rnt_numero && (
                        <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 text-zinc-900 text-[10px] font-bold shadow-sm">
                          <ShieldCheck size={11} className="text-emerald-600" /> RNT #{h.rnt_numero}
                        </span>
                      )}
                    </div>
                  </Link>
                  <div className="p-4 flex-1 flex flex-col">
                    <Link to={to} className="block">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A7B2C]">
                        {h.tipo_alojamiento || 'Hotel'} · {h.municipio}
                      </p>
                      <h2 className="text-base font-black text-zinc-900 mt-0.5 group-hover:text-[#9A7B2C] transition-colors">{h.nombre}</h2>
                      {h.direccion && (
                        <p className="text-xs text-zinc-500 flex items-center gap-1 mt-1 truncate">
                          <MapPin size={12} className="flex-shrink-0" /> <span className="truncate">{h.direccion}</span>
                        </p>
                      )}
                    </Link>
                    <Link
                      to={`${to}#mapa-hotel`}
                      className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-bold text-[#9A7B2C] hover:text-zinc-900 transition-colors w-fit"
                    >
                      <MapPin size={11} />
                      <span>Ver ubicación en el mapa</span>
                    </Link>
                    <Link to={to} className="block">
                      {Array.isArray(h.amenidades) && h.amenidades.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2.5">
                          {h.amenidades.slice(0, 3).map((a) => (
                            <span key={a} className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                              {amenidadesMap[a] || a}
                            </span>
                          ))}
                        </div>
                      )}
                    </Link>

                    <div className="mt-auto pt-3 mt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        {h.precio_desde ? (
                          <>
                            <p className="text-[10px] text-zinc-400 leading-none">Desde</p>
                            <p className="text-sm sm:text-base font-black text-zinc-900 leading-tight mt-0.5 whitespace-nowrap">
                              ${Number(h.precio_desde).toLocaleString('es-CO')} <span className="text-[10px] font-normal text-zinc-500">/ noche</span>
                            </p>
                          </>
                        ) : (
                          <p className="text-xs text-zinc-500 whitespace-nowrap">Ver habitaciones</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setConsultaAbiertaId(abierta ? null : h.id)}
                        className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10.5px] font-bold border transition-colors cursor-pointer ${
                          abierta
                            ? 'bg-zinc-900 text-[#E6C767] border-zinc-900'
                            : 'bg-amber-50/70 text-[#9A7B2C] border-[#C9A84C]/50 hover:bg-amber-50'
                        }`}
                      >
                        <Calendar size={11} className="shrink-0" />
                        <span>Consultar disponibilidad</span>
                        <ChevronDown size={12} className={`shrink-0 transition-transform ${abierta ? 'rotate-180' : ''}`} />
                      </button>
                    </div>

                    {/* Desplegable por hotel: Consulta y valida disponibilidad en vivo */}
                    {abierta && (
                      <div className="mt-3 pt-3 border-t border-zinc-100 bg-zinc-50 -mx-4 -mb-4 px-4 pb-4 space-y-2.5">
                        <p className="text-[11px] font-bold text-zinc-800">
                          Consulta disponibilidad en {h.nombre}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="min-w-0">
                            <label className="text-[9.5px] font-bold uppercase text-zinc-500 block mb-1">Fecha de entrada</label>
                            <input
                              type="date"
                              min={hoy}
                              value={cf.checkin}
                              onChange={(e) => setCampoCard(h.id, 'checkin', e.target.value)}
                              className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs"
                            />
                          </div>
                          <div className="min-w-0">
                            <label className="text-[9.5px] font-bold uppercase text-zinc-500 block mb-1">Fecha de salida</label>
                            <input
                              type="date"
                              min={cf.checkin || hoy}
                              value={cf.checkout}
                              onChange={(e) => setCampoCard(h.id, 'checkout', e.target.value)}
                              className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs"
                            />
                          </div>
                        </div>
                        <div className="flex items-end gap-2">
                          <div className="w-32">
                            <label className="text-[9.5px] font-bold uppercase text-zinc-500 block mb-1">Huéspedes</label>
                            <SelectLimpio
                              value={cf.huespedes}
                              onChange={(v) => setCampoCard(h.id, 'huespedes', Number(v))}
                              options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: `${n} ${n === 1 ? 'persona' : 'personas'}` }))}
                              className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs"
                            />
                          </div>
                          <button
                            type="button"
                            disabled={validandoCardId === h.id}
                            onClick={() => validarDisponibilidadHotel(h)}
                            className="flex-1 py-2 px-3 rounded-lg bg-zinc-900 hover:bg-black text-[#E6C767] text-xs font-bold text-center transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {validandoCardId === h.id ? 'Validando...' : 'Validar disponibilidad'}
                          </button>
                        </div>

                        {/* Resultado real de la validación */}
                        {cardResultados[h.id] && (
                          cardResultados[h.id].ok ? (
                            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 space-y-2">
                              <p className="text-xs font-bold text-emerald-800">
                                ✓ Disponible para {cardResultados[h.id].huespedes} {cardResultados[h.id].huespedes === 1 ? 'persona' : 'personas'} ({cardResultados[h.id].noches} {cardResultados[h.id].noches === 1 ? 'noche' : 'noches'})
                              </p>
                              <p className="text-[11px] text-emerald-700">
                                {cardResultados[h.id].totalCupos} {cardResultados[h.id].totalCupos === 1 ? 'cupo disponible' : 'cupos disponibles'} ({cardResultados[h.id].tiposDisponibles} {cardResultados[h.id].tiposDisponibles === 1 ? 'tipo de habitación' : 'tipos de habitación'}) · Total desde <strong>${cardResultados[h.id].totalDesde.toLocaleString('es-CO')} COP</strong>
                              </p>
                              <Link
                                to={`${toConConsulta}&reservar=1`}
                                className="block w-full py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold text-center transition-colors"
                              >
                                Elegir habitación y reservar →
                              </Link>
                            </div>
                          ) : (
                            <div className="rounded-xl bg-red-50 border border-red-200 p-3">
                              <p className="text-xs font-semibold text-red-700">
                                ✕ {cardResultados[h.id].motivo}
                              </p>
                            </div>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Aviso legal ESCNNA */}
        <p className="mt-10 text-[11px] text-zinc-400 leading-relaxed text-center max-w-3xl mx-auto">
          {TEXTO_ESCNNA}
        </p>
      </main>

      <FooterStore />
      <StoreMobileNav active="inicio" />
    </div>
  )
}
