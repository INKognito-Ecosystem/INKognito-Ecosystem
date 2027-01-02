import { useState } from 'react'
import { Link, useLoaderData, useSearchParams } from 'react-router'
import { Dumbbell, CheckCircle2, AlertTriangle, XCircle, Activity, CreditCard, MessageCircle, Eye, EyeOff, Lock, CalendarCheck, UserCheck, Flame, Trophy, Award, Share2, Globe, Sparkles } from 'lucide-react'
import { DEMO_GYM_DATA } from '../../../data/demoGymSystem'
import SelectLimpio from '../../common/SelectLimpio'
import MiRutinaAlumnoSection from './MiRutinaAlumnoSection'
import { compartirTarjetaConstancia } from '../../../lib/gymStoryCard'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export async function loader({ params }) {
  const code = String(params.codigo_qr || '').trim().toUpperCase()
  if (import.meta.env.DEV && code === 'GYM-ONLINE01') {
    return {
      alumno: {
        id: 9001,
        gimnasio_id: null,
        modalidad: 'online',
        codigo_qr: 'GYM-ONLINE01',
        nombre: 'Andrés Morales',
        plan_nombre: 'Training Digital · Carlos Fit Coaching',
        fecha_vencimiento: '2027-01-31',
        dias_restantes: 24,
        gym_nombre: 'Carlos Fit Coaching',
        gym_ciudad: 'Colombia · 100% Online',
        gym_logo: null,
        gym_mp_conectado: true,
        gym_es_pro: true,
        pase_digital_activo: true,
        tarifa_transaccion_cop: 2000,
      },
      antropometria: [],
      valoraciones_total: 0,
      asistencias_mes: 12,
      disciplina: {
        total_dias: 36,
        asistencias_mes: 12,
        medalla_mes: 'Bronce',
        dias_sin_entrenar: 1,
        racha_semanas: 4,
        nivel: 4,
        rango: 'Bronce',
        rango_color: '#b45309',
        progreso_nivel: 0,
        meta_siguiente_nivel: 12,
        niveles_perdidos: 0,
        en_riesgo: false,
        en_caida: false,
      },
      ranking: {
        gym: {
          puesto: 1,
          total: 18,
          top: [
            { puesto: 1, nombre: 'Andrés M.', gym_nombre: 'Training Digital Online', nivel: 4, rango: 'Bronce', asistencias_mes: 12, es_yo: true },
            { puesto: 2, nombre: 'Laura G.', gym_nombre: 'Training Digital Online', nivel: 3, rango: 'Bronce', asistencias_mes: 10, es_yo: false },
          ],
        },
        nacional: {
          puesto: 14,
          total: 318,
          top: [
            { puesto: 1, nombre: 'Sebastián P.', gym_nombre: 'Titan Force Medellín', nivel: 16, rango: 'Titanio', asistencias_mes: 22, es_yo: false },
            { puesto: 2, nombre: 'Andrés M.', gym_nombre: 'Training Digital Online', nivel: 4, rango: 'Bronce', asistencias_mes: 12, es_yo: true },
          ],
        },
      },
      planes: [
        { id: 101, nombre: 'Plan Mensual', precio: 120000, duracion_dias: 30 },
        { id: 102, nombre: 'Plan Trimestral', precio: 310000, duracion_dias: 90 },
        { id: 103, nombre: 'Plan Anual', precio: 1080000, duracion_dias: 365 },
      ],
      entrenadores: [],
      entrenador_actual: { id: 901, nombre: 'Carlos Fit Coaching', especialidad: 'Hipertrofia y Recomposición Online' },
    }
  }
  if (import.meta.env.DEV) {
    const demoAl = DEMO_GYM_DATA.alumnos.find((a) => a.codigo_qr.toUpperCase() === code)
    if (demoAl) {
      return {
        alumno: {
          ...demoAl,
          gimnasio_id: DEMO_GYM_DATA.gym.id || 1,
          modalidad: 'presencial',
          gym_nombre: DEMO_GYM_DATA.gym.nombre,
          gym_ciudad: DEMO_GYM_DATA.gym.ciudad,
          gym_direccion: DEMO_GYM_DATA.gym.direccion,
          gym_horario: DEMO_GYM_DATA.gym.horario,
          gym_whatsapp: DEMO_GYM_DATA.gym.whatsapp,
          gym_logo: DEMO_GYM_DATA.gym.logo_url,
          gym_mp_conectado: DEMO_GYM_DATA.gym.mp_conectado,
          gym_es_pro: DEMO_GYM_DATA.gym.plan_saas === 'pro',
          pase_digital_activo: true,
          tarifa_transaccion_cop: DEMO_GYM_DATA.gym.tarifa_transaccion_cop,
        },
        antropometria: DEMO_GYM_DATA.antropometria_por_alumno[demoAl.id] || [],
        valoraciones_total: (DEMO_GYM_DATA.antropometria_por_alumno[demoAl.id] || []).length,
        asistencias_mes: 15,
        asistencias_recientes: [],
        disciplina: {
          total_dias: 88,
          asistencias_mes: 15,
          medalla_mes: 'Plata',
          dias_sin_entrenar: 1,
          racha_semanas: 5,
          nivel: 8,
          rango: 'Plata',
          rango_color: '#64748b',
          progreso_nivel: 4,
          meta_siguiente_nivel: 12,
          niveles_perdidos: 0,
          en_riesgo: false,
          en_caida: false,
        },
        ranking: {
          gym: {
            puesto: 2,
            total: 42,
            top: [
              { puesto: 1, nombre: 'Andrés M.', gym_nombre: DEMO_GYM_DATA.gym.nombre, nivel: 11, rango: 'Oro', asistencias_mes: 19, es_yo: false },
              { puesto: 2, nombre: `${demoAl.nombre.split(' ')[0]} ${(demoAl.nombre.split(' ')[1]?.[0] || 'A')}.`, gym_nombre: DEMO_GYM_DATA.gym.nombre, nivel: 8, rango: 'Plata', asistencias_mes: 15, es_yo: true },
              { puesto: 3, nombre: 'Laura G.', gym_nombre: DEMO_GYM_DATA.gym.nombre, nivel: 7, rango: 'Plata', asistencias_mes: 14, es_yo: false },
              { puesto: 4, nombre: 'Mateo R.', gym_nombre: DEMO_GYM_DATA.gym.nombre, nivel: 6, rango: 'Plata', asistencias_mes: 12, es_yo: false },
              { puesto: 5, nombre: 'Sofía V.', gym_nombre: DEMO_GYM_DATA.gym.nombre, nivel: 5, rango: 'Bronce', asistencias_mes: 11, es_yo: false },
            ],
          },
          nacional: {
            puesto: 9,
            total: 318,
            top: [
              { puesto: 1, nombre: 'Sebastián P.', gym_nombre: 'Titan Force Medellín', nivel: 16, rango: 'Titanio', asistencias_mes: 22, es_yo: false },
              { puesto: 2, nombre: 'Valentina C.', gym_nombre: 'Atlas Club Apartadó', nivel: 13, rango: 'Oro', asistencias_mes: 20, es_yo: false },
              { puesto: 3, nombre: 'Andrés M.', gym_nombre: DEMO_GYM_DATA.gym.nombre, nivel: 11, rango: 'Oro', asistencias_mes: 19, es_yo: false },
              { puesto: 4, nombre: 'Camila D.', gym_nombre: 'Forja Gym Montería', nivel: 10, rango: 'Oro', asistencias_mes: 18, es_yo: false },
              { puesto: 5, nombre: 'Diego L.', gym_nombre: 'Iron Urabá', nivel: 9, rango: 'Plata', asistencias_mes: 17, es_yo: false },
            ],
          },
        },
        planes: DEMO_GYM_DATA.planes,
        entrenadores: DEMO_GYM_DATA.entrenadores || [],
        entrenador_actual: (DEMO_GYM_DATA.entrenadores || []).find((e) => e.id === demoAl.entrenador_id) || null,
      }
    }
  }
  try {
    const res = await fetch(`${PANEL_URL}/api/gym-carnet/${encodeURIComponent(code)}`)
    if (!res.ok) return { alumno: null, antropometria: [], planes: [] }
    return await res.json()
  } catch {
    return { alumno: null, antropometria: [], planes: [] }
  }
}

export function meta({ data }) {
  return [{ title: data?.alumno ? `Portal de ${data.alumno.nombre} | ${data.alumno.gym_nombre}` : 'Portal del Alumno | INKognito Gym System' }]
}

export default function GymCarnetPage() {
  const {
    alumno,
    antropometria = [],
    planes = [],
    entrenadores = [],
    entrenador_actual = null,
    asistencias_mes = 0,
    disciplina = null,
    ranking = null,
    valoraciones_total = antropometria.length,
  } = useLoaderData() || {}
  const [planSel, setPlanSel] = useState(planes[0]?.id || '')
  const [entrenadorSel, setEntrenadorSel] = useState(entrenador_actual?.id ? String(entrenador_actual.id) : '')
  const [pagando, setPagando] = useState(false)
  const [errorPago, setErrorPago] = useState(null)
  const [pagoConfirmadoMsg, setPagoConfirmadoMsg] = useState(null)
  const [demoOverride, setDemoOverride] = useState(null)
  const [mostrarFotos, setMostrarFotos] = useState(false)
  const [seccionActiva, setSeccionActiva] = useState('rutina') // 'rutina' | 'ranking' | 'progreso'
  const [rankTab, setRankTab] = useState('gym') // 'gym' | 'nacional'
  const [fraseStory, setFraseStory] = useState('')
  const [compartiendoStory, setCompartiendoStory] = useState(false)
  const [storyMsg, setStoryMsg] = useState(null)

  if (!alumno) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <Dumbbell size={40} className="text-zinc-300 mb-3" />
        <h1 className="text-xl font-black text-zinc-900 mb-2">Carnet no encontrado</h1>
        <p className="text-xs text-zinc-500 mb-5">Verifica el enlace enviado por tu gimnasio.</p>
        <Link to="/gym" className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-bold">
          Ir a INKognito Gym System
        </Link>
      </div>
    )
  }

  const alumnoVista = demoOverride ? { ...alumno, ...demoOverride } : alumno
  const entrenadorVista = demoOverride && 'entrenador_actual' in demoOverride ? demoOverride.entrenador_actual : entrenador_actual
  const esDemo = import.meta.env.DEV && /^(GYM-DEMO|GYM-ONLINE)/i.test(String(alumno.codigo_qr || ''))

  const activo = alumnoVista.dias_restantes >= 0 && (alumnoVista.entradas_restantes == null || alumnoVista.entradas_restantes > 0)
  const porVencer = activo && alumnoVista.dias_restantes <= 5
  const paseDigitalActivo = Boolean(alumnoVista.pase_digital_activo)
  const gymEsPro = Boolean(alumnoVista.gym_es_pro || alumnoVista.gym_plan_saas === 'pro')
  const tarifaServicio = Number(alumnoVista.tarifa_transaccion_cop) || 2000
  const planSeleccionadoObj = planes.find((p) => String(p.id) === String(planSel)) || planes[0] || null
  const entSelObj = entrenadores.find((e) => String(e.id) === String(entrenadorSel)) || null
  const montoEntrenador = Number(entSelObj?.tarifa_mensual_cop) || 0
  const ultimaVal = antropometria[0] || null
  const primeraVal = antropometria.length > 1 ? antropometria[antropometria.length - 1] : null

  const renovarOnline = async () => {
    if (!planSel) return
    setPagando(true)
    setErrorPago(null)
    setPagoConfirmadoMsg(null)
    if (esDemo && planSeleccionadoObj) {
      const diasExtra = Number(planSeleccionadoObj.duracion_dias) || 30
      setDemoOverride({
        dias_restantes: Math.max(0, Number(alumnoVista.dias_restantes) || 0) + diasExtra,
        plan_nombre: planSeleccionadoObj.nombre,
        pase_digital_activo: true,
        entrenador_actual: entSelObj || null,
      })
      setPagoConfirmadoMsg(`¡Renovación confirmada! Se sumaron ${diasExtra} días (${planSeleccionadoObj.nombre})${entSelObj ? ` con entrenador ${entSelObj.nombre}` : ' en entrenamiento libre'}.`)
      setPagando(false)
      return
    }
    try {
      const res = await fetch(`${PANEL_URL}/api/gym-pago-online-iniciar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codigo_qr: alumno.codigo_qr,
          plan_id: planSel,
          entrenador_id: entrenadorSel ? Number(entrenadorSel) : null,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.init_point) throw new Error(data.error || 'No pudimos iniciar el pago.')
      window.location.href = data.init_point
    } catch (e) {
      setErrorPago(e.message)
      setPagando(false)
    }
  }

  const [searchParams] = useSearchParams()
  const pagoReturn = searchParams.get('pago')

  return (
    <div className="min-h-screen bg-zinc-100 py-0 sm:py-6 px-0 sm:px-4">
      <div className="max-w-md mx-auto space-y-3 sm:space-y-4">
        {pagoReturn === 'ok' && (
          <div className="rounded-none sm:rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            ¡Pago recibido con éxito! Tu mensualidad ya quedó renovada y activa en el gimnasio.
          </div>
        )}
        {pagoReturn === 'pendiente' && (
          <div className="rounded-none sm:rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
            Tu pago está en confirmación por Mercado Pago. En cuanto se apruebe se activará automáticamente.
          </div>
        )}
        {pagoReturn === 'error' && (
          <div className="rounded-none sm:rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            El pago no se completó. Puedes volver a intentarlo cuando desees.
          </div>
        )}
        {/* PORTAL PERSONAL DEL ALUMNO */}
        {(() => {
          const esOnlineCoach = alumnoVista.modalidad === 'online' || alumnoVista.gimnasio_id === null
          return (
        <div className="rounded-none sm:rounded-3xl bg-white border-b sm:border border-zinc-200 sm:shadow-sm overflow-hidden">
          <div className="bg-zinc-900 text-white p-5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${esOnlineCoach ? 'text-emerald-400' : 'text-zinc-400'}`}>
                {esOnlineCoach ? 'Training Digital · Coach Personal' : 'Portal del Alumno'}
              </p>
              <h1 className="text-base font-black truncate mt-0.5">{alumno.gym_nombre}</h1>
              {alumno.gym_ciudad && (
                <p className="text-[11px] text-zinc-400">
                  {esOnlineCoach ? `Asesoría Online · ${alumno.gym_ciudad}` : alumno.gym_ciudad}
                </p>
              )}
            </div>
            {alumno.gym_logo ? (
              <div className={`w-14 h-14 ${esOnlineCoach ? 'rounded-full' : 'rounded-2xl'} bg-white flex items-center justify-center flex-shrink-0 overflow-hidden shadow-sm ring-2 ${esOnlineCoach ? 'ring-emerald-400/50' : 'ring-white/20'}`}>
                <img src={alumno.gym_logo} alt={alumno.gym_nombre} className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0">
                <Dumbbell size={20} />
              </div>
            )}
          </div>

          <div className="p-5 text-center space-y-3">
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
              !activo ? 'bg-red-100 text-red-700' : porVencer ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
            }`}>
              {!activo ? <XCircle size={14} /> : porVencer ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
              {!activo
                ? 'Mensualidad vencida'
                : porVencer
                  ? `Por vencer · ${alumnoVista.dias_restantes} día(s)`
                  : `Membresía activa · ${alumnoVista.dias_restantes} días`}
            </div>

            <div>
              <h2 className="text-2xl font-black text-zinc-900">{alumnoVista.nombre}</h2>
              <p className="text-xs text-zinc-500 mt-1">
                Plan: <strong>{alumnoVista.plan_nombre || 'Plan activo'}</strong> · Vence el <strong>{String(alumnoVista.fecha_vencimiento || '').slice(0, 10)}</strong>
              </p>
              {alumnoVista.entradas_restantes != null && (
                <p className="text-xs font-semibold text-zinc-700 mt-0.5">
                  Entradas disponibles en tiquetera: <strong>{alumnoVista.entradas_restantes}</strong>
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-zinc-50 border border-zinc-100 px-4 py-3 text-[11px] text-zinc-500 leading-relaxed">
              {esOnlineCoach
                ? 'Guarda este enlace en tu celular: tu rutina digital con GIFs, tus valoraciones físicas y tu Ranking de Constancia se actualizan automáticamente.'
                : 'Guarda este enlace en tu celular: tus días vigentes y tus valoraciones físicas se actualizan automáticamente cada día. Al llegar al gimnasio, solo escanea el QR de la entrada.'}
            </div>
            {entrenadorVista && !esOnlineCoach && (
              <div className="rounded-2xl bg-zinc-900 text-white px-4 py-3 flex items-center justify-between gap-2 text-left">
                <div className="flex items-center gap-2.5 min-w-0">
                  <UserCheck size={16} className="text-emerald-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Tu entrenador</p>
                    <p className="text-xs font-black truncate">{entrenadorVista.nombre}</p>
                  </div>
                </div>
                {entrenadorVista.especialidad && (
                  <span className="text-[10px] font-semibold text-zinc-300 truncate max-w-[45%]">{entrenadorVista.especialidad}</span>
                )}
              </div>
            )}
          </div>
        </div>
          )
        })()}

        {/* BARRA DE PESTAÑAS COMPACTA DEBAJO DE LA PRIMERA TARJETA */}
        <div className="px-4 sm:px-0">
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-zinc-100 p-1">
            {[
              { id: 'rutina', label: 'Mi Rutina', Icon: Dumbbell },
              { id: 'ranking', label: 'Ranking', Icon: Trophy },
              { id: 'progreso', label: 'Progreso', Icon: Activity },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setSeccionActiva(id)}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  seccionActiva === id
                    ? 'bg-zinc-900 text-white shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Icon size={13} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* MI RUTINA · TRAINING DIGITAL (con GIFs reales, reloj blindado y cámara en vivo) */}
        {seccionActiva === 'rutina' && (
          <MiRutinaAlumnoSection
            codigoQr={alumnoVista.codigo_qr}
            alumnoId={alumnoVista.id}
            paseDigitalActivo={paseDigitalActivo}
            esDemo={esDemo}
            entrenadorNombre={entrenadorVista?.nombre || ''}
          />
        )}

        {/* DISCIPLINA INFINITA, RACHA, DOBLE RANKING Y TARJETA PARA REDES */}
        {seccionActiva === 'ranking' && (() => {
          const disc = disciplina || {
            total_dias: asistencias_mes,
            asistencias_mes,
            medalla_mes: null,
            dias_sin_entrenar: null,
            racha_semanas: 0,
            nivel: 1,
            rango: 'Hierro',
            rango_color: '#71717a',
            progreso_nivel: asistencias_mes % 12,
            meta_siguiente_nivel: 12,
            niveles_perdidos: 0,
            en_riesgo: false,
            en_caida: false,
          }
          const pctNivel = Math.min(100, Math.round((disc.progreso_nivel / (disc.meta_siguiente_nivel || 12)) * 100))
          const faltanNivel = Math.max(1, (disc.meta_siguiente_nivel || 12) - disc.progreso_nivel)
          const rankActivo = rankTab === 'nacional' ? ranking?.nacional : ranking?.gym

          const handleCompartirStory = async () => {
            setCompartiendoStory(true)
            setStoryMsg(null)
            try {
              const res = await compartirTarjetaConstancia({
                alumnoNombre: alumnoVista.nombre,
                gymNombre: alumnoVista.gym_nombre,
                gymCiudad: alumnoVista.gym_ciudad || '',
                asistenciasMes: disc.asistencias_mes,
                totalDias: disc.total_dias,
                nivel: disc.nivel,
                rango: disc.rango,
                rangoColor: disc.rango_color || '#dc2626',
                rachaSemanas: disc.racha_semanas,
                medallaMes: disc.medalla_mes,
                puestoGym: ranking?.gym?.puesto || null,
                puestoNacional: ranking?.nacional?.puesto || null,
                frasePersonal: fraseStory.trim().slice(0, 45),
              })
              if (res === 'downloaded') setStoryMsg('Tarjeta 1080×1920 descargada — lista para subir a Historias de Instagram o Estados de WhatsApp.')
              else if (res === 'shared') setStoryMsg('¡Tarjeta lista para compartir!')
            } finally {
              setCompartiendoStory(false)
            }
          }

          if (!paseDigitalActivo) {
            return (
              <div className="rounded-3xl bg-zinc-900 text-white p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                      <Lock size={16} className="text-amber-300" />
                    </div>
                    <div>
                      <p className="text-xs font-black">Nivel de Disciplina y Ranking Nacional</p>
                      <p className="text-[11px] text-zinc-400">Exclusivo con Pase Digital activo (pago online)</p>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Renueva tu mensualidad en línea para activar tu <strong>Pase Digital</strong>: sube de nivel sin techo, compite en el <strong>Ranking de {alumnoVista.gym_nombre} y de Colombia</strong>, protege tu racha semanal (3+ días/sem) y genera tu tarjeta personalizada para Historias de Instagram y WhatsApp.
                </p>
              </div>
            )
          }

          return (
            <div className="space-y-4">
              {/* Tarjeta principal de Nivel Infinito + Constancia */}
              <div className="rounded-none sm:rounded-3xl bg-white border-y sm:border border-zinc-200 px-4 py-5 sm:p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-10 h-10 rounded-xl text-white flex items-center justify-center flex-shrink-0 font-black text-sm shadow-xs"
                      style={{ backgroundColor: disc.rango_color || '#18181b' }}
                    >
                      N{disc.nivel}
                    </div>
                    <div>
                      <p className="text-xs font-black text-zinc-900 flex items-center gap-1.5">
                        Nivel {disc.nivel} · {disc.rango}
                        {disc.medalla_mes && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            Medalla {disc.medalla_mes}
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Pase digital activo · {disc.total_dias} entrenamientos acumulados
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full whitespace-nowrap">
                    {disc.asistencias_mes} {disc.asistencias_mes === 1 ? 'día' : 'días'} / mes
                  </span>
                </div>

                {/* Barra de progreso hacia el siguiente nivel infinito */}
                <div>
                  <div className="flex items-center justify-between text-[10.5px] font-bold text-zinc-500 mb-1">
                    <span>Progreso al Nivel {disc.nivel + 1}</span>
                    <span>{disc.progreso_nivel}/{disc.meta_siguiente_nivel || 12} días (faltan {faltanNivel})</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pctNivel}%`, backgroundColor: disc.rango_color || '#18181b' }}
                    />
                  </div>
                </div>

                {/* Métricas rápidas: Racha 3+ días/sem + Puestos */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-zinc-50 border border-zinc-100 p-2.5">
                    <p className="text-[10px] font-bold uppercase text-zinc-400 flex items-center justify-center gap-1">
                      <Flame size={11} className="text-orange-500" /> Racha
                    </p>
                    <p className="text-sm font-black text-zinc-900 mt-0.5">
                      {disc.racha_semanas > 0 ? `${disc.racha_semanas} sem` : '0 sem'}
                    </p>
                    <p className="text-[9.5px] text-zinc-400">3+ días/sem</p>
                  </div>
                  <div className="rounded-xl bg-zinc-50 border border-zinc-100 p-2.5">
                    <p className="text-[10px] font-bold uppercase text-zinc-400 flex items-center justify-center gap-1">
                      <Trophy size={11} className="text-amber-500" /> En tu gym
                    </p>
                    <p className="text-sm font-black text-zinc-900 mt-0.5">
                      {ranking?.gym?.puesto ? `#${ranking.gym.puesto}` : '—'}
                    </p>
                    <p className="text-[9.5px] text-zinc-400">de {ranking?.gym?.total || 1}</p>
                  </div>
                  <div className="rounded-xl bg-zinc-50 border border-zinc-100 p-2.5">
                    <p className="text-[10px] font-bold uppercase text-zinc-400 flex items-center justify-center gap-1">
                      <Globe size={11} className="text-blue-500" /> Colombia
                    </p>
                    <p className="text-sm font-black text-zinc-900 mt-0.5">
                      {ranking?.nacional?.puesto ? `#${ranking.nacional.puesto}` : '—'}
                    </p>
                    <p className="text-[9.5px] text-zinc-400">de {ranking?.nacional?.total || 1}</p>
                  </div>
                </div>

                {/* Aviso de riesgo o pérdida de nivel por +7 días sin entrenar */}
                {disc.en_caida ? (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-[11px] text-red-800 leading-relaxed flex items-start gap-2">
                    <AlertTriangle size={14} className="flex-shrink-0 mt-0.5 text-red-600" />
                    <span>
                      Llevas <strong>{disc.dias_sin_entrenar} días</strong> sin entrenar{disc.niveles_perdidos > 0 ? ` (−${disc.niveles_perdidos} nivel por inactividad)` : ''}. Vuelve hoy al gimnasio para frenar la caída y recuperar tu racha.
                    </span>
                  </div>
                ) : disc.en_riesgo ? (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2.5 text-[11px] text-amber-900 leading-relaxed flex items-start gap-2">
                    <AlertTriangle size={14} className="flex-shrink-0 mt-0.5 text-amber-600" />
                    <span>
                      Llevas <strong>{disc.dias_sin_entrenar} días</strong> sin entrenar. Al cumplir 7 días bajarás 1 nivel — ¡vuelve antes de 48h para proteger tu rango!
                    </span>
                  </div>
                ) : null}

                {/* Compartir tarjeta personalizada en Instagram / WhatsApp */}
                <div className="pt-3 border-t border-zinc-100 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-black text-zinc-800 flex items-center gap-1.5">
                      <Sparkles size={12} className="text-amber-500" /> Tu frase para la tarjeta (opcional)
                    </label>
                    <span className="text-[10px] font-bold text-zinc-400">{fraseStory.length}/45</span>
                  </div>
                  <input
                    type="text"
                    maxLength={45}
                    value={fraseStory}
                    onChange={(e) => setFraseStory(e.target.value)}
                    placeholder="Ej: Un día más fuerte · Sin negociar la disciplina"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
                  />
                  <button
                    type="button"
                    disabled={compartiendoStory}
                    onClick={handleCompartirStory}
                    className="w-full py-2.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-black tracking-wide inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <Share2 size={14} />
                    {compartiendoStory ? 'Generando tarjeta...' : 'Compartir mi constancia (Historia IG / WhatsApp)'}
                  </button>
                  {storyMsg && (
                    <p className="text-[11px] font-semibold text-emerald-700 text-center">{storyMsg}</p>
                  )}
                </div>
              </div>

              {/* DOBLE RANKING: TU GIMNASIO vs NACIONAL INKOGNITO */}
              {ranking && (ranking.gym?.top?.length > 0 || ranking.nacional?.top?.length > 0) && (
                <div className="rounded-none sm:rounded-3xl bg-white border-y sm:border border-zinc-200 px-4 py-5 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-black tracking-wider text-zinc-900 flex items-center gap-1.5">
                      <Award size={14} className="text-amber-500" /> Ranking de Disciplina
                    </p>
                    <div className="inline-flex rounded-full bg-zinc-100 p-0.5">
                      <button
                        type="button"
                        onClick={() => setRankTab('gym')}
                        className={`px-3 py-1 rounded-full text-[10.5px] font-black transition-colors cursor-pointer ${
                          rankTab === 'gym' ? 'bg-zinc-900 text-white' : 'text-zinc-600'
                        }`}
                      >
                        Mi gym
                      </button>
                      <button
                        type="button"
                        onClick={() => setRankTab('nacional')}
                        className={`px-3 py-1 rounded-full text-[10.5px] font-black transition-colors cursor-pointer ${
                          rankTab === 'nacional' ? 'bg-zinc-900 text-white' : 'text-zinc-600'
                        }`}
                      >
                        Colombia
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {(rankActivo?.top || []).map((row) => (
                      <div
                        key={`${rankTab}-${row.puesto}-${row.nombre}`}
                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${
                          row.es_yo
                            ? 'bg-zinc-900 text-white border-zinc-900'
                            : 'bg-zinc-50 text-zinc-800 border-zinc-100'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`w-6 text-center font-black text-xs ${row.puesto <= 3 ? 'text-amber-500' : row.es_yo ? 'text-zinc-300' : 'text-zinc-400'}`}>
                            #{row.puesto}
                          </span>
                          <div className="min-w-0">
                            <p className="font-bold truncate">
                              {row.nombre} {row.es_yo && <span className="text-[10px] font-normal opacity-80">(Tú)</span>}
                            </p>
                            {rankTab === 'nacional' && row.gym_nombre && (
                              <p className={`text-[10px] truncate ${row.es_yo ? 'text-zinc-300' : 'text-zinc-500'}`}>{row.gym_nombre}</p>
                            )}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="font-black text-[11px]">Nv.{row.nivel} · {row.rango}</p>
                          <p className={`text-[10px] ${row.es_yo ? 'text-zinc-300' : 'text-zinc-500'}`}>{row.asistencias_mes}d mes</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        })()}

        {/* EVOLUCIÓN ANTROPOMÉTRICA */}
        {seccionActiva === 'progreso' && (
          ultimaVal ? (
          <div className="rounded-none sm:rounded-3xl bg-white border-y sm:border border-zinc-200 px-4 py-5 sm:p-5 space-y-3">
            <p className="text-xs font-black tracking-wider text-zinc-900 flex items-center gap-1.5">
              <Activity size={14} /> Tu evolución antropométrica
            </p>
            <div className={`grid gap-2 text-center ${paseDigitalActivo ? 'grid-cols-3' : 'grid-cols-2'}`}>
              <div className="rounded-xl bg-zinc-50 border border-zinc-100 p-2.5">
                <p className="text-[10px] font-bold uppercase text-zinc-400">Peso actual</p>
                <p className="text-base font-black text-zinc-900">{ultimaVal.peso_kg || '—'} kg</p>
                {paseDigitalActivo && primeraVal?.peso_kg && ultimaVal.peso_kg && (
                  <p className="text-[10px] font-bold text-emerald-700">
                    {(ultimaVal.peso_kg - primeraVal.peso_kg > 0 ? '+' : '')}{(ultimaVal.peso_kg - primeraVal.peso_kg).toFixed(1)} kg
                  </p>
                )}
              </div>
              <div className="rounded-xl bg-zinc-50 border border-zinc-100 p-2.5">
                <p className="text-[10px] font-bold uppercase text-zinc-400">IMC</p>
                <p className="text-base font-black text-zinc-900">{ultimaVal.imc || '—'}</p>
              </div>
              {paseDigitalActivo && (
                <div className="rounded-xl bg-zinc-50 border border-zinc-100 p-2.5">
                  <p className="text-[10px] font-bold uppercase text-zinc-400">Cintura</p>
                  <p className="text-base font-black text-zinc-900">{ultimaVal.cintura_cm || '—'} cm</p>
                </div>
              )}
            </div>

            {paseDigitalActivo ? (
              <>
                {ultimaVal.notas && <p className="text-xs text-zinc-600 italic">"{ultimaVal.notas}"</p>}

                {/* Historial completo mes a mes */}
                {antropometria.length > 1 && (
                  <div className="pt-2 border-t border-zinc-100 space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      Historial completo ({antropometria.length} valoraciones)
                    </p>
                    <div className="space-y-1.5 max-h-44 overflow-y-auto">
                      {antropometria.map((v) => (
                        <div key={v.id} className="rounded-xl bg-zinc-50 border border-zinc-100 px-3 py-2 text-[11px] flex items-center justify-between gap-2">
                          <span className="font-bold text-zinc-700">{String(v.fecha).slice(0, 10)}</span>
                          <span className="text-zinc-600">
                            {v.peso_kg ?? '—'} kg · Grasa {v.grasa_pct ?? '—'}% · Cint. {v.cintura_cm ?? '—'} cm
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Fotos de progreso — SOLO si el gimnasio está en Plan Pro */}
                {gymEsPro && (() => {
                  const conFotos = antropometria.filter((v) => Array.isArray(v.fotos) && v.fotos.length > 0)
                  if (conFotos.length === 0) return null
                  const rec = conFotos[0]
                  const ini = conFotos.length > 1 ? conFotos[conFotos.length - 1] : null
                  return (
                    <div className="pt-2 border-t border-zinc-100 space-y-2.5">
                      <button
                        type="button"
                        onClick={() => setMostrarFotos((v) => !v)}
                        className="w-full py-2 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-xs font-bold text-zinc-800 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {mostrarFotos ? <EyeOff size={14} /> : <Eye size={14} />}
                        {mostrarFotos ? 'Ocultar mis fotos de progreso' : `Ver mis fotos de progreso (${conFotos.length})`}
                      </button>
                      {mostrarFotos && (
                        <div className={`grid gap-2.5 ${ini ? 'grid-cols-2' : 'grid-cols-1'}`}>
                          {ini && (
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold uppercase text-zinc-400">Inicial · {String(ini.fecha).slice(0, 10)}</span>
                              <img src={ini.fotos[0]} alt="Inicial" className="w-full aspect-[3/4] object-cover rounded-xl border border-zinc-200" />
                            </div>
                          )}
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold uppercase text-emerald-700">Actual · {String(rec.fecha).slice(0, 10)}</span>
                            <img src={rec.fotos[0]} alt="Actual" className="w-full aspect-[3/4] object-cover rounded-xl border border-emerald-400" />
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })()}
              </>
            ) : (
              /* Vista previa bloqueada para pagos en mostrador — sin falsas promesas según plan del gym */
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-3.5 text-center space-y-2">
                <div className="w-8 h-8 rounded-full bg-zinc-200 text-zinc-600 flex items-center justify-center mx-auto">
                  <Lock size={14} />
                </div>
                <p className="text-xs font-black text-zinc-900">
                  Desbloquea tu seguimiento completo con el Pase Digital
                </p>
                <p className="text-[11px] text-zinc-600 leading-relaxed">
                  Al renovar en línea (+${tarifaServicio.toLocaleString('es-CO')} COP) activas tu historial completo de medidas ({valoraciones_total} valoración{valoraciones_total === 1 ? '' : 'es'}), registro de asistencias del mes
                  {gymEsPro ? ' y comparador visual de fotos de progreso (Inicial vs. Actual)' : ''}, además de activación inmediata 24/7.
                </p>
              </div>
            )}
          </div>
          ) : (
            <div className="rounded-none sm:rounded-3xl bg-white border-y sm:border border-zinc-200 px-4 py-8 sm:p-6 text-center space-y-1.5">
              <Activity size={24} className="text-zinc-300 mx-auto" />
              <p className="text-xs font-black text-zinc-800">Sin valoraciones antropométricas aún</p>
              <p className="text-[11px] text-zinc-500">Cuando tu entrenador registre tus medidas, verás tu evolución aquí.</p>
            </div>
          )
        )}

        {/* RENOVAR MENSUALIDAD (SIEMPRE VISIBLE AL FINAL) */}
        {planes.length > 0 && (() => {
          const esOnlineCoach = alumnoVista.modalidad === 'online' || alumnoVista.gimnasio_id === null
          return (
          <div className="rounded-none sm:rounded-3xl bg-white border-y sm:border border-zinc-200 px-4 py-5 sm:p-5 space-y-3">
            <p className="text-xs font-black tracking-wider text-zinc-900 flex items-center gap-1.5">
              <CreditCard size={14} /> {esOnlineCoach ? 'Renovar mi plan' : 'Renovar mensualidad'}
            </p>
            <SelectLimpio
              value={planSel}
              onChange={setPlanSel}
              options={planes.map((p) => ({
                value: p.id,
                label: `${p.nombre} — $${Number(p.precio).toLocaleString('es-CO')} (${p.duracion_dias} días)`,
              }))}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-bold text-zinc-900"
            />
            {!esOnlineCoach && entrenadores.length > 0 && (
              <SelectLimpio
                value={entrenadorSel}
                onChange={setEntrenadorSel}
                options={[
                  { value: '', label: 'Entrenamiento libre (sin entrenador personalizado)' },
                  ...entrenadores.map((ent) => ({
                    value: ent.id,
                    label: `Entrenador: ${ent.nombre}${Number(ent.tarifa_mensual_cop) > 0 ? ` (+$${Number(ent.tarifa_mensual_cop).toLocaleString('es-CO')}/mes)` : ''}`,
                  })),
                ]}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-bold text-zinc-900"
              />
            )}
            {planSeleccionadoObj && alumno.gym_mp_conectado && (
              <div className="rounded-2xl bg-zinc-50 border border-zinc-200 p-3 text-xs space-y-1">
                <div className="flex justify-between text-zinc-600">
                  <span>{esOnlineCoach ? 'Plan del entrenador' : 'Mensualidad del gimnasio'}</span>
                  <span className="font-bold">${Number(planSeleccionadoObj.precio).toLocaleString('es-CO')}</span>
                </div>
                {!esOnlineCoach && entSelObj && montoEntrenador > 0 && (
                  <div className="flex justify-between text-zinc-600">
                    <span>Personalizado · {entSelObj.nombre}</span>
                    <span className="font-bold">${montoEntrenador.toLocaleString('es-CO')}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-600">
                  <span>{esOnlineCoach ? 'Servicio plataforma INKognito' : 'Pase digital y seguimiento físico'}</span>
                  <span className="font-bold">${tarifaServicio.toLocaleString('es-CO')}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-zinc-900 pt-1.5 border-t border-zinc-200">
                  <span>Total a pagar online</span>
                  <span>${(Number(planSeleccionadoObj.precio) + (esOnlineCoach ? 0 : montoEntrenador) + tarifaServicio).toLocaleString('es-CO')} COP</span>
                </div>
                <p className="text-[10.5px] text-zinc-500 pt-1">
                  {esOnlineCoach
                    ? 'Activación instantánea 24/7 con rutinas en GIF, control de progreso y Ranking Nacional.'
                    : `Incluye activación instantánea 24/7, historial completo de medidas y asistencias del mes${gymEsPro ? ' + comparador de fotos de progreso' : ''}.`}
                </p>
              </div>
            )}
            {pagoConfirmadoMsg && (
              <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 font-semibold">
                {pagoConfirmadoMsg}
              </p>
            )}
            {errorPago && <p className="text-xs text-red-600 font-semibold">{errorPago}</p>}
            {alumno.gym_mp_conectado ? (
              <button
                type="button"
                disabled={pagando}
                onClick={renovarOnline}
                className="w-full py-3 rounded-full bg-[#3483FA] hover:bg-[#2968C8] text-white text-xs font-black tracking-wider cursor-pointer disabled:opacity-50"
              >
                {pagando ? 'Abriendo Mercado Pago...' : 'Pagar renovación online'}
              </button>
            ) : (
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-[11px] text-zinc-600 leading-relaxed">
                {esOnlineCoach
                  ? 'Tu entrenador aún no ha conectado su cuenta de Mercado Pago.'
                  : 'Este gimnasio aún no ha activado pagos en línea. Renueva tu mensualidad directamente en recepción.'}
              </div>
            )}
          </div>
          )
        })()}

        <p className="text-[11px] text-center text-zinc-400">
          Powered by <strong>INKognito Gym System</strong>
        </p>
      </div>
    </div>
  )
}
