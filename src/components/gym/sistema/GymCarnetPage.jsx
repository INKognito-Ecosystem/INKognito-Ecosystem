import { useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import { Dumbbell, CheckCircle2, AlertTriangle, XCircle, Activity, CreditCard, MessageCircle, Eye, EyeOff, Lock, CalendarCheck, UserCheck } from 'lucide-react'
import { DEMO_GYM_DATA } from '../../../data/demoGymSystem'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export async function loader({ params }) {
  const code = String(params.codigo_qr || '').trim().toUpperCase()
  if (import.meta.env.DEV) {
    const demoAl = DEMO_GYM_DATA.alumnos.find((a) => a.codigo_qr.toUpperCase() === code)
    if (demoAl) {
      return {
        alumno: {
          ...demoAl,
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
        asistencias_mes: 11,
        asistencias_recientes: [],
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
    valoraciones_total = antropometria.length,
  } = useLoaderData() || {}
  const [planSel, setPlanSel] = useState(planes[0]?.id || '')
  const [entrenadorSel, setEntrenadorSel] = useState(entrenador_actual?.id ? String(entrenador_actual.id) : '')
  const [pagando, setPagando] = useState(false)
  const [errorPago, setErrorPago] = useState(null)
  const [pagoConfirmadoMsg, setPagoConfirmadoMsg] = useState(null)
  const [demoOverride, setDemoOverride] = useState(null)
  const [mostrarFotos, setMostrarFotos] = useState(false)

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
  const esDemo = import.meta.env.DEV && String(alumno.codigo_qr || '').toUpperCase().startsWith('GYM-DEMO')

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

  return (
    <div className="min-h-screen bg-zinc-100 py-6 px-4">
      <div className="max-w-md mx-auto space-y-4">
        {/* PORTAL PERSONAL DEL ALUMNO */}
        <div className="rounded-3xl bg-white border border-zinc-200 shadow-sm overflow-hidden">
          <div className="bg-zinc-900 text-white p-5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Portal del Alumno</p>
              <h1 className="text-base font-black truncate mt-0.5">{alumno.gym_nombre}</h1>
              {alumno.gym_ciudad && <p className="text-[11px] text-zinc-400">{alumno.gym_ciudad}</p>}
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
              <Dumbbell size={18} />
            </div>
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
              Guarda este enlace en tu celular: tus días vigentes y tus valoraciones físicas se actualizan automáticamente cada día. Al llegar al gimnasio, solo escanea el QR de la entrada.
            </div>
            {entrenadorVista && (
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

        {/* ASISTENCIAS DEL MES (cuando el Pase Digital está activo) */}
        {paseDigitalActivo && (
          <div className="rounded-2xl bg-white border border-zinc-200 px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0">
                <CalendarCheck size={17} />
              </div>
              <div>
                <p className="text-xs font-black text-zinc-900">Tu constancia este mes</p>
                <p className="text-[11px] text-zinc-500">Pase digital activo</p>
              </div>
            </div>
            <span className="text-sm font-black text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              {asistencias_mes} {asistencias_mes === 1 ? 'día' : 'días'}
            </span>
          </div>
        )}

        {/* EVOLUCIÓN ANTROPOMÉTRICA */}
        {ultimaVal && (
          <div className="rounded-3xl bg-white border border-zinc-200 p-5 space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-zinc-900 flex items-center gap-1.5">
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
        )}

        {/* RENOVAR MENSUALIDAD */}
        {planes.length > 0 && (
          <div className="rounded-3xl bg-white border border-zinc-200 p-5 space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-zinc-900 flex items-center gap-1.5">
              <CreditCard size={14} /> Renovar mensualidad
            </p>
            <select
              value={planSel}
              onChange={(e) => setPlanSel(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-bold text-zinc-900"
            >
              {planes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} — ${Number(p.precio).toLocaleString('es-CO')} ({p.duracion_dias} días)
                </option>
              ))}
            </select>
            {entrenadores.length > 0 && (
              <select
                value={entrenadorSel}
                onChange={(e) => setEntrenadorSel(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-bold text-zinc-900"
              >
                <option value="">Entrenamiento libre (sin entrenador personalizado)</option>
                {entrenadores.map((ent) => (
                  <option key={ent.id} value={ent.id}>
                    Entrenador: {ent.nombre}{Number(ent.tarifa_mensual_cop) > 0 ? ` (+$${Number(ent.tarifa_mensual_cop).toLocaleString('es-CO')}/mes)` : ''}
                  </option>
                ))}
              </select>
            )}
            {planSeleccionadoObj && alumno.gym_mp_conectado && (
              <div className="rounded-2xl bg-zinc-50 border border-zinc-200 p-3 text-xs space-y-1">
                <div className="flex justify-between text-zinc-600">
                  <span>Mensualidad del gimnasio</span>
                  <span className="font-bold">${Number(planSeleccionadoObj.precio).toLocaleString('es-CO')}</span>
                </div>
                {entSelObj && montoEntrenador > 0 && (
                  <div className="flex justify-between text-zinc-600">
                    <span>Personalizado · {entSelObj.nombre}</span>
                    <span className="font-bold">${montoEntrenador.toLocaleString('es-CO')}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-600">
                  <span>Pase digital y seguimiento físico</span>
                  <span className="font-bold">${tarifaServicio.toLocaleString('es-CO')}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-zinc-900 pt-1.5 border-t border-zinc-200">
                  <span>Total a pagar online</span>
                  <span>${(Number(planSeleccionadoObj.precio) + montoEntrenador + tarifaServicio).toLocaleString('es-CO')} COP</span>
                </div>
                <p className="text-[10.5px] text-zinc-500 pt-1">
                  Incluye activación instantánea 24/7, historial completo de medidas y asistencias del mes{gymEsPro ? ' + comparador de fotos de progreso' : ''}.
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
                className="w-full py-3 rounded-full bg-[#3483FA] hover:bg-[#2968C8] text-white text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                {pagando ? 'Abriendo Mercado Pago...' : 'Pagar renovación online'}
              </button>
            ) : alumno.gym_whatsapp ? (
              <a
                href={`https://wa.me/${alumno.gym_whatsapp}?text=${encodeURIComponent(`Hola ${alumno.gym_nombre}, quiero renovar mi mensualidad (${alumno.nombre} · ${alumno.codigo_qr}).`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-full bg-emerald-600 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5"
              >
                <MessageCircle size={15} /> Renovar por WhatsApp
              </a>
            ) : null}
          </div>
        )}

        <p className="text-[11px] text-center text-zinc-400">
          Powered by <strong>INKognito Gym System</strong>
        </p>
      </div>
    </div>
  )
}
