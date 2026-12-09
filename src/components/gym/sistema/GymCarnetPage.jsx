import { useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import { Dumbbell, CheckCircle2, AlertTriangle, XCircle, Activity, CreditCard, MessageCircle, Eye, EyeOff } from 'lucide-react'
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
          tarifa_transaccion_cop: DEMO_GYM_DATA.gym.tarifa_transaccion_cop,
        },
        antropometria: DEMO_GYM_DATA.antropometria_por_alumno[demoAl.id] || [],
        planes: DEMO_GYM_DATA.planes,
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
  const { alumno, antropometria = [], planes = [] } = useLoaderData() || {}
  const [planSel, setPlanSel] = useState(planes[0]?.id || '')
  const [pagando, setPagando] = useState(false)
  const [errorPago, setErrorPago] = useState(null)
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

  const activo = alumno.dias_restantes >= 0 && (alumno.entradas_restantes == null || alumno.entradas_restantes > 0)
  const porVencer = activo && alumno.dias_restantes <= 5
  const ultimaVal = antropometria[0] || null
  const primeraVal = antropometria.length > 1 ? antropometria[antropometria.length - 1] : null

  const renovarOnline = async () => {
    if (!planSel) return
    setPagando(true)
    setErrorPago(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/gym-pago-online-iniciar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo_qr: alumno.codigo_qr, plan_id: planSel }),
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
                  ? `Por vencer · ${alumno.dias_restantes} día(s)`
                  : `Membresía activa · ${alumno.dias_restantes} días`}
            </div>

            <div>
              <h2 className="text-2xl font-black text-zinc-900">{alumno.nombre}</h2>
              <p className="text-xs text-zinc-500 mt-1">
                Plan: <strong>{alumno.plan_nombre || 'Plan activo'}</strong> · Vence el <strong>{String(alumno.fecha_vencimiento || '').slice(0, 10)}</strong>
              </p>
              {alumno.entradas_restantes != null && (
                <p className="text-xs font-semibold text-zinc-700 mt-0.5">
                  Entradas disponibles en tiquetera: <strong>{alumno.entradas_restantes}</strong>
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-zinc-50 border border-zinc-100 px-4 py-3 text-[11px] text-zinc-500 leading-relaxed">
              Guarda este enlace en tu celular: tus días vigentes y tus valoraciones físicas se actualizan automáticamente cada día. Al llegar al gimnasio, solo escanea el QR de la entrada.
            </div>
          </div>
        </div>

        {/* EVOLUCIÓN ANTROPOMÉTRICA */}
        {ultimaVal && (
          <div className="rounded-3xl bg-white border border-zinc-200 p-5 space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-zinc-900 flex items-center gap-1.5">
              <Activity size={14} /> Tu evolución antropométrica
            </p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-zinc-50 border border-zinc-100 p-2.5">
                <p className="text-[10px] font-bold uppercase text-zinc-400">Peso</p>
                <p className="text-base font-black text-zinc-900">{ultimaVal.peso_kg || '—'} kg</p>
                {primeraVal?.peso_kg && ultimaVal.peso_kg && (
                  <p className="text-[10px] font-bold text-emerald-700">
                    {(ultimaVal.peso_kg - primeraVal.peso_kg > 0 ? '+' : '')}{(ultimaVal.peso_kg - primeraVal.peso_kg).toFixed(1)} kg
                  </p>
                )}
              </div>
              <div className="rounded-xl bg-zinc-50 border border-zinc-100 p-2.5">
                <p className="text-[10px] font-bold uppercase text-zinc-400">IMC</p>
                <p className="text-base font-black text-zinc-900">{ultimaVal.imc || '—'}</p>
              </div>
              <div className="rounded-xl bg-zinc-50 border border-zinc-100 p-2.5">
                <p className="text-[10px] font-bold uppercase text-zinc-400">Cintura</p>
                <p className="text-base font-black text-zinc-900">{ultimaVal.cintura_cm || '—'} cm</p>
              </div>
            </div>
            {ultimaVal.notas && <p className="text-xs text-zinc-600 italic">"{ultimaVal.notas}"</p>}

            {/* Fotos de progreso protegidas con toque (privacidad en público) */}
            {(() => {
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
