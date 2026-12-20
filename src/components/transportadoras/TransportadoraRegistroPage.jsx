import { useRef, useState } from 'react'
import { useLoaderData, Link } from 'react-router'
import { CheckCircle2, Camera, LoaderCircle, Image as ImageIcon } from 'lucide-react'
import logoRutaDelGolfo from '../../assets/milogo/rutadelgolfologo.png'
import ZonasCoberturaCheckboxes from './ZonasCoberturaCheckboxes'
import TurnstileWidget, { tieneTurnstileKey } from '../common/TurnstileWidget'
import GoogleRegistroGate, { GoogleVerificadoPill } from '../common/GoogleRegistroGate'
import SelectLimpio from '../common/SelectLimpio'
import { subirImagenMedia } from '../../lib/mediaUpload'
import { ZONAS_FLETE } from '../../data/colombiaGeo'
import { validarNitColombia } from '../../lib/nitColombia'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#0057D9'

// Registro de transportadora — "Ruta del Golfo" (2026-08-30). Mismo
// patrón de siempre (honeypot+captcha, POST público, correo de
// verificación) pero construido genérico y sin marca de Store — esta
// pieza conecta a varios módulos con el tiempo (Jose: "que crezca más
// allá de Store el día de mañana"), así que a propósito no usa
// NavbarCategoryStore ni ningún navbar de otro módulo.
export async function loader() {
  const captchaA = Math.floor(Math.random() * 8) + 1
  const captchaB = Math.floor(Math.random() * 8) + 1
  try {
    const res = await fetch(`${PANEL_URL}/api/upload-config`)
    if (res.ok) return { ...(await res.json()), captchaA, captchaB }
  } catch {
    // sigue abajo con el fallback
  }
  return { cloud_name: null, upload_preset: null, captchaA, captchaB }
}

export function meta() {
  const title = 'Regístrate como transportadora | Ruta del Golfo'
  const description = 'Regístrate para recibir envíos de tiendas de INKognito Store en tu zona de cobertura.'
  return [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/transportadoras/unete` },
  ]
}

const inputClass = 'w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-500 transition-colors'
const labelClass = 'text-xs font-bold text-gray-600 mb-1.5 block'
const cardClass = '-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6'
const cardTitleClass = 'text-sm font-black text-gray-900 mb-4 pb-3 border-b border-gray-100'

export default function TransportadoraRegistroPage() {
  const { cloud_name, upload_preset, turnstile_site_key, captchaA, captchaB } = useLoaderData()
  const usaTurnstile = tieneTurnstileKey(turnstile_site_key)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const [form, setForm] = useState({
    nombre: '', nit: '', whatsapp: '', email: '', bio: '', logo_url: '', foto_portada: '', facebook: '', municipio: '', zonas_cobertura: [],
    sitio_web: '', // honeypot
  })
  const [subiendo, setSubiendo] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [panelUrlGoogle, setPanelUrlGoogle] = useState(null)
  const [pasoFormulario, setPasoFormulario] = useState(false)
  const [error, setError] = useState(null)
  const [captchaRespuesta, setCaptchaRespuesta] = useState('')
  const fileInputs = useRef({})

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))

  const elegirFoto = (campo = 'logo_url') => fileInputs.current[campo]?.click()
  const subirFoto = async (file, campo = 'logo_url') => {
    if (!file) return
    setSubiendo(campo)
    try {
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-transportadoras',
        maxDimension: campo === 'foto_portada' ? 1600 : 1000,
      })
      setForm((f) => ({ ...f, [campo]: url }))
    } catch {
      setError('No pudimos subir esa foto — intenta de nuevo.')
    } finally {
      setSubiendo(null)
    }
  }

  const enviar = async (e) => {
    e.preventDefault()
    if (!form.nombre.trim() || !form.whatsapp.trim() || !form.email.trim()) {
      setError('Nombre, WhatsApp y correo son obligatorios.')
      return
    }
    if (!form.nit.trim()) {
      setError('El NIT es obligatorio para registrarte en Ruta del Golfo. Si aún no cuentas con uno, te invitamos a tramitar tu RUT/NIT ante la DIAN o formalizar tu empresa ante la Cámara de Comercio para brindar respaldo a los usuarios y poder recibir pedidos en la plataforma.')
      return
    }
    const vNit = validarNitColombia(form.nit)
    if (!vNit.valid) {
      setError(vNit.reason)
      return
    }
    if (!form.municipio) {
      setError('Elige el municipio donde está tu empresa.')
      return
    }
    if (!form.zonas_cobertura.length) {
      setError('Elige al menos una zona de cobertura.')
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
      const res = await fetch(`${PANEL_URL}/api/transportadoras-solicitud`, {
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
      <div className="border-b border-gray-200 px-4 py-3 flex items-center justify-center gap-2.5">
        <img src={logoRutaDelGolfo} alt="Ruta del Golfo" className="w-8 h-8 object-contain" />
        <div className="text-left">
          <p className="font-black tracking-wide text-sm leading-tight" style={{ color: ACCENT }}>Ruta del Golfo</p>
          <p className="text-[11px] font-medium text-gray-500">Red logística oficial · INKognito Ecosystem</p>
        </div>
      </div>

      {enviado ? (
        <div className="flex-1 pt-12 max-w-md mx-auto px-4 pb-8 md:pb-10 w-full">
          <div className="text-center py-16">
            <CheckCircle2 size={48} className="mx-auto mb-4" style={{ color: panelUrlGoogle ? '#16a34a' : ACCENT }} />
            {panelUrlGoogle ? (
              <>
                <h1 className="text-2xl font-black uppercase mb-3">¡Correo verificado!</h1>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Tu correo <strong>{form.email}</strong> quedó verificado con Google al instante. Ya puedes entrar a tu panel para completar tu perfil mientras activamos tu registro.
                </p>
                <Link
                  to={panelUrlGoogle}
                  className="inline-flex items-center justify-center mt-6 px-6 py-3 rounded-full text-white text-sm font-black transition-opacity hover:opacity-90"
                  style={{ backgroundColor: ACCENT }}
                >
                  Entrar a mi panel ahora →
                </Link>
              </>
            ) : (
              <>
                <h1 className="text-2xl font-black uppercase mb-3">¡Ya casi!</h1>
                <p className="text-gray-500 text-sm leading-relaxed">Falta un paso para activar tu registro.</p>
                <ol className="text-left text-gray-600 text-sm leading-relaxed mt-5 space-y-2.5 list-decimal list-inside">
                  <li>Revisa la bandeja de <strong>{form.email}</strong> (y la de spam/promociones, por si acaso).</li>
                  <li>Abre el correo de "Ruta del Golfo" y haz clic en el link de confirmación.</li>
                  <li>Cuando revisemos y activemos tu registro, empezarás a ver los envíos que te asignen.</li>
                </ol>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 pt-10 max-w-2xl mx-auto px-4 pb-8 md:pb-10 w-full">
          <h1 className="text-xl font-black mb-2 text-center">Regístrate como transportadora</h1>
          <p className="text-gray-500 text-sm text-center mb-2">
            Recibe envíos de tiendas de INKognito Ecosystem en tu zona de cobertura.
          </p>
          <p className="text-center text-xs text-gray-500 mb-6">
            ¿Ya tienes registro?{' '}
            <Link to="/transportadoras/mi-panel" className="font-bold hover:underline" style={{ color: ACCENT }}>
              Entrar a mi panel →
            </Link>
          </p>

          <input
            type="file"
            accept="image/*"
            ref={(el) => { fileInputs.current.logo_url = el }}
            style={{ display: 'none' }}
            onChange={(e) => subirFoto(e.target.files?.[0], 'logo_url')}
          />
          <input
            type="file"
            accept="image/*"
            ref={(el) => { fileInputs.current.foto_portada = el }}
            style={{ display: 'none' }}
            onChange={(e) => subirFoto(e.target.files?.[0], 'foto_portada')}
          />

          <div className="rounded-2xl overflow-hidden border border-gray-200 bg-white mb-6">
            <div className="relative h-28 sm:h-36 w-full bg-gradient-to-r from-[#003b99] via-[#0057D9] to-[#0ea5e9]">
              {form.foto_portada && <img src={form.foto_portada} alt="Portada" className="w-full h-full object-cover" />}
              <button
                type="button"
                onClick={() => elegirFoto('foto_portada')}
                className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/65 hover:bg-black/80 text-white text-[11px] font-bold cursor-pointer"
              >
                {subiendo === 'foto_portada' ? <LoaderCircle size={12} className="animate-spin" /> : <ImageIcon size={12} />}
                <span>{form.foto_portada ? 'Cambiar portada' : 'Portada (opcional)'}</span>
              </button>
            </div>
            <div className="px-4 pb-3 flex items-end gap-3 -mt-8 relative z-10">
              <button
                type="button"
                onClick={() => elegirFoto('logo_url')}
                className="relative w-16 h-16 rounded-full bg-gray-100 border-4 border-white shadow-md overflow-hidden flex-shrink-0 cursor-pointer"
              >
                {form.logo_url ? <img src={form.logo_url} alt="" className="w-full h-full object-cover" /> : <Camera size={18} className="absolute inset-0 m-auto text-gray-400" />}
                {subiendo === 'logo_url' && <LoaderCircle size={16} className="animate-spin absolute inset-0 m-auto text-blue-600" />}
              </button>
              <p className="text-gray-400 text-[10px] pb-1">Toca el círculo para subir tu foto de perfil / logo (opcional)</p>
            </div>
          </div>

          {/* Jerarquía en tarjetas (2026-09-17, Jose: "organiza todos los
              formularios del ecosistema, para que tengan esa estructura y
              sea súper claro de entender") — mismo patrón que los demás
              registros: "Datos de la empresa" agrupa lo propio del
              negocio (municipio, cobertura, bio), "Contacto" agrupa
              WhatsApp/correo/Facebook. */}
          {!pasoFormulario ? (
            <GoogleRegistroGate
              titulo="Registra tu transportadora"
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
            {/* CARD 1 — Datos de la empresa */}
            <div className={cardClass}>
              <h2 className={cardTitleClass}>Datos de la empresa</h2>
              <div className="flex flex-col gap-4">
                <div>
                  <label className={labelClass}>Nombre de la empresa *</label>
                  <input required className={inputClass} value={form.nombre} onChange={set('nombre')} placeholder="Ej: Envíos Rápidos Urabá" />
                </div>

                <div>
                  <label className={labelClass}>NIT de la empresa *</label>
                  <input required className={inputClass} value={form.nit} onChange={set('nit')} placeholder="Ej: 900.123.456-7" />
                  <p className="text-gray-500 text-[11px] mt-1.5 leading-relaxed bg-blue-50/70 border border-blue-100 rounded-lg px-3 py-2">
                    Por seguridad de quienes confían sus paquetes y envíos de valor a nuestra red, el <strong>NIT vigente es requisito obligatorio</strong>. ¿Aún no tienes NIT? Te invitamos a tramitar tu RUT/NIT ante la <strong>DIAN</strong> o formalizar tu empresa ante la <strong>Cámara de Comercio</strong> para no perder la oportunidad de recibir pedidos en Ruta del Golfo.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>Municipio de tu empresa *</label>
                  <SelectLimpio
                    value={form.municipio}
                    onChange={(v) => setForm((f) => ({ ...f, municipio: v }))}
                    options={Object.entries(ZONAS_FLETE).map(([key, label]) => ({ value: key, label }))}
                    placeholder="Selecciona..."
                    className={inputClass}
                  />
                  <p className="text-gray-400 text-[10px] mt-1">Dónde tienes tu sede — puede ser distinto de las zonas que cubres abajo.</p>
                </div>

                <div>
                  <label className={labelClass}>Zonas que cubres *</label>
                  <ZonasCoberturaCheckboxes value={form.zonas_cobertura} onChange={(zonas) => setForm((f) => ({ ...f, zonas_cobertura: zonas }))} />
                </div>

                <div>
                  <label className={labelClass}>Bio (opcional)</label>
                  <textarea rows={3} className={inputClass} value={form.bio} onChange={set('bio')} placeholder="Cuenta sobre tu empresa — flota, trayectoria..." />
                </div>
              </div>
            </div>

            {/* CARD 2 — Contacto */}
            <div className={`${cardClass} mt-5`}>
              <h2 className={cardTitleClass}>Contacto</h2>
              <div className="flex flex-col gap-4">
                <div>
                  <label className={labelClass}>WhatsApp *</label>
                  <input required className={inputClass} value={form.whatsapp} onChange={set('whatsapp')} placeholder="57300..." />
                </div>

                <div>
                  <label className={labelClass}>Correo *</label>
                  <input required type="email" className={inputClass} value={form.email} onChange={set('email')} placeholder="tucorreo@ejemplo.com" />
                  <p className="text-gray-400 text-[10px] mt-1">Te mandamos un link para confirmar el registro — sin esto no queda activo.</p>
                </div>

                <div>
                  <label className={labelClass}>Facebook (opcional)</label>
                  <input className={inputClass} value={form.facebook} onChange={set('facebook')} placeholder="https://facebook.com/..." />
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

            {error && <p className="text-sm text-center mt-4" style={{ color: '#dc2626' }}>{error}</p>}

            <button
              type="submit"
              disabled={enviando}
              className="w-full py-3.5 mt-5 text-white font-bold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-sm cursor-pointer"
              style={{ backgroundColor: ACCENT }}
            >
              {enviando ? 'Enviando...' : 'Enviar registro'}
            </button>
          </form>
          )}
        </div>
      )}

      <footer className="border-t border-gray-200 py-6 px-4">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-gray-400 text-[12px] gap-3">
          <p className="text-[9.5px] sm:text-[12px] whitespace-nowrap">© {new Date().getFullYear()} Ruta del Golfo — Todos los derechos reservados.</p>
          <span className="text-gray-300">Desarrollado por INKognito</span>
        </div>
      </footer>
    </div>
  )
}
