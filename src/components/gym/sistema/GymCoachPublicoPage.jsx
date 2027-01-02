import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import {
  ArrowLeft,
  UserCheck,
  MapPin,
  Sparkles,
  CheckCircle2,
  ExternalLink,
  CreditCard,
  LoaderCircle,
  AlertCircle,
  Clock,
  FlaskConical,
  Award,
} from 'lucide-react'
import NavbarGym from '../NavbarGym'
import FooterGym from '../FooterGym'
import GymMobileNav from '../GymMobileNav'
import SelectLimpio from '../../common/SelectLimpio'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

const DEMO_COACH_PUBLICO = {
  coach: {
    id: 901,
    nombre: 'Carlos Fit Coaching',
    slug: 'carlos-fit-coaching',
    especialidad: 'Hipertrofia y Recomposición Online',
    ciudad: 'Colombia · 100% Online',
    bio: 'Asesorías personalizadas a distancia con rutinas en GIF paso a paso, seguimiento antropométrico y Ranking Nacional INKognito.',
    es_independiente: true,
    mp_conectado: true,
    tarifa_online_cop: 120000,
    certificados: [
      {
        id: 'demo-cert-1',
        titulo: 'Entrenador Personal Certificado',
        institucion: 'Academia Nacional de Ciencias del Deporte',
        imagen_url: 'https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'demo-cert-2',
        titulo: 'Especialista en Nutrición Deportiva',
        institucion: 'Instituto Fitness Colombia',
        imagen_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80',
      },
    ],
  },
  planes: [
    { id: 101, nombre: 'Plan Mensual', duracion_dias: 30, precio_cop: 120000, descripcion: 'Rutina personalizada con GIFs, control de progreso y ranking nacional.' },
    { id: 102, nombre: 'Plan Trimestral', duracion_dias: 90, precio_cop: 310000, descripcion: '3 meses de acompañamiento continuo + ajustes mensuales de rutina.' },
    { id: 103, nombre: 'Plan Anual', duracion_dias: 365, precio_cop: 1080000, descripcion: 'Transformación completa todo el año con tarifa preferencial.' },
  ],
  tarifa_transaccion_cop: 2000,
}

export function meta() {
  return [{ title: 'Perfil de Entrenador · Training Digital | INKognito Gym' }]
}

export default function GymCoachPublicoPage() {
  const { slug } = useParams()
  const [searchParams] = useSearchParams()
  const pagoStatus = searchParams.get('pago') || ''
  const insParam = searchParams.get('ins') || ''
  const paymentIdParam = searchParams.get('payment_id') || searchParams.get('collection_id') || ''

  const [coach, setCoach] = useState(null)
  const [planes, setPlanes] = useState([])
  const [feeCop, setFeeCop] = useState(2000)
  const [planId, setPlanId] = useState('')
  const [cargando, setCargando] = useState(true)
  const [esDemoLocal, setEsDemoLocal] = useState(false)

  const [form, setForm] = useState({ nombre: '', documento: '', telefono: '', email: '', objetivo: 'hipertrofia' })
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)
  const [estadoPago, setEstadoPago] = useState(null) // { estado, portal_url, plan_nombre, nombre }
  const [verificandoPago, setVerificandoPago] = useState(false)
  const [certAmpliado, setCertAmpliado] = useState(null)

  useEffect(() => {
    setCargando(true)
    fetch(`${PANEL_URL}/api/gym-training-coach/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.coach) {
          setCoach(d.coach)
          const listaPlanes = Array.isArray(d.planes) ? d.planes : []
          setPlanes(listaPlanes)
          setFeeCop(Number(d.tarifa_transaccion_cop) || 2000)
          if (listaPlanes[0]) setPlanId(String(listaPlanes[0].id))
          setEsDemoLocal(false)
          return
        }
        if (import.meta.env.DEV && slug === 'carlos-fit-coaching') {
          let demoPlanes = DEMO_COACH_PUBLICO.planes
          try {
            const raw = localStorage.getItem('kg_demo_planes_coach')
            if (raw) {
              const parsed = JSON.parse(raw)
              if (Array.isArray(parsed) && parsed.length) demoPlanes = parsed
            }
          } catch {}
          setCoach(DEMO_COACH_PUBLICO.coach)
          setPlanes(demoPlanes)
          setFeeCop(DEMO_COACH_PUBLICO.tarifa_transaccion_cop)
          if (demoPlanes[0]) setPlanId(String(demoPlanes[0].id))
          setEsDemoLocal(true)
        } else {
          setCoach(null)
        }
      })
      .catch(() => {
        if (import.meta.env.DEV && slug === 'carlos-fit-coaching') {
          setCoach(DEMO_COACH_PUBLICO.coach)
          setPlanes(DEMO_COACH_PUBLICO.planes)
          setFeeCop(DEMO_COACH_PUBLICO.tarifa_transaccion_cop)
          setPlanId(String(DEMO_COACH_PUBLICO.planes[0].id))
          setEsDemoLocal(true)
        } else {
          setCoach(null)
        }
      })
      .finally(() => setCargando(false))
  }, [slug])

  // Si el alumno regresa desde Mercado Pago (?pago=ok&ins=...), consultamos y activamos directo
  useEffect(() => {
    if (!insParam || (pagoStatus !== 'ok' && pagoStatus !== 'pendiente')) return
    let activo = true
    let intentos = 0
    setVerificandoPago(true)

    const qs = paymentIdParam ? `?payment_id=${encodeURIComponent(paymentIdParam)}` : ''
    const consultar = async () => {
      try {
        const res = await fetch(`${PANEL_URL}/api/gym-training-inscripcion-estado/${encodeURIComponent(insParam)}${qs}`)
        if (res.ok) {
          const d = await res.json()
          if (!activo) return
          setEstadoPago(d)
          if (d.estado === 'aprobado' && d.portal_url) {
            setVerificandoPago(false)
            return
          }
        }
      } catch {}
      intentos += 1
      if (activo && intentos < 6) {
        setTimeout(consultar, 2000)
      } else if (activo) {
        setVerificandoPago(false)
      }
    }
    consultar()
    return () => { activo = false }
  }, [pagoStatus, insParam, paymentIdParam])

  const planSeleccionado = planes.find((p) => String(p.id) === String(planId)) || planes[0] || null
  const montoPlan = Number(planSeleccionado?.precio_cop || 0)
  const montoTotal = montoPlan > 0 ? montoPlan + feeCop : 0

  const handleInscribir = async (e) => {
    e.preventDefault()
    setError(null)
    if (!form.nombre.trim() || form.nombre.trim().length < 3) {
      setError('Escribe tu nombre completo para continuar.')
      return
    }
    if (!form.telefono.trim()) {
      setError('Escribe tu número de WhatsApp para recibir tu Carnet Digital.')
      return
    }
    if (!coach?.mp_conectado) {
      setError('Este entrenador aún no ha conectado su cuenta de Mercado Pago para recibir pagos online.')
      return
    }
    if (!planSeleccionado) {
      setError('Selecciona un plan antes de continuar al pago.')
      return
    }

    setEnviando(true)
    try {
      if (esDemoLocal) {
        await new Promise((r) => setTimeout(r, 700))
        setEstadoPago({
          estado: 'aprobado',
          nombre: form.nombre.trim(),
          plan_nombre: planSeleccionado.nombre,
          duracion_dias: planSeleccionado.duracion_dias,
          portal_url: '/gym/carnet/GYM-ONLINE01',
        })
        return
      }
      const res = await fetch(`${PANEL_URL}/api/gym-training-coach/${encodeURIComponent(slug)}/inscribir`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          plan_id: planSeleccionado.id,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'No pudimos iniciar el pago en Mercado Pago.')
      if (!data.init_point) throw new Error('Mercado Pago no devolvió un enlace de pago. Intenta nuevamente.')
      window.location.href = data.init_point
    } catch (err) {
      setError(err.message || 'Ocurrió un error al conectar con Mercado Pago.')
      setEnviando(false)
    }
  }

  const inputCls = 'w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900'

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
      <NavbarGym />
      <main className="flex-1 w-full pt-16 md:pt-20 pb-24 md:pb-16">
        <div className="max-w-5xl mx-auto px-4 md:px-6 pt-4 pb-3 border-b border-zinc-100">
          <Link to="/gym/entrenadores" className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-900">
            <ArrowLeft size={13} /> Todos los entrenadores
          </Link>
        </div>

        {cargando ? (
          <p className="text-xs text-zinc-400 py-14 text-center">Cargando perfil…</p>
        ) : !coach ? (
          <div className="max-w-lg mx-auto px-4 py-14 text-center space-y-2">
            <p className="text-sm font-black text-zinc-900">Entrenador no encontrado</p>
            <Link to="/gym/entrenadores" className="text-xs font-bold text-zinc-600 underline">Ver directorio</Link>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto md:px-6 md:pt-6 grid grid-cols-1 md:grid-cols-12 md:gap-8 items-start">
            {/* Columna izquierda: Identidad del entrenador + tienda Suple (pantalla completa sin burbuja en móvil) */}
            <section className="md:col-span-5 px-4 md:px-0 py-5 md:py-0 border-b md:border-b-0 border-zinc-200 space-y-4">
              <div className="flex items-center gap-4">
                {coach.foto_url ? (
                  <img src={coach.foto_url} alt={coach.nombre} className="w-20 h-20 rounded-full object-cover border border-zinc-200 flex-shrink-0" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-zinc-900 text-white flex items-center justify-center flex-shrink-0">
                    <UserCheck size={28} />
                  </div>
                )}
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800">
                    <Sparkles size={10} /> {coach.es_independiente ? 'Online · Toda Colombia' : `Gym ${coach.gimnasio_nombre || ''} · Online`}
                  </span>
                  <h1 className="text-xl sm:text-2xl font-black text-zinc-900 mt-1 leading-tight">{coach.nombre}</h1>
                  <p className="text-xs text-zinc-500 mt-0.5">{coach.especialidad || 'Entrenamiento personalizado'}</p>
                </div>
              </div>

              {coach.bio && <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">{coach.bio}</p>}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-zinc-100 text-xs">
                <span className="inline-flex items-center gap-1 text-zinc-500">
                  <MapPin size={13} /> {coach.ciudad || coach.gimnasio_ciudad || 'Colombia'}
                </span>
                {coach.mp_conectado ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                    <CreditCard size={12} /> Pago online activo
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-amber-700">
                    Pago online pendiente de activar
                  </span>
                )}
              </div>

              {/* Certificaciones y Diplomas del entrenador (clicables para ver en grande antes de pagar) */}
              {Array.isArray(coach.certificados) && coach.certificados.length > 0 && (
                <div className="pt-3 border-t border-zinc-100 space-y-2.5">
                  <p className="text-[11px] font-black uppercase tracking-wider text-zinc-900 flex items-center gap-1.5">
                    <Award size={13} className="text-amber-600" /> Certificaciones y Diplomas ({coach.certificados.length})
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {coach.certificados.map((cert, idx) => (
                      <button
                        key={cert.id || idx}
                        type="button"
                        onClick={() => setCertAmpliado(cert)}
                        className="group text-left rounded-xl border border-zinc-200 overflow-hidden bg-zinc-50 hover:border-zinc-900 transition-colors cursor-pointer"
                      >
                        <div className="aspect-[4/3] w-full bg-zinc-100 overflow-hidden">
                          <img
                            src={cert.imagen_url}
                            alt={cert.titulo || 'Certificado'}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="p-2">
                          <p className="text-[11px] font-bold text-zinc-900 truncate">{cert.titulo || 'Certificado deportivo'}</p>
                          {cert.institucion && <p className="text-[10px] text-zinc-500 truncate">{cert.institucion}</p>}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Tienda oficial de suplementos del entrenador (si la tiene activa en INKognito Suple) */}
              {coach.suple_slug && (
                <Link
                  to={`/suplementos/${encodeURIComponent(coach.suple_slug)}`}
                  className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center flex-shrink-0">
                      <FlaskConical size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">INKognito Suple</p>
                      <p className="text-xs font-black text-zinc-900 truncate group-hover:underline">{coach.suple_nombre || `Suplementos · ${coach.nombre}`}</p>
                      <p className="text-[11px] text-zinc-500 truncate">Compra suplementos directo con tu coach</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-zinc-900 text-white text-[11px] font-bold flex-shrink-0">
                    Ver tienda <ExternalLink size={11} />
                  </span>
                </Link>
              )}
            </section>

            {/* Columna derecha: Planes + Formulario de inscripción y pago */}
            <section className="md:col-span-7 px-4 md:px-0 py-5 md:py-0 space-y-4">
              {/* Estados al regresar de Mercado Pago */}
              {pagoStatus === 'error' && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 flex items-start gap-2.5">
                  <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-black">El pago no se completó</p>
                    <p className="mt-0.5">Tu inscripción aún no ha sido activada. Puedes intentar nuevamente cuando estés listo.</p>
                  </div>
                </div>
              )}

              {pagoStatus === 'pendiente' && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
                  <Clock size={16} className="flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-black">Pago en verificación</p>
                    <p className="mt-0.5">Apenas Mercado Pago apruebe tu transacción, quedarás activo en la lista de {coach.nombre} y te enviaremos tu Portal del Alumno por WhatsApp.</p>
                  </div>
                </div>
              )}

              {estadoPago?.estado === 'aprobado' && estadoPago?.portal_url ? (
                <div className="py-6 space-y-3 text-center">
                  <CheckCircle2 size={36} className="text-emerald-600 mx-auto" />
                  <h2 className="text-lg font-black text-zinc-900">¡Pago confirmado y plan activo!</h2>
                  <p className="text-xs text-zinc-600 max-w-md mx-auto">
                    Ya quedaste inscrito en <strong>{estadoPago.plan_nombre}</strong> con <strong>{coach.nombre}</strong>. Entra a tu Portal del Alumno para ver tus rutinas con GIFs y participar en el Ranking Nacional.
                  </p>
                  <Link
                    to={estadoPago.portal_url}
                    className="w-full sm:w-auto px-6 py-3 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black inline-flex items-center justify-center gap-1.5"
                  >
                    Ir a mi Portal del Alumno <ExternalLink size={13} />
                  </Link>
                </div>
              ) : verificandoPago ? (
                <div className="py-10 text-center space-y-2">
                  <LoaderCircle size={26} className="animate-spin text-zinc-900 mx-auto" />
                  <p className="text-sm font-black text-zinc-900">Confirmando tu pago con Mercado Pago…</p>
                  <p className="text-xs text-zinc-500">Un segundo mientras activamos tu Portal del Alumno.</p>
                </div>
              ) : (
                <form onSubmit={handleInscribir} className="space-y-5">
                  {/* 1. Selector de planes flexibles */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-black uppercase tracking-wider text-zinc-900">1. Elige tu plan de Training Digital</p>
                    {planes.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50 p-4 text-center text-xs text-zinc-500">
                        Este entrenador aún no ha publicado planes online.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {planes.map((p) => {
                          const selected = String(p.id) === String(planSeleccionado?.id)
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => setPlanId(String(p.id))}
                              className={`w-full text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                                selected
                                  ? 'border-zinc-900 bg-zinc-900 text-white'
                                  : 'border-zinc-200 bg-zinc-50/70 hover:border-zinc-400 text-zinc-900'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="text-xs font-black truncate">{p.nombre}</span>
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
                                      selected ? 'bg-white/15 text-zinc-100' : 'bg-zinc-200/80 text-zinc-700'
                                    }`}
                                  >
                                    {p.duracion_dias} días
                                  </span>
                                </div>
                                <span className="text-sm font-black flex-shrink-0">
                                  ${Number(p.precio_cop).toLocaleString('es-CO')}
                                </span>
                              </div>
                              {p.descripcion && (
                                <p className={`text-[11px] mt-1 leading-snug ${selected ? 'text-zinc-300' : 'text-zinc-500'}`}>
                                  {p.descripcion}
                                </p>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  {/* 2. Datos del alumno */}
                  <div className="space-y-2.5 pt-4 border-t border-zinc-200">
                    <p className="text-xs font-black uppercase tracking-wider text-zinc-900">2. Tus datos para crear tu Portal del Alumno</p>
                    <input required placeholder="Tu nombre completo *" value={form.nombre} onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))} className={inputCls} />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input placeholder="Cédula / Documento" value={form.documento} onChange={(e) => setForm((f) => ({ ...f, documento: e.target.value }))} className={inputCls} />
                      <input required placeholder="WhatsApp *" value={form.telefono} onChange={(e) => setForm((f) => ({ ...f, telefono: e.target.value }))} className={inputCls} />
                    </div>
                    <input type="email" placeholder="Correo electrónico" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className={inputCls} />
                    <div className="space-y-1.5 pt-1">
                      <label className="text-[11px] font-black text-zinc-800 block">
                        ¿Cuál es tu objetivo principal? *
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { value: 'hipertrofia', label: 'Ganar masa muscular' },
                          { value: 'perdida_grasa', label: 'Bajar porcentaje de grasa' },
                          { value: 'recomposicion', label: 'Recomposición corporal' },
                          { value: 'salud', label: 'Salud y condición física' },
                        ].map((opt) => {
                          const activo = form.objetivo === opt.value
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setForm((f) => ({ ...f, objetivo: opt.value }))}
                              className={`text-left px-3 py-2.5 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer ${
                                activo
                                  ? 'border-zinc-900 bg-zinc-900 text-white'
                                  : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400'
                              }`}
                            >
                              {opt.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Desglose transparente antes de pagar */}
                  {planSeleccionado && (
                    <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3.5 space-y-1.5 text-xs">
                      <div className="flex justify-between text-zinc-600">
                        <span>{planSeleccionado.nombre} ({planSeleccionado.duracion_dias} días)</span>
                        <span className="font-bold text-zinc-900">${montoPlan.toLocaleString('es-CO')} COP</span>
                      </div>
                      <div className="flex justify-between text-zinc-500 text-[11px]">
                        <span>Servicio plataforma INKognito</span>
                        <span>${feeCop.toLocaleString('es-CO')} COP</span>
                      </div>
                      <div className="pt-1.5 border-t border-zinc-200 flex justify-between font-black text-zinc-900">
                        <span>Total a pagar</span>
                        <span>${montoTotal.toLocaleString('es-CO')} COP</span>
                      </div>
                    </div>
                  )}

                  {!coach.mp_conectado && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2.5 text-[11px] font-semibold text-amber-900">
                      Este entrenador aún no ha conectado su Mercado Pago. Apenas lo conecte podrás inscribirte y pagar aquí mismo.
                    </div>
                  )}

                  {error && (
                    <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-700 flex items-start gap-2">
                      <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={enviando || !coach.mp_conectado || !planSeleccionado}
                    className="w-full py-3.5 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    {enviando ? (
                      <>
                        <LoaderCircle size={14} className="animate-spin" /> Abriendo Mercado Pago...
                      </>
                    ) : (
                      <>
                        <CreditCard size={14} /> Pagar e iniciar Training Digital
                      </>
                    )}
                  </button>
                  <p className="text-[10.5px] text-zinc-400 text-center">
                    Pago seguro con Mercado Pago (PSE, Nequi, tarjeta). Tu acceso se activa automáticamente al aprobarse el pago.
                  </p>
                </form>
              )}
            </section>
          </div>
        )}
      </main>
      <FooterGym />
      <GymMobileNav />

      {certAmpliado && (
        <div
          className="fixed inset-0 z-[97] bg-black/85 flex items-center justify-center p-4"
          onClick={() => setCertAmpliado(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-4 space-y-2.5 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={certAmpliado.imagen_url}
              alt={certAmpliado.titulo || 'Certificado'}
              className="w-full max-h-[72vh] object-contain rounded-xl bg-zinc-50"
            />
            <p className="text-sm font-black text-zinc-900">{certAmpliado.titulo || 'Certificado deportivo'}</p>
            {certAmpliado.institucion && <p className="text-xs text-zinc-500">{certAmpliado.institucion}</p>}
            <button
              type="button"
              onClick={() => setCertAmpliado(null)}
              className="w-full py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
