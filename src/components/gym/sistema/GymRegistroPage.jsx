import { useRef, useState } from 'react'
import { Link, useLoaderData, useSearchParams } from 'react-router'
import { Dumbbell, CheckCircle2, ArrowLeft, ImagePlus, LoaderCircle, X, Camera } from 'lucide-react'
import NavbarGym from '../NavbarGym'
import FooterGym from '../FooterGym'
import GymMobileNav from '../GymMobileNav'
import ComboboxBuscable from '../../artistas/ComboboxBuscable'
import TurnstileWidget, { tieneTurnstileKey } from '../../common/TurnstileWidget'
import GoogleRegistroGate, { GoogleVerificadoPill } from '../../common/GoogleRegistroGate'
import { SelectorPinMapa } from '../../common/MapaUbicacion'
import { subirImagenMedia } from '../../../lib/mediaUpload'
import { DEPARTAMENTOS, MUNICIPIOS_POR_DEPARTAMENTO } from '../../../data/colombiaGeo'
import { PLANES_SAAS_GYM } from '../../../lib/gymSystem'
import { validarNitColombia } from '../../../lib/nitColombia'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export async function loader() {
  try {
    const res = await fetch(`${PANEL_URL}/api/upload-config`)
    if (!res.ok) return { cloud_name: null, upload_preset: null }
    return await res.json()
  } catch {
    return { cloud_name: null, upload_preset: null }
  }
}

export function meta() {
  return [
    { title: 'Registrar mi Gimnasio | INKognito Gym System' },
    { name: 'description', content: 'Crea el espacio administrativo de tu gimnasio: control de entradas por QR, control antropométrico y pagos de mensualidades.' },
  ]
}

export default function GymRegistroPage() {
  const { cloud_name, upload_preset, turnstile_site_key } = useLoaderData() || {}
  const usaTurnstile = tieneTurnstileKey(turnstile_site_key)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const [searchParams] = useSearchParams()
  const planInicialUrl = searchParams.get('plan') === 'pro' ? 'pro' : 'inicial'
  const [captchaA] = useState(() => Math.floor(Math.random() * 8) + 2)
  const [captchaB] = useState(() => Math.floor(Math.random() * 7) + 2)
  const [captchaRespuesta, setCaptchaRespuesta] = useState('')
  const [form, setForm] = useState({
    plan_saas: planInicialUrl,
    nombre: '',
    nit: '',
    departamento: 'Antioquia',
    ciudad: '',
    direccion: '',
    lat: null,
    lng: null,
    whatsapp: '',
    email: '',
    horario: 'Lun–Sáb 5:00 am – 9:00 pm',
    logo_url: '',
    foto_portada: '',
    fotos_galeria: [],
    sitio_web: '',
  })
  const [subiendo, setSubiendo] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [panelUrlGoogle, setPanelUrlGoogle] = useState(null)
  const [pasoFormulario, setPasoFormulario] = useState(false)
  const [error, setError] = useState(null)
  const logoRef = useRef(null)
  const portadaRef = useRef(null)
  const galeriaRef = useRef(null)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const municipios = form.departamento ? (MUNICIPIOS_POR_DEPARTAMENTO[form.departamento] || []) : []

  const subirImagen = async (file, onUrl) => {
    if (!file) return
    setSubiendo(true)
    setError(null)
    try {
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-gym',
        cloud_name,
        upload_preset,
        maxDimension: 1600,
      })
      onUrl(url)
    } catch {
      setError('No pudimos subir la imagen — intenta de nuevo.')
    } finally {
      setSubiendo(false)
    }
  }

  const enviar = async (e) => {
    e.preventDefault()
    setError(null)
    if (!form.nombre.trim() || !form.ciudad || !form.whatsapp.trim() || !form.email.trim()) {
      setError('Nombre del gimnasio, municipio, WhatsApp y correo son obligatorios.')
      return
    }
    if (!form.nit.trim()) {
      setError('El NIT vigente es obligatorio para registrar tu gimnasio en Gym System. Si aún no cuentas con uno, te invitamos a tramitar tu RUT/NIT ante la DIAN o formalizar tu establecimiento ante la Cámara de Comercio para dar respaldo a tus alumnos y activar tu cuenta.')
      return
    }
    const vNit = validarNitColombia(form.nit)
    if (!vNit.valid) {
      setError(vNit.reason)
      return
    }
    if (usaTurnstile) {
      if (!turnstileToken) {
        setError('Completa la verificación de seguridad antes de enviar.')
        return
      }
    } else if (Number(captchaRespuesta) !== captchaA + captchaB) {
      setError('La respuesta de verificación matemática no es correcta.')
      return
    }
    setEnviando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/gym-registro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          turnstile_token: turnstileToken || undefined,
          captcha_a: captchaA,
          captcha_b: captchaB,
          captcha_respuesta: captchaRespuesta,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No pudimos registrar tu gimnasio.')
      if (data.verificado_google && data.panel_url) setPanelUrlGoogle(data.panel_url)
      setEnviado(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setError(err.message)
      setTurnstileResetKey((k) => k + 1)
    } finally {
      setEnviando(false)
    }
  }

  const inputCls = 'w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 transition-colors'
  const labelCls = 'block text-[10px] font-bold text-zinc-500 mb-1.5'

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
      <NavbarGym />

      <main className="flex-1 pt-20 md:pt-24 pb-8 md:pb-10 px-4 max-w-2xl mx-auto w-full">
        <Link to="/gym" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 mb-4">
          <ArrowLeft size={14} /> Volver a Gym System
        </Link>

        {enviado ? (
          <div className="-mx-4 md:mx-0 rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-zinc-50 px-4 py-7 md:p-7 text-center">
            <CheckCircle2 size={46} className="mx-auto mb-3 text-emerald-600" />
            <h1 className="text-xl font-black text-zinc-900 mb-2">
              {panelUrlGoogle ? '¡Gimnasio activado al instante!' : '¡Revisa tu correo!'}
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed max-w-md mx-auto">
              {panelUrlGoogle ? (
                <>
                  Tu correo <strong>{form.email}</strong> quedó verificado con Google. Tu <strong>Panel Administrativo del Gimnasio</strong> ya está listo con 3 planes de ejemplo para empezar hoy mismo.
                </>
              ) : (
                <>
                  Enviamos el enlace de confirmación a <strong>{form.email}</strong>. Al confirmarlo entrarás directo a tu <strong>Panel Administrativo del Gimnasio</strong> con 3 planes de ejemplo ya listos para empezar.
                </>
              )}
            </p>
            {panelUrlGoogle && (
              <div className="mt-5">
                <Link
                  to={panelUrlGoogle}
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black transition-colors"
                >
                  Abrir mi panel administrativo →
                </Link>
              </div>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/gym" className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-bold">
                Ir a Gym System
              </Link>
              <Link to="/gym/mi-gimnasio" className="px-5 py-2.5 rounded-full border border-zinc-300 text-zinc-700 text-xs font-bold">
                Entrar a Mi Gimnasio
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
                INKognito Gym System · Software para Gimnasios
              </p>
              <h1 className="text-2xl font-black text-zinc-900 flex items-center gap-2 mt-1">
                <Dumbbell size={22} className="text-zinc-800" />
                Registra tu gimnasio
              </h1>
              <p className="text-xs sm:text-sm text-zinc-500 mt-1.5 leading-relaxed">
                Activa tu panel administrativo para controlar entradas con QR/cédula, llevar el historial antropométrico de tus alumnos y cobrar mensualidades en mostrador o en línea.
              </p>
              <p className="text-xs text-zinc-500 mt-2">
                ¿Ya tienes cuenta?{' '}
                <Link to="/gym/mi-gimnasio" className="font-bold text-zinc-900 hover:underline">
                  Entrar a Mi Gimnasio →
                </Link>
              </p>
            </div>

            {!pasoFormulario ? (
              <GoogleRegistroGate
                titulo="Activa tu gimnasio"
                subtitulo="Verifica tu correo con Google en un toque para continuar al formulario."
                accentColor="#18181b"
                onGoogleSuccess={({ email, google_credential }) => {
                  setForm((f) => ({ ...f, email: email || f.email, google_credential: google_credential || '' }))
                  setPasoFormulario(true)
                }}
                onManualContinue={() => setPasoFormulario(true)}
              />
            ) : (
            <form onSubmit={enviar} className="-mx-4 md:mx-0 space-y-4 rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-zinc-50/70 px-4 py-5 md:p-6">
              <GoogleVerificadoPill email={form.google_credential ? form.email : ''} />
              <div>
                <label className={labelCls}>Plan seleccionado (14 días de prueba gratis)</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {PLANES_SAAS_GYM.map((p) => {
                    const activo = form.plan_saas === p.id
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, plan_saas: p.id }))}
                        className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                          activo ? 'border-zinc-900 bg-zinc-900 text-white shadow-sm' : 'border-zinc-200 bg-white text-zinc-900 hover:border-zinc-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-black">{p.nombre}</span>
                          {p.destacado && (
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${activo ? 'bg-white text-zinc-900' : 'bg-zinc-100 text-zinc-700'}`}>
                              Pro
                            </span>
                          )}
                        </div>
                        <p className={`text-sm font-black mt-1 ${activo ? 'text-white' : 'text-zinc-900'}`}>
                          ${p.precio.toLocaleString('es-CO')} <span className={`text-[10px] font-medium ${activo ? 'text-zinc-300' : 'text-zinc-500'}`}>/ mes</span>
                        </p>
                        <p className={`text-[10px] mt-0.5 ${activo ? 'text-zinc-300' : 'text-zinc-500'}`}>
                          {p.id === 'pro' ? 'Ilimitado · Fotos · Excel' : 'Hasta 80 alumnos'}
                        </p>
                      </button>
                    )
                  })}
                </div>
              </div>
              <input type="text" value={form.sitio_web} onChange={set('sitio_web')} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

              {/* Logo opcional */}
              <div>
                <label className={labelCls}>Logo del gimnasio (opcional)</label>
                <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={(e) => subirImagen(e.target.files?.[0], (url) => setForm((f) => ({ ...f, logo_url: url })))} />
                <div className="flex items-center gap-3.5 rounded-xl border border-zinc-200 bg-white p-3">
                  {form.logo_url ? (
                    <div className="relative flex-shrink-0">
                      <img src={form.logo_url} alt="Logo" className="w-14 h-14 rounded-xl object-cover border border-zinc-200" />
                      <button type="button" onClick={() => setForm((f) => ({ ...f, logo_url: '' }))} className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center cursor-pointer">
                        <X size={11} />
                      </button>
                    </div>
                  ) : (
                    <button type="button" disabled={subiendo} onClick={() => logoRef.current?.click()} className="w-14 h-14 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 hover:border-zinc-900 flex items-center justify-center text-zinc-600 flex-shrink-0 cursor-pointer">
                      {subiendo ? <LoaderCircle size={16} className="animate-spin" /> : <ImagePlus size={18} />}
                    </button>
                  )}
                  <div className="min-w-0">
                    <button type="button" disabled={subiendo} onClick={() => logoRef.current?.click()} className="text-xs font-bold text-zinc-900 hover:underline cursor-pointer">
                      {subiendo ? 'Subiendo...' : form.logo_url ? 'Cambiar logo' : 'Subir logo del gimnasio'}
                    </button>
                    <p className="text-[11px] text-zinc-500 mt-0.5">Se muestra en tu panel administrativo y en tu ficha pública.</p>
                  </div>
                </div>
              </div>

              {/* Foto principal (fachada) */}
              <div>
                <label className={labelCls}>Foto principal (fachada del gimnasio)</label>
                <input ref={portadaRef} type="file" accept="image/*" className="hidden" onChange={(e) => subirImagen(e.target.files?.[0], (url) => setForm((f) => ({ ...f, foto_portada: url })))} />
                {form.foto_portada ? (
                  <div className="relative rounded-xl overflow-hidden border border-zinc-200">
                    <img src={form.foto_portada} alt="Fachada" className="w-full h-36 object-cover" />
                    <button type="button" onClick={() => portadaRef.current?.click()} className="absolute bottom-2 right-2 px-3 py-1 rounded-lg bg-black/75 text-white text-xs font-semibold cursor-pointer">
                      Cambiar foto
                    </button>
                  </div>
                ) : (
                  <button type="button" disabled={subiendo} onClick={() => portadaRef.current?.click()} className="w-full py-3 rounded-xl border border-dashed border-zinc-300 bg-white text-xs font-semibold text-zinc-600 flex items-center justify-center gap-2 hover:border-zinc-900 cursor-pointer">
                    <Camera size={15} /> Subir foto principal (fachada)
                  </button>
                )}
              </div>

              {/* Galería interna / máquinas (hasta 3 fotos) */}
              <div>
                <label className={labelCls}>Fotos internas o máquinas destacadas ({form.fotos_galeria.length}/3)</label>
                <input ref={galeriaRef} type="file" accept="image/*" className="hidden" onChange={(e) => subirImagen(e.target.files?.[0], (url) => setForm((f) => ({ ...f, fotos_galeria: [...f.fotos_galeria, url].slice(0, 3) })))} />
                <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-3 space-y-2">
                  <button type="button" disabled={subiendo || form.fotos_galeria.length >= 3} onClick={() => galeriaRef.current?.click()} className="w-full py-2 px-3 rounded-lg bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-xs font-bold text-zinc-800 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
                    <Camera size={14} /> Subir fotos internas o máquinas ({form.fotos_galeria.length}/3)
                  </button>
                  <p className="text-[10.5px] text-zinc-400 text-center">Muestra tus máquinas, zona de pesas o espacios internos para atraer nuevos alumnos.</p>
                  {form.fotos_galeria.length > 0 && (
                    <div className="flex gap-2 flex-wrap pt-1">
                      {form.fotos_galeria.map((u, idx) => (
                        <div key={idx} className="relative">
                          <img src={u} alt="" className="w-16 h-14 rounded-lg object-cover border border-zinc-200" />
                          <button type="button" onClick={() => setForm((f) => ({ ...f, fotos_galeria: f.fotos_galeria.filter((_, i) => i !== idx) }))} className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[10px] cursor-pointer">
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 items-end">
                <div>
                  <label className={labelCls}>Nombre del gimnasio *</label>
                  <input required value={form.nombre} onChange={set('nombre')} placeholder="Ej. Iron Urabá Fitness Club" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>WhatsApp de recepción *</label>
                  <input required value={form.whatsapp} onChange={set('whatsapp')} placeholder="Ej. 300 000 0000" className={inputCls} />
                </div>
              </div>

              <div>
                <label className={labelCls}>NIT del gimnasio *</label>
                <input required value={form.nit} onChange={set('nit')} placeholder="Ej. 900.123.456-7" className={inputCls} />
                <p className="text-zinc-500 text-[11px] mt-1.5 leading-relaxed bg-zinc-100 border border-zinc-200 rounded-xl px-3 py-2">
                  Por seguridad y respaldo para tus alumnos, el <strong>NIT vigente es obligatorio</strong> para registrar un gimnasio. ¿Aún no tienes NIT? Te invitamos a tramitar tu RUT/NIT ante la <strong>DIAN</strong> o formalizar tu establecimiento ante la <strong>Cámara de Comercio</strong> para activar tu cuenta en Gym System.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className={labelCls}>Departamento *</label>
                  <ComboboxBuscable
                    value={form.departamento}
                    onChange={(v) => setForm((f) => ({ ...f, departamento: v, ciudad: '' }))}
                    options={DEPARTAMENTOS}
                    placeholder="Buscar..."
                    inputClassName={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Municipio *</label>
                  <ComboboxBuscable
                    value={form.ciudad}
                    onChange={(v) => setForm((f) => ({ ...f, ciudad: v }))}
                    options={municipios}
                    disabled={!form.departamento}
                    placeholder="Buscar..."
                    inputClassName={inputCls}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 items-end">
                <div>
                  <label className={labelCls}>Dirección</label>
                  <input value={form.direccion} onChange={set('direccion')} placeholder="Ej. Calle 99 #101-24" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Horario de atención</label>
                  <input value={form.horario} onChange={set('horario')} placeholder="Lun–Sáb 5:00 am – 9:00 pm" className={inputCls} />
                </div>
              </div>

              <div>
                <label className={labelCls}>Ubicación exacta en el mapa (para recorrido guiado)</label>
                <SelectorPinMapa
                  lat={form.lat}
                  lng={form.lng}
                  departamento={form.departamento}
                  municipio={form.ciudad}
                  accentColor="#18181b"
                  onChange={({ lat, lng }) => setForm((f) => ({ ...f, lat, lng }))}
                />
              </div>

              <div>
                <label className={labelCls}>Correo de administración *</label>
                <input required type="email" value={form.email} onChange={set('email')} placeholder="admin@tugimnasio.com" className={inputCls} />
              </div>

              <div className="pt-2 border-t border-zinc-200">
                <TurnstileWidget
                  siteKey={turnstile_site_key}
                  onToken={setTurnstileToken}
                  resetKey={turnstileResetKey}
                  captchaA={captchaA}
                  captchaB={captchaB}
                  captchaRespuesta={captchaRespuesta}
                  onCaptchaRespuestaChange={setCaptchaRespuesta}
                  labelClass="text-xs font-bold text-zinc-700 mb-1.5 block"
                  inputClass="w-28 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-center"
                />
              </div>

              {error && <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</p>}

              <button type="submit" disabled={enviando || subiendo} className="w-full py-3.5 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black transition-colors disabled:opacity-50 cursor-pointer">
                {enviando ? 'Creando espacio...' : 'Activar mi gimnasio en Gym System'}
              </button>
            </form>
            )}
          </>
        )}
      </main>

      <FooterGym />
      <GymMobileNav active="inicio" />
    </div>
  )
}
