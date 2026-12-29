import { useEffect, useState } from 'react'
import { Link, useLoaderData, useParams } from 'react-router'
import { Dumbbell, CheckCircle2, AlertTriangle, XCircle, Activity, CreditCard, LogOut, Clock } from 'lucide-react'
import { DEMO_GYM_DATA } from '../../../data/demoGymSystem'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export async function loader({ params }) {
  const slug = String(params.slug || '').trim().toLowerCase()
  if (import.meta.env.DEV && slug === DEMO_GYM_DATA.gym.slug) {
    return { gym: DEMO_GYM_DATA.gym, esDemo: true }
  }
  try {
    const res = await fetch(`${PANEL_URL}/api/gym-entrada-info/${encodeURIComponent(slug)}`)
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return { gym: null, esDemo: false, errorMsg: data.error || null }
    return { gym: data.gym, esDemo: false, errorMsg: null }
  } catch {
    return { gym: null, esDemo: false, errorMsg: null }
  }
}

export function meta({ data }) {
  return [{ title: data?.gym ? `Entrada · ${data.gym.nombre}` : 'Control de Entrada | INKognito Gym System' }]
}

export default function GymEntradaQrPage() {
  const { gym, esDemo, errorMsg } = useLoaderData() || {}
  const { slug } = useParams()
  const storageKey = `inkognito_gym_alumno_${slug || 'default'}`

  const [documento, setDocumento] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)
  const [resultado, setResultado] = useState(null)
  const [reloj, setReloj] = useState('')

  // Reloj en vivo con segundos (prueba visual anti-pantallazo para recepción)
  useEffect(() => {
    const tick = () => {
      setReloj(new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  const hacerCheckin = async (valorDoc) => {
    const q = String(valorDoc || '').trim()
    if (!q || !gym) return
    setCargando(true)
    setError(null)
    try {
      if (esDemo) {
        const al = DEMO_GYM_DATA.alumnos.find((a) => a.documento === q || a.codigo_qr.toUpperCase() === q.toUpperCase())
        if (!al) {
          setError('No encontramos tu cédula registrada en este gimnasio. Pide ayuda en recepción.')
          return
        }
        const sinEnt = al.entradas_restantes != null && al.entradas_restantes <= 0
        const permitido = al.dias_restantes >= 0 && !sinEnt
        const semaforo = !permitido ? 'rojo' : al.dias_restantes <= 5 ? 'amarillo' : 'verde'
        const mensaje = !permitido
          ? (sinEnt ? 'Tiquetera agotada (0 entradas)' : `Mensualidad vencida hace ${Math.abs(al.dias_restantes)} día(s)`)
          : (al.dias_restantes <= 5 ? `Acceso permitido · vence en ${al.dias_restantes} día(s)` : `Acceso permitido · ${al.dias_restantes} días vigentes`)
        try { localStorage.setItem(storageKey, al.documento || al.codigo_qr) } catch {}
        setResultado({ permitido, semaforo, mensaje, alumno: al })
        return
      }

      const res = await fetch(`${PANEL_URL}/api/gym-entrada-checkin/${encodeURIComponent(gym.slug)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documento: q }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'No pudimos validar tu ingreso.')
        return
      }
      try { localStorage.setItem(storageKey, data.alumno?.documento || data.alumno?.codigo_qr || q) } catch {}
      setResultado(data)
    } catch {
      setError('Error de conexión. Intenta nuevamente.')
    } finally {
      setCargando(false)
    }
  }

  // Auto check-in si el celular ya recuerda al alumno de una visita anterior
  useEffect(() => {
    if (!gym) return
    try {
      const guardado = localStorage.getItem(storageKey)
      if (guardado) {
        setDocumento(guardado)
        hacerCheckin(guardado)
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gym?.slug])

  const cambiarUsuario = () => {
    try { localStorage.removeItem(storageKey) } catch {}
    setResultado(null)
    setDocumento('')
    setError(null)
  }

  if (!gym) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <Dumbbell size={40} className="text-zinc-300 mb-3" />
        <h1 className="text-xl font-black text-zinc-900 mb-2">{errorMsg || 'Gimnasio no encontrado'}</h1>
        <Link to="/gym" className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-bold">
          Ir a INKognito Gym System
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-100 py-0 sm:py-6 px-0 sm:px-4 flex flex-col items-center sm:justify-center">
      <div className="w-full max-w-md space-y-3 sm:space-y-4">
        {/* ENCABEZADO DEL GIMNASIO */}
        <div className="rounded-none sm:rounded-3xl bg-zinc-900 text-white px-4 py-5 sm:p-5 flex items-center gap-3 sm:shadow-sm">
          {gym.logo_url ? (
            <img src={gym.logo_url} alt={gym.nombre} className="w-12 h-12 rounded-2xl object-cover bg-white flex-shrink-0" />
          ) : (
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0">
              <Dumbbell size={22} />
            </div>
          )}
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Control de entrada</p>
            <h1 className="text-lg font-black truncate">{gym.nombre}</h1>
            {gym.ciudad && <p className="text-xs text-zinc-400">{gym.ciudad}</p>}
          </div>
        </div>

        {/* SI YA VALIDÓ → PASE DEL DÍA CON SEMÁFORO EN VIVO */}
        {resultado ? (
          <div className={`rounded-none sm:rounded-3xl border-y-2 sm:border-2 bg-white px-4 py-6 sm:p-6 text-center sm:shadow-sm space-y-4 ${
            resultado.semaforo === 'verde'
              ? 'border-emerald-500'
              : resultado.semaforo === 'amarillo'
                ? 'border-amber-500'
                : 'border-red-500'
          }`}>
            <div className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center ${
              resultado.semaforo === 'verde'
                ? 'bg-emerald-100 text-emerald-600'
                : resultado.semaforo === 'amarillo'
                  ? 'bg-amber-100 text-amber-600'
                  : 'bg-red-100 text-red-600'
            }`}>
              {resultado.semaforo === 'verde' && <CheckCircle2 size={38} />}
              {resultado.semaforo === 'amarillo' && <AlertTriangle size={38} />}
              {resultado.semaforo === 'rojo' && <XCircle size={38} />}
            </div>

            <div>
              <p className={`text-xs font-black ${
                resultado.semaforo === 'verde' ? 'text-emerald-700' : resultado.semaforo === 'amarillo' ? 'text-amber-700' : 'text-red-700'
              }`}>
                {resultado.permitido ? 'Pase de entrada activo' : 'Mensualidad vencida'}
              </p>
              <h2 className="text-2xl font-black text-zinc-900 mt-1">{resultado.alumno?.nombre}</h2>
              <p className="text-sm font-semibold text-zinc-700 mt-1">{resultado.mensaje}</p>
              <p className="text-xs text-zinc-500 mt-1">
                Plan: <strong>{resultado.alumno?.plan_nombre || 'Sin plan'}</strong> · Vence: <strong>{String(resultado.alumno?.fecha_vencimiento || '').slice(0, 10)}</strong>
              </p>
            </div>

            {/* Reloj en vivo anti-pantallazo */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-100 border border-zinc-200 text-xs font-black text-zinc-800 [font-variant-numeric:tabular-nums]">
              <span className={`w-2 h-2 rounded-full animate-pulse ${resultado.permitido ? 'bg-emerald-500' : 'bg-red-500'}`} />
              <Clock size={13} />
              <span>{new Date().toLocaleDateString('es-CO')} · {reloj}</span>
            </div>

            <p className="text-[11px] text-zinc-400">
              {resultado.permitido
                ? 'Tu ingreso ya quedó registrado en recepción. ¡Buen entrenamiento!'
                : 'Se envió un aviso a recepción. Renueva tu mensualidad para activar tu ingreso.'}
            </p>

            {/* Acceso permanente al portal vivo del alumno (donde los días bajan solos sin marcar asistencia) */}
            <div className="pt-2 border-t border-zinc-100 space-y-2">
              <Link
                to={`/gym/carnet/${encodeURIComponent(resultado.alumno?.codigo_qr || '')}`}
                className="w-full py-3 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black tracking-wider flex items-center justify-center gap-2"
              >
                {resultado.permitido ? <Activity size={15} /> : <CreditCard size={15} />}
                {resultado.permitido ? 'Ver mi portal, días y progreso físico' : 'Renovar mi mensualidad ahora'}
              </Link>
              <p className="text-[10.5px] text-zinc-400">
                Guarda tu portal en tu celular para ver cada día cuántos días te quedan y tu evolución antropométrica.
              </p>
              <button
                type="button"
                onClick={cambiarUsuario}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-400 hover:text-zinc-700 pt-1 cursor-pointer"
              >
                <LogOut size={12} /> Cambiar de alumno en este celular
              </button>
            </div>
          </div>
        ) : (
          /* PRIMERA VEZ QUE ESCANEA EL QR DEL GIMNASIO */
          <div className="rounded-none sm:rounded-3xl bg-white border-y sm:border border-zinc-200 px-4 py-6 sm:p-6 sm:shadow-sm space-y-4">
            <div>
              <h2 className="text-lg font-black text-zinc-900">Registra tu entrada</h2>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                Escribe tu número de cédula para registrar tu ingreso. Tu celular lo recordará para que las próximas veces solo escanees el QR y entres directo.
              </p>
            </div>

            <form
              onSubmit={(e) => { e.preventDefault(); hacerCheckin(documento) }}
              className="space-y-3"
            >
              <input
                required
                autoFocus
                inputMode="numeric"
                value={documento}
                onChange={(e) => setDocumento(e.target.value)}
                placeholder="Número de cédula (sin puntos)"
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-base font-bold text-zinc-900 focus:outline-none focus:border-zinc-900"
              />
              {error && (
                <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={cargando}
                className="w-full py-3.5 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black disabled:opacity-50 cursor-pointer"
              >
                {cargando ? 'Validando...' : 'Registrar entrada'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
