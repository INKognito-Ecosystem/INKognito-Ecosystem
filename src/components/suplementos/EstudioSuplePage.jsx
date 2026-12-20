import { useLoaderData, redirect, useNavigate, useSearchParams, Link } from 'react-router'
import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, MapPin, Menu, Bell, Dumbbell, ArrowRight } from 'lucide-react'
import { FaFacebook, FaInstagram, FaWhatsapp } from 'react-icons/fa'
import FooterSuple from './FooterSuple'
import NavbarSuple from './NavbarSuple'
import SupleMobileNav from './SupleMobileNav'
import { SuplCard } from './SuplCard'
import EstudioSupleOwnerPanel from './EstudioSupleOwnerPanel'
import { fetchCatalogEstudio } from '../../hooks/useCatalog'
import { urlGoogleMaps } from '../artistas/mapaUrl'
import AvatarLightbox from '../artistas/AvatarLightbox'
import SalidaExternaModal from '../SalidaExternaModal'
import ReportarContenidoButton from '../common/ReportarContenidoButton'
import MapaUbicacion from '../common/MapaUbicacion'
import { SUPLE_CATEGORIES_ORDER } from '../../data/supleCategoriesOrder'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const EDIT_TOKEN_KEY_PREFIX = 'suple_edit_token_'
const SUPLE_CATEGORIAS_ORDEN = SUPLE_CATEGORIES_ORDER.map(c => c.categoria)

// Suple multitenant (2026-09-20) — calco exacto de EstudioTiendaPage.jsx
// (Store): catálogo público de un vendedor Y AL MISMO TIEMPO su único panel
// de gestión (perfil y catálogo son la misma cosa, mismo criterio que
// Store). Un visitante normal ve el catálogo de siempre; el dueño (token
// válido para ESTE estudio) ve además el botón/campana de gestión.
export async function loader({ params, request }) {
  const url = new URL(request.url)
  const token = url.searchParams.get('token')
  if (import.meta.env.DEV && params.slug === 'iron-uraba-fitness') {
    const esDemoDueno = token === 'demo-suple-token'
    return {
      estudio: {
        id: 9901,
        slug: 'iron-uraba-fitness',
        nombre: 'Iron Urabá Fitness Club',
        nombre_suple: 'Iron Urabá Nutrition',
        departamento: 'Antioquia',
        municipio: 'Apartadó',
        direccion: 'Calle 99 #101-24, Barrio Ortiz',
        whatsapp: '573105551234',
        bio: 'Suplementación deportiva original con entrega inmediata en recepción del gimnasio o envío a todo Urabá.',
        logo_url: '',
        tipo: 'suple',
        vende_suple: true,
        mp_conectado: true,
        gym_vinculado_slug: 'iron-uraba-fitness',
        gym_vinculado_nombre: 'Iron Urabá Fitness Club',
      },
      products: [
        {
          name: 'Proteína Whey Isolate 2 lb',
          categoria: 'Proteínas',
          marca: 'ProScience',
          image_url: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=600&q=80',
          estudio_id: 9901,
          estudio_nombre: 'Iron Urabá Nutrition',
          variantes: [{ id: 901, variant: 'Vainilla 2 lb', price: 155000, stock: 8, image_url: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=600&q=80' }],
        },
        {
          name: 'Creatina Monohidratada 300 g',
          categoria: 'Creatina',
          marca: 'Optimum',
          image_url: 'https://images.unsplash.com/photo-1579722820308-d74e571900a9?auto=format&fit=crop&w=600&q=80',
          estudio_id: 9901,
          estudio_nombre: 'Iron Urabá Nutrition',
          variantes: [{ id: 902, variant: 'Sin sabor 300 g', price: 89000, stock: 12, image_url: 'https://images.unsplash.com/photo-1579722820308-d74e571900a9?auto=format&fit=crop&w=600&q=80' }],
        },
        {
          name: 'Shaker Pro Mezclador 700 ml',
          categoria: 'Accesorios',
          marca: 'Iron Urabá',
          image_url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80',
          estudio_id: 9901,
          estudio_nombre: 'Iron Urabá Nutrition',
          variantes: [{ id: 903, variant: 'Negro mate 700 ml', price: 32000, stock: 15, image_url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80' }],
        },
      ],
      esDueno: esDemoDueno,
      token: esDemoDueno ? token : null,
      cloud_name: null,
      upload_preset: null,
    }
  }
  let estudio = null, products = [], esDueno = false, cloud_name = null, upload_preset = null
  try {
    const estudioRes = params.slug
      ? await fetch(`${PANEL_URL}/api/estudios-por-slug/${encodeURIComponent(params.slug)}`)
      : await fetch(`${PANEL_URL}/api/estudios/${params.id}`)
    estudio = estudioRes.ok ? await estudioRes.json() : null
  } catch {
    estudio = null
  }
  // Link viejo con id numérico — si el vendedor ya tiene slug, esa es la
  // URL canónica; redirige preservando ?token= y cualquier otro parámetro
  // (?bienvenida=1, ?mp=ok). Mismo criterio que EstudioTiendaPage.jsx.
  if (params.id && estudio?.slug) {
    throw redirect(`/suplementos/${estudio.slug}${url.search}`)
  }
  if (estudio) {
    try {
      const catalogo = await fetchCatalogEstudio('suplementos', estudio.id)
      products = catalogo.products
    } catch {}
  }
  // Verificación de dueño — el botón de gestión solo se renderiza si el
  // token de la URL es de verdad el de ESTE vendedor (compara contra el id
  // de la ruta). La validación real de cada acción sigue viviendo en el
  // backend (PUT/POST con el token) — esto solo decide si mostrar el botón.
  if (estudio && token) {
    try {
      const porTokenRes = await fetch(`${PANEL_URL}/api/estudios-por-token?token=${encodeURIComponent(token)}`)
      if (porTokenRes.ok) {
        const porToken = await porTokenRes.json()
        if (porToken.id === estudio.id) {
          esDueno = true
          const configRes = await fetch(`${PANEL_URL}/api/upload-config`)
          const config = configRes.ok ? await configRes.json() : {}
          cloud_name = config.cloud_name || null
          upload_preset = config.upload_preset || null
        }
      }
    } catch {
      esDueno = false
    }
  }
  return { estudio, products, esDueno, token: esDueno ? token : null, cloud_name, upload_preset }
}

export function meta({ data }) {
  const estudio = data?.estudio
  if (!estudio) return [{ title: 'Vendedor no encontrado | INKognito Suple' }]
  const nombreSuple = estudio.nombre_suple || estudio.nombre
  const title = `${nombreSuple} — Catálogo | INKognito Suple`
  const description = `Productos de ${nombreSuple} disponibles en INKognito Suple.`
  return [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/suplementos/${estudio.slug || `estudio/${estudio.id}`}` },
  ]
}

export default function EstudioSuplePage() {
  const loaderData = useLoaderData()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [estudio, setEstudio] = useState(loaderData.estudio)
  const { products, esDueno, token, cloud_name, upload_preset } = loaderData
  const [panelAbierto, setPanelAbierto] = useState(
    () => esDueno && (searchParams.get('bienvenida') === '1' || searchParams.get('mp') != null)
  )

  useEffect(() => { setEstudio(loaderData.estudio) }, [loaderData.estudio])

  const [tooltipVisible, setTooltipVisible] = useState(false)
  useEffect(() => {
    if (!esDueno) return
    try {
      if (!localStorage.getItem('kg_tooltip_suple_panel_visto')) setTooltipVisible(true)
    } catch {}
  }, [esDueno])
  const cerrarTooltip = () => {
    try { localStorage.setItem('kg_tooltip_suple_panel_visto', '1') } catch {}
    setTooltipVisible(false)
  }

  // Campana de notificaciones — mismo patrón de polling 25s que Store.
  const [notif, setNotif] = useState({ ventas_nuevas: 0, envios_actualizados: 0 })
  useEffect(() => {
    if (!esDueno || !token) return
    let cancelado = false
    const cargarNotif = () => {
      fetch(`${PANEL_URL}/api/estudios-notificaciones-por-token?token=${encodeURIComponent(token)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => { if (data && !cancelado) setNotif(data) })
        .catch(() => {})
    }
    cargarNotif()
    const intervalo = setInterval(cargarNotif, 25000)
    return () => { cancelado = true; clearInterval(intervalo) }
  }, [esDueno, token])

  const marcarNotifVista = (tipo) => {
    setNotif((n) => ({ ...n, [tipo === 'ventas' ? 'ventas_nuevas' : 'envios_actualizados']: 0 }))
    fetch(`${PANEL_URL}/api/estudios-notificaciones-vistas-por-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, tipo }),
    }).catch(() => {})
  }

  const totalNotif = (notif.ventas_nuevas || 0) + (notif.envios_actualizados || 0)

  // Recordar el acceso del dueño — mismo patrón que EstudioTiendaPage.jsx.
  useEffect(() => {
    if (!estudio) return
    const key = EDIT_TOKEN_KEY_PREFIX + estudio.id
    if (esDueno && token) {
      try { localStorage.setItem(key, token) } catch {}
      return
    }
    // Token guardado que ya no sirve (vencido) — se borra para que "Mi
    // Suple" vuelva a pedir el correo en vez de dejar al dueño en el
    // catálogo público sin botón de gestión y sin forma de entrar.
    const tokenUrl = searchParams.get('token')
    if (tokenUrl) {
      try { if (localStorage.getItem(key) === tokenUrl) localStorage.removeItem(key) } catch {}
      return
    }
    try {
      const guardado = localStorage.getItem(key)
      if (guardado) {
        const params = new URLSearchParams(searchParams)
        params.set('token', guardado)
        navigate(`?${params}`, { replace: true, state: { sinScroll: true } })
      }
    } catch {}
  }, [estudio, esDueno, token])

  if (!estudio) {
    return (
      <div className="min-h-screen bg-white text-gray-900 flex items-center justify-center px-4">
        <p className="text-gray-500 text-sm">No encontramos este vendedor.</p>
      </div>
    )
  }

  const nombreSuple = estudio.nombre_suple || estudio.nombre

  const categoriasEnCatalogo = useMemo(() => {
    const presentes = new Set(products.map((p) => p.categoria).filter(Boolean))
    const ordenadas = SUPLE_CATEGORIAS_ORDEN.filter((c) => presentes.has(c))
    const resto = [...presentes].filter((c) => !ordenadas.includes(c))
    return [...ordenadas, ...resto]
  }, [products])
  const [categoriaActiva, setCategoriaActiva] = useState('todos')
  const [avatarOpen, setAvatarOpen] = useState(false)
  const [salidaExterna, setSalidaExterna] = useState(null)
  const productosFiltrados = categoriaActiva === 'todos' ? products : products.filter((p) => p.categoria === categoriaActiva)

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <NavbarSuple
        pageName={nombreSuple}
        hideMenu={esDueno}
        hideMobileActions
        shareUrl={`${import.meta.env.VITE_SITE_URL}/suplementos/${estudio.slug || `estudio/${estudio.id}`}`}
      />

      <div className="bg-zinc-50 pt-20 md:pt-24 pb-9 px-4 md:px-6">
        {estudio.foto_portada ? (
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center -mr-4 sm:mr-0">
              <button
                type="button"
                onClick={() => estudio.logo_url && setAvatarOpen(true)}
                aria-label={estudio.logo_url ? `Ver foto de perfil de ${nombreSuple}` : undefined}
                className={`relative z-10 w-24 h-24 sm:w-32 sm:h-32 rounded-full border-[5px] border-zinc-50 bg-white shadow-md overflow-hidden flex-shrink-0 ${estudio.logo_url ? 'cursor-pointer active:scale-95 transition-transform' : 'cursor-default'}`}
              >
                {estudio.logo_url ? (
                  <img src={estudio.logo_url} alt={nombreSuple} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-300 text-2xl sm:text-4xl font-black">{nombreSuple?.[0]?.toUpperCase() || '?'}</div>
                )}
              </button>
              <div className="flex-1 min-w-0 -ml-12 sm:-ml-16 relative h-24 sm:h-32 rounded-r-none sm:rounded-r-2xl overflow-hidden bg-zinc-200 border-y border-r-0 sm:border-r border-zinc-200/90 shadow-xs">
                <img src={estudio.foto_portada} alt={`Portada de ${nombreSuple}`} className="w-full h-full object-cover" />
              </div>
            </div>

            <div className="mt-3 bg-white border border-zinc-200 rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-zinc-400 text-[11px] font-semibold mb-0.5">Catálogo de</p>
                  <h1 className="text-lg sm:text-2xl font-black leading-tight text-zinc-900">{nombreSuple}</h1>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-white text-[11px] font-bold bg-green-600">
                      <CheckCircle2 size={12} /> {estudio.nit ? 'Vendedor verificado · NIT' : 'Vendedor verificado'}
                    </span>
                    {estudio.municipio && (
                      <button
                        type="button"
                        onClick={() => document.getElementById('mapa-suple')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-50 border border-zinc-200 text-[11px] font-semibold text-zinc-700 hover:text-zinc-900 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
                      >
                        <MapPin size={11} className="flex-shrink-0 text-zinc-700" />
                        {estudio.municipio}{estudio.departamento ? `, ${estudio.departamento}` : ''} · Ver ubicación en el mapa
                      </button>
                    )}
                  </div>
                </div>
                {esDueno && (
                  <div className="relative flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => { setPanelAbierto(true); cerrarTooltip() }}
                      aria-label={totalNotif > 0 ? `Gestionar mi catálogo — ${totalNotif} notificación${totalNotif === 1 ? '' : 'es'} nueva${totalNotif === 1 ? '' : 's'}` : 'Gestionar mi catálogo'}
                      className="relative flex items-center justify-center w-9 h-9 rounded-full text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
                    >
                      {totalNotif > 0 ? <Bell size={20} className="text-amber-600" /> : <Menu size={20} />}
                      {totalNotif > 0 && (
                        <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-red-600 text-white text-[9px] font-black leading-none">
                          {totalNotif > 9 ? '9+' : totalNotif}
                        </span>
                      )}
                    </button>
                    {tooltipVisible && (
                      <div className="absolute z-20 top-full right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] bg-zinc-900 rounded-xl p-4 shadow-xl text-left">
                        <span className="absolute -top-1.5 right-3 w-3 h-3 bg-zinc-900 rotate-45" />
                        <p className="text-xs leading-relaxed text-zinc-200">
                          Toca acá para editar tu perfil, conectar Mercado Pago, subir productos y ver tus ventas — todo desde este mismo botón.
                        </p>
                        <button
                          onClick={cerrarTooltip}
                          className="mt-2.5 text-xs font-bold text-white hover:opacity-80 transition-opacity"
                        >
                          Entendido
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
        <div className="max-w-3xl mx-auto flex items-start gap-3 sm:gap-6">
          <button
            type="button"
            onClick={() => estudio.logo_url && setAvatarOpen(true)}
            aria-label={estudio.logo_url ? `Ver foto de perfil de ${nombreSuple}` : undefined}
            className={`w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full border-4 border-white bg-white shadow-md overflow-hidden flex-shrink-0 ${estudio.logo_url ? 'cursor-pointer active:scale-95 transition-transform' : 'cursor-default'}`}
          >
            {estudio.logo_url ? (
              <img src={estudio.logo_url} alt={nombreSuple} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-zinc-300 text-2xl sm:text-4xl font-black">{nombreSuple?.[0]?.toUpperCase() || '?'}</div>
            )}
          </button>

          <div className="relative max-w-md pb-4 min-w-0 flex-1">
            <div className="bg-white border border-zinc-200 rounded-2xl rounded-tl-sm px-4 py-3.5 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-zinc-400 text-[11px] font-semibold mb-0.5">Catálogo de</p>
                <h1 className="text-lg sm:text-2xl font-black leading-tight">{nombreSuple}</h1>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-white text-[11px] font-bold bg-green-600 mt-2">
                  <CheckCircle2 size={12} /> {estudio.nit ? 'Vendedor verificado · NIT' : 'Vendedor verificado'}
                </span>
              </div>
              {esDueno && (
                <div className="relative flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => { setPanelAbierto(true); cerrarTooltip() }}
                    aria-label={totalNotif > 0 ? `Gestionar mi catálogo — ${totalNotif} notificación${totalNotif === 1 ? '' : 'es'} nueva${totalNotif === 1 ? '' : 's'}` : 'Gestionar mi catálogo'}
                    className="relative flex items-center justify-center w-9 h-9 rounded-full text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
                  >
                    {totalNotif > 0 ? <Bell size={20} className="text-amber-600" /> : <Menu size={20} />}
                    {totalNotif > 0 && (
                      <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-red-600 text-white text-[9px] font-black leading-none">
                        {totalNotif > 9 ? '9+' : totalNotif}
                      </span>
                    )}
                  </button>
                  {tooltipVisible && (
                    <div className="absolute z-20 top-full right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] bg-zinc-900 rounded-xl p-4 shadow-xl text-left">
                      <span className="absolute -top-1.5 right-3 w-3 h-3 bg-zinc-900 rotate-45" />
                      <p className="text-xs leading-relaxed text-zinc-200">
                        Toca acá para editar tu perfil, conectar Mercado Pago, subir productos y ver tus ventas — todo desde este mismo botón.
                      </p>
                      <button
                        onClick={cerrarTooltip}
                        className="mt-2.5 text-xs font-bold text-white hover:opacity-80 transition-opacity"
                      >
                        Entendido
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            {estudio.municipio && (
              <button
                type="button"
                onClick={() => document.getElementById('mapa-suple')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                className="absolute -bottom-1 left-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-zinc-300 shadow-md text-[11px] font-semibold text-zinc-700 hover:text-zinc-900 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
              >
                <MapPin size={11} className="flex-shrink-0 text-zinc-700" />
                {estudio.municipio} · Ver ubicación en el mapa
              </button>
            )}
          </div>
        </div>
        )}

        {estudio.bio && (
          <div className="max-w-3xl mx-auto mt-6">
            <div className="bg-white border border-zinc-200 rounded-2xl rounded-tl-sm px-4 py-3.5">
              <p className="text-zinc-700 text-sm leading-relaxed">{estudio.bio}</p>
            </div>
          </div>
        )}

        {/* Vínculo bidireccional con su gimnasio en INKognito Gym System */}
        {estudio.gym_vinculado_slug && (
          <div className="max-w-3xl mx-auto mt-4">
            <Link
              to={`/gym/club/${encodeURIComponent(estudio.gym_vinculado_slug)}`}
              className="flex items-center justify-between gap-3 rounded-2xl bg-zinc-900 hover:bg-black text-white px-4 py-3.5 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
                  <Dumbbell size={17} />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                    Tienda oficial del gimnasio
                  </p>
                  <p className="text-xs sm:text-sm font-black truncate">
                    {estudio.gym_vinculado_nombre || nombreSuple} · Ver planes y horarios
                  </p>
                </div>
              </div>
              <ArrowRight size={16} className="text-zinc-300 flex-shrink-0" />
            </Link>
          </div>
        )}
        {/* Dirección exacta — nunca se muestra acá (mismo criterio que
            Store): solo la usan la transportadora y el checkout. */}
        {(estudio.instagram || estudio.facebook || estudio.whatsapp) && (
          <div className="max-w-3xl mx-auto flex items-center gap-3 mt-4">
            {estudio.whatsapp && (
              <a
                href={`https://wa.me/${estudio.whatsapp}`}
                onClick={(e) => { e.preventDefault(); setSalidaExterna({ url: `https://wa.me/${estudio.whatsapp}`, canal: 'WhatsApp', nombre: nombreSuple }) }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-white text-xs font-bold cursor-pointer"
                style={{ backgroundColor: '#25D366' }}
              >
                <FaWhatsapp size={13} /> WhatsApp
              </a>
            )}
            {estudio.instagram && (
              <a
                href={estudio.instagram}
                onClick={(e) => { e.preventDefault(); setSalidaExterna({ url: estudio.instagram, canal: 'Instagram', nombre: nombreSuple }) }}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-white bg-zinc-900 cursor-pointer"
              >
                <FaInstagram size={14} />
              </a>
            )}
            {estudio.facebook && (
              <a
                href={estudio.facebook}
                onClick={(e) => { e.preventDefault(); setSalidaExterna({ url: estudio.facebook, canal: 'Facebook', nombre: nombreSuple }) }}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-white bg-zinc-900 cursor-pointer"
              >
                <FaFacebook size={14} />
              </a>
            )}
          </div>
        )}
      </div>

      <div className="pt-6 pb-8 md:pb-10 px-4 md:px-6 max-w-7xl mx-auto bg-zinc-50 flex-1 w-full">
        {categoriasEnCatalogo.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 mb-6 scrollbar-hide">
            {['todos', ...categoriasEnCatalogo].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategoriaActiva(c)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full border text-[11px] font-bold tracking-wide transition-colors ${
                  categoriaActiva === c ? 'border-zinc-700 bg-zinc-700 text-white' : 'border-zinc-300 text-zinc-500 hover:border-zinc-400 hover:text-zinc-900'
                }`}
              >
                {c === 'todos' ? 'Todos' : c}
              </button>
            ))}
          </div>
        )}

        {productosFiltrados.length === 0 ? (
          <p className="text-zinc-400 text-sm text-center py-16">Este vendedor todavía no tiene productos cargados.</p>
        ) : (
          <>
            {/* Móvil: 2 columnas escalonadas intercaladas (mismo patrón visual que el Home) */}
            <div className="md:hidden flex gap-3 items-start">
              <div className="flex-1 min-w-0 flex flex-col gap-3">
                {productosFiltrados.filter((_, i) => i % 2 === 0).map((item) => (
                  <SuplCard key={item.variantes?.[0]?.id ?? `${item.categoria}-${item.name}`} item={item} />
                ))}
              </div>
              <div className="flex-1 min-w-0 flex flex-col gap-3 pt-5">
                {productosFiltrados.filter((_, i) => i % 2 === 1).map((item) => (
                  <SuplCard key={item.variantes?.[0]?.id ?? `${item.categoria}-${item.name}`} item={item} />
                ))}
              </div>
            </div>
            {/* Escritorio: grilla compacta uniforme */}
            <div className="hidden md:grid md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
              {productosFiltrados.map((item) => (
                <SuplCard key={item.variantes?.[0]?.id ?? `${item.categoria}-${item.name}`} item={item} />
              ))}
            </div>
          </>
        )}
      </div>

      <div id="mapa-suple" className="w-full max-w-5xl mx-auto px-4 mt-4 mb-6 scroll-mt-24">
        <MapaUbicacion
          lat={estudio.lat}
          lng={estudio.lng}
          departamento={estudio.departamento}
          municipio={estudio.municipio}
          nombre={estudio.nombre_suple || estudio.nombre}
          direccion={estudio.direccion || ''}
          accentColor="#3f3f46"
        />
      </div>

      <div className="max-w-6xl mx-auto px-4 pb-5 flex justify-end">
        <ReportarContenidoButton
          tipoEntidad="tienda_suple"
          entidadId={estudio.id}
          entidadNombre={estudio.nombre_suple || estudio.nombre}
          label="Reportar tienda"
        />
      </div>

      <FooterSuple />
      <SupleMobileNav active={null} />

      {panelAbierto && esDueno && (
        <EstudioSupleOwnerPanel
          estudio={estudio}
          token={token}
          cloud_name={cloud_name}
          upload_preset={upload_preset}
          mpStatus={searchParams.get('mp')}
          notif={notif}
          onNotifVista={marcarNotifVista}
          onClose={() => setPanelAbierto(false)}
          onEstudioUpdate={(nuevo) => setEstudio((e) => ({ ...e, ...nuevo }))}
        />
      )}
      <AvatarLightbox src={avatarOpen ? estudio.logo_url : null} alt={nombreSuple} onClose={() => setAvatarOpen(false)} />
      <SalidaExternaModal destino={salidaExterna} modulo="suplementos" onClose={() => setSalidaExterna(null)} />
    </div>
  )
}
