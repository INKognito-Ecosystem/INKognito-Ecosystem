import { useEffect, useRef, useState } from 'react'
import { Link, useLoaderData, useSearchParams } from 'react-router'
import { FaFacebook, FaInstagram, FaWhatsapp } from 'react-icons/fa'
import { MapPin, Palette, Search, X, ChevronLeft, ChevronRight, ShoppingBag, Image as ImageIcon, LoaderCircle, Building2, Award, ClipboardList, Share2, MessageSquareText, ArrowLeft, CalendarCheck } from 'lucide-react'
import NavbarArtistas from './NavbarArtistas'
import FavoritoButton from './FavoritoButton'
import AvatarLightbox from './AvatarLightbox'
import SalidaExternaModal from '../SalidaExternaModal'
import ContarIdeaModal from './ContarIdeaModal'
import ReportarContenidoButton from '../common/ReportarContenidoButton'
import MapaUbicacion from '../common/MapaUbicacion'
import { municipioDesdeNombreIP } from '../../data/colombiaGeo'
import { resolverEstilosDeTexto } from '../../data/estilosTatuaje'
import { idDesdeParam, artistaUrl } from './artistaSlug'
import { DISPONIBILIDAD_COLOR, DISPONIBILIDAD_TEXTO } from './disponibilidad'
import { urlGoogleMaps } from './mapaUrl'
import { safeHttpUrl } from '../../utils/safeUrl'
import { cloudinaryFill, cloudinaryLimit } from '../../lib/cloudinary'
import { MESES_CALENDARIO, _pad2, fechaISO, celdasDelMes } from './calendarioUtil'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#B3202F'
const BTN = '#374151'
const MP_BLUE = '#3483FA'
const MP_LOGO_URL = 'https://http2.mlstatic.com/frontend-assets/mp-web-navigation/ui-navigation/5.21.0/mercadopago/logo__large@2x.png'

const conMarcaDeAgua = (url) => {
  if (!url || !url.includes('/upload/')) return url
  const marca = 'l_text:Arial_50_bold:INKognito,co_white,o_30,a_-30,g_center'
  return url.replace('/upload/', `/upload/${marca}/`)
}

const formatearValorSesion = (texto) => {
  if (!texto) return texto
  const limpio = texto.trim()
  if (!/^\d+$/.test(limpio)) return texto
  return `$${Number(limpio).toLocaleString('es-CO')}`
}

const formatearHora12 = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number)
  const ampm = h < 12 ? 'AM' : 'PM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${_pad2(m)} ${ampm}`
}

export async function loader({ params, request }) {
  let ciudadDetectada = null
  try {
    const ipCity = request.headers.get('x-vercel-ip-city')
    if (ipCity) ciudadDetectada = municipioDesdeNombreIP(decodeURIComponent(ipCity))
  } catch {
    ciudadDetectada = null
  }
  // La URL ahora es "nombre-id" (ej. /artista/jhumaneztattoo-11, ver
  // artistaSlug.js) — el nombre es cosmético, el id al final sigue siendo
  // lo único que se usa para buscarlo. Un link viejo sin nombre
  // ("/artista/11") sigue funcionando igual.
  const id = idDesdeParam(params.id)
  try {
    const res = await fetch(`${PANEL_URL}/api/artistas/${id}`)
    if (!res.ok) return { artista: null, ciudadDetectada }
    return { artista: await res.json(), ciudadDetectada }
  } catch {
    return { artista: null, ciudadDetectada }
  }
}

export function meta({ data }) {
  const artista = data?.artista
  if (!artista) return [{ title: 'Artista no encontrado | Tattoo Artist Colombia' }]
  const title = `${artista.nombre} — Tatuador en ${artista.municipio} | Tattoo Artist Colombia`
  const description = artista.bio || `${artista.nombre}, tatuador en ${artista.municipio}${artista.departamento ? ', ' + artista.departamento : ''}. Portafolio y contacto directo por WhatsApp.`
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    ...((artista.foto_url_2 || artista.foto_url) ? [{ property: 'og:image', content: artista.foto_url_2 || artista.foto_url }] : []),
  ]
}

export default function ArtistaLandingPage() {
  const { artista, ciudadDetectada } = useLoaderData()
  const [lightbox, setLightbox] = useState(null)
  const [avatarOpen, setAvatarOpen] = useState(false)
  const [salidaExterna, setSalidaExterna] = useState(null)
  const [searchParams] = useSearchParams()
  const esVistaPrevia = searchParams.get('preview') === '1'
  const touchStartX = useRef(null)
  const [shareMsg, setShareMsg] = useState(null)
  const handleShare = async () => {
    const url = `${window.location.origin}/artista/${artista.id}`
    if (navigator.share) {
      try { await navigator.share({ title: artista.nombre, url }) } catch {}
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareMsg('Link copiado')
      setTimeout(() => setShareMsg(null), 2000)
    } catch {}
  }
  const [disenoComprando, setDisenoComprando] = useState(null)
  const [disenosExpandidos, setDisenosExpandidos] = useState({})
  const [bioExpandida, setBioExpandida] = useState(false)
  const bioRef = useRef(null)
  const [bioDesborda, setBioDesborda] = useState(false)
  useEffect(() => {
    if (bioRef.current) {
      setBioDesborda(bioRef.current.scrollHeight > bioRef.current.clientHeight + 1)
    }
  }, [artista.bio])
  const [avisoRed, setAvisoRed] = useState(null)
  const mostrarAvisoRed = (red) => {
    setAvisoRed(red)
    setTimeout(() => setAvisoRed(null), 3500)
  }

  const [disenosImgIdx, setDisenosImgIdx] = useState({})
  const [disenoLightboxId, setDisenoLightboxId] = useState(null)
  const [modalImgIdx, setModalImgIdx] = useState(0)
  const [compradorEmail, setCompradorEmail] = useState('')
  const [comprando, setComprando] = useState(false)
  const [errorCompra, setErrorCompra] = useState(null)

  const [reservando, setReservando] = useState(false)
  const [resNombre, setResNombre] = useState('')
  const [resTelefono, setResTelefono] = useState('')
  const [resEmail, setResEmail] = useState('')
  const [resZona, setResZona] = useState('')
  const [resTamano, setResTamano] = useState('')
  const [resEstilo, setResEstilo] = useState('')
  const [resMensaje, setResMensaje] = useState('')
  const [enviandoReserva, setEnviandoReserva] = useState(false)
  const [errorReserva, setErrorReserva] = useState(null)
  const [mostrarTerminos, setMostrarTerminos] = useState(false)

  const [reservaPaso, setReservaPaso] = useState(3)
  const hoyBase = new Date()
  const [reservaMesVisible, setReservaMesVisible] = useState({ year: hoyBase.getFullYear(), month: hoyBase.getMonth() })
  const [dispoMes, setDispoMes] = useState({})
  const [cargandoMes, setCargandoMes] = useState(false)
  const [fechaElegida, setFechaElegida] = useState(null)
  const [ventanaDia, setVentanaDia] = useState(null)
  const [cargandoDia, setCargandoDia] = useState(false)
  const [horaElegida, setHoraElegida] = useState(null)
  const [tooltipAgendarVisible, setTooltipAgendarVisible] = useState(false)
  useEffect(() => {
    try {
      if (!localStorage.getItem('kg_tooltip_agendar_visto')) setTooltipAgendarVisible(true)
    } catch {
      // localStorage puede fallar en navegación privada — sin tooltip, no rompe nada
    }
  }, [])
  const cerrarTooltipAgendar = () => {
    try { localStorage.setItem('kg_tooltip_agendar_visto', '1') } catch {}
    setTooltipAgendarVisible(false)
  }

  const [seccionDisenos, setSeccionDisenos] = useState(() => {
    const d = artista?.disenos || []
    if (d.some((x) => x.tipo !== 'lamina')) return 'tatuar'
    if (d.some((x) => x.tipo === 'lamina')) return 'digital'
    return null
  })
  const tieneReservaDirecta = artista ? (artista.acepta_reserva_directa !== false && Boolean(artista.precio_agendar)) : false
  const tieneConsultaPrevia = Boolean(artista?.acepta_consulta_previa)
  const [tabTarjeta, setTabTarjeta] = useState(() => (!tieneReservaDirecta && tieneConsultaPrevia ? 'consulta' : 'agendar'))
  const [mostrarContarIdea, setMostrarContarIdea] = useState(false)
  const [proyectoAbiertoToken, setProyectoAbiertoToken] = useState(null)

  useEffect(() => {
    if (!artista?.id) return
    try {
      const saved = localStorage.getItem(`kg_proyecto_artista_${artista.id}`)
      if (saved) setProyectoAbiertoToken(saved)
    } catch {}
  }, [artista?.id])

  useEffect(() => {
    const alRestaurar = (e) => { if (e.persisted) { setComprando(false); setEnviandoReserva(false) } }
    window.addEventListener('pageshow', alRestaurar)
    return () => window.removeEventListener('pageshow', alRestaurar)
  }, [])

  if (!artista) return (
    <div className="min-h-screen bg-white flex flex-col">
      <NavbarArtistas ciudadDetectada={ciudadDetectada} />

      {esVistaPrevia && (
        <Link
          to="/tattoo-artist-colombia/mi-perfil"
          className="fixed top-[72px] md:top-[88px] left-4 z-40 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-900/85 text-white text-[10px] font-black uppercase tracking-widest backdrop-blur-md shadow-lg hover:bg-gray-900 transition-colors"
        >
          <ArrowLeft size={12} /> Volver a editar
        </Link>
      )}
      <div className="flex-1 flex items-center justify-center text-gray-400 text-sm pt-20">
        Artista no encontrado
      </div>
    </div>
  )

  const digitos = artista.whatsapp ? artista.whatsapp.replace(/\D/g, '') : ''
  const waNumero = digitos.length === 10 && digitos.startsWith('3') ? `57${digitos}` : digitos
  const waLink = waNumero
    ? `https://wa.me/${waNumero}?text=${encodeURIComponent(`Hola ${artista.nombre}, te encontré en Tattoo Artist Colombia y quiero preguntarte por una cita.`)}`
    : null

  const trackWhatsappClick = () => {
    fetch(`${PANEL_URL}/api/artistas/${artista.id}/click-whatsapp`, { method: 'POST' }).catch(() => {})
  }

  const trabajos = [artista.foto_trabajo_1, artista.foto_trabajo_2, artista.foto_trabajo_3].filter(Boolean)
  const disenos = artista.disenos || []
  const disenosTatuar = disenos.filter((d) => d.tipo !== 'lamina')
  const disenosDigital = disenos.filter((d) => d.tipo === 'lamina')

  const renderGridDisenos = (items) => (
    <div className="flex overflow-x-auto px-4 snap-x snap-mandatory scrollbar-hide">
      {items.map((d) => {
        const imagenes = [d.imagen_url, d.imagen_url_2, d.imagen_url_3].filter(Boolean)
        const idx = disenosImgIdx[d.id] || 0
        return (
        <div key={d.id} className="w-full flex-shrink-0 snap-center">
          <div className="flex items-stretch bg-gray-50 border border-gray-200 rounded-xl overflow-hidden">
            <div className="relative w-2/5 sm:w-1/3 flex-shrink-0 self-start aspect-[4/5] bg-gray-100 overflow-hidden">
              <img
                src={conMarcaDeAgua(imagenes[idx])} alt={d.titulo || 'Diseño'} className="w-full h-full object-cover" loading="lazy"
                draggable={false} onContextMenu={(e) => e.preventDefault()}
              />
              {imagenes.length > 1 && (
                <>
                  <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex gap-1">
                    {imagenes.map((_, i) => (
                      <span key={i} className={`w-1.5 h-1.5 rounded-full ${i === idx ? 'bg-white' : 'bg-white/50'}`} />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setDisenosImgIdx((s) => ({ ...s, [d.id]: (idx - 1 + imagenes.length) % imagenes.length })) }}
                    aria-label="Foto anterior"
                    className="absolute left-0.5 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-1"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setDisenosImgIdx((s) => ({ ...s, [d.id]: (idx + 1) % imagenes.length })) }}
                    aria-label="Foto siguiente"
                    className="absolute right-0.5 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-1"
                  >
                    <ChevronRight size={16} />
                  </button>
                </>
              )}
              <FavoritoButton
                tipo="disenos"
                item={{
                  id: d.id,
                  titulo: d.titulo || 'Diseño',
                  tipo: d.tipo === 'lamina' ? 'lamina' : 'tatuaje',
                  precio: d.precio,
                  imagen: imagenes[0] || null,
                  artistaNombre: artista.nombre,
                  artistaUrl: artistaUrl(artista),
                }}
                size={12}
                className="absolute top-1.5 left-1.5 z-10 w-6 h-6"
              />
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setDisenoLightboxId(d.id) }}
                aria-label="Ver en grande"
                className="absolute top-1.5 right-1.5 flex items-center justify-center w-6 h-6 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
              >
                <Search size={12} />
              </button>
            </div>
            <div className="flex-1 min-w-0 pt-3 pb-4 px-4 flex flex-col justify-start">
              <p className="font-black text-sm leading-tight">{d.titulo || 'Diseño'}</p>
              {d.descripcion && (
                <>
                  <p className={`text-gray-500 text-xs leading-relaxed mt-1.5 ${disenosExpandidos[d.id] ? 'max-h-24 overflow-y-auto pr-1' : 'line-clamp-3'}`}>
                    {d.descripcion}
                  </p>
                  {d.descripcion.length > 100 && (
                    <button
                      type="button"
                      onClick={() => setDisenosExpandidos((s) => ({ ...s, [d.id]: !s[d.id] }))}
                      className="text-[10px] font-black uppercase tracking-wide mt-1 self-start text-gray-700 hover:opacity-70 transition-opacity"
                    >
                      {disenosExpandidos[d.id] ? 'Ver menos' : 'Ver más'}
                    </button>
                  )}
                </>
              )}
              <button
                type="button"
                onClick={() => { setDisenoComprando(d); setErrorCompra(null); setModalImgIdx(0) }}
                className="mt-auto self-end flex items-center gap-1.5 text-white text-xs font-black px-3.5 py-2.5 rounded-full hover:opacity-90 transition-opacity"
                style={{ backgroundColor: MP_BLUE }}
              >
                <ShoppingBag size={13} />
                ${Number(d.precio).toLocaleString('es-CO')}
              </button>
            </div>
          </div>
        </div>
        )
      })}
    </div>
  )

  const comprarDiseno = async (e) => {
    e.preventDefault()
    if (!disenoComprando) return
    setComprando(true)
    setErrorCompra(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/disenos-comprar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ diseno_id: disenoComprando.id, comprador_email: compradorEmail }),
      })
      const data = await res.json()
      if (!res.ok || !data.init_point) throw new Error(data.error || '')
      window.location.href = data.init_point
    } catch (err) {
      setErrorCompra(err.message || 'No pudimos iniciar el pago — intenta de nuevo.')
      setComprando(false)
    }
  }

  const hacerReserva = async (e) => {
    e.preventDefault()
    setEnviandoReserva(true)
    setErrorReserva(null)
    try {
      const detallesBrief = [
        resZona ? `Zona: ${resZona}` : null,
        resTamano ? `Tamaño: ${resTamano}` : null,
        resEstilo ? `Estilo: ${resEstilo}` : null,
      ].filter(Boolean)
      const mensajeFinal = [
        detallesBrief.length ? `[${detallesBrief.join(' · ')}]` : null,
        resMensaje.trim() || null,
      ].filter(Boolean).join('\n')

      const res = await fetch(`${PANEL_URL}/api/artistas-reservar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artista_id: artista.id, cliente_nombre: resNombre, cliente_telefono: resTelefono,
          cliente_email: resEmail, mensaje: mensajeFinal,
          ...(artista.tiene_horario ? { fecha_slot: fechaElegida, hora_inicio_slot: horaElegida } : {}),
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.init_point) throw new Error(data.error || '')
      window.location.href = data.init_point
    } catch (err) {
      setErrorReserva(err.message || 'No pudimos iniciar el pago — intenta de nuevo.')
      setEnviandoReserva(false)
    }
  }

  const abrirReserva = () => {
    const hoy = new Date()
    setReservaMesVisible({ year: hoy.getFullYear(), month: hoy.getMonth() })
    setFechaElegida(null)
    setHoraElegida(null)
    setVentanaDia(null)
    setReservaPaso(artista.tiene_horario ? 1 : 3)
    setReservando(true)
  }

  useEffect(() => {
    if (!reservando || !artista.tiene_horario || reservaPaso !== 1) return
    const { year, month } = reservaMesVisible
    const desde = fechaISO(new Date(year, month, 1))
    const hasta = fechaISO(new Date(year, month + 1, 0))
    setCargandoMes(true)
    fetch(`${PANEL_URL}/api/artistas-disponibilidad-mes?artista_id=${artista.id}&desde=${desde}&hasta=${hasta}`)
      .then(r => r.ok ? r.json() : {})
      .then(setDispoMes)
      .catch(() => setDispoMes({}))
      .finally(() => setCargandoMes(false))
  }, [reservando, reservaPaso, reservaMesVisible, artista.id, artista.tiene_horario])

  const cambiarMes = (delta) => {
    setReservaMesVisible(({ year, month }) => {
      const d = new Date(year, month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })
  }

  const elegirDia = (iso) => {
    if (dispoMes[iso] !== 'disponible') return
    setFechaElegida(iso)
    setHoraElegida(null)
    setVentanaDia(null)
    setCargandoDia(true)
    setReservaPaso(2)
    fetch(`${PANEL_URL}/api/artistas-disponibilidad-dia?artista_id=${artista.id}&fecha=${iso}`)
      .then(r => r.ok ? r.json() : { disponible: false })
      .then(data => {
        setVentanaDia(data)
        if (data.disponible) setHoraElegida(data.hora_inicio)
      })
      .catch(() => setVentanaDia({ disponible: false }))
      .finally(() => setCargandoDia(false))
  }

  const horaEnBloqueoParcial = !!ventanaDia?.bloqueosParciales?.some(
    (b) => horaElegida >= b.hora_inicio && horaElegida < b.hora_fin
  )
  const confirmarHora = () => {
    if (!horaElegida || horaEnBloqueoParcial) return
    setReservaPaso(3)
  }

  const irA = (delta) => setLightbox(i => (i + delta + trabajos.length) % trabajos.length)
  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
  const onTouchEnd = (e) => {
    if (touchStartX.current == null) return
    const delta = e.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(delta) < 40) return
    irA(delta < 0 ? 1 : -1)
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <NavbarArtistas ciudadDetectada={ciudadDetectada} />

      {esVistaPrevia && (
        <Link
          to="/tattoo-artist-colombia/mi-perfil"
          className="fixed top-[72px] md:top-[88px] left-4 z-40 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-900/85 text-white text-[10px] font-black uppercase tracking-widest backdrop-blur-md shadow-lg hover:bg-gray-900 transition-colors"
        >
          <ArrowLeft size={12} /> Volver a editar
        </Link>
      )}

      <div className="flex-1 pt-16 md:pt-20">

        {shareMsg && (
          <div className="fixed top-16 inset-x-0 z-50 flex justify-center px-4">
            <p className="bg-gray-900 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg">{shareMsg}</p>
          </div>
        )}

        <div className="max-w-3xl mx-auto px-4 pt-4 sm:pt-6">

          {/* HERO EDITORIAL / PORTAFOLIO PERSONAL (grilla Bento 2 columnas):
              Izquierda = foto circular de perfil arriba + tarjeta de información abajo.
              Derecha = portada vertical a altura completa alineada al píxel con la izquierda. */}
          <div className="grid grid-cols-12 gap-3 sm:gap-5 items-stretch">
            {/* COLUMNA IZQUIERDA: PERFIL CIRCULAR + INFO */}
            <div className="col-span-6 sm:col-span-5 flex flex-col gap-3 min-w-0">
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => artista.foto_url && setAvatarOpen(true)}
                  aria-label={artista.foto_url ? `Ver foto de ${artista.nombre}` : undefined}
                  className={`w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 rounded-full border-4 border-white bg-gray-100 shadow-md ring-1 ring-gray-200/80 overflow-hidden flex-shrink-0 ${artista.foto_url ? 'cursor-pointer active:scale-95 transition-transform' : 'cursor-default'}`}
                >
                  {artista.foto_url ? (
                    <img src={cloudinaryFill(artista.foto_url, 320, 320)} alt={artista.nombre} className="w-full h-full object-cover" loading="eager" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl font-black">
                      {artista.nombre?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                </button>
              </div>

              <div className="flex-1 bg-zinc-50 border border-zinc-200/90 rounded-2xl p-2.5 sm:p-4 flex flex-col justify-between gap-2.5 min-w-0 overflow-hidden">
                <div className="min-w-0">
                  <h1 className="text-[13px] sm:text-lg md:text-xl font-black leading-tight text-zinc-900 truncate">
                    {artista.nombre}
                  </h1>

                  <div className="mt-2 flex flex-col gap-1.5 text-[11px] sm:text-xs font-medium text-zinc-600">
                    <button
                      type="button"
                      onClick={() => document.getElementById('mapa-artista')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                      className="inline-flex items-start gap-1.5 hover:text-zinc-950 transition-colors min-w-0 text-left cursor-pointer"
                      title="Ver ubicación en el mapa"
                    >
                      <MapPin size={12} className="flex-shrink-0 mt-0.5 text-[#B3202F]" />
                      <span className="leading-snug break-words underline decoration-zinc-300 underline-offset-2">
                        {artista.municipio}{artista.departamento ? `, ${artista.departamento}` : ''}
                      </span>
                    </button>

                    {artista.estilo && (
                      <div className="inline-flex items-start gap-1.5 min-w-0">
                        <Palette size={12} className="flex-shrink-0 mt-1 text-zinc-400" />
                        <div className="flex flex-wrap gap-1 min-w-0">
                          {resolverEstilosDeTexto(artista.estilo).map((item, idx) =>
                            item.estilo ? (
                              <Link
                                key={`${item.estilo.slug}-${idx}`}
                                to={`/tattoo-artist-colombia/estilos/${item.estilo.slug}`}
                                title={`Conoce la guía editorial de ${item.estilo.nombre}`}
                                className="inline-flex items-center gap-0.5 rounded-full bg-zinc-100 hover:bg-zinc-900 hover:text-white border border-zinc-200/90 px-2 py-0.5 text-[10.5px] sm:text-[11px] font-semibold text-zinc-700 transition-colors leading-tight"
                              >
                                <span>{item.estilo.nombre}</span>
                              </Link>
                            ) : (
                              <span
                                key={`${item.label}-${idx}`}
                                className="leading-snug break-words text-zinc-600"
                              >
                                {item.label}
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    )}

                    {artista.estudio && (
                      <Link
                        to={`/tattoo-artist-colombia/estudio/${artista.estudio.id}`}
                        className="inline-flex items-start gap-1.5 text-zinc-600 hover:text-zinc-950 transition-colors min-w-0"
                      >
                        {artista.estudio.tipo === 'empresa'
                          ? <Award size={12} className="flex-shrink-0 mt-0.5 text-zinc-400" />
                          : <Building2 size={12} className="flex-shrink-0 mt-0.5 text-zinc-400" />}
                        <span className="leading-snug break-words underline underline-offset-2 decoration-zinc-300">
                          {artista.estudio.tipo === 'empresa' ? `Patrocinado por ${artista.estudio.nombre}` : artista.estudio.nombre}
                        </span>
                      </Link>
                    )}
                  </div>
                </div>

                {(artista.nivel_experiencia === 'aprendiz' || artista.bioseguridad_verificada || tieneConsultaPrevia) && (
                  <div className="flex flex-wrap gap-1 pt-2 border-t border-zinc-200/80">
                    {artista.nivel_experiencia === 'aprendiz' && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[9.5px] font-bold">
                        Aprendiz
                      </span>
                    )}
                    {artista.bioseguridad_verificada && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[9.5px] font-bold">
                        Bioseguridad ✓
                      </span>
                    )}
                    {tieneConsultaPrevia && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-zinc-200 text-zinc-700 text-[9.5px] font-bold">
                        <MessageSquareText size={9} className="flex-shrink-0" />
                        Consulta previa
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* COLUMNA DERECHA: PORTADA VERTICAL A ALTURA COMPLETA */}
            <div className="col-span-6 sm:col-span-7 relative min-h-[250px] sm:min-h-[320px] rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200/90 shadow-xs">
              {artista.foto_url_2 ? (
                <img
                  src={cloudinaryFill(artista.foto_url_2, 700, 900)}
                  alt={`Portada de ${artista.nombre}`}
                  className="absolute inset-0 w-full h-full object-cover"
                  loading="eager"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-zinc-100 to-zinc-200/80 text-zinc-400 text-[11px] font-bold uppercase tracking-widest">
                  Sin portada
                </div>
              )}

              <FavoritoButton
                tipo="artistas"
                item={{
                  id: artista.id,
                  nombre: artista.nombre,
                  municipio: artista.municipio,
                  departamento: artista.departamento,
                  estilo: artista.estilo,
                  foto_url: artista.foto_url || artista.foto_trabajo_1 || null,
                  url: artistaUrl(artista),
                }}
                size={16}
                className="absolute top-3 right-3 z-10 w-9 h-9"
              />
            </div>
          </div>

          <div className="mt-6 space-y-2">

            {artista.bio && (
              <div className="relative max-w-xl">
                <div className="bg-gray-100 border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3.5">
                  <p ref={bioRef} className={`text-gray-700 text-sm leading-relaxed ${bioExpandida ? 'max-h-32 overflow-y-auto pr-1' : 'line-clamp-3'}`}>
                    {artista.bio}
                  </p>
                  {bioDesborda && (
                    <button
                      type="button"
                      onClick={() => setBioExpandida((v) => !v)}
                      className="text-[10px] font-black uppercase tracking-wide mt-1.5 text-gray-700 hover:opacity-70 transition-opacity"
                    >
                      {bioExpandida ? 'Ver menos' : 'Ver más'}
                    </button>
                  )}
                </div>
                <span className="absolute -top-3 left-4 px-2.5 py-1 rounded-full bg-white border border-gray-300 shadow-sm text-[10px] font-black uppercase tracking-widest text-gray-500">
                  Sobre mí
                </span>
                {(artista.precio_nivel || artista.disponibilidad) && (
                  <div className="absolute -top-4 right-4 flex items-center gap-1.5">
                    {artista.precio_nivel && (
                      <span className="px-2 py-1 rounded-full bg-white border border-gray-300 shadow-sm text-[10px] font-black tracking-widest text-gray-700 whitespace-nowrap">
                        {'$'.repeat(artista.precio_nivel)}
                      </span>
                    )}
                    {artista.disponibilidad && (
                      <span
                        className="px-2.5 py-1 rounded-full whitespace-nowrap text-[10px] font-bold text-white shadow-md"
                        style={{ backgroundColor: DISPONIBILIDAD_COLOR[artista.disponibilidad] || ACCENT }}
                      >
                        {DISPONIBILIDAD_TEXTO[artista.disponibilidad] || artista.disponibilidad}
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}

            {trabajos.length > 0 && (
              <div className="pt-2">
                <p className="text-gray-400 text-[11px] text-left overflow-x-auto whitespace-nowrap scrollbar-hide mb-2.5">
                  <span className="font-bold text-gray-600">Portafolio</span> — Tatuajes hechos por {artista.nombre} en {artista.municipio}
                </p>

                {trabajos.length >= 3 ? (
                  <div className="grid grid-cols-12 gap-2 sm:gap-3 items-stretch">
                    {/* Pieza destacada izquierda (7 cols, altura completa) */}
                    <button
                      type="button"
                      onClick={() => setLightbox(0)}
                      className="col-span-7 relative min-h-[260px] sm:min-h-[380px] rounded-2xl bg-gray-100 border border-gray-200/80 overflow-hidden group cursor-pointer"
                    >
                      <img
                        src={cloudinaryFill(trabajos[0], 700, 900)}
                        alt={`Trabajo destacado de ${artista.nombre}`}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        loading="lazy"
                      />
                      <span className="absolute bottom-2.5 right-2.5 flex items-center justify-center w-7 h-7 bg-black/60 text-white rounded-full backdrop-blur-sm group-hover:bg-black/80 transition-colors">
                        <Search size={13} />
                      </span>
                    </button>

                    {/* 2 piezas apiladas a la derecha (5 cols, alineadas al píxel con la izquierda) */}
                    <div className="col-span-5 flex flex-col gap-2 sm:gap-3">
                      {trabajos.slice(1, 3).map((src, idx) => (
                        <button
                          key={src}
                          type="button"
                          onClick={() => setLightbox(idx + 1)}
                          className="relative flex-1 aspect-[4/4] sm:aspect-[5/4] rounded-2xl bg-gray-100 border border-gray-200/80 overflow-hidden group cursor-pointer"
                        >
                          <img
                            src={cloudinaryFill(src, 500, 500)}
                            alt={`Trabajo ${idx + 2} de ${artista.nombre}`}
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                            loading="lazy"
                          />
                          <span className="absolute bottom-2 right-2 flex items-center justify-center w-6 h-6 bg-black/60 text-white rounded-full backdrop-blur-sm group-hover:bg-black/80 transition-colors">
                            <Search size={12} />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className={`grid gap-2 sm:gap-3 ${trabajos.length === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    {trabajos.map((src, i) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setLightbox(i)}
                        className="relative aspect-[4/5] rounded-2xl bg-gray-100 border border-gray-200/80 overflow-hidden group cursor-pointer"
                      >
                        <img
                          src={cloudinaryFill(src, 600, 750)}
                          alt={`Trabajo ${i + 1} de ${artista.nombre}`}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          loading="lazy"
                        />
                        <span className="absolute bottom-2 right-2 flex items-center justify-center w-7 h-7 bg-black/60 text-white rounded-full backdrop-blur-sm group-hover:bg-black/80 transition-colors">
                          <Search size={13} />
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4">
          <div className="mt-6 space-y-2">

            {(tieneReservaDirecta || tieneConsultaPrevia) && (
              <div className="relative mt-2 -mx-3 sm:mx-0 sm:max-w-xl">
                <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-950 border border-white/15 shadow-2xl shadow-zinc-950/45 text-white">
                  {/* Brillo diagonal sutil estilo tarjeta metálica Black Card */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-30"
                    style={{
                      background:
                        'linear-gradient(125deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 34%, transparent 55%, rgba(255,255,255,0.08) 100%)',
                    }}
                  />

                  {/* Cabecera tipo tarjeta bancaria: Chip metálico + título + logo Mercado Pago */}
                  <div className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 bg-black/45 border-b border-white/10">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* Chip EMV minimalista */}
                      <svg
                        width="28"
                        height="20"
                        viewBox="0 0 28 20"
                        fill="none"
                        aria-hidden="true"
                        className="flex-shrink-0 rounded-[4px] shadow-xs"
                      >
                        <rect width="28" height="20" rx="3.5" fill="url(#emvGold)" />
                        <path d="M0 7h9M0 13h9M19 7h9M19 13h9M9 0v20M19 0v20" stroke="#78602B" strokeWidth="0.9" strokeOpacity="0.65" />
                        <rect x="9.5" y="6.5" width="9" height="7" rx="1.2" stroke="#78602B" strokeWidth="0.9" strokeOpacity="0.65" />
                        <defs>
                          <linearGradient id="emvGold" x1="0" y1="0" x2="28" y2="20" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#E6D29C" />
                            <stop offset="0.5" stopColor="#C9A84C" />
                            <stop offset="1" stopColor="#A68532" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="min-w-0">
                        <p className="text-[11px] font-black tracking-[0.18em] text-white leading-none">
                          {tabTarjeta === 'consulta' && tieneConsultaPrevia ? 'Consulta de autor' : 'Agenda en línea'}
                        </p>
                        <p className="text-[9.5px] font-semibold mt-1 flex items-center gap-1.5 text-zinc-300">
                          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                            tabTarjeta === 'consulta' && tieneConsultaPrevia
                              ? 'bg-amber-300'
                              : artista.tiene_horario ? 'bg-emerald-400' : 'bg-zinc-400'
                          }`} />
                          <span className="truncate">
                            {tabTarjeta === 'consulta' && tieneConsultaPrevia
                              ? 'Primero conversamos, sin pago inicial'
                              : artista.tiene_horario ? 'Elige día y hora en vivo' : 'Fecha a coordinar tras abono'}
                          </span>
                        </p>
                      </div>
                    </div>

                    {artista.mp_conectado && (
                      <span className="flex-shrink-0 flex items-center px-2.5 py-1 rounded-full bg-white shadow-xs">
                        <img
                          src={MP_LOGO_URL}
                          alt="Mercado Pago"
                          className="h-4"
                          onError={(e) => { e.currentTarget.style.display = 'none' }}
                        />
                      </span>
                    )}
                  </div>

                  {/* Switch dual cuando el artista ofrece ambas modalidades */}
                  {tieneReservaDirecta && tieneConsultaPrevia && (
                    <div className="relative z-10 px-4 pt-3">
                      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/45 border border-white/10">
                        <button
                          type="button"
                          onClick={() => setTabTarjeta('agendar')}
                          className={`py-1.5 px-2.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                            tabTarjeta === 'agendar'
                              ? 'bg-white text-zinc-950 shadow-sm'
                              : 'text-zinc-300 hover:text-white'
                          }`}
                        >
                          Agendar sesión
                        </button>
                        <button
                          type="button"
                          onClick={() => setTabTarjeta('consulta')}
                          className={`py-1.5 px-2.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                            tabTarjeta === 'consulta'
                              ? 'bg-white text-zinc-950 shadow-sm'
                              : 'text-zinc-300 hover:text-white'
                          }`}
                        >
                          Contar mi idea
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Cuerpo de la tarjeta según pestaña */}
                  <div className="relative z-10 px-4 pt-4 pb-3.5">
                    {tabTarjeta === 'consulta' && tieneConsultaPrevia ? (
                      <>
                        <div className="space-y-2.5">
                          <p className="text-xs text-zinc-200 leading-relaxed">
                            Cuéntale tu historia, referencias y zona del cuerpo en un chat privado. {artista.nombre} te escucha primero y juntos deciden el siguiente paso.
                          </p>
                          <div className="flex items-center justify-between gap-3 pt-1">
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-300">
                                Sesión de valoración
                              </p>
                              <p className="text-[10px] text-zinc-400 leading-tight mt-0.5">
                                {artista.valoracion_tipo === 'paga' && artista.valoracion_precio
                                  ? (artista.valoracion_descontable ? 'Se descuenta del tatuaje si avanzan' : 'Opcional si el artista la propone')
                                  : 'Si el artista la propone para revisar tu pieza'}
                              </p>
                            </div>
                            <p className="text-sm font-black text-white whitespace-nowrap [font-variant-numeric:tabular-nums]">
                              {artista.valoracion_tipo === 'paga' && artista.valoracion_precio
                                ? `$${Number(artista.valoracion_precio).toLocaleString('es-CO')}`
                                : 'Gratuita'}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setMostrarContarIdea(true)}
                          className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-zinc-950 font-black text-[11px] hover:bg-zinc-100 active:scale-[0.99] transition-all shadow-sm cursor-pointer"
                        >
                          <MessageSquareText size={14} />
                          Contar mi idea
                        </button>

                        {proyectoAbiertoToken && (
                          <Link
                            to={`/proyecto/${proyectoAbiertoToken}`}
                            className="mt-2.5 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-[11px] font-semibold text-zinc-100 transition-colors"
                          >
                            <span>Tienes una conversación abierta</span>
                            <span className="font-bold text-amber-300 whitespace-nowrap">Ver mi proyecto →</span>
                          </Link>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="space-y-2.5">
                          {artista.precio_sesion_texto && (
                            <div className="flex items-center justify-between gap-3">
                              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                                Valor base por sesión
                              </p>
                              <p className="text-base font-black text-white whitespace-nowrap [font-variant-numeric:tabular-nums]">
                                {formatearValorSesion(artista.precio_sesion_texto)}
                              </p>
                            </div>
                          )}
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-300">
                                Anticipo de reserva
                              </p>
                              <p className="text-[10px] text-zinc-400 leading-tight mt-0.5">
                                Se descuenta del valor total en el estudio
                              </p>
                            </div>
                            <p className="text-lg font-black text-white whitespace-nowrap [font-variant-numeric:tabular-nums]">
                              ${Number(artista.precio_agendar).toLocaleString('es-CO')}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={abrirReserva}
                          className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-zinc-950 font-black text-[11px] hover:bg-zinc-100 active:scale-[0.99] transition-all shadow-sm cursor-pointer"
                        >
                          <CalendarCheck size={14} />
                          Agendar sesión
                        </button>
                      </>
                    )}

                    {/* Pie de tarjeta bancaria: titular en relieve + condiciones legibles */}
                    <div className="mt-3.5 pt-2.5 border-t border-white/10 flex items-center justify-between gap-3">
                      <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-zinc-400 truncate">
                        {artista.nombre}{artista.municipio ? ` · ${artista.municipio}` : ''}
                      </p>
                      <button
                        type="button"
                        onClick={() => setMostrarTerminos(true)}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-zinc-300 hover:text-white transition-colors whitespace-nowrap flex-shrink-0 cursor-pointer"
                      >
                        <ClipboardList size={11} className="flex-shrink-0" />
                        Ver condiciones
                      </button>
                    </div>
                  </div>
                </div>

                {tooltipAgendarVisible && tieneReservaDirecta && tabTarjeta === 'agendar' && (
                  <div className="absolute z-40 top-full mt-3 left-4 w-72 max-w-[calc(100vw-2rem)] bg-gray-900 rounded-xl p-4 shadow-xl text-left">
                    <span className="absolute -top-1.5 left-6 w-3 h-3 bg-gray-900 rotate-45" />
                    <p className="text-xs leading-relaxed text-gray-200">
                      "Anticipo de reserva" es un abono descontable del total — no el precio completo del tatuaje. El resto se paga directo con {artista.nombre}, el día de tu sesión.
                    </p>
                    <button
                      onClick={cerrarTooltipAgendar}
                      className="mt-2.5 text-[10px] font-black uppercase tracking-widest text-white hover:opacity-80 transition-opacity"
                    >
                      Entendido
                    </button>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        {(disenosTatuar.length > 0 || disenosDigital.length > 0) && (
          <div className="mt-2 max-w-3xl mx-auto">
            <div className="grid grid-cols-2 w-full border-t border-b border-gray-200">
              <button
                type="button"
                onClick={() => setSeccionDisenos((s) => (s === 'tatuar' ? null : 'tatuar'))}
                disabled={disenosTatuar.length === 0}
                aria-expanded={seccionDisenos === 'tatuar'}
                className={`relative flex flex-col items-center justify-center gap-1 text-center py-3.5 px-2 pl-7 border-r border-gray-200 transition-colors ${
                  disenosTatuar.length > 0 ? (seccionDisenos === 'tatuar' ? 'bg-gray-50' : 'hover:bg-gray-50 cursor-pointer') : 'cursor-default'
                }`}
              >
                <Palette size={14} className={`absolute bottom-2 left-2 ${disenosTatuar.length > 0 ? 'text-gray-400' : 'text-gray-300'}`} />
                <span className={`text-xs sm:text-sm font-black ${disenosTatuar.length > 0 ? 'text-gray-700' : 'text-gray-300'}`}>
                  Ideas únicas, listas para tu piel
                </span>
                <span className={`text-[9.5px] font-medium leading-snug ${disenosTatuar.length > 0 ? 'text-gray-400' : 'text-gray-300'}`}>
                  {disenosTatuar.length > 0
                    ? `${disenosTatuar.length} diseño${disenosTatuar.length > 1 ? 's' : ''}`
                    : 'Aún no hay disponibles'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSeccionDisenos((s) => (s === 'digital' ? null : 'digital'))}
                disabled={disenosDigital.length === 0}
                aria-expanded={seccionDisenos === 'digital'}
                className={`relative flex flex-col items-center justify-center gap-1 text-center py-3.5 px-2 pl-7 transition-colors ${
                  disenosDigital.length > 0 ? (seccionDisenos === 'digital' ? 'bg-gray-50' : 'hover:bg-gray-50 cursor-pointer') : 'cursor-default'
                }`}
              >
                <ImageIcon size={14} className={`absolute bottom-2 left-2 ${disenosDigital.length > 0 ? 'text-gray-400' : 'text-gray-300'}`} />
                <span className={`text-xs sm:text-sm font-black ${disenosDigital.length > 0 ? 'text-gray-700' : 'text-gray-300'}`}>
                  Arte para llevar a casa
                </span>
                <span className={`text-[9.5px] font-medium leading-snug ${disenosDigital.length > 0 ? 'text-gray-400' : 'text-gray-300'}`}>
                  {disenosDigital.length > 0
                    ? `${disenosDigital.length} lámina${disenosDigital.length > 1 ? 's' : ''}`
                    : 'Aún no hay disponibles'}
                </span>
              </button>
            </div>

            {seccionDisenos === 'tatuar' && disenosTatuar.length > 0 && (
              <div className="pt-2">
                <p className="px-4 text-gray-500 text-[11px] leading-relaxed mb-1.5">Diseños elaborados por {artista.nombre}, listos para tatuar. Cada uno es único — al venderse, deja de estar disponible para los demás.</p>
                {renderGridDisenos(disenosTatuar)}
              </div>
            )}
            {seccionDisenos === 'digital' && disenosDigital.length > 0 && (
              <div className="pt-2">
                <p className="px-4 text-gray-500 text-[11px] leading-relaxed mb-1.5">Láminas digitales para imprimir y enmarcar — diseños exclusivos del artista.</p>
                {renderGridDisenos(disenosDigital)}
              </div>
            )}
          </div>
        )}

        {(artista.no_tatua || artista.faq) && (
          <div className="max-w-3xl mx-auto px-4 mt-6 space-y-4">
            {artista.no_tatua && (
              <div>
                <p className="text-gray-400 text-[11px] mb-1">No tatúa</p>
                <p className="text-gray-700 text-sm leading-relaxed">{artista.no_tatua}</p>
              </div>
            )}
            {artista.faq && (
              <div>
                <p className="text-gray-400 text-[11px] mb-1">Preguntas frecuentes</p>
                <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{artista.faq}</p>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 max-w-3xl mx-auto">
          <div className="flex items-center gap-3 px-4 py-4 border-t border-gray-200">
            {waLink && (
              <a
                href={waLink}
                onClick={(e) => { e.preventDefault(); trackWhatsappClick(); setSalidaExterna({ url: waLink, canal: 'WhatsApp', nombre: artista.nombre }) }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-white text-xs font-bold cursor-pointer"
                style={{ backgroundColor: '#25D366' }}
              >
                <FaWhatsapp size={13} /> WhatsApp
              </a>
            )}
            {(() => {
              const fbUrl = safeHttpUrl(artista.facebook)
              const igUrl = safeHttpUrl(artista.instagram)
              return (
                <>
                  <a
                    href={fbUrl || undefined}
                    onClick={(e) => {
                      e.preventDefault()
                      if (fbUrl) setSalidaExterna({ url: fbUrl, canal: 'Facebook', nombre: artista.nombre })
                      else mostrarAvisoRed('Facebook')
                    }}
                    aria-disabled={!fbUrl}
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-white transition-opacity cursor-pointer ${fbUrl ? 'hover:opacity-80' : 'opacity-30'}`}
                    style={{ backgroundColor: '#1877F2' }}
                  >
                    <FaFacebook size={14} />
                  </a>
                  <a
                    href={igUrl || undefined}
                    onClick={(e) => {
                      e.preventDefault()
                      if (igUrl) setSalidaExterna({ url: igUrl, canal: 'Instagram', nombre: artista.nombre })
                      else mostrarAvisoRed('Instagram')
                    }}
                    aria-disabled={!igUrl}
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-white transition-opacity cursor-pointer bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 ${igUrl ? 'hover:opacity-80' : 'opacity-30'}`}
                  >
                    <FaInstagram size={14} />
                  </a>
                </>
              )
            })()}
          </div>

          {artista.precio_agendar && (
            <p className="px-4 pt-3 text-gray-500 text-[11px] text-center">La forma más rápida y segura de agendar tu cita es en línea ↑. Explora mis redes sociales para ver mi portafolio completo y testimonios.</p>
          )}
        </div>

        <div className="max-w-3xl mx-auto px-4 mt-5">
          <Link
            to={`/tattoo-artist-colombia/actividad/artista/${artista.id}?nombre=${encodeURIComponent(artista.nombre || '')}`}
            className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100/80 px-4 py-3.5 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white border border-gray-200 text-stone-700 flex items-center justify-center flex-shrink-0">
                <MessageSquareText size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-gray-900 leading-tight">Publicaciones en Comunidad INK</p>
                <p className="text-[11px] text-gray-500 mt-0.5 truncate">Ver novedades y actividad de {artista.nombre}</p>
              </div>
            </div>
            <ChevronRight size={16} className="text-gray-400 flex-shrink-0" />
          </Link>
        </div>

        <div id="mapa-artista" className="w-full max-w-3xl mx-auto px-4 mt-6 scroll-mt-24">
          <MapaUbicacion
            lat={artista.lat}
            lng={artista.lng}
            departamento={artista.departamento}
            municipio={artista.municipio}
            nombre={artista.nombre}
            direccion={artista.estudio?.nombre ? `${artista.estudio.nombre} · ${artista.municipio || ''}` : ''}
            googleMapsUrl={safeHttpUrl(artista.google_maps_url) || ''}
            accentColor="#B3202F"
          />
        </div>

        <div className="max-w-3xl mx-auto px-4">
          <div className="border-t border-gray-200 pt-5 mt-6 pb-10 flex items-center justify-between gap-4">
            <Link to="/tattoo-artist-colombia" className="text-gray-400 hover:text-gray-900 text-xs transition-colors">
              ← Ver más artistas
            </Link>
            <ReportarContenidoButton
              tipoEntidad="artista"
              entidadId={artista.id}
              entidadNombre={artista.nombre}
              label="Reportar perfil"
            />
          </div>
        </div>
      </div>

      <footer className="border-t border-gray-200 py-3.5 px-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-gray-400 text-[12px] gap-3">
          <p className="text-[9.5px] sm:text-[12px] whitespace-nowrap">© {new Date().getFullYear()} Tattoo Artist Colombia — Todos los derechos reservados.</p>
          <div className="flex items-center gap-4">
            <Link to="/tattoo-artist-colombia/terminos" className="text-gray-400 hover:text-gray-700 transition-colors">Términos</Link>
            <Link to="/tattoo-artist-colombia/privacidad" className="text-gray-400 hover:text-gray-700 transition-colors">Privacidad</Link>
            <span className="text-gray-300">Desarrollado por INKognito</span>
          </div>
        </div>
      </footer>

      {/* LIGHTBOX CIRCULAR DE AVATAR (estilo Instagram) */}
      <AvatarLightbox src={avatarOpen ? artista.foto_url : null} alt={artista.nombre} onClose={() => setAvatarOpen(false)} />
      <SalidaExternaModal destino={salidaExterna} modulo="ink" onClose={() => setSalidaExterna(null)} />

      {/* LIGHTBOX — abre al tocar "Ver" en cualquier trabajo, navegable con
          flechas (desktop) o swipe (móvil) entre las 3 fotos. */}
      {lightbox !== null && (
        <div
          className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center"
          onClick={() => setLightbox(null)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            aria-label="Cerrar"
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors p-2"
          >
            <X size={26} />
          </button>

          {trabajos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); irA(-1) }}
                aria-label="Anterior"
                className="absolute left-1 sm:left-4 text-white/60 hover:text-white transition-colors p-3"
              >
                <ChevronLeft size={30} />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); irA(1) }}
                aria-label="Siguiente"
                className="absolute right-1 sm:right-4 text-white/60 hover:text-white transition-colors p-3"
              >
                <ChevronRight size={30} />
              </button>
            </>
          )}

          <img
            src={cloudinaryLimit(trabajos[lightbox])}
            alt={`Trabajo ${lightbox + 1} de ${artista.nombre}`}
            className="max-w-[90vw] max-h-[82vh] object-contain select-none"
            onClick={(e) => e.stopPropagation()}
          />

          {trabajos.length > 1 && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-1.5">
              {trabajos.map((_, i) => (
                <span key={i} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === lightbox ? 'bg-white' : 'bg-white/40'}`} />
              ))}
            </div>
          )}
        </div>
      )}

      {disenoLightboxId !== null && (() => {
        const d = disenos.find((x) => x.id === disenoLightboxId)
        if (!d) return null
        const imgs = [d.imagen_url, d.imagen_url_2, d.imagen_url_3].filter(Boolean)
        const idx = disenosImgIdx[d.id] || 0
        const ir = (delta) => setDisenosImgIdx((s) => ({ ...s, [d.id]: (idx + delta + imgs.length) % imgs.length }))
        const onTouchEndLB = (e) => {
          if (touchStartX.current == null) return
          const delta = e.changedTouches[0].clientX - touchStartX.current
          touchStartX.current = null
          if (Math.abs(delta) < 40) return
          ir(delta < 0 ? 1 : -1)
        }
        return (
          <div
            className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center"
            onClick={() => setDisenoLightboxId(null)}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEndLB}
          >
            <button
              type="button"
              onClick={() => setDisenoLightboxId(null)}
              aria-label="Cerrar"
              className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors p-2"
            >
              <X size={26} />
            </button>

            {imgs.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); ir(-1) }}
                  aria-label="Anterior"
                  className="absolute left-1 sm:left-4 text-white/60 hover:text-white transition-colors p-3"
                >
                  <ChevronLeft size={30} />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); ir(1) }}
                  aria-label="Siguiente"
                  className="absolute right-1 sm:right-4 text-white/60 hover:text-white transition-colors p-3"
                >
                  <ChevronRight size={30} />
                </button>
              </>
            )}

            <img
              src={conMarcaDeAgua(imgs[idx])}
              alt={d.titulo || 'Diseño'}
              className="max-w-[90vw] max-h-[82vh] object-contain select-none"
              onClick={(e) => e.stopPropagation()}
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
            />

            {imgs.length > 1 && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-1.5">
                {imgs.map((_, i) => (
                  <span key={i} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === idx ? 'bg-white' : 'bg-white/40'}`} />
                ))}
              </div>
            )}
          </div>
        )
      })()}

      {disenoComprando && (() => {
        const imagenes = [disenoComprando.imagen_url, disenoComprando.imagen_url_2, disenoComprando.imagen_url_3].filter(Boolean)
        return (
          <div
            className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center px-4 py-8"
            onClick={() => !comprando && setDisenoComprando(null)}
          >
            <div className="bg-white rounded-2xl w-full max-w-sm max-h-full overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="relative">
                <img
                  src={conMarcaDeAgua(imagenes[modalImgIdx])} alt="" className="w-full aspect-square object-cover"
                  draggable={false} onContextMenu={(e) => e.preventDefault()}
                />
                <div className="absolute top-2.5 left-2.5 bg-black/60 text-white text-[9px] font-bold uppercase px-2 py-0.5 rounded-full">
                  {disenoComprando.tipo === 'lamina' ? 'Lámina' : 'Tatuaje'}
                </div>
                {imagenes.length > 1 && (
                  <>
                    <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {imagenes.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setModalImgIdx(i)}
                          aria-label={`Foto ${i + 1}`}
                          className={`w-1.5 h-1.5 rounded-full transition-colors ${i === modalImgIdx ? 'bg-white' : 'bg-white/50'}`}
                        />
                      ))}
                    </div>
                    <button type="button" onClick={() => setModalImgIdx((i) => (i - 1 + imagenes.length) % imagenes.length)} aria-label="Foto anterior" className="absolute left-1.5 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-1.5">
                      <ChevronLeft size={20} />
                    </button>
                    <button type="button" onClick={() => setModalImgIdx((i) => (i + 1) % imagenes.length)} aria-label="Foto siguiente" className="absolute right-1.5 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-1.5">
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
              </div>

              <div className="p-5">
                <p className="font-black text-base leading-tight mb-1.5">{disenoComprando.titulo || 'Diseño'}</p>
                <p className="text-gray-500 text-xs italic mb-2">
                  {disenoComprando.tipo === 'lamina'
                    ? 'Llévate este diseño para enmarcar y hacerlo tuyo.'
                    : 'Reserva este diseño y plásmalo en tu piel — es exclusivo, una vez vendido deja de estar disponible para los demás.'}
                </p>
                <p className="text-2xl font-black mb-3" style={{ color: MP_BLUE }}>
                  ${Number(disenoComprando.precio).toLocaleString('es-CO')} <span className="text-xs font-bold text-gray-400">COP</span>
                </p>

                {disenoComprando.descripcion && (
                  <p className="text-gray-600 text-sm leading-relaxed mb-4 whitespace-pre-line">{disenoComprando.descripcion}</p>
                )}

                <form onSubmit={comprarDiseno} className="space-y-2.5">
                  <input
                    required
                    type="email"
                    placeholder="Tu correo (ahí recibirás el diseño)"
                    value={compradorEmail}
                    onChange={(e) => setCompradorEmail(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 text-sm placeholder:text-gray-400 focus:outline-none focus:border-gray-500"
                  />
                  {errorCompra && <p className="text-xs" style={{ color: ACCENT }}>{errorCompra}</p>}
                  <button
                    type="submit"
                    disabled={comprando}
                    className="w-full py-3 text-white font-black rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-xs flex items-center justify-center gap-2"
                    style={{ backgroundColor: MP_BLUE }}
                  >
                    {comprando ? (
                      <LoaderCircle size={14} className="animate-spin" />
                    ) : (
                      <>
                        Pagar con
                        <img
                          src={MP_LOGO_URL}
                          alt="Mercado Pago"
                          className="h-4"
                          onError={(e) => { e.currentTarget.style.display = 'none' }}
                        />
                      </>
                    )}
                  </button>
                  <p className="text-gray-400 text-[10px] text-center">Pago 100% seguro, procesado por Mercado Pago.</p>
                  <button type="button" onClick={() => setDisenoComprando(null)} className="w-full text-center text-gray-400 text-[11px] py-1">
                    Cancelar
                  </button>
                </form>
              </div>
            </div>
          </div>
        )
      })()}

      {reservando && (
        <div
          className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center px-4 py-8"
          onClick={() => !enviandoReserva && setReservando(false)}
        >
          <div className="bg-white rounded-2xl w-full max-w-sm max-h-full overflow-y-auto p-5" onClick={(e) => e.stopPropagation()}>
            <p className="font-black text-base leading-tight mb-1.5">Reservar con {artista.nombre}</p>

            {artista.tiene_horario && reservaPaso === 1 && (
              <>
                <p className="text-gray-500 text-xs italic mb-3">Elige un día disponible.</p>
                <div className="flex items-center justify-between mb-2">
                  <button type="button" onClick={() => cambiarMes(-1)} className="p-1 text-gray-400 hover:text-gray-700">
                    <ChevronLeft size={16} />
                  </button>
                  <span className="text-xs font-black">{MESES_CALENDARIO[reservaMesVisible.month]} {reservaMesVisible.year}</span>
                  <button type="button" onClick={() => cambiarMes(1)} className="p-1 text-gray-400 hover:text-gray-700">
                    <ChevronRight size={16} />
                  </button>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-gray-400 mb-1">
                  {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i}>{d}</span>)}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {celdasDelMes(reservaMesVisible.year, reservaMesVisible.month).map((c, i) => {
                    if (!c) return <span key={i} />
                    const estado = dispoMes[c.iso]
                    const disponible = estado === 'disponible'
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={!disponible}
                        onClick={() => elegirDia(c.iso)}
                        className={`aspect-square rounded-lg text-[11px] font-bold flex items-center justify-center transition-colors ${
                          disponible ? 'bg-green-50 text-green-700 hover:bg-green-100' : 'text-gray-300'
                        }`}
                      >
                        {c.dia}
                      </button>
                    )
                  })}
                </div>
                {cargandoMes && <p className="text-center text-gray-400 text-[11px] mt-3">Cargando disponibilidad...</p>}
                <button type="button" onClick={() => setReservando(false)} className="w-full text-center text-gray-400 text-[11px] py-1 mt-3">
                  Cancelar
                </button>
              </>
            )}

            {artista.tiene_horario && reservaPaso === 2 && (
              <>
                <button type="button" onClick={() => setReservaPaso(1)} className="text-gray-400 text-[11px] font-bold mb-2">
                  ‹ Cambiar día
                </button>
                <p className="text-gray-500 text-xs italic mb-3">{fechaElegida} — elige una hora.</p>
                {cargandoDia ? (
                  <p className="text-center text-gray-400 text-xs py-8">Cargando horario...</p>
                ) : !ventanaDia?.disponible ? (
                  <p className="text-center text-gray-400 text-xs py-8">Ese día ya no está disponible — vuelve a elegir otro.</p>
                ) : (
                  <>
                    <input
                      type="time"
                      value={horaElegida || ''}
                      min={ventanaDia.hora_inicio}
                      max={ventanaDia.hora_fin}
                      onChange={(e) => setHoraElegida(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-gray-500"
                    />
                    <p className="text-gray-400 text-[10px] mt-1.5">Disponible entre {formatearHora12(ventanaDia.hora_inicio)} y {formatearHora12(ventanaDia.hora_fin)}.</p>
                    {horaEnBloqueoParcial && (
                      <p className="text-xs mt-1.5" style={{ color: ACCENT }}>Esa hora tiene un bloqueo (ej. almuerzo) — elige otra.</p>
                    )}
                    <button
                      type="button"
                      onClick={confirmarHora}
                      disabled={!horaElegida || horaEnBloqueoParcial}
                      className="w-full mt-3 py-3 text-white font-black rounded-lg hover:opacity-90 transition-opacity disabled:opacity-40 text-xs"
                      style={{ backgroundColor: BTN }}
                    >
                      Continuar
                    </button>
                  </>
                )}
              </>
            )}

            {/* Paso 3 — formulario de contacto (el único paso que existe
                para un artista sin horario configurado). */}
            {(!artista.tiene_horario || reservaPaso === 3) && (
              <>
                {artista.tiene_horario && fechaElegida && horaElegida && (
                  <button
                    type="button"
                    onClick={() => setReservaPaso(1)}
                    className="w-full text-left bg-gray-50 rounded-lg px-3 py-2 mb-3 text-[11px] font-bold text-gray-600"
                  >
                    📅 {fechaElegida} · {formatearHora12(horaElegida)} — <span className="underline">Cambiar</span>
                  </button>
                )}
                <p className="text-gray-500 text-xs italic mb-3">
                  {artista.tiene_horario
                    ? `Vas a agendar directamente tu cita — ${artista.nombre} confirma por WhatsApp los detalles del diseño.`
                    : `${artista.nombre} se pondrá en contacto contigo para coordinar la fecha después de tu pago.`}
                </p>
                <div className="mb-3">
                  <p className="text-2xl font-black leading-none" style={{ color: MP_BLUE }}>
                    ${Number(artista.precio_agendar).toLocaleString('es-CO')} <span className="text-xs font-bold text-gray-400">COP</span>
                  </p>
                  <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                    Este abono se descuenta del valor total de tu tatuaje.
                  </p>
                </div>

                <form onSubmit={hacerReserva} className="space-y-2.5">
                  <input
                    required
                    type="text"
                    placeholder="Tu nombre"
                    value={resNombre}
                    onChange={(e) => setResNombre(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 text-sm placeholder:text-gray-400 focus:outline-none focus:border-gray-500"
                  />
                  <input
                    required
                    type="text"
                    placeholder="Tu WhatsApp (573XXXXXXXXX)"
                    value={resTelefono}
                    onChange={(e) => setResTelefono(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 text-sm placeholder:text-gray-400 focus:outline-none focus:border-gray-500"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Tu correo (ahí recibirás la confirmación)"
                    value={resEmail}
                    onChange={(e) => setResEmail(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 text-sm placeholder:text-gray-400 focus:outline-none focus:border-gray-500"
                  />

                  {/* Brief rápido opcional (1 toque) para que el artista reciba todo listo para diseñar */}
                  <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3 space-y-2.5">
                    <p className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                      Detalles de tu idea <span className="font-normal lowercase text-gray-400">(opcional)</span>
                    </p>
                    <div>
                      <p className="text-[10px] font-bold text-gray-500 mb-1">Zona del cuerpo</p>
                      <div className="flex flex-wrap gap-1">
                        {['Brazo', 'Antebrazo', 'Espalda', 'Pierna', 'Pecho', 'Otra'].map((z) => (
                          <button
                            key={z}
                            type="button"
                            onClick={() => setResZona(resZona === z ? '' : z)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                              resZona === z
                                ? 'bg-gray-900 text-white border-gray-900'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                            }`}
                          >
                            {z}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-500 mb-1">Tamaño aprox.</p>
                      <div className="flex flex-wrap gap-1">
                        {['Mini (<7cm)', 'Mediano (8–15cm)', 'Grande (>15cm)'].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setResTamano(resTamano === t ? '' : t)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                              resTamano === t
                                ? 'bg-gray-900 text-white border-gray-900'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-500 mb-1">Estilo</p>
                      <div className="flex flex-wrap gap-1">
                        {['Black & Grey', 'Color', 'Línea fina', 'Realismo', 'Blackwork', 'Tradicional', 'Microrealismo', 'Otro'].map((est) => (
                          <button
                            key={est}
                            type="button"
                            onClick={() => setResEstilo(resEstilo === est ? '' : est)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                              resEstilo === est
                                ? 'bg-gray-900 text-white border-gray-900'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                            }`}
                          >
                            {est}
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Cuéntale tu idea al artista..."
                      value={resMensaje}
                      onChange={(e) => setResMensaje(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs placeholder:text-gray-400 focus:outline-none focus:border-gray-500 resize-none"
                    />
                  </div>
                  {errorReserva && <p className="text-xs" style={{ color: ACCENT }}>{errorReserva}</p>}
                  <button
                    type="submit"
                    disabled={enviandoReserva}
                    className="w-full py-3 text-white font-black rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-xs flex items-center justify-center gap-2"
                    style={{ backgroundColor: MP_BLUE }}
                  >
                    {enviandoReserva ? (
                      <LoaderCircle size={14} className="animate-spin" />
                    ) : (
                      <>
                        Pagar con
                        <img
                          src={MP_LOGO_URL}
                          alt="Mercado Pago"
                          className="h-4"
                          onError={(e) => { e.currentTarget.style.display = 'none' }}
                        />
                      </>
                    )}
                  </button>
                  <p className="text-gray-400 text-[10px] text-center">Pago 100% seguro, procesado por Mercado Pago.</p>
                  <button type="button" onClick={() => setReservando(false)} className="w-full text-center text-gray-400 text-[11px] py-1">
                    Cancelar
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {mostrarTerminos && (
        <div
          className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center px-4 py-8"
          onClick={() => setMostrarTerminos(false)}
        >
          <div className="bg-white rounded-2xl w-full max-w-sm max-h-full overflow-y-auto p-5" onClick={(e) => e.stopPropagation()}>
            <p className="font-black text-base leading-tight mb-4">Cómo funciona agendar en línea</p>
            <div className="space-y-4">
              {[
                {
                  titulo: 'Confirmación de fecha',
                  texto: artista.tiene_horario
                    ? 'Seleccionas el día y la hora disponibles en el calendario oficial. La cita queda bloqueada automáticamente en la agenda.'
                    : `Envías tu solicitud con la fecha que prefieres — ${artista.nombre} se pone en contacto directo contigo para confirmar el día y la hora exactos.`,
                },
                {
                  titulo: 'Procesamiento seguro de pago',
                  texto: 'El anticipo se procesa mediante Mercado Pago con cifrado de alta seguridad. Ni el artista ni la plataforma almacenan información financiera.',
                },
                {
                  titulo: 'Abono a tu cuenta',
                  texto: 'El valor abonado se descuenta automáticamente del saldo total a cancelar el día de tu cita.',
                },
                {
                  titulo: 'Contacto de coordinación',
                  texto: `Al confirmarse el pago, ${artista.nombre} recibe los detalles de la solicitud para ponerse en contacto directo contigo e iniciar la preparación del diseño.`,
                },
              ].map((paso, i) => (
                <div key={paso.titulo} className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gray-100 text-gray-700 text-xs font-black flex items-center justify-center">{i + 1}</span>
                  <div className="min-w-0">
                    <p className="font-bold text-gray-800 text-sm">{paso.titulo}</p>
                    <p className="text-gray-600 text-sm leading-relaxed mt-0.5">{paso.texto}</p>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setMostrarTerminos(false)} className="w-full mt-5 py-3 text-white font-black rounded-lg hover:opacity-90 transition-opacity text-xs" style={{ backgroundColor: BTN }}>
              Entendido
            </button>
          </div>
        </div>
      )}

      {mostrarContarIdea && (
        <ContarIdeaModal
          artista={artista}
          onClose={() => setMostrarContarIdea(false)}
        />
      )}

      {avisoRed && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] bg-gray-900 text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg max-w-[90vw] text-center">
          {artista.nombre} todavía no agregó su {avisoRed} — puedes escribirle por WhatsApp mientras tanto.
        </div>
      )}
    </div>
  )
}
