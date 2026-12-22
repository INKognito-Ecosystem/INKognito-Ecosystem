import { useState, useEffect, useRef } from 'react'
import { useLoaderData, useParams, useNavigate, Link } from 'react-router'
import { ArrowLeft, ShoppingCart, Share2, Store, MapPin } from 'lucide-react'
import ProductImageGallery from '../ProductImageGallery'
import ProductImageThumbs from '../ProductImageThumbs'
import { SizeSelector } from './StoreProductCard'
import NavbarCategoryStore from './NavbarCategoryStore'
import EcosystemAppLauncher from '../common/EcosystemAppLauncher'
import StoreMobileNav from './StoreMobileNav'
import FooterStore from './FooterStore'
import EnvioGratisBadge from '../pedido/EnvioGratisBadge'
import { useStoreCart } from '../../contexts/StoreCartContext'
import { fetchCatalogEstudio } from '../../hooks/useCatalog'
import { seleccionarMuestraDinamica } from '../../lib/homeVitrina'
import { withRouteCache } from '../../lib/routeCache'
import { cloudinaryFill } from '../../lib/cloudinary'

const PANEL_URL = import.meta.env.VITE_PANEL_URL
const GOLD = '#C9A84C'
// Mismo azul que ya usa Mercado Libre/Mercado Pago para su marca (y que
// ya reutiliza el resto del ecosistema, ver MP_BLUE en ArtistaLandingPage.jsx).
const MP_BLUE = '#3483FA'

// Íconos reales de cada medio de pago, en circulitos como en Mercado Libre
// (Jose, 2026-09-27) — Visa/Mastercard/Efecty: URLs oficiales de la
// respuesta real de GET /v1/payment_methods de Mercado Pago (mlstatic.com).
// PSE: Mercado Pago solo ofrece un gif de 17x18px (se veía borroso
// agrandado) — reemplazado por el logo real de PSE, sacado de su propio
// sitio oficial (pse.com.co), no una insignia de texto inventada.
const MEDIOS_PAGO_ICONS = [
  { alt: 'Visa', src: 'https://http2.mlstatic.com/storage/logos-api-admin/d589be70-eb86-11e9-b9a8-097ac027487d-xl.png' },
  { alt: 'Mastercard', src: 'https://http2.mlstatic.com/storage/logos-api-admin/0daa1670-5c81-11ec-ae75-df2bef173be2-xl.svg' },
  // El logo real de PSE ya viene como una insignia circular completa
  // (fill=true) — a diferencia de Visa/Mastercard/Efecty (logos planos
  // sobre fondo transparente), no lleva relleno blanco alrededor.
  { alt: 'PSE', src: 'https://www.pse.com.co/o/adaptive-media/image/209838384/Preview-1000x0/logo-PSE_.jpg', fill: true },
  { alt: 'Efecty', src: 'https://http2.mlstatic.com/storage/logos-api-admin/e5ee1d00-f39b-11eb-8e0d-6f4af49bf82e-l.png' },
]

// Ficha de producto estilo Mercado Libre para Store (2026-09-17, Jose:
// "vamos a implementar lo que ya hicimos en supply... no importa donde se
// muestre la card, esta deberá abrir ese producto, no importa si es desde
// una tienda, destacados o desde su categoría") — calco de
// SupplyProductDetailPage.jsx, sin el branch de productos afiliados (Store
// no tiene ese concepto todavía) y con SizeSelector de StoreProductCard.jsx
// en vez de VariantSelectorSupply. El :id es un inventory.id de CUALQUIER
// variante del producto, mismo contrato que ya usa /api/product/:id sin
// cambios de backend.
export async function loader({ params }) {
  try {
    const res = await fetch(`${PANEL_URL}/api/product/${params.id}`)
    const data = await res.json()
    if (data.error) return { product: null, otrosProductos: [], tienda: null }

    // Módulo de tienda — mismos datos reales que ya muestran
    // TiendasDirectorioPage.jsx/EstudioTiendaPage.jsx: logo, municipio/
    // departamento (GET /api/estudios/:id, público, sin auth) + 2
    // productos más con su propia foto (fetchCatalogEstudio). En
    // paralelo, ninguno de los dos bloquea al otro.
    let otrosProductos = []
    let tienda = null
    if (data.estudio_id) {
      const [catalogoRes, estudioRes] = await Promise.all([
        fetchCatalogEstudio('store', data.estudio_id, { limit: 30 }),
        fetch(`${PANEL_URL}/api/estudios/${data.estudio_id}`).then(r => r.ok ? r.json() : null).catch(() => null),
      ])
      otrosProductos = seleccionarMuestraDinamica(catalogoRes.products, {
        count: 2,
        excludeName: data.name,
        seed: Date.now(),
      })
        .map(p => ({
          id: p.variantes?.[0]?.id ?? null,
          name: p.name,
          price: p.variantes?.[0]?.price ?? null,
          image_url: p.variantes?.[0]?.image_url ?? p.image_url ?? null,
        }))
        .filter(p => p.id != null)
      tienda = estudioRes
    }

    return { product: data, otrosProductos, tienda }
  } catch {
    return { product: null, otrosProductos: [], tienda: null }
  }
}

export async function clientLoader({ params, serverLoader }) {
  return withRouteCache(`prod:store:${params.id}`, () => serverLoader(), 90_000)
}

export function meta({ data, params }) {
  const product = data?.product
  const canonical = `${import.meta.env.VITE_SITE_URL}/store/producto/${params.id}`
  if (!product) {
    return [{ title: 'Producto no encontrado | INKognito Store' }]
  }
  const title = `${product.name} | INKognito Store`
  const description = product.descripcion || `${product.name} — disponible en INKognito Store, con envío a Urabá.`
  const imageUrl = product.variantes?.[0]?.image_url
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: canonical },
    ...(imageUrl ? [{ property: 'og:image', content: imageUrl }] : []),
    { tagName: 'link', rel: 'canonical', href: canonical },
  ]
}

export default function StoreProductDetailPage() {
  const { product, otrosProductos, tienda } = useLoaderData()
  const { id } = useParams()
  const navigate = useNavigate()
  const { items: cartItems, addItem, removeItem, setSingleItem } = useStoreCart()
  const heroRef = useRef(null)

  const [activeVariant, setActiveVariant] = useState(0)
  const [imgIdx, setImgIdx] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const [bloqueoMsg, setBloqueoMsg] = useState(null)
  const [justAdded, setJustAdded] = useState(false)
  const [shareMsg, setShareMsg] = useState(null)

  const variantes = product?.variantes ?? []

  // Abre mostrando la MISMA talla que el usuario tenía seleccionada en el
  // grid, no siempre la primera.
  useEffect(() => {
    if (!variantes.length) return
    const idx = variantes.findIndex(v => v.id === Number(id))
    setActiveVariant(idx >= 0 ? idx : 0)
  }, [id])

  useEffect(() => { setImgIdx(0) }, [activeVariant])

  // El navbar se vuelve sólido apenas la foto (cuadro fijo, no pantalla
  // completa) termina de pasar detrás de él.
  useEffect(() => {
    const onScroll = () => {
      if (!heroRef.current) return
      setScrolled(heroRef.current.getBoundingClientRect().bottom < 64)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!product) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-zinc-900 font-black">Producto no encontrado</p>
        <Link to="/store" className="font-bold underline underline-offset-2" style={{ color: GOLD }}>
          Volver a Store
        </Link>
      </div>
    )
  }

  const sizes = variantes.map(v => v.variant).filter(Boolean)
  const sel = variantes[activeVariant] || variantes[0] || {}
  const resolvedPrice = sel.price ? '$' + Math.round(sel.price).toLocaleString('es-CO') : null
  // Si la presentación elegida no tiene fotos propias, sigue siendo el mismo
  // producto: se muestran las de otra que sí las tenga (mismo criterio que las
  // cards) — sin esto, una foto subida a otra variante "no se veía".
  const fuenteFotos = sel.image_url ? sel : variantes.find(v => v.image_url)
  const images = fuenteFotos
    ? [fuenteFotos.image_url, fuenteFotos.image_url_2, fuenteFotos.image_url_3].filter(Boolean)
    : []
  const sinStock = (sel.stock ?? 0) <= 0

  const proveedorId = sel.estudio_id ?? product.estudio_id ?? null
  const proveedorNombre = sel.estudio_nombre_display || sel.estudio_nombre || product.estudio_nombre_display || product.estudio_nombre || null
  const proveedorSlug = sel.estudio_slug || product.estudio_slug || null
  const proveedorMp = sel.estudio_mp_conectado ?? product.estudio_mp_conectado ?? false

  // Misma convención de key que StoreProductCard.jsx: `${category}-${id}-
  // ${size}`, con `id` el nombre PELADO del producto (sin la talla ya
  // pegada) — StoreCartContext.addItem arma esa key sola a partir de
  // (product, category, size). Antes esta página pasaba `id: productId`
  // (que YA traía la talla pegada, "Nombre-Talla") Y ADEMÁS `sel.variant`
  // como el 3er argumento de talla, así que la key real que guardaba el
  // carrito quedaba con la talla dos veces ("categoria-Nombre-Talla-
  // Talla"), distinta de la que esta página comparaba para pintar el
  // botón como "ya agregado" — el carrito sí guardaba bien el producto
  // (por eso el contador del navbar se actualizaba), pero enCarrito acá
  // nunca daba true (Jose, 2026-09-17: "el botón espabiló pero no mostró
  // el número 1 de agregado, aunque en el navbar sí aparece").
  const cartKey = `${product.categoria}-${product.name}-${sel.variant || ''}`
  const enCarrito = cartItems.some(i => i.key === cartKey)

  const handleAdd = () => {
    const resultado = addItem({
      id: product.name,
      inventoryId: sel.id ?? null,
      name: product.name,
      price: resolvedPrice || '—',
      image: images[0] || '',
      stock: sel.stock ?? null,
      envioGratisTipo: product.envio_gratis_tipo || 'ninguno',
      estudioMunicipio: tienda?.municipio || product.estudio_municipio || null,
    }, product.categoria, sel.variant || '', {
      estudioId: proveedorId,
      estudioNombre: proveedorNombre,
      mpConectado: !!proveedorMp,
      politicaEnvio: product.estudio_politica_envio || 'cliente_paga',
      envioGratisMonto: product.estudio_envio_gratis_monto ?? null,
    })
    if (resultado && !resultado.ok) {
      setBloqueoMsg(`Ya tienes productos de ${resultado.nombreActual} en tu carrito — termina esa compra antes de agregar de otra tienda.`)
      setTimeout(() => setBloqueoMsg(null), 5000)
    }
  }

  // Parpadeo del botón al agregar (mismo criterio que
  // SupplyProductDetailPage.jsx) — feedback visual corto, no cambia el
  // estado real del carrito (eso ya lo hace enCarrito).
  const handleToggle = () => {
    if (enCarrito) {
      removeItem(cartKey)
      return
    }
    handleAdd()
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 500)
  }

  // "Comprar ahora" — setSingleItem() REEMPLAZA todo el carrito por este
  // único producto (no lo suma a lo que ya había) y navega directo a
  // /pedido/store.
  const handleComprarAhora = () => {
    if (sinStock) return
    const resultado = setSingleItem({
      id: product.name,
      inventoryId: sel.id ?? null,
      name: product.name,
      price: resolvedPrice || '—',
      image: images[0] || '',
      stock: sel.stock ?? null,
      envioGratisTipo: product.envio_gratis_tipo || 'ninguno',
      estudioMunicipio: tienda?.municipio || product.estudio_municipio || null,
    }, product.categoria, sel.variant || '', {
      estudioId: proveedorId,
      estudioNombre: proveedorNombre,
      mpConectado: !!proveedorMp,
      politicaEnvio: product.estudio_politica_envio || 'cliente_paga',
      envioGratisMonto: product.estudio_envio_gratis_monto ?? null,
    })
    if (resultado && !resultado.ok) {
      setBloqueoMsg(`Ya tienes productos de ${resultado.nombreActual} en tu carrito — termina esa compra antes de agregar de otra tienda.`)
      setTimeout(() => setBloqueoMsg(null), 5000)
      return
    }
    navigate('/pedido/store')
  }

  const handleShare = async () => {
    const url = `${window.location.origin}/store/producto/${sel.id ?? id}`
    if (navigator.share) {
      try { await navigator.share({ title: product.name, url }) } catch {}
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareMsg('Link copiado')
      setTimeout(() => setShareMsg(null), 2000)
    } catch {}
  }

  const infoBlock = (
    <div className="flex flex-col gap-3">
      <h1 className="text-sm font-medium leading-snug text-zinc-900">{product.name}</h1>
      {resolvedPrice && <p className="text-zinc-900 font-bold text-2xl">{resolvedPrice}</p>}
      <EnvioGratisBadge tipo={product.envio_gratis_tipo} ciudad={tienda?.municipio || product.estudio_municipio} variant="detail" />
      {/* Medio de pago — solo si ESTE proveedor está conectado
          (proveedorMp): si no, el cobro real no pasa por Mercado Pago (cae
          al flujo manual de WhatsApp/contraentrega), mostrar el logo igual
          sería prometer algo que no aplica para este producto. */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-sm font-semibold mr-0.5" style={{ color: MP_BLUE }}>Medios de pago:</span>
        {MEDIOS_PAGO_ICONS.map(({ alt, src, fill }) => (
          <span key={alt} className="w-7 h-7 rounded-full bg-white border border-zinc-200 flex items-center justify-center overflow-hidden flex-shrink-0">
            <img src={src} alt={alt} className={fill ? 'w-full h-full object-cover' : 'w-5 h-5 object-contain'} onError={(e) => { e.currentTarget.parentElement.style.display = 'none' }} />
          </span>
        ))}
      </div>
      {sinStock ? (
        <p className="text-red-500 text-xs font-bold">Agotado</p>
      ) : (sel.stock ?? 0) <= 3 && (
        <p className="text-yellow-600 text-xs font-bold">⚠️ Últimas {sel.stock}</p>
      )}
      {sizes.length > 0 && (
        <SizeSelector sizes={sizes} selIdx={activeVariant} onChange={setActiveVariant} />
      )}
      {product.descripcion && (
        <p className="text-zinc-600 text-sm leading-relaxed whitespace-pre-line">{product.descripcion}</p>
      )}
      {bloqueoMsg && (
        <p className="text-[11px] leading-snug text-amber-700 bg-amber-100 border border-amber-200 rounded-lg px-3 py-2">{bloqueoMsg}</p>
      )}
    </div>
  )

  // Orden tomado de la referencia real de Mercado Libre (misma decisión ya
  // usada en SupplyProductDetailPage.jsx): "Comprar ahora" primero (acción
  // principal, resuelve carrito+checkout de una), "Agregar al carrito"
  // debajo como secundaria.
  const ctaButtons = (
    <div className="flex flex-col gap-3">
      <button
        onClick={handleComprarAhora}
        disabled={sinStock}
        className={`w-full py-4 rounded-xl font-bold tracking-[0.1em] text-xs transition-all duration-300 ${
          sinStock ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed' : 'text-black hover:brightness-90'
        }`}
        style={sinStock ? {} : { backgroundColor: GOLD }}
      >
        {sinStock ? 'Sin stock' : 'Comprar ahora'}
      </button>
      {/* Sin estado "Agregado" (verde) a propósito, mismo criterio que
          Supply — el único feedback es el parpadeo (solo al agregar, ver
          handleToggle) y el badge sobre el ícono. */}
      <button
        onClick={handleToggle}
        disabled={sinStock}
        className={`w-full py-4 rounded-xl font-bold tracking-[0.1em] text-xs flex items-center justify-center gap-2 transition-all duration-200 border-2 ${justAdded ? 'cta-blink' : ''} ${
          sinStock ? 'border-zinc-200 text-zinc-400 cursor-not-allowed' : 'hover:bg-[#C9A84C]/10'
        }`}
        style={sinStock ? {} : { borderColor: GOLD, color: GOLD }}
      >
        <span className="relative flex-shrink-0">
          <ShoppingCart size={16} />
          {enCarrito && (
            <span className="absolute -top-2 -right-2 w-3.5 h-3.5 rounded-full text-black text-[9px] font-black flex items-center justify-center" style={{ backgroundColor: GOLD }}>
              1
            </span>
          )}
        </span>
        Agregar al carrito
      </button>
    </div>
  )

  // Cantidad disponible (2026-09-27, Jose) — antes solo se veía dentro del
  // carrito ("Quedan X", solo si stock bajo); esta es informativa y siempre
  // visible en la ficha, justo debajo del producto y encima de la tienda.
  const cantidadBlock = typeof sel.stock === 'number' && (
    <p className="text-sm"><span className="font-bold text-zinc-900">Cantidad:</span> <span className="font-semibold text-zinc-700">{sel.stock}</span></p>
  )

  // Módulo de tienda — debajo de los botones, mismos campos reales que ya
  // usan TiendasDirectorioPage.jsx/EstudioTiendaPage.jsx (logo_url,
  // municipio, departamento vía GET /api/estudios/:id). Sin reputación/
  // seguidores: no tenemos ese sistema. Lleva a la tienda real de ese
  // proveedor dentro del ecosistema.
  const proveedorBlock = proveedorNombre && (
    <div className="border border-zinc-200 rounded-xl overflow-hidden">
      <Link to={`/store/${proveedorSlug || `estudio/${proveedorId}`}`} className="flex items-center gap-3 px-4 py-3">
        <div className="w-11 h-11 rounded-full bg-zinc-100 overflow-hidden flex items-center justify-center flex-shrink-0">
          {tienda?.logo_url ? (
            <img src={cloudinaryFill(tienda.logo_url, 100, 100)} alt={proveedorNombre} className="w-full h-full object-cover" />
          ) : (
            <Store size={18} className="text-zinc-400" />
          )}
        </div>
        <div className="min-w-0">
          <p className="font-black text-sm text-zinc-900 truncate">{proveedorNombre}</p>
          {tienda?.municipio && (
            <p className="flex items-center gap-1 text-[11px] text-zinc-500 truncate">
              <MapPin size={11} className="flex-shrink-0" />
              {tienda.municipio}{tienda.departamento ? `, ${tienda.departamento}` : ''}
            </p>
          )}
        </div>
      </Link>
      {otrosProductos.length > 0 && (
        <div className="border-t border-zinc-100">
          {otrosProductos.map(p => (
            <Link
              key={p.id}
              to={`/store/producto/${p.id}`}
              className="flex items-center gap-3 px-4 py-3 border-b border-zinc-100 last:border-b-0 hover:bg-zinc-50"
            >
              <div className="w-20 h-20 rounded-lg bg-zinc-50 overflow-hidden flex-shrink-0">
                {p.image_url && <img src={p.image_url} alt={p.name} className="w-full h-full object-contain" />}
              </div>
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <span className="text-sm text-zinc-700 truncate">{p.name}</span>
                {p.price != null && (
                  <span className="text-sm font-bold text-zinc-900">
                    ${Math.round(p.price).toLocaleString('es-CO')}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
      {proveedorId && (
        <Link
          to={`/store/${proveedorSlug || `estudio/${proveedorId}`}`}
          className="flex items-center justify-between px-4 py-3 border-t border-zinc-100 text-sm font-bold"
          style={{ color: GOLD }}
        >
          Ir a la página del vendedor
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-white">

      {/* ===== MÓVIL — cuadro de foto estándar + navbar transparente ===== */}
      <div className="md:hidden">
        <div ref={heroRef} className="relative w-full aspect-square bg-zinc-50 border-b border-zinc-200">
          {images.length > 0 ? (
            <ProductImageGallery hoverScrub={false}
              images={images}
              alt={`${product.name}${sel.variant ? ' ' + sel.variant : ''}`}
              containerClassName="w-full h-full"
              imgClassName="w-full h-full object-contain"
              activeIndex={imgIdx}
              onIndexChange={setImgIdx}
              eager
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <p className="text-zinc-400 tracking-[0.3em] text-xs text-center px-6">{product.name}</p>
            </div>
          )}
        </div>

        <div className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${scrolled ? 'bg-white shadow-sm border-b border-zinc-200' : 'bg-transparent'}`}>
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3">
            <button
              onClick={() => navigate(-1)}
              aria-label="Volver"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-300 ${scrolled ? 'text-zinc-900' : 'bg-white/80 backdrop-blur-md text-zinc-900'}`}
            >
              <ArrowLeft size={18} />
            </button>
            <span />
            <div className="flex items-center gap-1.5">
              <div className={`rounded-full transition-colors duration-300 ${scrolled ? '' : 'bg-white/80 backdrop-blur-md'}`}>
                <EcosystemAppLauncher current="store" theme="light" />
              </div>
              <button
                onClick={handleShare}
                aria-label="Compartir"
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-300 ${scrolled ? 'text-zinc-900' : 'bg-white/80 backdrop-blur-md text-zinc-900'}`}
              >
                <Share2 size={18} />
              </button>
            </div>
          </div>
        </div>

        {shareMsg && (
          <div className="fixed top-16 inset-x-0 z-50 flex justify-center px-4">
            <p className="bg-zinc-900 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg">{shareMsg}</p>
          </div>
        )}

        <div className="px-5 py-6 pb-6 flex flex-col gap-6">
          <ProductImageThumbs images={images} activeIndex={imgIdx} onSelect={setImgIdx} />
          {infoBlock}
          {ctaButtons}
          {cantidadBlock}
          {proveedorBlock}
        </div>

        <StoreMobileNav active={null} />
      </div>

      {/* ===== ESCRITORIO — Ficha de producto estilo Mercado Libre PC ===== */}
      <div className="hidden md:block min-h-screen bg-zinc-100">
        <NavbarCategoryStore pageName={product.categoria || 'Producto'} hideMenu />
        <div className="pt-24 pb-8 max-w-6xl mx-auto px-6 space-y-5">
          {/* Breadcrumb + Compartir */}
          <div className="flex items-center justify-between gap-4 text-xs text-zinc-500">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-1 font-semibold text-zinc-700 hover:text-[#9A7B2C] cursor-pointer"
              >
                <ArrowLeft size={14} /> Volver
              </button>
              <span className="text-zinc-300">|</span>
              <Link to="/store" className="hover:text-[#9A7B2C]">Inicio</Link>
              <span className="text-zinc-300">/</span>
              <Link to="/store/categorias" className="hover:text-[#9A7B2C]">Categorías</Link>
              {product.categoria && (
                <>
                  <span className="text-zinc-300">/</span>
                  <span className="text-zinc-700 font-semibold truncate">{product.categoria}</span>
                </>
              )}
            </div>
            <div className="relative flex-shrink-0">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-zinc-200 hover:border-[#C9A84C] text-zinc-700 hover:text-[#9A7B2C] font-semibold transition-colors cursor-pointer"
              >
                <Share2 size={13} /> Compartir
              </button>
              {shareMsg && (
                <span className="absolute right-0 top-full mt-1.5 bg-zinc-900 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-md whitespace-nowrap">
                  {shareMsg}
                </span>
              )}
            </div>
          </div>

          {/* Tarjeta principal estilo Mercado Libre: galería izquierda + caja de compra fija derecha */}
          <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs p-6 lg:p-8">
            <div className="grid grid-cols-12 gap-8 items-start">
              {/* Galería izquierda (7 cols) */}
              <div className="col-span-7 space-y-4">
                <div className="flex gap-4 items-start">
                  {images.length > 1 && (
                    <div className="flex flex-col gap-2 w-16 flex-shrink-0">
                      {images.map((src, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setImgIdx(i)}
                          className={`w-16 h-16 rounded-xl overflow-hidden border-2 bg-zinc-50 p-1 cursor-pointer transition-all ${
                            i === imgIdx ? 'border-[#C9A84C] ring-2 ring-[#C9A84C]/20' : 'border-zinc-200 hover:border-zinc-400'
                          }`}
                        >
                          <img src={src} alt="" className="w-full h-full object-contain" />
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="flex-1 aspect-square bg-zinc-50 rounded-2xl overflow-hidden border border-zinc-200/80">
                    {images.length > 0 ? (
                      <ProductImageGallery
                        hoverScrub={false}
                        images={images}
                        alt={`${product.name}${sel.variant ? ' ' + sel.variant : ''}`}
                        containerClassName="w-full h-full"
                        imgClassName="w-full h-full object-contain"
                        activeIndex={imgIdx}
                        onIndexChange={setImgIdx}
                        eager
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <p className="text-zinc-400 uppercase tracking-[0.25em] text-[10px] font-bold text-center px-6">{product.name}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Caja de compra enmarcada derecha (5 cols, sticky) */}
              <div className="col-span-5 sticky top-24 space-y-4">
                <div className="rounded-2xl border border-zinc-200 bg-white p-5 lg:p-6 flex flex-col gap-5">
                  {infoBlock}
                  {cantidadBlock}
                  {ctaButtons}
                </div>
                {proveedorBlock}
              </div>
            </div>
          </div>
        </div>
      </div>

      <FooterStore />
    </div>
  )
}
