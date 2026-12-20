import { useRef, useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import { CheckCircle2, Camera, LoaderCircle, Navigation, Check } from 'lucide-react'
import NavbarArtistas from './NavbarArtistas'
import ComboboxBuscable from './ComboboxBuscable'
import TurnstileWidget, { tieneTurnstileKey } from '../common/TurnstileWidget'
import GoogleRegistroGate, { GoogleVerificadoPill } from '../common/GoogleRegistroGate'
import { subirImagenMedia } from '../../lib/mediaUpload'
import { DEPARTAMENTOS, MUNICIPIOS_POR_DEPARTAMENTO, municipioDesdeNombreIP } from '../../data/colombiaGeo'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#B3202F'

// Autoregistro público de estudio (fase 3 del directorio, 2026-08-06,
// Jose: "que los estudios se registren es lo que hará que los artistas
// también lo hagan") — calcado de ArtistaRegistroPage.jsx: mismo
// honeypot + captcha aritmético, mismo criterio de "correo verificado es
// el único filtro anti-spam, sin revisión manual". Versión de una sola
// columna (sin la vista previa en vivo del registro de artista) — el
// estudio completa el resto (logo/portada más grandes, invitar equipo)
// desde su propio dashboard una vez activo.
export async function loader({ request }) {
  let ciudadDetectada = null
  try {
    const ipCity = request.headers.get('x-vercel-ip-city')
    if (ipCity) ciudadDetectada = municipioDesdeNombreIP(decodeURIComponent(ipCity))
  } catch {
    ciudadDetectada = null
  }
  const captchaA = Math.floor(Math.random() * 8) + 1
  const captchaB = Math.floor(Math.random() * 8) + 1
  try {
    const res = await fetch(`${PANEL_URL}/api/upload-config`)
    if (res.ok) return { ...(await res.json()), ciudadDetectada, captchaA, captchaB }
  } catch {
    // sigue abajo con el fallback
  }
  return { cloud_name: null, upload_preset: null, ciudadDetectada, captchaA, captchaB }
}

export function meta() {
  const title = 'Registra tu estudio | Tattoo Artist Colombia'
  const description = 'Registra tu estudio de tatuajes e invita a los artistas de tu equipo a unirse al buscador de toda Colombia.'
  return [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/tattoo-artist-colombia/estudio/unete` },
  ]
}

const inputClass = 'w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-500 transition-colors'
const labelClass = 'text-xs font-bold text-gray-500 mb-1.5 block'
const cardClass = '-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6'
const cardTitleClass = 'text-sm font-black text-gray-900 mb-4 pb-3 border-b border-gray-100'

export default function EstudioRegistroPage() {
  const { cloud_name, upload_preset, turnstile_site_key, captchaA, captchaB } = useLoaderData()
  const usaTurnstile = tieneTurnstileKey(turnstile_site_key)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const [form, setForm] = useState({
    nombre: '', departamento: '', municipio: '', lat: null, lng: null, bio: '', instagram: '', facebook: '', whatsapp: '', email: '',
    logo_url: '', foto_portada: '',
    sitio_web: '', // honeypot
  })
  const [subiendo, setSubiendo] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [panelUrlGoogle, setPanelUrlGoogle] = useState(null)
  const [pasoFormulario, setPasoFormulario] = useState(false)
  const [error, setError] = useState(null)
  const [captchaRespuesta, setCaptchaRespuesta] = useState('')
  const [ubicando, setUbicando] = useState(false)
  const [ubicacionError, setUbicacionError] = useState(null)
  const fileInputs = useRef({})

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))
  const setDepartamento = (nuevo) => setForm((f) => ({ ...f, departamento: nuevo, municipio: '' }))
  const setMunicipio = (nuevo) => setForm((f) => ({ ...f, municipio: nuevo }))
  const municipiosDisponibles = MUNICIPIOS_POR_DEPARTAMENTO[form.departamento] || []

  // Ubicación exacta opcional (2026-08-06) — mismo criterio que
  // ArtistaRegistroPage.jsx: sin esto, el estudio solo aparece "cerca de
  // ti" por el centroide de su municipio, no por su punto real.
  const usarMiUbicacion = () => {
    setUbicacionError(null)
    if (!navigator.geolocation) {
      setUbicacionError('Tu navegador no soporta geolocalización — no pasa nada, el perfil funciona igual.')
      return
    }
    setUbicando(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({ ...f, lat: pos.coords.latitude, lng: pos.coords.longitude }))
        setUbicando(false)
      },
      () => {
        setUbicacionError('No pudimos acceder a tu ubicación — actívala en el navegador, o simplemente sigue sin ella.')
        setUbicando(false)
      },
      { timeout: 8000 }
    )
  }

  const elegirFoto = (slot) => fileInputs.current[slot]?.click()
  const subirFoto = async (slot, file) => {
    if (!file) return
    setSubiendo(slot)
    try {
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-estudios',
        maxDimension: slot === 'logo_url' ? 800 : 1600,
      })
      setForm((f) => ({ ...f, [slot]: url }))
    } catch {
      setError('No pudimos subir esa foto — intenta de nuevo.')
    } finally {
      setSubiendo(null)
    }
  }

  const enviar = async (e) => {
    e.preventDefault()
    if (!form.nombre.trim() || !form.departamento || !form.municipio || !form.whatsapp.trim() || !form.email.trim()) {
      setError('Nombre, departamento, municipio, WhatsApp y correo son obligatorios.')
      return
    }
    if (!form.facebook.trim() && !form.instagram.trim()) {
      setError('Agrega al menos una red social — Instagram o Facebook.')
      return
    }
    if (usaTurnstile) {
      if (!turnstileToken) {
        setError('Completa la verificación de seguridad antes de enviar.')
        return
      }
    } else if (Number(captchaRespuesta) !== captchaA + captchaB) {
      setError('La respuesta de la verificación no es correcta.')
      return
    }
    setError(null)
    setEnviando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/estudios-solicitud`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, turnstile_token: turnstileToken || undefined, captcha_a: captchaA, captcha_b: captchaB, captcha_respuesta: captchaRespuesta }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || '')
      if (data.verificado_google && data.panel_url) setPanelUrlGoogle(data.panel_url)
      setEnviado(true)
    } catch (err) {
      setError(err.message || 'No pudimos enviar el registro — intenta de nuevo en un momento.')
      setTurnstileResetKey((k) => k + 1)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <NavbarArtistas titulo="Registrar estudio" />

      {enviado ? (
        <div className="flex-1 pt-20 md:pt-24 max-w-md mx-auto px-4 pb-8 md:pb-10 w-full">
          <div className="text-center py-16">
            <CheckCircle2 size={48} className="mx-auto mb-4" style={{ color: panelUrlGoogle ? '#16a34a' : ACCENT }} />
            {panelUrlGoogle ? (
              <>
                <h1 className="text-2xl font-black mb-3">¡Estudio activado al instante!</h1>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Tu correo <strong>{form.email}</strong> quedó verificado con Google. Ya puedes entrar a tu panel e invitar a los artistas de tu equipo.
                </p>
                <Link
                  to={panelUrlGoogle}
                  className="inline-flex items-center justify-center mt-6 px-6 py-3 rounded-full bg-zinc-900 hover:bg-black text-white text-sm font-black transition-colors"
                >
                  Entrar a mi panel ahora →
                </Link>
              </>
            ) : (
              <>
                <h1 className="text-2xl font-black mb-3">¡Ya casi!</h1>
                <p className="text-gray-500 text-sm leading-relaxed">Falta un paso para que el perfil de tu estudio quede activo.</p>
                <ol className="text-left text-gray-600 text-sm leading-relaxed mt-5 space-y-2.5 list-decimal list-inside">
                  <li>Revisa la bandeja de <strong>{form.email}</strong> (y la de spam/promociones, por si acaso).</li>
                  <li>Abre el correo de "Tattoo Artist Colombia" y haz clic en el link de confirmación.</li>
                  <li>Listo — desde ahí mismo puedes invitar a los artistas de tu equipo.</li>
                </ol>
              </>
            )}
            <div>
              <Link to="/tattoo-artist-colombia" className="inline-block mt-6 text-xs font-bold hover:opacity-80 transition-opacity text-gray-600">
                ← Volver al buscador
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 pt-20 md:pt-24 max-w-2xl mx-auto px-4 pb-8 md:pb-10 w-full">
          {/* Título de la página quitado (2026-09-22, Jose: "en el navbar
              aparece 'Registrar estudio', luego el título más abajo dice
              'Registra tu estudio'... es redundante, quita el título, y
              solo deja el del navbar") — el <NavbarArtistas titulo="Registrar
              estudio" /> de arriba ya cumple ese rol; el párrafo de abajo se
              queda, no repite el título, explica qué hace el registro. */}
          <p className="text-gray-500 text-sm text-center mb-5">
            Agrupa a los artistas de tu equipo bajo un mismo perfil, y ayúdalos a que se sumen al buscador.
          </p>

          {SLOTS_ESTUDIO_REG.map(({ key }) => (
            <input
              key={key}
              type="file"
              accept="image/*"
              ref={(el) => { fileInputs.current[key] = el }}
              style={{ display: 'none' }}
              onChange={(e) => subirFoto(key, e.target.files?.[0])}
            />
          ))}

          <div className="flex items-center mb-5">
            <button type="button" onClick={() => elegirFoto('logo_url')} className="relative z-10 w-24 h-24 rounded-full bg-gray-100 border-[4px] border-white shadow-md ring-1 ring-gray-200 overflow-hidden flex-shrink-0">
              {form.logo_url ? <img src={form.logo_url} alt="" className="w-full h-full object-cover" /> : <Camera size={20} className="absolute inset-0 m-auto text-gray-400" />}
              {subiendo === 'logo_url' && <LoaderCircle size={16} className="animate-spin absolute inset-0 m-auto text-gray-600" />}
            </button>
            <button type="button" onClick={() => elegirFoto('foto_portada')} className="relative flex-1 -ml-12 h-24 rounded-r-2xl bg-gray-100 border border-gray-200 overflow-hidden">
              {form.foto_portada ? <img src={form.foto_portada} alt="" className="w-full h-full object-cover" /> : <span className="absolute inset-0 flex items-center justify-center pl-10 text-gray-400 text-xs font-bold gap-1.5"><Camera size={14} />Portada</span>}
              {subiendo === 'foto_portada' && <LoaderCircle size={16} className="animate-spin absolute inset-0 m-auto text-gray-600" />}
            </button>
          </div>
          <p className="text-gray-400 text-[10px] text-center -mt-3 mb-5">
            Logo: cuadrado, mínimo 400×400px · Portada: horizontal, ideal 1200×400px
          </p>

          {/* Jerarquía en tarjetas (2026-09-17, Jose: "organiza todos los
              formularios del ecosistema, para que tengan esa estructura y
              sea súper claro de entender") — mismo patrón
              (cardClass/cardTitleClass) ya usado en
              EstudioProveedorSupplyRegistroPage.jsx/
              EstudioTiendaRegistroPage.jsx/ArtistaRegistroPage.jsx: "Datos
              del estudio" agrupa lo propio del negocio (ubicación, bio),
              "Contacto y redes" agrupa WhatsApp/correo/Instagram/Facebook
              — antes todo vivía suelto en una sola columna sin separación
              visual entre temas. */}
          {!pasoFormulario ? (
            <GoogleRegistroGate
              titulo="Registra tu estudio"
              subtitulo="Verifica tu correo con Google en un toque para continuar al formulario."
              accentColor={ACCENT}
              onGoogleSuccess={({ email, google_credential }) => {
                setForm((f) => ({ ...f, email: email || f.email, google_credential: google_credential || '' }))
                setPasoFormulario(true)
              }}
              onManualContinue={() => setPasoFormulario(true)}
            />
          ) : (
          <form onSubmit={enviar}>
            <GoogleVerificadoPill email={form.google_credential ? form.email : ''} />
            {/* CARD 1 — Datos del estudio */}
            <div className={cardClass}>
              <h2 className={cardTitleClass}>Datos del estudio</h2>
              <div className="grid grid-cols-2 gap-x-3 gap-y-4">
                <div className="col-span-2">
                  <label className={labelClass}>Nombre del estudio *</label>
                  <input required className={inputClass} value={form.nombre} onChange={set('nombre')} placeholder="Ej: Estudio de tatuajes X" />
                </div>

                <div>
                  <label className={labelClass}>Departamento *</label>
                  <ComboboxBuscable value={form.departamento} onChange={setDepartamento} options={DEPARTAMENTOS} placeholder="Escribe para buscar..." inputClassName={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Municipio *</label>
                  <ComboboxBuscable value={form.municipio} onChange={setMunicipio} options={municipiosDisponibles} disabled={!form.departamento} placeholder={form.departamento ? 'Escribe para buscar...' : 'Elige antes el departamento'} inputClassName={inputClass} />
                </div>

                <div className="col-span-2">
                  <button
                    type="button"
                    onClick={usarMiUbicacion}
                    disabled={ubicando}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-bold transition-all duration-200 disabled:opacity-60"
                    style={form.lat ? { borderColor: '#16a34a', color: '#16a34a' } : { borderColor: '#4B5563', color: '#4B5563' }}
                  >
                    {ubicando ? <LoaderCircle size={14} className="animate-spin" /> : form.lat ? <Check size={14} /> : <Navigation size={14} />}
                    {ubicando ? 'Ubicando...' : form.lat ? 'Ubicación agregada' : 'Ubicación exacta'}
                  </button>
                  <p className="text-gray-400 text-[10px] mt-1.5 text-center leading-relaxed">
                    Actívala estando físicamente en el punto exacto que quieres mostrar.
                  </p>
                  {ubicacionError && <p className="text-gray-400 text-[10px] mt-1 text-center">{ubicacionError}</p>}
                </div>

                <div className="col-span-2">
                  <label className={labelClass}>Bio</label>
                  <textarea rows={3} className={inputClass} value={form.bio} onChange={set('bio')} placeholder="Cuenta sobre el estudio — trayectoria, especialidades, ambiente" />
                </div>
              </div>
            </div>

            {/* CARD 2 — Contacto y redes */}
            <div className={`${cardClass} mt-5`}>
              <h2 className={cardTitleClass}>Contacto y redes</h2>
              <div className="flex flex-col gap-4">
                <div>
                  <label className={labelClass}>WhatsApp *</label>
                  <input required className={inputClass} value={form.whatsapp} onChange={set('whatsapp')} placeholder="57300..." />
                </div>

                <div>
                  <label className={labelClass}>Correo *</label>
                  <input required type="email" className={inputClass} value={form.email} onChange={set('email')} placeholder="tucorreo@ejemplo.com" />
                  <p className="text-gray-400 text-[10px] mt-1">Te mandamos un link para confirmar el perfil e invitar a tu equipo — sin esto no queda activo.</p>
                </div>

                <div>
                  <label className={labelClass}>Instagram {!form.facebook.trim() && '*'}</label>
                  <input className={inputClass} value={form.instagram} onChange={set('instagram')} placeholder="https://instagram.com/..." />
                </div>

                <div>
                  <label className={labelClass}>Facebook {!form.instagram.trim() && '*'}</label>
                  <input className={inputClass} value={form.facebook} onChange={set('facebook')} placeholder="https://facebook.com/..." />
                  <p className="text-gray-400 text-[10px] mt-1">Necesitamos al menos una de las dos.</p>
                </div>
              </div>
            </div>

            <input
              type="text"
              value={form.sitio_web}
              onChange={set('sitio_web')}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0 }}
            />

            <div className="mt-5">
              <TurnstileWidget
                siteKey={turnstile_site_key}
                onToken={setTurnstileToken}
                resetKey={turnstileResetKey}
                captchaA={captchaA}
                captchaB={captchaB}
                captchaRespuesta={captchaRespuesta}
                onCaptchaRespuestaChange={setCaptchaRespuesta}
                labelClass={labelClass}
                inputClass={inputClass}
              />
            </div>

            {error && <p className="text-sm text-center mt-4" style={{ color: ACCENT }}>{error}</p>}

            <button
              type="submit"
              disabled={enviando}
              className="w-full py-3.5 mt-5 text-white font-black rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-sm"
              style={{ backgroundColor: ACCENT }}
            >
              {enviando ? 'Enviando...' : 'Enviar registro'}
            </button>
          </form>
          )}
        </div>
      )}

      <footer className="border-t border-gray-200 py-3.5 px-4">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-gray-400 text-[12px] gap-3">
          <p className="text-[9.5px] sm:text-[12px] whitespace-nowrap">© {new Date().getFullYear()} Tattoo Artist Colombia — Todos los derechos reservados.</p>
          <span className="text-gray-300">Desarrollado por INKognito</span>
        </div>
      </footer>
    </div>
  )
}

const SLOTS_ESTUDIO_REG = [{ key: 'logo_url' }, { key: 'foto_portada' }]
