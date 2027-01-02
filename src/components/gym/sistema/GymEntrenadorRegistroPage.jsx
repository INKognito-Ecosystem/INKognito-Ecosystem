import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowLeft, Sparkles, CheckCircle2, Copy, ExternalLink, Mail } from 'lucide-react'
import NavbarGym from '../NavbarGym'
import FooterGym from '../FooterGym'
import GymMobileNav from '../GymMobileNav'
import GoogleRegistroGate, { GoogleVerificadoPill } from '../../common/GoogleRegistroGate'
import { guardarSesionCoach } from '../../../lib/gymSystem'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export function meta() {
  return [{ title: 'Registrarme como Entrenador Online | INKognito Gym System' }]
}

export default function GymEntrenadorRegistroPage() {
  const navigate = useNavigate()
  const [modo, setModo] = useState('registrar') // 'registrar' | 'entrar'
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    google_credential: '',
    whatsapp: '',
    especialidad: '',
    ciudad: '',
    tarifa_online_cop: '',
    bio: '',
  })
  const [pasoFormulario, setPasoFormulario] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)
  const [creado, setCreado] = useState(null)
  const [copiado, setCopiado] = useState(false)

  // Modo "Ya tengo cuenta" (Google directo o enlace mágico por correo $0)
  const [emailAcceso, setEmailAcceso] = useState('')
  const [accesoMsg, setAccesoMsg] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setEnviando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/gym-training-entrenador-registrar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          tarifa_online_cop: Number(form.tarifa_online_cop) || 0,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No se pudo completar el registro.')
      if (data.entrenador?.token_acceso) {
        guardarSesionCoach(data.entrenador.token_acceso)
      }
      setCreado(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setEnviando(false)
    }
  }

  const solicitarAcceso = async ({ email, google_credential } = {}) => {
    setError(null)
    setAccesoMsg(null)
    const correo = String(email || emailAcceso || '').trim().toLowerCase()
    if (!correo) {
      setError('Escribe tu correo electrónico.')
      return
    }
    setEnviando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/gym-training-entrenador-acceso`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: correo, google_credential: google_credential || undefined }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No pudimos iniciar sesión.')
      if (data.verificado_google && data.token && data.panel_url) {
        guardarSesionCoach(data.token)
        navigate(data.panel_url)
        return
      }
      setAccesoMsg('✓ Te enviamos un enlace directo de acceso a tu correo electrónico. Revisa tu bandeja de entrada.')
    } catch (err) {
      setError(err.message)
    } finally {
      setEnviando(false)
    }
  }

  const inputCls = 'w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900'

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
      <NavbarGym />
      <main className="flex-1 max-w-lg w-full mx-auto px-4 pt-20 pb-24">
        <div className="flex items-center justify-between gap-2 mb-4">
          <Link to="/gym/entrenadores" className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-900">
            <ArrowLeft size={13} /> Entrenadores
          </Link>
          {!creado && (
            <button
              type="button"
              onClick={() => {
                setModo((m) => (m === 'registrar' ? 'entrar' : 'registrar'))
                setError(null)
                setAccesoMsg(null)
              }}
              className="text-xs font-bold text-zinc-900 hover:underline cursor-pointer"
            >
              {modo === 'registrar' ? '¿Ya tienes cuenta? Entrar →' : '← Crear cuenta nueva'}
            </button>
          )}
        </div>

        {creado ? (
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-700">Training Digital activo</p>
              <h1 className="text-xl font-black text-zinc-900 mt-0.5">¡Tu espacio de entrenador está listo!</h1>
              <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                Tu sesión ya quedó guardada en este dispositivo (aparecerá tu foto en el centro del menú inferior) y también te enviamos tu acceso por correo.
              </p>
            </div>

            <div className="space-y-2 rounded-2xl bg-zinc-50 border border-zinc-200 p-3.5 text-xs">
              <p className="text-[10px] font-bold uppercase text-zinc-400">Tu enlace público para inscribir alumnos</p>
              <div className="flex items-center justify-between gap-2">
                <code className="truncate font-bold text-zinc-900">{window.location.origin}{creado.perfil_url}</code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(`${window.location.origin}${creado.perfil_url}`)
                    setCopiado(true)
                    setTimeout(() => setCopiado(false), 2000)
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-900 text-white text-[10px] font-bold flex-shrink-0 cursor-pointer"
                >
                  <Copy size={11} /> {copiado ? 'Copiado' : 'Copiar'}
                </button>
              </div>
            </div>

            <Link
              to={`${creado.panel_url}${creado.panel_url.includes('?') ? '&' : '?'}bienvenida=1`}
              className="w-full py-3 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black inline-flex items-center justify-center gap-1.5"
            >
              Entrar a mi Portal de Entrenador <ExternalLink size={13} />
            </Link>
          </div>
        ) : modo === 'entrar' ? (
          <div className="space-y-4">
            <GoogleRegistroGate
              titulo="Entrar a mi Portal de Entrenador"
              subtitulo="Continúa con el correo de Google con el que te registraste para entrar al instante."
              accentColor="#18181b"
              onGoogleSuccess={({ email, google_credential }) => {
                solicitarAcceso({ email, google_credential })
              }}
              onManualContinue={() => {}}
              hideManualButton
            />
            <form
              onSubmit={(e) => {
                e.preventDefault()
                solicitarAcceso({ email: emailAcceso })
              }}
              className="rounded-3xl border border-zinc-200 bg-white p-5 space-y-3 shadow-xs"
            >
              <p className="text-xs font-black text-zinc-900 flex items-center gap-1.5">
                <Mail size={13} /> O recibe tu enlace de acceso por correo
              </p>
              <input
                required
                type="email"
                value={emailAcceso}
                onChange={(e) => setEmailAcceso(e.target.value)}
                placeholder="Tu correo registrado..."
                className={inputCls}
              />
              {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
              {accesoMsg && <p className="text-xs font-semibold text-emerald-700">{accesoMsg}</p>}
              <button
                type="submit"
                disabled={enviando}
                className="w-full py-2.5 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black cursor-pointer disabled:opacity-50"
              >
                {enviando ? 'Enviando...' : 'Enviar enlace a mi correo'}
              </button>
            </form>
          </div>
        ) : !pasoFormulario ? (
          <GoogleRegistroGate
            titulo="Crea tu espacio de Training Digital"
            subtitulo="Verifica tu correo con Google en un toque para configurar tu perfil de entrenador online."
            accentColor="#18181b"
            onGoogleSuccess={({ email, name, google_credential }) => {
              setForm((f) => ({
                ...f,
                nombre: f.nombre || name || '',
                email: email || f.email,
                google_credential: google_credential || '',
              }))
              setPasoFormulario(true)
            }}
            onManualContinue={() => setPasoFormulario(true)}
          />
        ) : (
          <form onSubmit={handleSubmit} className="rounded-3xl border border-zinc-200 bg-white p-6 space-y-4 shadow-xs">
            <GoogleVerificadoPill email={form.google_credential ? form.email : ''} />
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1">
                <Sparkles size={11} /> Entrenador Independiente · Online
              </p>
              <h1 className="text-xl font-black text-zinc-900 mt-0.5">Crea tu espacio de Training Digital</h1>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                Gestiona tus propios alumnos en toda Colombia (100 % independiente de gimnasios físicos) con rutinas en GIF, antropometría y Ranking de Constancia.
              </p>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="text-[10px] font-bold text-zinc-500 block mb-1">Nombre completo *</label>
                <input required value={form.nombre} onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))} placeholder="Ej. Carlos Martínez" className={inputCls} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 block mb-1">Correo electrónico *</label>
                  <input required type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="correo@ejemplo.com" className={inputCls} />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 block mb-1">WhatsApp</label>
                  <input value={form.whatsapp} onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))} placeholder="300 000 0000" className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 block mb-1">Especialidad</label>
                  <input value={form.especialidad} onChange={(e) => setForm((f) => ({ ...f, especialidad: e.target.value }))} placeholder="Hipertrofia, pérdida de grasa..." className={inputCls} />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 block mb-1">Ciudad base</label>
                  <input value={form.ciudad} onChange={(e) => setForm((f) => ({ ...f, ciudad: e.target.value }))} placeholder="Ej. Medellín / Colombia" className={inputCls} />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-zinc-500 block mb-1">Tarifa mensual asesoría online (COP)</label>
                <input type="number" value={form.tarifa_online_cop} onChange={(e) => setForm((f) => ({ ...f, tarifa_online_cop: e.target.value }))} placeholder="Ej. 120000" className={inputCls} />
              </div>
              <div>
                <label className="text-[10px] font-bold text-zinc-500 block mb-1">Presentación corta</label>
                <textarea rows={3} value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} placeholder="Cuéntale a tus futuros alumnos tu metodología y experiencia..." className={inputCls} />
              </div>
            </div>

            {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={enviando}
              className="w-full py-3 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-50"
            >
              {enviando ? 'Creando espacio...' : 'Crear mi espacio de entrenador'}
            </button>
          </form>
        )}
      </main>
      <FooterGym />
      <GymMobileNav />
    </div>
  )
}
