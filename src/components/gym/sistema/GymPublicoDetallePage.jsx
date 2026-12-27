import { useMemo, useState } from 'react'
import { Link, useLoaderData, useNavigate } from 'react-router'
import { Dumbbell, MapPin, Clock, ArrowLeft, QrCode, Activity, CreditCard, Check, Images, ChevronLeft, ChevronRight, X, Store, ShieldCheck, UserCheck } from 'lucide-react'
import NavbarGym from '../NavbarGym'
import FooterGym from '../FooterGym'
import GymMobileNav from '../GymMobileNav'
import { DEMO_GYMS_DIRECTORIO } from '../../../data/demoGymSystem'
import { OBJETIVOS_GYM } from '../../../lib/gymSystem'
import SelectLimpio from '../../common/SelectLimpio'
import ReportarContenidoButton from '../../common/ReportarContenidoButton'
import MapaUbicacion from '../../common/MapaUbicacion'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export async function loader({ params }) {
  const slug = String(params.slug || '').trim().toLowerCase()
  if (import.meta.env.DEV) {
    const demo = DEMO_GYMS_DIRECTORIO.find((g) => g.slug === slug)
    if (demo) return { gym: demo, planes: demo.planes || [], entrenadores: demo.entrenadores || [] }
  }
  try {
    const res = await fetch(`${PANEL_URL}/api/gym-publico/${encodeURIComponent(slug)}`)
    if (!res.ok) return { gym: null, planes: [], entrenadores: [] }
    return await res.json()
  } catch {
    return { gym: null, planes: [], entrenadores: [] }
  }
}

export function meta({ data }) {
  return [{ title: data?.gym ? `${data.gym.nombre} | INKognito Gym System` : 'Gimnasio | INKognito Gym System' }]
}

export default function GymPublicoDetallePage() {
  const { gym, planes = [], entrenadores = [], tarifa_transaccion_cop: tarifaServicio = 2000 } = useLoaderData() || {}
  const navigate = useNavigate()
  const [lightboxIdx, setLightboxIdx] = useState(null)
  const [planModal, setPlanModal] = useState(null)
  const [inscripcion, setInscripcion] = useState({ nombre: '', documento: '', telefono: '', email: '', objetivo: 'salud', entrenador_id: '' })
  const [pagando, setPagando] = useState(false)
  const [errorPago, setErrorPago] = useState(null)
  const esDemo = import.meta.env.DEV && gym && Number(gym.id) >= 9000
  const entSeleccionado = entrenadores.find((e) => String(e.id) === String(inscripcion.entrenador_id)) || null
  const montoEntrenador = Number(entSeleccionado?.tarifa_mensual_cop) || 0

  const galeria = useMemo(() => {
    if (!gym) return []
    const set = new Set()
    if (gym.foto_portada) set.add(gym.foto_portada)
    if (Array.isArray(gym.fotos_galeria)) {
      for (const u of gym.fotos_galeria) if (u) set.add(u)
    }
    return [...set]
  }, [gym])

  if (!gym) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <Dumbbell size={40} className="text-zinc-300 mb-3" />
        <h1 className="text-xl font-black text-zinc-900 mb-2">Gimnasio no encontrado</h1>
        <Link to="/gym/gimnasios" className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-bold">
          Ver gimnasios registrados
        </Link>
      </div>
    )
  }

  const iniciarInscripcion = async (e) => {
    e.preventDefault()
    if (!planModal || !gym) return
    setErrorPago(null)
    setPagando(true)
    try {
      if (esDemo) {
        navigate('/gym/carnet/GYM-DEMO01?pago=ok')
        return
      }
      const res = await fetch(`${PANEL_URL}/api/gym-inscripcion-online`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gym_slug: gym.slug,
          plan_id: planModal.id,
          ...inscripcion,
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

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
      <NavbarGym />

      <main className="flex-1 pt-20 md:pt-24 pb-8 md:pb-10 px-4 max-w-4xl mx-auto w-full space-y-5">
        <Link to="/gym/gimnasios" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900">
          <ArrowLeft size={14} /> Volver a Gimnasios
        </Link>

        {/* Lightbox visor pantalla completa */}
        {lightboxIdx !== null && galeria.length > 0 && (
          <div className="fixed inset-0 z-[95] bg-black/92 flex flex-col items-center justify-center p-4" onClick={() => setLightboxIdx(null)}>
            <div className="w-full max-w-3xl flex items-center justify-between text-white mb-3" onClick={(e) => e.stopPropagation()}>
              <p className="text-xs sm:text-sm font-bold truncate">{gym.nombre} ({lightboxIdx + 1} / {galeria.length})</p>
              <button type="button" onClick={() => setLightboxIdx(null)} className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="relative w-full max-w-3xl flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
              <img src={galeria[lightboxIdx]} alt={gym.nombre} className="max-h-[75vh] max-w-full rounded-xl object-contain" />
              {galeria.length > 1 && (
                <>
                  <button type="button" onClick={() => setLightboxIdx((i) => (i - 1 + galeria.length) % galeria.length)} className="absolute left-2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer">
                    <ChevronLeft size={20} />
                  </button>
                  <button type="button" onClick={() => setLightboxIdx((i) => (i + 1) % galeria.length)} className="absolute right-2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer">
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Galería principal del gimnasio (fachada + fotos internas/máquinas) */}
        {galeria.length > 0 && (
          <div className="space-y-2.5">
            <div
              onClick={() => setLightboxIdx(0)}
              className="relative rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-900 aspect-[16/9] max-h-80 w-full cursor-pointer group"
            >
              <img src={galeria[0]} alt={`Fachada ${gym.nombre}`} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
              <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-black/75 text-white text-[11px] font-bold flex items-center gap-1.5">
                <Images size={13} /> Ver {galeria.length} {galeria.length === 1 ? 'foto' : 'fotos'}
              </span>
            </div>
            {galeria.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {galeria.map((u, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="w-24 h-16 rounded-xl overflow-hidden border border-zinc-200 hover:border-zinc-900 flex-shrink-0 cursor-pointer"
                  >
                    <img src={u} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tarjeta principal del gimnasio */}
        <div className="-mx-4 md:mx-0 rounded-none md:rounded-3xl border-y md:border border-zinc-200 bg-zinc-50 px-4 py-5 sm:p-7 space-y-4">
          <div className="flex items-start gap-4">
            {gym.logo_url ? (
              <img src={gym.logo_url} alt={gym.nombre} className="w-16 h-16 rounded-2xl object-cover border border-zinc-200 bg-white flex-shrink-0" />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-zinc-900 text-white flex items-center justify-center flex-shrink-0">
                <Dumbbell size={28} />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl sm:text-3xl font-black text-zinc-900">{gym.nombre}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <p className="text-xs sm:text-sm text-zinc-600 inline-flex items-center gap-1.5">
                  <MapPin size={14} className="flex-shrink-0 text-zinc-400" />
                  <span>{gym.ciudad}{gym.direccion ? ` · ${gym.direccion}` : ''}</span>
                </p>
                <button
                  type="button"
                  onClick={() => document.getElementById('mapa-gym')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-900 hover:bg-black text-white text-[11px] font-bold transition-colors cursor-pointer"
                >
                  <MapPin size={11} />
                  <span>Ver ubicación en el mapa</span>
                </button>
              </div>
              {gym.horario && (
                <p className="text-xs text-zinc-500 flex items-center gap-1.5 mt-1">
                  <Clock size={13} className="flex-shrink-0 text-zinc-400" />
                  <span>{gym.horario}</span>
                </p>
              )}
            </div>
          </div>

          {gym.descripcion && (
            <p className="text-sm text-zinc-600 leading-relaxed">{gym.descripcion}</p>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-zinc-200 text-xs font-semibold text-zinc-700">
              <QrCode size={13} /> Ingreso rápido con QR
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-zinc-200 text-xs font-semibold text-zinc-700">
              <Activity size={13} /> Seguimiento antropométrico
            </span>
            {gym.mp_conectado && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                <CreditCard size={13} /> Renovación online disponible
              </span>
            )}
          </div>

          {gym.suple_slug && (
            <div className="pt-2 border-t border-zinc-200">
              <Link
                to={`/suplementos/${encodeURIComponent(gym.suple_slug)}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-bold transition-colors"
              >
                <Store size={14} /> Ver tienda de suplementos de este gimnasio →
              </Link>
            </div>
          )}
        </div>

        {/* Planes de membresía */}
        <section className="space-y-3">
          <h2 className="text-lg font-black text-zinc-900">Planes y mensualidades</h2>
          {planes.length === 0 ? (
            <p className="text-xs text-zinc-500">Este gimnasio aún no ha publicado sus planes.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3.5">
              {planes.map((p) => (
                <div key={p.id} className="rounded-2xl border border-zinc-200 bg-white p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-black text-zinc-900">{p.nombre}</h3>
                      <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700 flex-shrink-0">
                        {p.duracion_dias} días
                      </span>
                    </div>
                    <p className="text-2xl font-black text-zinc-900 mt-2">
                      ${Number(p.precio).toLocaleString('es-CO')} <span className="text-xs font-semibold text-zinc-400">COP</span>
                    </p>
                    {p.descripcion && <p className="text-xs text-zinc-600 mt-2 leading-relaxed">{p.descripcion}</p>}
                    <p className="text-xs text-zinc-500 flex items-center gap-1.5 mt-2">
                      <Check size={13} className="text-emerald-600" />
                      {p.limite_entradas ? `${p.limite_entradas} entradas incluidas` : 'Acceso ilimitado durante la vigencia'}
                    </p>
                  </div>

                  {gym.mp_conectado ? (
                    <button
                      type="button"
                      onClick={() => { setPlanModal(p); setErrorPago(null) }}
                      className="w-full py-2.5 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <CreditCard size={14} /> Inscribirme en este plan
                    </button>
                  ) : (
                    <div className="w-full py-2.5 px-3 rounded-full bg-zinc-100 text-zinc-500 text-[11px] font-bold text-center">
                      Pagos online en configuración
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Equipo de entrenadores (opcional, el alumno decide si contrata personalizado) */}
        {entrenadores.length > 0 && (
          <section className="space-y-3">
            <div>
              <h2 className="text-lg font-black text-zinc-900">Nuestros entrenadores</h2>
              <p className="text-xs text-zinc-500">Opcional: puedes entrenar por tu cuenta o elegir un entrenador personalizado al inscribirte.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {entrenadores.map((ent) => (
                <div key={ent.id} className="rounded-2xl border border-zinc-200 bg-white p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-zinc-900 text-white flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {ent.foto_url ? <img src={ent.foto_url} alt={ent.nombre} className="w-full h-full object-cover" /> : <UserCheck size={18} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-black text-zinc-900 truncate">{ent.nombre}</p>
                      <p className="text-xs text-zinc-500 truncate">{ent.especialidad || 'Entrenamiento personalizado'}</p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-zinc-900 bg-zinc-100 px-2.5 py-1 rounded-full flex-shrink-0">
                    {Number(ent.tarifa_mensual_cop) > 0 ? `+$${Number(ent.tarifa_mensual_cop).toLocaleString('es-CO')}/mes` : 'Incluido'}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* MODAL DE INSCRIPCIÓN Y PAGO ONLINE (MERCADO PAGO SPLIT) */}
      {planModal && (
        <div className="fixed inset-0 z-[90] bg-black/65 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => !pagando && setPlanModal(null)}>
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">{gym.nombre}</p>
                <h3 className="text-lg font-black text-zinc-900">{planModal.nombre}</h3>
                <p className="text-xs text-zinc-500">{planModal.duracion_dias} días · {planModal.limite_entradas ? `${planModal.limite_entradas} entradas` : 'Acceso ilimitado'}</p>
              </div>
              <button type="button" onClick={() => setPlanModal(null)} className="w-8 h-8 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-500 cursor-pointer">
                <X size={15} />
              </button>
            </div>

            <div className="rounded-2xl bg-zinc-50 border border-zinc-200 p-3.5 text-xs space-y-1">
              <div className="flex justify-between text-zinc-600">
                <span>Mensualidad del gimnasio</span>
                <span className="font-bold">${Number(planModal.precio).toLocaleString('es-CO')}</span>
              </div>
              {entSeleccionado && montoEntrenador > 0 && (
                <div className="flex justify-between text-zinc-600">
                  <span>Personalizado · {entSeleccionado.nombre}</span>
                  <span className="font-bold">${montoEntrenador.toLocaleString('es-CO')}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-600">
                <span>Pase digital y seguimiento físico</span>
                <span className="font-bold">${Number(tarifaServicio).toLocaleString('es-CO')}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-zinc-900 pt-1.5 border-t border-zinc-200">
                <span>Total a pagar hoy</span>
                <span>${(Number(planModal.precio) + montoEntrenador + Number(tarifaServicio)).toLocaleString('es-CO')} COP</span>
              </div>
              <ul className="pt-2 space-y-1 text-[11px] text-zinc-600 border-t border-zinc-200/70">
                <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-600 flex-shrink-0" /> Activación instantánea 24/7 sin filas</li>
                <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-600 flex-shrink-0" /> Historial completo de medidas y asistencias del mes</li>
                {(gym.gym_es_pro || gym.plan_saas === 'pro') && (
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-600 flex-shrink-0" /> Comparador visual de fotos de progreso (Inicial vs. Actual)</li>
                )}
              </ul>
            </div>

            <form onSubmit={iniciarInscripcion} className="space-y-2.5">
              <input required placeholder="Nombre completo *" value={inscripcion.nombre} onChange={(e) => setInscripcion((f) => ({ ...f, nombre: e.target.value }))} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-zinc-900" />
              <div className="grid grid-cols-2 gap-2">
                <input required inputMode="numeric" placeholder="Cédula *" value={inscripcion.documento} onChange={(e) => setInscripcion((f) => ({ ...f, documento: e.target.value }))} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-zinc-900" />
                <input required placeholder="WhatsApp *" value={inscripcion.telefono} onChange={(e) => setInscripcion((f) => ({ ...f, telefono: e.target.value }))} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-zinc-900" />
              </div>
              <input required type="email" placeholder="Correo electrónico *" value={inscripcion.email} onChange={(e) => setInscripcion((f) => ({ ...f, email: e.target.value }))} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-zinc-900" />
              <SelectLimpio
                value={inscripcion.objetivo}
                onChange={(v) => setInscripcion((f) => ({ ...f, objetivo: v }))}
                options={OBJETIVOS_GYM.map((o) => ({ value: o.value, label: `Objetivo: ${o.label}` }))}
                className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-zinc-900"
              />
              {entrenadores.length > 0 && (
                <SelectLimpio
                  value={inscripcion.entrenador_id}
                  onChange={(v) => setInscripcion((f) => ({ ...f, entrenador_id: v }))}
                  options={[
                    { value: '', label: 'Entrenamiento libre (sin entrenador personalizado)' },
                    ...entrenadores.map((ent) => ({
                      value: ent.id,
                      label: `Entrenador: ${ent.nombre}${Number(ent.tarifa_mensual_cop) > 0 ? ` (+$${Number(ent.tarifa_mensual_cop).toLocaleString('es-CO')}/mes)` : ''}`,
                    })),
                  ]}
                  className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-zinc-900"
                />
              )}

              {errorPago && <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">{errorPago}</p>}

              <button
                type="submit"
                disabled={pagando}
                className="w-full py-3.5 rounded-full bg-[#3483FA] hover:bg-[#2968C8] text-white text-xs font-black tracking-wider cursor-pointer disabled:opacity-50"
              >
                {pagando ? 'Abriendo Mercado Pago...' : 'Pagar e inscribirme ahora'}
              </button>
              <p className="text-[10.5px] text-zinc-400 text-center flex items-center justify-center gap-1">
                <ShieldCheck size={12} /> Pago seguro procesado por Mercado Pago. Tu acceso QR se activa al instante.
              </p>
            </form>
          </div>
        </div>
      )}

      <div id="mapa-gym" className="w-full max-w-5xl mx-auto px-4 mt-2 mb-6 scroll-mt-24">
        <MapaUbicacion
          lat={gym.lat}
          lng={gym.lng}
          departamento={gym.departamento}
          municipio={gym.ciudad}
          nombre={gym.nombre}
          direccion={gym.direccion || ''}
          accentColor="#18181b"
        />
      </div>

      <div className="max-w-5xl mx-auto px-4 pb-5 flex justify-end">
        <ReportarContenidoButton
          tipoEntidad="gimnasio"
          entidadId={gym.id}
          entidadNombre={gym.nombre}
          label="Reportar gimnasio"
        />
      </div>

      <FooterGym />
      <GymMobileNav active="inicio" />
    </div>
  )
}
