import { useRef, useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import { CheckCircle2, UploadCloud, Image as ImageIcon, LoaderCircle, Navigation, Check } from 'lucide-react'
import { FaWhatsapp, FaInstagram, FaFacebook } from 'react-icons/fa'
import NavbarCategory from '../supply/NavbarCategory'
import SupplyMobileNav from '../supply/SupplyMobileNav'
import ComboboxBuscable from './ComboboxBuscable'
import TurnstileWidget, { tieneTurnstileKey } from '../common/TurnstileWidget'
import GoogleRegistroGate, { GoogleVerificadoPill } from '../common/GoogleRegistroGate'
import { subirImagenMedia } from '../../lib/mediaUpload'
import { DEPARTAMENTOS, MUNICIPIOS_POR_DEPARTAMENTO, municipioDesdeNombreIP } from '../../data/colombiaGeo'
import { validarNitColombia } from '../../lib/nitColombia'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#3B82F6'

// Registro de proveedor nativo de Supply (2026-09-12) — a diferencia de
// EstudioMarcaRegistroPage.jsx (tipo='empresa', curado a mano por Jose,
// sin link público), esta página SÍ es pública desde el día uno: mismo
// criterio que EstudioTiendaRegistroPage.jsx. Es para un negocio que
// vende insumos/equipos de tatuaje pero NO es un estudio de tatuaje —
// por eso tipo='proveedor' en vez de 'estudio'. POST /api/estudios-solicitud
// ya acepta este tipo, y GET /api/estudios-verificar activa vende_supply
// solo al confirmar el correo — no requiere que Jose prenda nada a mano,
// que es justo lo que lo hace "autogestionable" (a diferencia de un
// estudio/marca, donde vende_supply se queda como un extra manual).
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
  const title = 'Regístrate como proveedor | INKognito Supply'
  const description = 'Registra tu negocio de insumos o equipos para tatuadores y vende directo en INKognito Supply, en toda Colombia.'
  return [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/supply/proveedores/unete` },
  ]
}

const inputClass = 'w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-500 transition-colors'
const labelClass = 'text-xs font-bold text-gray-500 mb-1.5 block'
const cardClass = '-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6'
const cardTitleClass = 'text-sm font-black text-gray-900 mb-4 pb-3 border-b border-gray-100'

export default function EstudioProveedorSupplyRegistroPage() {
  const { cloud_name, upload_preset, turnstile_site_key, captchaA, captchaB } = useLoaderData()
  const usaTurnstile = tieneTurnstileKey(turnstile_site_key)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const [form, setForm] = useState({
    nombre: '', nit: '', departamento: '', municipio: '', lat: null, lng: null, instagram: '', facebook: '', whatsapp: '', email: '',
    logo_url: '',
    foto_portada: '',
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

  // +57 fijo (2026-09-15, Jose: "divide la card en dos, para que en uno
  // pongas el +57, así solo en la otra casilla deberán escribir su
  // número") — form.whatsapp sigue guardando el número completo con
  // indicativo (mismo formato que ya espera el backend), la casilla
  // visible solo muestra/edita lo que va después del 57.
  const numeroWhatsapp = form.whatsapp.replace(/^57/, '')
  const setNumeroWhatsapp = (e) => setForm((f) => ({ ...f, whatsapp: '57' + e.target.value.replace(/\D/g, '') }))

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

  const elegirFoto = (campo) => fileInputs.current[campo]?.click()
  const subirFoto = async (campo, file) => {
    if (!file) return
    setSubiendo(campo)
    try {
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-supply-proveedores',
        maxDimension: campo === 'foto_portada' ? 1400 : 1000,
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
    if (!form.nombre.trim() || !form.departamento || !form.municipio || !form.whatsapp.trim() || !form.email.trim()) {
      setError('Nombre, departamento, municipio, WhatsApp y correo son obligatorios.')
      return
    }
    if (!form.nit.trim()) {
      setError('El NIT vigente es obligatorio para registrar una tienda en INKognito Supply. Si aún no cuentas con uno, te invitamos a tramitar tu RUT/NIT ante la DIAN o formalizar tu negocio ante la Cámara de Comercio para dar respaldo a los tatuadores y poder recibir pedidos en la plataforma.')
      return
    }
    const vNit = validarNitColombia(form.nit)
    if (!vNit.valid) {
      setError(vNit.reason)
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
        body: JSON.stringify({ ...form, tipo: 'proveedor', turnstile_token: turnstileToken || undefined, captcha_a: captchaA, captcha_b: captchaB, captcha_respuesta: captchaRespuesta }),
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
      {/* Navbar claro + compartir, sin buscador acá (2026-09-15, Jose:
          "actualicemos... los dos navbar actualizados, acá no hay
          buscador en el navbar superior, solo habrá botón para
          compartir") — antes montaba el navbar oscuro por default sobre
          un fondo que ya era blanco. hideMobileActions porque suma
          SupplyMobileNav abajo (esta página no lo tenía). */}
      <NavbarCategory
        pageName="Registrar proveedor"
        light
        hideMobileActions
        shareUrl={`${import.meta.env.VITE_SITE_URL}/supply/proveedores/unete`}
      />

      {enviado ? (
        <div className="flex-1 pt-20 md:pt-24 max-w-md mx-auto px-4 pb-8 md:pb-10 w-full">
          <div className="text-center py-16">
            <CheckCircle2 size={48} className="mx-auto mb-4" style={{ color: panelUrlGoogle ? '#16a34a' : ACCENT }} />
            {panelUrlGoogle ? (
              <>
                <h1 className="text-2xl font-black mb-3">¡Catálogo activado al instante!</h1>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Tu correo <strong>{form.email}</strong> quedó verificado con Google. Ya puedes entrar a tu panel para conectar Mercado Pago y subir tus insumos.
                </p>
                <Link
                  to={panelUrlGoogle}
                  className="inline-flex items-center justify-center mt-6 px-6 py-3 rounded-full bg-zinc-900 hover:bg-black text-white text-sm font-black transition-colors"
                >
                  Entrar a mi catálogo ahora →
                </Link>
              </>
            ) : (
              <>
                <h1 className="text-2xl font-black mb-3">¡Ya casi!</h1>
                <p className="text-gray-500 text-sm leading-relaxed">Falta un paso para que tu catálogo quede activo.</p>
                <ol className="text-left text-gray-600 text-sm leading-relaxed mt-5 space-y-2.5 list-decimal list-inside">
                  <li>Revisa la bandeja de <strong>{form.email}</strong> (y la de spam/promociones, por si acaso).</li>
                  <li>Abre el correo de "INKognito Supply" y haz clic en el link de confirmación.</li>
                  <li>Listo — desde ahí mismo puedes conectar tu Mercado Pago y subir tus productos.</li>
                </ol>
              </>
            )}
            <div>
              <Link to="/supply/proveedores" className="inline-block mt-6 text-xs font-bold hover:opacity-80 transition-opacity text-gray-600">
                ← Volver al directorio
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 pt-20 md:pt-24 pb-8 md:pb-10 px-4 w-full">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-6">
              <h1 className="text-xl md:text-2xl font-black mb-2">Regístrate como proveedor</h1>
              <p className="text-gray-500 text-sm max-w-md mx-auto leading-relaxed">
                Vende insumos o equipos de tatuaje directo a tatuadores de toda Colombia, con tu propio catálogo en INKognito Supply.
              </p>
            </div>

            {/* Dos tarjetas separadas (2026-09-15, Jose: "déjalos vertical,
                divididos en dos card") — antes todo vivía en una sola
                tarjeta grande con una grilla de 2 columnas mezclando datos
                de la tienda y redes de contacto. Ahora cada tarjeta tiene
                su propio título y su propio criterio de columnas: "Datos
                de la tienda" mantiene Departamento/Municipio lado a lado
                (2 columnas) con Ubicación ocupando la fila completa
                debajo; "Redes de contacto" va vertical, un campo por fila
                (Jose: "estarán redes y correo ocupando 4 filas y una
                columna"). */}
            {!pasoFormulario ? (
              <GoogleRegistroGate
                titulo="Regístrate como proveedor Supply"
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
              <input
                type="file"
                accept="image/*"
                ref={(el) => { fileInputs.current.logo_url = el }}
                style={{ display: 'none' }}
                onChange={(e) => subirFoto('logo_url', e.target.files?.[0])}
              />
              <input
                type="file"
                accept="image/*"
                ref={(el) => { fileInputs.current.foto_portada = el }}
                style={{ display: 'none' }}
                onChange={(e) => subirFoto('foto_portada', e.target.files?.[0])}
              />

              <div className="mb-6">
                <p className="text-gray-500 text-xs text-center mb-3">
                  <strong className="text-gray-700">Logo:</strong> cuadrado · <strong className="text-gray-700">Portada (opcional):</strong> foto horizontal de tu tienda
                </p>
                <div className="flex items-center justify-center gap-3 sm:gap-4 max-w-md mx-auto">
                  <button
                    type="button"
                    onClick={() => elegirFoto('logo_url')}
                    className="relative w-28 h-28 md:w-32 md:h-32 rounded-full border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1 overflow-hidden hover:border-gray-400 transition-colors flex-shrink-0"
                  >
                    {form.logo_url ? (
                      <img src={form.logo_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                      <>
                        <UploadCloud size={18} className="text-gray-400" />
                        <span className="text-[11px] font-black text-gray-600">Subir logo</span>
                        <ImageIcon size={13} className="text-gray-300" />
                      </>
                    )}
                    {subiendo === 'logo_url' && <LoaderCircle size={18} className="animate-spin absolute inset-0 m-auto text-gray-700" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => elegirFoto('foto_portada')}
                    className="relative flex-1 h-28 md:h-32 rounded-2xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1 overflow-hidden hover:border-gray-400 transition-colors bg-gray-50/70"
                  >
                    {form.foto_portada ? (
                      <img src={form.foto_portada} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                      <>
                        <UploadCloud size={18} className="text-gray-400" />
                        <span className="text-[11px] font-black text-gray-600">Subir portada</span>
                        <span className="text-[10px] text-gray-400">Opcional</span>
                      </>
                    )}
                    {subiendo === 'foto_portada' && <LoaderCircle size={18} className="animate-spin absolute inset-0 m-auto text-gray-700" />}
                  </button>
                </div>
              </div>

              {/* CARD 1 — Datos de la tienda */}
              <div className={cardClass}>
                <h2 className={cardTitleClass}>Datos de la tienda</h2>
                <div className="grid grid-cols-2 gap-x-3 gap-y-4">
                  <div className="col-span-2">
                    <label className={labelClass}>Nombre de la tienda *</label>
                    <input required className={inputClass} value={form.nombre} onChange={set('nombre')} placeholder="Ej: Mi Negocio de Insumos" />
                  </div>

                  <div className="col-span-2">
                    <label className={labelClass}>NIT de la tienda *</label>
                    <input required className={inputClass} value={form.nit} onChange={set('nit')} placeholder="Ej: 900.123.456-7" />
                    <p className="text-gray-500 text-[11px] mt-1.5 leading-relaxed bg-blue-50/70 border border-blue-100 rounded-lg px-3 py-2">
                      Por seguridad y garantía de insumos originales, el <strong>NIT vigente es obligatorio</strong> en Supply. ¿Aún no tienes NIT? Te invitamos a tramitar tu RUT/NIT ante la <strong>DIAN</strong> o formalizar tu empresa ante la <strong>Cámara de Comercio</strong> para no perder la oportunidad de recibir pedidos en la plataforma.
                    </p>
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
                      className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-[10px] font-bold uppercase tracking-wide transition-all duration-200 disabled:opacity-60"
                      style={form.lat ? { borderColor: '#16a34a', color: '#16a34a' } : { borderColor: '#4B5563', color: '#4B5563' }}
                    >
                      {ubicando ? <LoaderCircle size={12} className="animate-spin" /> : form.lat ? <Check size={12} /> : <Navigation size={12} />}
                      {ubicando ? 'Ubicando...' : form.lat ? 'Ubicación agregada' : 'Ubicación exacta'}
                    </button>
                    <p className="text-gray-400 text-[10px] mt-1.5 text-center leading-relaxed">
                      Actívala estando físicamente en el punto exacto que quieres mostrar.
                    </p>
                    {ubicacionError && <p className="text-gray-400 text-[10px] mt-1 text-center">{ubicacionError}</p>}
                  </div>
                </div>
              </div>

              {/* CARD 2 — Redes de contacto */}
              <div className={`${cardClass} mt-5`}>
                <h2 className={cardTitleClass}>Redes de contacto</h2>
                <div className="flex flex-col gap-4">
                  <div>
                    <label className={labelClass}>Redes de contacto *</label>
                    <div className="flex gap-2">
                      <div className="flex-shrink-0 w-14 flex items-center justify-center rounded-lg border border-gray-300 bg-gray-100 text-sm font-bold text-gray-600">
                        +57
                      </div>
                      <div className="relative flex-1 min-w-0">
                        <input
                          required
                          type="tel"
                          inputMode="numeric"
                          className={`${inputClass} pr-9`}
                          value={numeroWhatsapp}
                          onChange={setNumeroWhatsapp}
                          placeholder="300 1234567"
                        />
                        <FaWhatsapp size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Instagram {!form.facebook.trim() && '*'}</label>
                    <div className="relative">
                      <input className={`${inputClass} pr-9`} value={form.instagram} onChange={set('instagram')} placeholder="https://instagram.com/..." />
                      <FaInstagram size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Facebook {!form.instagram.trim() && '*'}</label>
                    <div className="relative">
                      <input className={`${inputClass} pr-9`} value={form.facebook} onChange={set('facebook')} placeholder="https://facebook.com/..." />
                      <FaFacebook size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                    <p className="text-gray-400 text-[10px] mt-1">Necesitamos al menos una de las dos.</p>
                  </div>

                  <div>
                    <label className={labelClass}>Correo *</label>
                    <input required type="email" className={inputClass} value={form.email} onChange={set('email')} placeholder="tucorreo@ejemplo.com" />
                    <p className="text-gray-400 text-[10px] mt-1">Te enviaremos un enlace para confirmar tu catálogo y activar tu cuenta.</p>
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
        </div>
      )}

      <footer className="border-t border-gray-200 py-3.5 px-4">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-gray-400 text-[12px] gap-3">
          <p className="text-[9.5px] sm:text-[12px] whitespace-nowrap">© {new Date().getFullYear()} INKognito Supply — Todos los derechos reservados.</p>
          <span className="text-gray-300">Desarrollado por INKognito</span>
        </div>
      </footer>
      {/* h-16 (64px) — mismo ajuste medido de 2026-09-15 en
          EstudioSupplyPage.jsx/SupplyPage.jsx/SupplyCategoryPage.jsx. */}
      <SupplyMobileNav active={null} light />
    </div>
  )
}
