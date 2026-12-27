import { useLoaderData, redirect, useSearchParams, useNavigate } from 'react-router'
import { useEffect, useMemo, useState } from 'react'
import { Award, MapPin, Menu, ArrowLeft } from 'lucide-react'
import { FaFacebook, FaInstagram, FaWhatsapp } from 'react-icons/fa'
import FooterSupply from './FooterSupply'
import NavbarCategory from './NavbarCategory'
import SupplyMobileNav from './SupplyMobileNav'
import BrandCatalogSection from './BrandCatalogSection'
import CajaSurtidaWidget from './CajaSurtidaWidget'
import EstudioSupplyOwnerPanel from './EstudioSupplyOwnerPanel'
import { fetchCatalogEstudio } from '../../hooks/useCatalog'
import { SUPPLY_CATEGORIES_ORDER } from '../../data/supplyCategoriesOrder'
import { urlGoogleMaps } from '../artistas/mapaUrl'
import AvatarLightbox from '../artistas/AvatarLightbox'
import SalidaExternaModal from '../SalidaExternaModal'
import ReportarContenidoButton from '../common/ReportarContenidoButton'
import MapaUbicacion from '../common/MapaUbicacion'
import { filtrarProductosInteligente } from '../../lib/smartSearch'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const EDIT_TOKEN_KEY_PREFIX = 'supply_edit_token_'

export async function loader({ params, request }) {
  const url = new URL(request.url)
  const token = url.searchParams.get('token')
  let estudio = null, products = [], esDueno = false, cloud_name = null, upload_preset = null

  try {
    const estudioRes = params.slug
      ? await fetch(`${PANEL_URL}/api/estudios-por-slug/${encodeURIComponent(params.slug)}`)
      : await fetch(`${PANEL_URL}/api/estudios/${params.id}`)
    estudio = estudioRes.ok ? await estudioRes.json() : null
  } catch {
    estudio = null
  }
  if (params.id && estudio?.slug) {
    throw redirect(`/supply/${estudio.slug}${url.search}`)
  }
  if (estudio) {
    try {
      const catalogo = await fetchCatalogEstudio('supply', estudio.id)
      products = catalogo.products
    } catch {
      products = []
    }
  }
  if (estudio?.catalogo_url && /^\/(?!\/)/.test(estudio.catalogo_url)) {
    const destino = `${estudio.catalogo_url}${estudio.catalogo_url.includes('?') ? '&' : '?'}flechas=0`
    throw redirect(destino)
  }
  if (estudio && token) {
    try {
      const porTokenRes = await fetch(`${PANEL_URL}/api/estudios-por-token?token=${encodeURIComponent(token)}`)
      if (porTokenRes.ok) {
        const porToken = await porTokenRes.json()
        if (porToken.id === estudio.id) {
          esDueno = true
          estudio.nombre_supply = porToken.nombre_supply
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
  if (!estudio) return [{ title: 'Estudio no encontrado | INKognito Supply' }]
  const nombreSupply = estudio.nombre_supply || estudio.nombre
  const title = `${nombreSupply} — Catálogo | INKognito Supply`
  const description = `Productos de ${nombreSupply} disponibles en INKognito Supply.`
  return [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/supply/${estudio.slug || `estudio/${estudio.id}`}` },
  ]
}

export default function EstudioSupplyPage() {
  const loaderData = useLoaderData()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { products, esDueno, token, cloud_name, upload_preset } = loaderData
  const [estudio, setEstudio] = useState(loaderData.estudio)
  const [avatarOpen, setAvatarOpen] = useState(false)
  const [salidaExterna, setSalidaExterna] = useState(null)
  useEffect(() => { setEstudio(loaderData.estudio) }, [loaderData.estudio])

  useEffect(() => {
    if (!estudio) return
    const key = EDIT_TOKEN_KEY_PREFIX + estudio.id
    if (esDueno && token) {
      try { localStorage.setItem(key, token) } catch {}
      return
    }
    // Token guardado que ya no sirve (vencido) — se borra para que "Mi
    // Supply" vuelva a pedir el correo en vez de dejar al dueño en el
    // catálogo público sin botón de gestión y sin forma de entrar.
    const tokenUrl = searchParams.get('token')
    if (tokenUrl) {
      try { if (localStorage.getItem(key) === tokenUrl) localStorage.removeItem(key) } catch {}
      return
    }
    if (!searchParams.get('token') && searchParams.get('preview') !== '1') {
      try {
        const guardado = localStorage.getItem(key)
        if (guardado) {
          const params = new URLSearchParams(searchParams)
          params.set('token', guardado)
          navigate(`?${params}`, { replace: true, state: { sinScroll: true } })
        }
      } catch {}
    }
  }, [estudio, esDueno, token])

  // Abre el panel solo si ya se sabe que es el dueño Y viene de un
  // contexto donde tiene sentido verlo de una (recién verificó su correo,
  // o acaba de volver de conectar Mercado Pago) — mismo criterio que
  // EstudioTiendaPage.jsx. Sin esto, un proveedor recién registrado nunca
  // veía el link para compartir a menos que encontrara el botón solo.
  const [panelAbierto, setPanelAbierto] = useState(
    () => esDueno && (searchParams.get('bienvenida') === '1' || searchParams.get('mp') != null)
  )

  const [tooltipVisible, setTooltipVisible] = useState(false)
  useEffect(() => {
    if (!esDueno) return
    try {
      if (panelAbierto) {
        localStorage.setItem('kg_tooltip_supply_panel_visto', '1')
        return
      }
      if (!localStorage.getItem('kg_tooltip_supply_panel_visto')) setTooltipVisible(true)
    } catch {}
  }, [esDueno])
  const cerrarTooltip = () => {
    try { localStorage.setItem('kg_tooltip_supply_panel_visto', '1') } catch {}
    setTooltipVisible(false)
  }

  if (!estudio) {
    return (
      <div className="min-h-screen bg-white text-zinc-900 flex items-center justify-center px-4">
        <p className="text-zinc-500 text-sm">No encontramos este estudio.</p>
      </div>
    )
  }

  const nombreSupply = estudio.nombre_supply || estudio.nombre

  const categoriasEnCatalogo = useMemo(() => {
    const presentes = new Set(products.map((p) => p.categoria).filter(Boolean))
    const ordenadas = SUPPLY_CATEGORIES_ORDER.map((c) => c.name).filter((c) => presentes.has(c))
    const resto = [...presentes].filter((c) => !ordenadas.includes(c))
    return [...ordenadas, ...resto]
  }, [products])
  const [categoriaActiva, setCategoriaActiva] = useState(() =>
    searchParams.get('caja') === '1' && categoriasEnCatalogo.includes('Cartuchos') ? 'Cartuchos' : 'todos'
  )
  const productosFiltrados = categoriaActiva === 'todos' ? products : products.filter((p) => p.categoria === categoriaActiva)

  useEffect(() => {
    if (searchParams.get('caja') !== '1') return
    const t = setTimeout(() => {
      document.getElementById('armar-caja')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 300)
    return () => clearTimeout(t)
  }, [])

  const [query, setQuery] = useState('')
  const buscando = query.trim().length >= 2
  const resultadosBusqueda = buscando ? filtrarProductosInteligente(products, query) : null

  const linkTienda = `${import.meta.env.VITE_SITE_URL}/supply/${estudio.slug || `estudio/${estudio.id}`}`
  const logoSupply = estudio.tipo === 'estudio' ? (estudio.logo_url_supply || estudio.logo_url) : estudio.logo_url
  const portadaSupply = estudio.tipo === 'estudio' ? (estudio.foto_portada_supply || null) : (estudio.foto_portada || null)

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-900">
      <NavbarCategory
        pageName={nombreSupply}
        hideMenu={esDueno}
        hideMobileActions
        light
        hideWordmark
        shareUrl={linkTienda}
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder={`Buscar en ${nombreSupply}`}
      />

      <div className="bg-gray-50 text-gray-900 pt-20 md:pt-24 pb-5 px-4 md:px-6 border-b border-zinc-200">
        {portadaSupply ? (
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center -mr-4 sm:mr-0">
              <button
                type="button"
                onClick={() => logoSupply && setAvatarOpen(true)}
                aria-label={logoSupply ? `Ver foto de perfil de ${nombreSupply}` : undefined}
                className={`relative z-10 w-24 h-24 sm:w-32 sm:h-32 rounded-full border-[5px] border-gray-50 bg-white shadow-md overflow-hidden flex-shrink-0 ${logoSupply ? 'cursor-pointer active:scale-95 transition-transform' : 'cursor-default'}`}
              >
                {logoSupply ? (
                  <img src={logoSupply} alt={nombreSupply} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 text-2xl sm:text-4xl font-black">{nombreSupply?.[0]?.toUpperCase() || '?'}</div>
                )}
              </button>
              <div className="flex-1 min-w-0 -ml-12 sm:-ml-16 relative h-24 sm:h-32 rounded-r-none sm:rounded-r-2xl overflow-hidden bg-zinc-200 border-y border-r-0 sm:border-r border-zinc-200/90 shadow-xs">
                <img src={portadaSupply} alt={`Portada de ${nombreSupply}`} className="w-full h-full object-cover" />
              </div>
            </div>

            <div className="mt-3 bg-white border border-zinc-200/90 rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h1 className="text-lg sm:text-2xl font-black leading-tight text-zinc-900">{nombreSupply}</h1>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {estudio.distribuidor_oficial && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-black text-[11px] font-bold bg-amber-400">
                        <Award size={12} /> Distribuidor oficial
                      </span>
                    )}
                    {estudio.municipio && (
                      <button
                        type="button"
                        onClick={() => document.getElementById('mapa-supply')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-50 border border-zinc-200 text-[11px] font-semibold text-zinc-700 hover:text-zinc-950 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
                      >
                        <MapPin size={11} className="flex-shrink-0 text-[#2563EB]" />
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
                      aria-label="Gestionar mi catálogo"
                      className="flex items-center justify-center w-9 h-9 rounded-full text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                    >
                      <Menu size={20} />
                    </button>
                    {tooltipVisible && (
                      <div className="absolute z-20 top-full right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] bg-gray-900 rounded-xl p-4 shadow-xl text-left">
                        <span className="absolute -top-1.5 right-3 w-3 h-3 bg-gray-900 rotate-45" />
                        <p className="text-xs leading-relaxed text-gray-200">
                          Toca acá para copiar el link de tu catálogo, editar tu perfil, subir productos y ver tus ventas.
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
            onClick={() => logoSupply && setAvatarOpen(true)}
            aria-label={logoSupply ? `Ver foto de perfil de ${nombreSupply}` : undefined}
            className={`w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full border-4 border-gray-100 bg-gray-100 shadow-md overflow-hidden flex-shrink-0 ${logoSupply ? 'cursor-pointer active:scale-95 transition-transform' : 'cursor-default'}`}
          >
            {logoSupply ? (
              <img src={logoSupply} alt={nombreSupply} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300 text-2xl sm:text-4xl font-black">{nombreSupply?.[0]?.toUpperCase() || '?'}</div>
            )}
          </button>

          <div className="relative max-w-md pb-4 min-w-0 flex-1">
            <div className="bg-gray-100 border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3.5 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h1 className="text-lg sm:text-2xl font-black leading-tight">{nombreSupply}</h1>
                {estudio.distribuidor_oficial && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-black text-[11px] font-bold bg-amber-400 mt-2">
                    <Award size={12} /> Distribuidor oficial
                  </span>
                )}
              </div>
              {esDueno && (
                <div className="relative flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => { setPanelAbierto(true); cerrarTooltip() }}
                    aria-label="Gestionar mi catálogo"
                    className="flex items-center justify-center w-9 h-9 rounded-full text-gray-500 hover:text-gray-900 hover:bg-gray-200 transition-colors"
                  >
                    <Menu size={20} />
                  </button>
                  {tooltipVisible && (
                    <div className="absolute z-20 top-full right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] bg-gray-900 rounded-xl p-4 shadow-xl text-left">
                      <span className="absolute -top-1.5 right-3 w-3 h-3 bg-gray-900 rotate-45" />
                      <p className="text-xs leading-relaxed text-gray-200">
                        Toca acá para copiar el link de tu catálogo, editar tu perfil, subir productos y ver tus ventas.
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
                onClick={() => document.getElementById('mapa-supply')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                className="absolute -bottom-1 left-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-gray-300 shadow-md text-[11px] font-semibold text-gray-700 hover:text-gray-900 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
              >
                <MapPin size={11} className="flex-shrink-0 text-[#2563EB]" />
                {estudio.municipio} · Ver ubicación en el mapa
              </button>
            )}
          </div>
        </div>
        )}

        {(estudio.instagram || estudio.facebook || estudio.whatsapp) && (
          <div className="max-w-3xl mx-auto flex items-center gap-3 mt-4">
            {estudio.whatsapp && (
              <a
                href={`https://wa.me/${estudio.whatsapp}`}
                onClick={(e) => { e.preventDefault(); setSalidaExterna({ url: `https://wa.me/${estudio.whatsapp}`, canal: 'WhatsApp', nombre: nombreSupply }) }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-white text-xs font-bold cursor-pointer"
                style={{ backgroundColor: '#25D366' }}
              >
                <FaWhatsapp size={13} /> WhatsApp
              </a>
            )}
            {estudio.instagram && (
              <a
                href={estudio.instagram}
                onClick={(e) => { e.preventDefault(); setSalidaExterna({ url: estudio.instagram, canal: 'Instagram', nombre: nombreSupply }) }}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-white bg-gray-900 cursor-pointer"
              >
                <FaInstagram size={14} />
              </a>
            )}
            {estudio.facebook && (
              <a
                href={estudio.facebook}
                onClick={(e) => { e.preventDefault(); setSalidaExterna({ url: estudio.facebook, canal: 'Facebook', nombre: nombreSupply }) }}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-white bg-gray-900 cursor-pointer"
              >
                <FaFacebook size={14} />
              </a>
            )}
          </div>
        )}
      </div>

      <div className="flex-1 w-full pt-4 pb-8 md:pb-10 px-4 md:px-6 max-w-7xl mx-auto">
        {!buscando && categoriasEnCatalogo.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 mb-6 scrollbar-hide">
            {['todos', ...categoriasEnCatalogo].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategoriaActiva(c)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full border text-[11px] font-bold transition-colors ${
                  categoriaActiva === c ? 'border-blue-500 bg-blue-500 text-white' : 'border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:text-zinc-900'
                }`}
              >
                {c === 'todos' ? 'Todos' : c}
              </button>
            ))}
          </div>
        )}

        {buscando && (
          <p className="text-xs text-zinc-500 mb-4">
            {resultadosBusqueda.length > 0
              ? `${resultadosBusqueda.length} resultado${resultadosBusqueda.length === 1 ? '' : 's'} para "${query.trim()}"`
              : `Sin resultados para "${query.trim()}" en ${nombreSupply}.`}
          </p>
        )}

        {(!buscando || resultadosBusqueda.length > 0) && (
          <BrandCatalogSection
            brandName={nombreSupply}
            products={buscando ? resultadosBusqueda : productosFiltrados}
            supplierBadge={null}
            showEstudioBadge={false}
            whatsapp={estudio.whatsapp || undefined}
            light
            staggeredMobile
          />
        )}

        {estudio.vende_cajas_surtidas && !buscando && categoriaActiva === 'Cartuchos' && (() => {
          const cartuchos = products.filter((p) => p.categoria === 'Cartuchos')
          return cartuchos.length > 0 ? (
            <CajaSurtidaWidget
              products={cartuchos}
              estudioId={estudio.id}
              estudioNombre={nombreSupply}
              mpConectado={estudio.mp_conectado}
              recargoPct={estudio.recargo_caja_surtida_pct || 0}
              comisionFija={estudio.comision_fija_override != null ? Number(estudio.comision_fija_override) : 2000}
              politicaEnvio={estudio.politica_envio || null}
              envioGratisMonto={estudio.envio_gratis_monto || null}
              estudioMunicipio={estudio.municipio || ''}
              light
            />
          ) : null
        })()}
      </div>

      <div id="mapa-supply" className="w-full max-w-5xl mx-auto px-4 mt-4 mb-6 scroll-mt-24">
        <MapaUbicacion
          lat={estudio.lat}
          lng={estudio.lng}
          departamento={estudio.departamento}
          municipio={estudio.municipio}
          nombre={estudio.nombre_supply || estudio.nombre}
          direccion={estudio.direccion || ''}
          accentColor="#2563EB"
        />
      </div>

      <div className="max-w-6xl mx-auto px-4 pb-5 flex justify-end">
        <ReportarContenidoButton
          tipoEntidad="proveedor_supply"
          entidadId={estudio.id}
          entidadNombre={estudio.nombre_supply || estudio.nombre}
          label="Reportar proveedor"
        />
      </div>

      <FooterSupply light />
      <SupplyMobileNav active={null} light />

      {searchParams.get('preview') === '1' && (
        <button
          type="button"
          onClick={() => {
            try {
              const guardado = localStorage.getItem(`${EDIT_TOKEN_KEY_PREFIX}${estudio.id}`) || localStorage.getItem('estudio_edit_token')
              if (guardado) {
                navigate(`?token=${encodeURIComponent(guardado)}`, { replace: true })
                return
              }
            } catch {}
            navigate(-1)
          }}
          className="fixed top-[72px] md:top-[88px] left-4 z-40 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-900/85 text-white text-[10px] font-black uppercase tracking-widest backdrop-blur-md shadow-lg hover:bg-gray-900 transition-colors cursor-pointer"
        >
          <ArrowLeft size={12} /> Volver a editar
        </button>
      )}

      {panelAbierto && (
        <EstudioSupplyOwnerPanel
          estudio={estudio}
          token={token}
          cloud_name={cloud_name}
          upload_preset={upload_preset}
          onClose={() => setPanelAbierto(false)}
          onEstudioUpdate={(nuevo) => setEstudio((e) => ({ ...e, ...nuevo }))}
        />
      )}
      <AvatarLightbox src={avatarOpen ? logoSupply : null} alt={nombreSupply} onClose={() => setAvatarOpen(false)} />
      <SalidaExternaModal destino={salidaExterna} modulo="supply" onClose={() => setSalidaExterna(null)} />
    </div>
  )
}
