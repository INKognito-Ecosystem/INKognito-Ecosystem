import { useEffect, useRef, useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import { CheckCircle2, Camera, MapPin, Palette, LoaderCircle, Navigation, Check, ShieldCheck, Award, Upload, AlertCircle } from 'lucide-react'
import { FaFacebook, FaInstagram, FaWhatsapp } from 'react-icons/fa'
import NavbarArtistas from './NavbarArtistas'
import ComboboxBuscable from './ComboboxBuscable'
import TurnstileWidget, { tieneTurnstileKey } from '../common/TurnstileWidget'
import GoogleRegistroGate, { GoogleVerificadoPill } from '../common/GoogleRegistroGate'
import SelectLimpio from '../common/SelectLimpio'
import { ESTILOS_TATUAJE_OPCIONES } from '../../data/estilosTatuaje'
import { subirImagenMedia } from '../../lib/mediaUpload'
import { DEPARTAMENTOS, MUNICIPIOS_POR_DEPARTAMENTO, municipioDesdeNombreIP } from '../../data/colombiaGeo'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#B3202F'

// Los mismos 5 slots que ya maneja el admin en el panel (perfil, portada,
// 3 trabajos) — acá el artista los sube él mismo, directo a Cloudinary
// desde el navegador (unsigned upload, mismo patrón que ya usa el panel).
const PREGUNTAS_BIOSEGURIDAD = [
  {
    id: 'agujas',
    pregunta: '¿Se puede reutilizar un cartucho o aguja en el mismo cliente en una segunda sesión si se limpia con alcohol?',
    opciones: [
      'Sí, siempre que sea el mismo cliente y se sumerja en alcohol.',
      'No, jamás. Toda aguja o cartucho es de un solo uso y se descarta en guardián.',
    ],
    correcta: 1,
  },
  {
    id: 'cruzada',
    pregunta: 'Si durante el tatuaje tocas tu celular o una superficie sin barrera con los guantes puestos, ¿qué debes hacer?',
    opciones: [
      'Limpiar los guantes con alcohol y seguir tatuando.',
      'Quitar los guantes, higienizar manos y ponerte un par nuevo antes de tocar al cliente.',
    ],
    correcta: 1,
  },
  {
    id: 'guardian',
    pregunta: '¿Dónde deben desecharse las agujas, cartuchos y cuchillas usadas?',
    opciones: [
      'En una bolsa roja común bien cerrada.',
      'En un contenedor rígido para cortopunzantes (guardián) rotulado y gestionado como residuo biosanitario.',
    ],
    correcta: 1,
  },
  {
    id: 'menores',
    pregunta: '¿Qué se requiere antes de tatuar a un cliente según buenas prácticas sanitarias y legales en Colombia?',
    opciones: [
      'Solo el acuerdo verbal y el abono de la cita.',
      'Consentimiento informado firmado, documento de identidad (mayoría de edad) y verificación de contraindicaciones.',
    ],
    correcta: 1,
  },
  {
    id: 'tinta',
    pregunta: '¿Cómo se debe servir la tinta para una sesión?',
    opciones: [
      'En caps desechables individuales, sin que la boquilla del frasco toque el cap ni los guantes contaminados.',
      'Directamente desde la tapa del frasco para no desperdiciar tinta.',
    ],
    correcta: 0,
  },
]

const SLOTS = [
  { key: 'foto_url', label: 'Perfil' },
  { key: 'foto_url_2', label: 'Portada' },
  { key: 'foto_trabajo_1', label: 'Trabajo 1' },
  { key: 'foto_trabajo_2', label: 'Trabajo 2' },
  { key: 'foto_trabajo_3', label: 'Trabajo 3' },
  { key: 'certificado_bioseguridad_url', label: 'Certificado de bioseguridad' },
]

// captchaA/captchaB (2026-08-06) — generados acá en el loader (server-side,
// una sola vez por request) en vez de con useState(() => Math.random())
// dentro del componente. Generarlos en el cliente causaba un mismatch de
// hidratación real: el HTML que manda el servidor trae un par de números,
// pero al hidratar en el navegador se calculaba OTRO par distinto — React
// detecta que no coinciden con lo ya renderizado. Con el loader, el mismo
// valor viaja embebido en el HTML y se reusa tal cual al hidratar.
export async function loader({ request }) {
  let ciudadDetectada = null
  try {
    const ipCity = request.headers.get('x-vercel-ip-city')
    if (ipCity) ciudadDetectada = municipioDesdeNombreIP(decodeURIComponent(ipCity))
  } catch {
    ciudadDetectada = null
  }
  // Invitación de estudio (2026-08-06) — cuando se llega acá desde
  // InvitacionEstudioPage.jsx ("todavía no tienes perfil"), este token
  // viaja en el POST final para que el vínculo con el estudio se
  // complete en el mismo registro (ver POST /api/artistas-solicitud).
  const urlParams = new URL(request.url).searchParams
  const invitacion = urlParams.get('invitacion')
  const avalCodigo = (urlParams.get('aval') || '').trim().toUpperCase()
  const captchaA = Math.floor(Math.random() * 8) + 1
  const captchaB = Math.floor(Math.random() * 8) + 1
  try {
    const res = await fetch(`${PANEL_URL}/api/upload-config`)
    if (res.ok) return { ...(await res.json()), ciudadDetectada, captchaA, captchaB, invitacion, avalCodigo }
  } catch {
    // sigue abajo con el fallback
  }
  return { cloud_name: null, upload_preset: null, ciudadDetectada, captchaA, captchaB, invitacion, avalCodigo }
}

export function meta() {
  const title = 'Únete como artista | Tattoo Artist Colombia'
  const description = 'Registra tu perfil en el buscador que conecta clientes con tatuadores de toda Colombia.'
  return [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/tattoo-artist-colombia/unete` },
  ]
}

const inputClass = 'w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-500 transition-colors'
const labelClass = 'text-xs font-bold text-gray-500 mb-1.5 block'
const cardClass = '-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6'
const cardTitleClass = 'text-sm font-black text-gray-900 mb-4 pb-3 border-b border-gray-100'

// Autoregistro público — v2 (2026-08-05, decisión de Jose: registro
// gratis y automático, sin revisión manual — el correo verificado es el
// filtro anti-spam en vez de la aprobación de Jose). El artista carga sus
// propios datos Y sus propias fotos, viendo su landing transformarse en
// vivo mientras llena el formulario (pedido explícito de Jose: "que
// ellos esos datos los llenen viendo como se ira transformando su
// landing, como en facebook"). El perfil nace oculto SOLO hasta que
// confirma el link que le llega al correo (ver ArtistaVerificarPage.jsx)
// — ahí se activa solo, nadie del equipo tiene que revisarlo.
export default function ArtistaRegistroPage() {
  const { cloud_name, upload_preset, turnstile_site_key, ciudadDetectada, captchaA, captchaB, invitacion, avalCodigo } = useLoaderData()
  const usaTurnstile = tieneTurnstileKey(turnstile_site_key)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const [form, setForm] = useState({
    nombre: '', departamento: '', municipio: '', lat: null, lng: null, estilo: '', bio: '', instagram: '', facebook: '', whatsapp: '', email: '', no_tatua: '',
    foto_url: '', foto_url_2: '', foto_trabajo_1: '', foto_trabajo_2: '', foto_trabajo_3: '',
    nivel_experiencia: 'profesional',
    certificado_bioseguridad_url: '',
    codigo_aval: avalCodigo || '',
    sitio_web: '',
  })
  const [avalInfo, setAvalInfo] = useState(null) // { valido, padrino_nombre, codigo } | null
  const [validandoAval, setValidandoAval] = useState(false)
  const [respuestasBio, setRespuestasBio] = useState({})
  const [enviadoConAval, setEnviadoConAval] = useState(false)
  const [subiendo, setSubiendo] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [panelUrlGoogle, setPanelUrlGoogle] = useState(null)
  const [pasoFormulario, setPasoFormulario] = useState(false)
  const [error, setError] = useState(null)
  const [ubicando, setUbicando] = useState(false)
  const [ubicacionError, setUbicacionError] = useState(null)
  const fileInputs = useRef({})

  useEffect(() => {
    const cod = (form.codigo_aval || '').trim().toUpperCase()
    if (cod.length < 4) {
      setAvalInfo(null)
      setValidandoAval(false)
      return
    }
    setValidandoAval(true)
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`${PANEL_URL}/api/artistas-aval-validar?codigo=${encodeURIComponent(cod)}`)
        const data = await res.json()
        setAvalInfo(data)
      } catch {
        setAvalInfo(null)
      } finally {
        setValidandoAval(false)
      }
    }, 350)
    return () => clearTimeout(t)
  }, [form.codigo_aval])

  const tieneAvalActivo = !!(invitacion || avalInfo?.valido)
  const requiereTestBio = form.nivel_experiencia === 'aprendiz' && !tieneAvalActivo
  const puntajeBio = PREGUNTAS_BIOSEGURIDAD.reduce(
    (acc, q) => acc + (respuestasBio[q.id] === q.correcta ? 1 : 0),
    0
  )
  const respondioTodasBio = Object.keys(respuestasBio).length === PREGUNTAS_BIOSEGURIDAD.length
  const testBioAprobado = respondioTodasBio && puntajeBio === PREGUNTAS_BIOSEGURIDAD.length

  // Verificación anti-bot casera (2026-08-06, Jose: "constrúyelo para ver
  // cómo se ve" — sin depender de una cuenta de reCAPTCHA/hCaptcha que
  // Jose todavía no tiene creada). captchaA/captchaB vienen del loader
  // (ver arriba, por qué no se generan acá con useState). El backend
  // vuelve a sumar para verificar — no es a prueba de un bot hecho
  // específicamente para este formulario, pero sí frena el spam genérico.
  const [captchaRespuesta, setCaptchaRespuesta] = useState('')

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))

  // Cambiar de departamento invalida el municipio ya elegido (son ~1120
  // municipios en total, agrupados por departamento — un municipio de
  // Antioquia no tiene sentido si se cambia a Valle del Cauca).
  const setDepartamento = (nuevoDepartamento) => setForm((f) => ({ ...f, departamento: nuevoDepartamento, municipio: '' }))
  const setMunicipio = (nuevoMunicipio) => setForm((f) => ({ ...f, municipio: nuevoMunicipio }))

  // Ubicación EXACTA y opcional (2026-08-05, respuesta directa a "como se
  // supone que se va a detectar quien esta mas cerca? no sera necesario
  // poner barrio?"): en vez de pedir barrio (no hay dataset de barrios con
  // coordenadas), se pide el GPS real del navegador — mismo patrón/botón
  // "Cerca de ti" que ya existe en el buscador. Si el artista no da
  // permiso, el registro sigue funcionando igual, solo que el buscador usa
  // el centroide de su municipio en vez de su punto exacto.
  const usarMiUbicacion = () => {
    setUbicacionError(null)
    if (!navigator.geolocation) {
      setUbicacionError('Tu navegador no soporta geolocalización — no pasa nada, tu perfil funciona igual.')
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
  const municipiosDisponibles = MUNICIPIOS_POR_DEPARTAMENTO[form.departamento] || []

  const elegirFoto = (slot) => fileInputs.current[slot]?.click()

  const subirFoto = async (slot, file) => {
    if (!file) return
    setError(null)
    setSubiendo(slot)
    try {
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-artistas',
        cloud_name,
        upload_preset,
        maxDimension: slot === 'foto_url' ? 800 : 1600,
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
    // Al menos una red social (2026-08-06, Jose: "así estará obligado a
    // compartir un perfil donde la gente vea quién es y dónde tiene
    // trabajo real de él") — filtro adicional al correo verificado, sin
    // exigir las dos.
    if (!form.facebook.trim() && !form.instagram.trim()) {
      setError('Agrega al menos una red social — Instagram o Facebook.')
      return
    }
    if (!form.foto_trabajo_1 || !form.foto_trabajo_2 || !form.foto_trabajo_3) {
      setError('Sube mínimo 3 fotos reales de tus trabajos (Trabajo 1, 2 y 3) en la vista previa.')
      return
    }
    if (form.codigo_aval.trim() && !avalInfo?.valido) {
      setError('El código de aval ingresado no es válido o ya fue usado. Corrígelo o déjalo vacío.')
      return
    }
    if (requiereTestBio && !testBioAprobado) {
      setError('Para registrarte como aprendiz sin aval debes responder correctamente las 5 preguntas básicas de bioseguridad.')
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
      const res = await fetch(`${PANEL_URL}/api/artistas-solicitud`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          codigo_aval: avalInfo?.valido ? avalInfo.codigo : undefined,
          test_bioseguridad_ok: requiereTestBio ? testBioAprobado : true,
          turnstile_token: turnstileToken || undefined,
          captcha_a: captchaA,
          captcha_b: captchaB,
          captcha_respuesta: captchaRespuesta,
          invitacion_token: invitacion || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || '')
      setEnviadoConAval(!!data.con_aval)
      if (data.verificado_google && data.panel_url) setPanelUrlGoogle(data.panel_url)
      setEnviado(true)
    } catch (err) {
      setError(err.message || 'No pudimos enviar tu registro — intenta de nuevo en un momento.')
      setTurnstileResetKey((k) => k + 1)
    } finally {
      setEnviando(false)
    }
  }

  const trabajos = [form.foto_trabajo_1, form.foto_trabajo_2, form.foto_trabajo_3].filter(Boolean)

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <NavbarArtistas ciudadDetectada={ciudadDetectada} />

      {enviado ? (
        <div className="flex-1 pt-20 md:pt-24 max-w-5xl mx-auto px-4 pb-8 md:pb-10 w-full">
          <div className="text-center py-16 max-w-sm mx-auto">
            <CheckCircle2 size={48} className="mx-auto mb-4" style={{ color: panelUrlGoogle ? '#16a34a' : ACCENT }} />
            {panelUrlGoogle ? (
              <>
                <h1 className="text-2xl font-black mb-3">¡Registro verificado!</h1>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Tu correo <strong>{form.email}</strong> quedó verificado con Google al instante.{' '}
                  {enviadoConAval
                    ? 'Gracias a tu aval, tu perfil ya está activo y publicado.'
                    : 'Tu perfil ya ingresó a la Mesa de Curadores del Gremio INK y puedes ir completando tu panel desde ya.'}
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
                <p className="text-gray-500 text-sm leading-relaxed">
                  Falta un paso para que tu perfil quede activo en el buscador.
                </p>
                <ol className="text-left text-gray-600 text-sm leading-relaxed mt-5 space-y-2.5 list-decimal list-inside">
                  <li>Revisa la bandeja de <strong>{form.email}</strong> (y la de spam/promociones, por si acaso).</li>
                  <li>Abre el correo de &ldquo;Tattoo Artist Colombia&rdquo; y haz clic en el link de confirmación.</li>
                  {enviadoConAval ? (
                    <li>Listo — gracias a tu aval, tu perfil se activa y publica de inmediato al confirmar.</li>
                  ) : (
                    <li>Tu perfil entra a la <strong>Mesa de Curadores del Gremio INK</strong>. Apenas reciba los 2 votos de aprobación quedará público y te avisaremos por correo.</li>
                  )}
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
        <>
          {/* Hero fusionado con el navbar (2026-08-05, mismo tratamiento
              que ArtistasColombiaPage.jsx: "transforma tambien el hero de
              unete al buscador" — antes esta card vivía adentro del
              contenedor max-w-5xl con pt-20/24, dejando un hueco blanco
              entre el navbar y una card chica flotante. Ahora es su
              propia sección a todo el ancho, pegada al navbar, sin
              esquinas redondeadas arriba. */}
          <section className="relative pt-16 md:pt-20 pb-6 md:pb-8 px-4 md:px-6 bg-gray-300 border-b border-gray-300 text-center">
            <h1 className="text-xl sm:text-3xl md:text-4xl font-black leading-tight whitespace-nowrap pt-5 md:pt-7">
              Únete al{' '}
              <span className="inline-block px-2 sm:px-3 py-0.5 rounded-lg text-white bg-gray-600">
                buscador
              </span>
            </h1>
            <p className="text-gray-700 text-sm md:text-base leading-relaxed max-w-xl mx-auto mt-2">
              Sigue haciendo tus anuncios en Instagram y Facebook, pero <strong>deja de perder clientes mientras tatúas</strong>. Pon tu enlace de{' '}
              <span className="inline-block px-1.5 py-0.5 rounded-md text-white font-black bg-gray-700">INK</span> en tu bio y pauta para recibir citas con horario y anticipo asegurado.
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 max-w-xl mx-auto">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/80 border border-gray-400/40 px-2.5 py-1 text-[10.5px] font-bold text-gray-800">
                ⚡ Cierre automático 24/7
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/80 border border-gray-400/40 px-2.5 py-1 text-[10.5px] font-bold text-gray-800">
                💬 Avisos por WhatsApp oficial
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/80 border border-gray-400/40 px-2.5 py-1 text-[10.5px] font-bold text-gray-800">
                🎨 Venta de diseños y flashes
              </span>
            </div>

            {/* "¿Ya tienes perfil?" — Jose (2026-08-05): "no lo dejes por
                haya abajo [footer]... esquina inferior derecha del hero...
                pero por fuera... como un boton, no solo texto cliqueable".
                Se ancla a la esquina del <section> (que ya es `relative`,
                sin overflow-hidden para que SÍ pueda asomarse fuera de la
                card gris) con -bottom para que quede a caballo entre el
                hero y el contenido de abajo, en vez de vivir adentro. */}
            <Link
              to="/tattoo-artist-colombia/mi-perfil"
              className="absolute -bottom-4 right-4 md:right-6 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-gray-300 shadow-md text-gray-700 text-[11px] font-bold hover:border-gray-500 transition-colors"
            >
              ¿Ya tienes perfil? Edítalo
            </Link>
          </section>

          <div className="flex-1 max-w-5xl mx-auto px-4 pt-8 pb-8 md:pb-10 w-full">
            {!pasoFormulario ? (
              <GoogleRegistroGate
                titulo="Crea tu perfil de artista"
                subtitulo="Verifica tu correo con Google en un toque para continuar al formulario."
                accentColor={ACCENT}
                onGoogleSuccess={({ email, nombre, google_credential }) => {
                  setForm((f) => ({
                    ...f,
                    email: email || f.email,
                    nombre: f.nombre || nombre || '',
                    google_credential: google_credential || '',
                  }))
                  setPasoFormulario(true)
                }}
                onManualContinue={() => setPasoFormulario(true)}
              />
            ) : (
              <>
            {/* inputs de archivo ocultos, uno por slot — se disparan desde
                los botones de cámara dentro de la vista previa */}
            {SLOTS.map(({ key }) => (
              <input
                key={key}
                type="file"
                accept="image/*"
                ref={(el) => { fileInputs.current[key] = el }}
                style={{ display: 'none' }}
                onChange={(e) => subirFoto(key, e.target.files?.[0])}
              />
            ))}

            <div className="grid md:grid-cols-2 gap-8 items-start">

              {/* VISTA PREVIA EN VIVO — mismo diseño editorial Bento + mosaico 1+2
                  de la landing real (ArtistaLandingPage.jsx), se actualiza al instante
                  con cada campo y cada foto que se sube. */}
              <div className="order-2 md:order-1 md:sticky md:top-28">
                <p className={labelClass}>Así se verá tu perfil</p>
                <div className="rounded-2xl border border-gray-200 overflow-hidden shadow-sm bg-white p-3 sm:p-4 space-y-3">
                  {/* HERO EDITORIAL BENTO EN MINIATURA */}
                  <div className="grid grid-cols-12 gap-2.5 items-stretch">
                    <div className="col-span-6 flex flex-col gap-2 min-w-0">
                      <div className="flex justify-center pt-0.5">
                        <div className="relative">
                          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-white bg-gray-100 shadow-md ring-1 ring-gray-200/80 overflow-hidden">
                            {form.foto_url ? (
                              <img src={form.foto_url} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-300 text-xl font-black">
                                {form.nombre?.[0]?.toUpperCase() || '?'}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => elegirFoto('foto_url')}
                            aria-label="Subir foto de perfil"
                            className="absolute -bottom-0.5 -right-0.5 flex items-center justify-center w-6 h-6 rounded-full text-white shadow-md bg-zinc-800 hover:bg-black"
                          >
                            {subiendo === 'foto_url' ? <LoaderCircle size={11} className="animate-spin" /> : <Camera size={11} />}
                          </button>
                        </div>
                      </div>

                      <div className="flex-1 bg-zinc-50 border border-zinc-200/90 rounded-xl p-2.5 flex flex-col justify-center gap-1 min-w-0 overflow-hidden">
                        <p className="font-black text-xs sm:text-sm text-zinc-900 leading-tight truncate">{form.nombre || 'Tu nombre'}</p>
                        <span className="flex items-start gap-1 text-zinc-600 text-[10px] font-medium">
                          <MapPin size={10} className="flex-shrink-0 mt-0.5 text-zinc-400" />
                          <span className="leading-snug break-words">
                            {form.municipio ? `${form.municipio}${form.departamento ? ', ' + form.departamento : ''}` : 'Municipio'}
                          </span>
                        </span>
                        {form.estilo && (
                          <span className="flex items-start gap-1 text-zinc-600 text-[10px] font-medium">
                            <Palette size={10} className="flex-shrink-0 mt-0.5 text-zinc-400" />
                            <span className="leading-snug break-words">{form.estilo}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="col-span-6 relative min-h-[168px] rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200/90">
                      {form.foto_url_2 ? (
                        <img src={form.foto_url_2} alt="" className="absolute inset-0 w-full h-full object-cover" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-zinc-300 text-[11px] font-semibold">
                          Portada
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => elegirFoto('foto_url_2')}
                        className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/65 text-white text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur-sm hover:bg-black/85 transition-colors"
                      >
                        {subiendo === 'foto_url_2' ? <LoaderCircle size={11} className="animate-spin" /> : <Camera size={11} />}
                        Portada
                      </button>
                    </div>
                  </div>

                  {form.bio && (
                    <div className="relative pt-2">
                      <div className="bg-gray-100 border border-gray-200 rounded-xl rounded-tl-sm px-3 py-2.5 pt-3">
                        <p className="text-gray-700 text-xs leading-relaxed line-clamp-3">{form.bio}</p>
                      </div>
                      <span className="absolute top-0 left-3 px-2 py-0.5 rounded-full bg-white border border-gray-300 shadow-xs text-[9px] font-bold text-gray-600">
                        Sobre mí
                      </span>
                    </div>
                  )}

                  {/* Redes sociales en miniatura */}
                  <div className="flex items-center gap-2 pt-1">
                    {form.whatsapp && (
                      <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-600 text-white text-[10px] font-bold">
                        <FaWhatsapp size={11} /> WhatsApp
                      </div>
                    )}
                    <div className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-semibold ${form.instagram ? 'border-zinc-300 text-zinc-700 bg-white' : 'border-zinc-100 text-zinc-300 bg-zinc-50'}`}>
                      <FaInstagram size={11} /> Instagram
                    </div>
                    <div className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-semibold ${form.facebook ? 'border-zinc-300 text-zinc-700 bg-white' : 'border-zinc-100 text-zinc-300 bg-zinc-50'}`}>
                      <FaFacebook size={11} /> Facebook
                    </div>
                  </div>

                  {/* Mosaico editorial 1+2 — igual que ArtistaLandingPage.jsx */}
                  <div className="grid grid-cols-12 gap-2 pt-1">
                    {(() => {
                      const slot0 = SLOTS[2]
                      return (
                        <button
                          type="button"
                          onClick={() => elegirFoto(slot0.key)}
                          className="col-span-7 relative aspect-[4/5] rounded-xl bg-gray-50 border border-gray-200 overflow-hidden group"
                        >
                          {form[slot0.key] ? (
                            <img src={form[slot0.key]} alt={slot0.label} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-gray-300 group-hover:text-gray-400 transition-colors">
                              {subiendo === slot0.key ? <LoaderCircle size={16} className="animate-spin" /> : <Camera size={16} />}
                              <span className="text-[10px] font-bold">{slot0.label}</span>
                            </div>
                          )}
                        </button>
                      )
                    })()}
                    <div className="col-span-5 grid grid-rows-2 gap-2">
                      {SLOTS.slice(3).map(({ key, label }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => elegirFoto(key)}
                          className="relative rounded-xl bg-gray-50 border border-gray-200 overflow-hidden group h-full"
                        >
                          {form[key] ? (
                            <img src={form[key]} alt={label} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-gray-300 group-hover:text-gray-400 transition-colors">
                              {subiendo === key ? <LoaderCircle size={14} className="animate-spin" /> : <Camera size={14} />}
                              <span className="text-[9.5px] font-bold">{label}</span>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {form.no_tatua && (
                    <div className="pt-2 border-t border-gray-100">
                      <p className="text-gray-400 text-[10px] font-bold mb-0.5">No tatúa</p>
                      <p className="text-gray-600 text-xs leading-relaxed">{form.no_tatua}</p>
                    </div>
                  )}
                </div>
                <p className="text-gray-500 text-[11px] mt-2 text-center font-medium">
                  Sube tu foto de perfil, portada y <strong>mínimo 3 fotos reales de tus trabajos</strong> (Trabajo 1, 2 y 3 son obligatorios para la validación del gremio).
                </p>
              </div>

              {/* FORMULARIO — jerarquía en tarjetas (2026-09-17, Jose:
                  "organiza todos los formularios del ecosistema, para que
                  tengan esa estructura y sea súper claro de entender") —
                  mismo patrón (cardClass/cardTitleClass) ya usado en
                  EstudioProveedorSupplyRegistroPage.jsx y
                  EstudioTiendaRegistroPage.jsx: "Datos del artista" agrupa
                  lo propio del perfil (ubicación, estilo, bio), "Contacto y
                  redes" agrupa WhatsApp/correo/Instagram/Facebook — antes
                  todo vivía suelto en una sola columna sin separación
                  visual entre temas. La vista previa en vivo de la
                  izquierda no cambia. */}
              <form id="registro-form" onSubmit={enviar} className="order-1 md:order-2">
                <GoogleVerificadoPill email={form.google_credential ? form.email : ''} />
                {/* CARD 0 — Nivel y Aval del Gremio */}
                <div className={`${cardClass} mb-5`}>
                  <h2 className={cardTitleClass}>Tipo de perfil y aval del gremio</h2>

                  {invitacion && (
                    <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center gap-2 text-emerald-800 text-xs font-semibold">
                      <CheckCircle2 size={15} className="flex-shrink-0" />
                      <span>Llegas invitado por un estudio verificado — ingreso prioritario activado.</span>
                    </div>
                  )}

                  <label className={labelClass}>¿Cómo te registras? *</label>
                  <div className="grid grid-cols-2 gap-2.5 mb-4">
                    {[
                      {
                        value: 'profesional',
                        title: 'Tatuador profesional',
                        desc: 'Registro rápido sin cuestionario. Tu portafolio e Instagram hablan por ti.',
                      },
                      {
                        value: 'aprendiz',
                        title: 'Aprendiz en formación',
                        desc: 'Etiqueta honesta de Aprendiz + 5 preguntas básicas de bioseguridad (o aval).',
                      },
                    ].map((opt) => {
                      const active = form.nivel_experiencia === opt.value
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, nivel_experiencia: opt.value }))}
                          className={`text-left p-3 rounded-xl border-2 transition-all cursor-pointer ${
                            active
                              ? 'border-zinc-900 bg-white shadow-xs'
                              : 'border-gray-200 bg-white/60 hover:border-gray-400'
                          }`}
                        >
                          <p className="text-xs font-black text-gray-900">{opt.title}</p>
                          <p className="text-[10.5px] text-gray-500 leading-snug mt-1">{opt.desc}</p>
                        </button>
                      )
                    })}
                  </div>

                  {!invitacion && (
                    <div>
                      <label className={labelClass}>¿Te avala un artista o estudio? Código de aval (opcional)</label>
                      <input
                        className={`${inputClass} font-mono tracking-wider`}
                        value={form.codigo_aval}
                        onChange={(e) => setForm((f) => ({ ...f, codigo_aval: e.target.value.toUpperCase() }))}
                        placeholder="Ej: INK-7X4K"
                        maxLength={16}
                      />
                      {validandoAval && (
                        <p className="text-[11px] text-gray-500 mt-1.5">Verificando código de aval…</p>
                      )}
                      {!validandoAval && form.codigo_aval.trim().length >= 4 && avalInfo && (
                        avalInfo.valido ? (
                          <p className="text-[11px] text-emerald-700 font-semibold mt-1.5 flex items-center gap-1.5">
                            <CheckCircle2 size={13} /> Avalado por {avalInfo.padrino_nombre} — ingreso prioritario activado.
                          </p>
                        ) : (
                          <p className="text-[11px] text-red-600 font-semibold mt-1.5 flex items-center gap-1.5">
                            <AlertCircle size={13} /> Código no válido o ya utilizado.
                          </p>
                        )
                      )}
                      {!form.codigo_aval.trim() && (
                        <p className="text-gray-400 text-[10px] mt-1">
                          Si no tienes código, tu perfil pasa a validación de la Mesa de Curadores del Gremio INK (2 votos).
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* CARD 1 — Datos del artista */}
                <div className={cardClass}>
                  <h2 className={cardTitleClass}>Datos del artista</h2>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-4">
                    <div className="col-span-2">
                      <label className={labelClass}>Nombre *</label>
                      <input required className={inputClass} value={form.nombre} onChange={set('nombre')} placeholder="Tu nombre o el de tu estudio" />
                    </div>

                    <div>
                      <label className={labelClass}>Departamento *</label>
                      <ComboboxBuscable
                        value={form.departamento}
                        onChange={setDepartamento}
                        options={DEPARTAMENTOS}
                        placeholder="Escribe para buscar..."
                        inputClassName={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Municipio *</label>
                      <ComboboxBuscable
                        value={form.municipio}
                        onChange={setMunicipio}
                        options={municipiosDisponibles}
                        disabled={!form.departamento}
                        placeholder={form.departamento ? 'Escribe para buscar...' : 'Elige antes el departamento'}
                        inputClassName={inputClass}
                      />
                    </div>

                    {/* Ubicación exacta opcional (2026-08-05): "municipio" no
                        alcanza para saber quién está más cerca dentro de una
                        ciudad grande — esto le da al buscador tu punto real
                        en vez de solo el centro de tu municipio. No es
                        obligatorio, el registro funciona igual sin esto. */}
                    <div className="col-span-2">
                      <button
                        type="button"
                        onClick={usarMiUbicacion}
                        disabled={ubicando}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-bold transition-all duration-200 disabled:opacity-60"
                        style={form.lat ? { borderColor: '#16a34a', color: '#16a34a' } : { borderColor: '#4B5563', color: '#4B5563' }}
                      >
                        {ubicando
                          ? <LoaderCircle size={14} className="animate-spin" />
                          : form.lat ? <Check size={14} /> : <Navigation size={14} />}
                        {ubicando ? 'Ubicando...' : form.lat ? 'Ubicación agregada' : 'Ubicación exacta'}
                      </button>
                      <p className="text-gray-400 text-[10px] mt-1.5 text-center leading-relaxed">
                        Actívala estando físicamente en el punto exacto que quieres mostrar.
                      </p>
                      {ubicacionError && <p className="text-gray-400 text-[10px] mt-1 text-center">{ubicacionError}</p>}
                    </div>

                    <div className="col-span-2">
                      <label className={labelClass}>Estilo principal</label>
                      <SelectLimpio
                        value={form.estilo}
                        onChange={(v) => setForm((f) => ({ ...f, estilo: v }))}
                        options={ESTILOS_TATUAJE_OPCIONES}
                        placeholder="Selecciona tu estilo principal..."
                        className={inputClass}
                      />
                    </div>

                    <div className="col-span-2">
                      <label className={labelClass}>Bio</label>
                      <textarea rows={3} className={inputClass} value={form.bio} onChange={set('bio')} placeholder="Cuenta tus técnicas, estilos y materiales — esto es lo primero que leen quienes ya te están considerando" />
                    </div>

                    <div className="col-span-2">
                      <label className={labelClass}>No tatúas (opcional)</label>
                      <input className={inputClass} value={form.no_tatua} onChange={set('no_tatua')} placeholder="Ej: rostro, manos, zonas genitales" />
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
                      {/* Correo (2026-08-05) — es el filtro anti-spam ahora
                          que el registro ya no pasa por revisión manual: el
                          perfil nace oculto hasta que se confirma este
                          correo, momento en el que se activa solo. */}
                      <label className={labelClass}>Correo *</label>
                      <input required type="email" className={inputClass} value={form.email} onChange={set('email')} placeholder="tucorreo@ejemplo.com" />
                      <p className="text-gray-400 text-[10px] mt-1">Te mandamos un link para confirmar tu perfil — sin esto no queda activo.</p>
                    </div>

                    <div>
                      <label className={labelClass}>Instagram {!form.facebook.trim() && '*'}</label>
                      <input className={inputClass} value={form.instagram} onChange={set('instagram')} placeholder="https://instagram.com/..." />
                    </div>

                    <div>
                      <label className={labelClass}>Facebook {!form.instagram.trim() && '*'}</label>
                      <input className={inputClass} value={form.facebook} onChange={set('facebook')} placeholder="https://facebook.com/..." />
                      <p className="text-gray-400 text-[10px] mt-1">Necesitamos al menos una de las dos — es donde la gente ve que de verdad tatúas.</p>
                    </div>
                  </div>
                </div>

                {/* CARD 3 — Bioseguridad (certificado opcional + test solo para aprendiz sin aval) */}
                <div className={`${cardClass} mt-5`}>
                  <h2 className={cardTitleClass}>Bioseguridad y respaldo</h2>

                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3 bg-white border border-gray-200 rounded-xl p-3.5">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                          <ShieldCheck size={14} className="text-emerald-600 flex-shrink-0" />
                          Certificado de bioseguridad (opcional)
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">
                          Si tienes curso de bioseguridad vigente (SENA u otra entidad), súbelo para optar al sello <strong>Bioseguridad Verificada</strong>.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => fileInputs.current.certificado_bioseguridad_url?.click()}
                        disabled={subiendo === 'certificado_bioseguridad_url'}
                        className="px-3 py-2 rounded-lg border border-gray-300 bg-gray-50 hover:border-gray-600 text-xs font-bold text-gray-800 flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
                      >
                        {subiendo === 'certificado_bioseguridad_url' ? (
                          <LoaderCircle size={13} className="animate-spin" />
                        ) : form.certificado_bioseguridad_url ? (
                          <Check size={13} className="text-emerald-600" />
                        ) : (
                          <Upload size={13} />
                        )}
                        {form.certificado_bioseguridad_url ? 'Subido' : 'Subir foto'}
                      </button>
                    </div>

                    {requiereTestBio && (
                      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-4">
                        <div className="border-b border-gray-100 pb-2.5">
                          <p className="text-xs font-black text-gray-900 flex items-center gap-1.5">
                            <Award size={14} style={{ color: ACCENT }} />
                            Verificación básica de bioseguridad (Aprendiz sin aval)
                          </p>
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            Responde estas 5 preguntas rápidas para demostrar que manejas las bases sanitarias del oficio.
                          </p>
                        </div>

                        {PREGUNTAS_BIOSEGURIDAD.map((q, idx) => (
                          <div key={q.id} className="space-y-1.5">
                            <p className="text-xs font-bold text-gray-800">
                              {idx + 1}. {q.pregunta}
                            </p>
                            <div className="space-y-1.5">
                              {q.opciones.map((op, opIdx) => {
                                const selected = respuestasBio[q.id] === opIdx
                                return (
                                  <button
                                    key={opIdx}
                                    type="button"
                                    onClick={() => setRespuestasBio((r) => ({ ...r, [q.id]: opIdx }))}
                                    className={`w-full text-left px-3 py-2 rounded-lg border text-[11.5px] leading-snug transition-all cursor-pointer ${
                                      selected
                                        ? 'border-zinc-900 bg-zinc-900 text-white font-semibold'
                                        : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-400'
                                    }`}
                                  >
                                    {op}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        ))}

                        {respondioTodasBio && (
                          testBioAprobado ? (
                            <p className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-center gap-1.5">
                              <CheckCircle2 size={14} /> ¡Perfecto! 5/5 respuestas correctas de bioseguridad.
                            </p>
                          ) : (
                            <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5 space-y-1">
                              <p className="font-bold">Tienes {puntajeBio}/5 correctas. Revisa las respuestas antes de enviar.</p>
                              <p className="text-[11px]">
                                Si necesitas repasar bioseguridad, puedes consultar los{' '}
                                <Link to="/supply/aprende/recursos" className="underline font-bold">
                                  recursos gratuitos de Supply
                                </Link>.
                              </p>
                            </div>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Honeypot — invisible para una persona real, sin tabIndex
                    ni autocompletar, así que no interfiere con el llenado
                    normal del formulario. */}
                <input
                  type="text"
                  value={form.sitio_web}
                  onChange={set('sitio_web')}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0 }}
                />
              </form>
            </div>

            {/* Botón de enviar — de último en toda la página (2026-08-05,
                Jose: debe quedar después de subir las fotos, no antes).
                Vive fuera del <form> (que sigue arriba, en su columna) y
                lo referencia por id para poder ubicarse como el último
                elemento de la sección sin mover la vista previa/columnas. */}
            <div className="mt-6 max-w-md mx-auto md:mx-0 md:ml-auto">
              {/* Verificación anti-bot (2026-08-06) — un solo campo, sin
                  cuentas de terceros. Los números se ven grandes/simples
                  a propósito, no es una prueba difícil, solo un filtro
                  contra scripts genéricos. */}
              <div className="mb-4">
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
              {error && <p className="text-sm mb-3 text-center md:text-right" style={{ color: ACCENT }}>{error}</p>}
              <button
                type="submit"
                form="registro-form"
                disabled={enviando}
                className="w-full py-3.5 text-white font-black rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-sm"
                style={{ backgroundColor: ACCENT }}
              >
                {enviando ? 'Enviando...' : 'Enviar registro'}
              </button>
            </div>
              </>
            )}
          </div>
        </>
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
