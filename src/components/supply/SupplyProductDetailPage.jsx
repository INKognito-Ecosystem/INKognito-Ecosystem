import { useState, useEffect, useRef } from 'react'
import { useLoaderData, useParams, useNavigate, Link } from 'react-router'
import { ArrowLeft, ShoppingCart, Share2, Store, MapPin, ExternalLink, Star, Flame } from 'lucide-react'
import ProductImageGallery from '../ProductImageGallery'
import ProductImageThumbs from '../ProductImageThumbs'
import { VariantSelectorSupply } from './SupplyProductCard'
import NavbarCategory from './NavbarCategory'
import EcosystemAppLauncher from '../common/EcosystemAppLauncher'
import SupplyMobileNav from './SupplyMobileNav'
import FooterSupply from './FooterSupply'
import EnvioGratisBadge from '../pedido/EnvioGratisBadge'
import { useSupplyCart } from '../../contexts/SupplyCartContext'
import { fetchCatalogEstudio, fetchCatalogPage } from '../../hooks/useCatalog'
import { seleccionarMuestraDinamica } from '../../lib/homeVitrina'
import { withRouteCache } from '../../lib/routeCache'
import { cloudinaryFill } from '../../lib/cloudinary'
import { getAffiliateMeta } from '../../data/affiliateMeta'
import { trackAffiliateClick } from '../../lib/trackAffiliateClick'

const PANEL_URL = import.meta.env.VITE_PANEL_URL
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

// Mismo criterio de nombre por plataforma que SupplyProductCard.jsx/
// ProductLandingPage.jsx — solo para la insignia/CTA de un producto
// afiliado, no repite su lógica completa.
const PLATAFORMA_LABEL = {
  hotmart: 'Hotmart',
  amazon: 'Amazon',
  aliexpress: 'AliExpress',
  mercadolibre: 'Mercado Libre',
}

// Ficha de producto estilo Mercado Libre (2026-09-15) — piloto: solo se
// llega acá desde SupplyProductCard.jsx cuando light=true (hoy solo
// Cartuchos, ver CartridgesPage.jsx). El :id es un inventory.id de
// CUALQUIER variante del producto — mismo contrato que ya usa /p/:id
// (ProductLandingPage.jsx) contra /api/product/:id, sin cambios de
// backend. A diferencia de esa landing (pensada para tráfico externo de
// anuncios, 2 columnas, fondo negro), esta es navegación interna desde el
// grid: en móvil la foto va en un cuadro ESTÁNDAR (aspect-square, igual
// para todos los productos sin importar las proporciones reales de la
// foto — 2026-09-15, Jose: "esa foto es algo larga por eso quedó tan
// grande... el cuadro que contenga la foto debe ser estándar") con navbar
// transparente que se vuelve sólido apenas la foto pasa detrás; en PC,
// donde "aún no se ha organizado bien" este rediseño, se queda en un
// layout simple de 2 columnas.
export async function loader({ params }) {
  try {
    const res = await fetch(`${PANEL_URL}/api/product/${params.id}`)
    const data = await res.json()
    if (data.error) return { product: null, otrosProductos: [], tienda: null, relacionadosAfiliados: [] }

    let otrosProductos = []
    let tienda = null
    let relacionadosAfiliados = []

    if (data.tipo === 'afiliado' && data.categoria) {
      try {
        const page = await fetchCatalogPage('supply', { categoria: data.categoria, tipo: 'afiliado', limit: 12 })
        relacionadosAfiliados = (page.items || [])
          .filter(p => p.name !== data.name)
          .map(p => ({
            id: p.variantes?.[0]?.id ?? p.id ?? null,
            name: p.name,
            categoria: p.categoria,
            tipo: p.tipo,
            plataforma: p.plataforma,
            image_url: p.variantes?.[0]?.image_url ?? p.image_url ?? null,
            variantes: p.variantes,
          }))
          .filter(p => p.id != null)
      } catch {}
    } else if (data.estudio_id) {
      const [catalogoRes, estudioRes] = await Promise.all([
        fetchCatalogEstudio('supply', data.estudio_id, { limit: 30 }),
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

    return { product: data, otrosProductos, tienda, relacionadosAfiliados }
  } catch {
    return { product: null, otrosProductos: [], tienda: null, relacionadosAfiliados: [] }
  }
}

export async function clientLoader({ params, serverLoader }) {
  return withRouteCache(`prod:supply:${params.id}`, () => serverLoader(), 90_000)
}

export function meta({ data, params }) {
  const product = data?.product
  const siteUrl = import.meta.env.VITE_SITE_URL || 'https://inkognito-ecosystem.com'
  const canonical = `${siteUrl}/supply/producto/${params.id}`
  if (!product) {
    return [{ title: 'Producto no encontrado | INKognito Supply' }]
  }
  const title = `${product.name} | INKognito Supply`
  const description = product.descripcion || `${product.name} — disponible en INKognito Supply, con envío a toda Colombia.`
  const imageUrl = product.variantes?.[0]?.image_url || product.image_url
  const esAfiliado = product.tipo === 'afiliado'
  const esCurso = product.categoria === 'Cursos'
  const affMeta = esAfiliado ? getAffiliateMeta({ ...product, id: Number(params.id) }) : null
  const firstPrice = product.variantes?.[0]?.price

  const jsonLd = esCurso
    ? {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: product.name,
        description,
        url: canonical,
        ...(imageUrl ? { image: imageUrl } : {}),
        provider: { '@type': 'Organization', name: 'Hotmart · INKognito Supply' },
        ...(affMeta?.rating ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: affMeta.rating,
            reviewCount: Number(String(affMeta.reviews || '1').replace(/[^\d]/g, '')) || 1,
          },
        } : {}),
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description,
        url: canonical,
        ...(imageUrl ? { image: imageUrl } : {}),
        ...(product.marca ? { brand: { '@type': 'Brand', name: product.marca } } : {}),
        ...(firstPrice > 0 ? {
          offers: {
            '@type': 'Offer',
            price: Math.round(firstPrice),
            priceCurrency: 'COP',
            availability: (product.variantes?.[0]?.stock ?? 0) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            url: canonical,
          },
        } : {}),
        ...(affMeta?.rating ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: affMeta.rating,
            reviewCount: Number(String(affMeta.reviews || '1').replace(/[^\d]/g, '')) || 1,
          },
        } : {}),
      }

  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: canonical },
    ...(imageUrl ? [{ property: 'og:image', content: imageUrl }] : []),
    { tagName: 'link', rel: 'canonical', href: canonical },
    { 'script:ld+json': jsonLd },
  ]
}

export default function SupplyProductDetailPage() {
  const { product, otrosProductos, tienda, relacionadosAfiliados = [] } = useLoaderData()
  const { id } = useParams()
  const navigate = useNavigate()
  const { items: cartItems, addItem, removeItem, setSingleItem } = useSupplyCart()
  const heroRef = useRef(null)

  const [activeVariant, setActiveVariant] = useState(0)
  const [imgIdx, setImgIdx] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const [bloqueoMsg, setBloqueoMsg] = useState(null)
  const [justAdded, setJustAdded] = useState(false)
  const [shareMsg, setShareMsg] = useState(null)

  const variantes = product?.variantes ?? []

  // Abre mostrando la MISMA variante que el usuario tenía seleccionada en
  // el grid, no siempre la primera.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (!variantes.length) return
    const idx = variantes.findIndex(v => v.id === Number(id))
    setActiveVariant(idx >= 0 ? idx : 0)
  }, [id])

  useEffect(() => { setImgIdx(0) }, [activeVariant])

  // El navbar se vuelve sólido apenas la foto (cuadro fijo, no pantalla
  // completa) termina de pasar detrás de él — se mide el cuadro real en
  // vez de una fracción de la pantalla, para que funcione igual sin
  // importar el tamaño de pantalla.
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
        <Link to="/supply/cartridges" className="text-blue-500 text-sm font-bold underline underline-offset-2">
          Volver a Supply
        </Link>
      </div>
    )
  }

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

  // Productos afiliados (Hotmart/Amazon/AliExpress) — cursos, kit externo,
  // recursos, o cualquier producto futuro con tipo='afiliado' en CUALQUIER
  // categoría (2026-09-15, Jose: "si un x producto se muestra en
  // destacados... debería poder abrir la page de ese producto, sea físico
  // o afiliado, inclusive si estoy en una tienda"). Antes esta ficha solo
  // se abría para productos físicos (SupplyProductCard.jsx bloqueaba el
  // clic con `!esAfiliado`); ahora cualquier producto abre ESTA misma
  // ficha, sin duplicar la ficha de producto de afiliados vs. física en
  // dos archivos distintos — sin carrito, variantes ni stock (no aplican),
  // con un solo CTA hacia la plataforma real.
  const esAfiliado = product.tipo === 'afiliado'
  const afiliadoUrl = product.url_ventas || product.url_checkout
  const plataformaLabel = PLATAFORMA_LABEL[product.plataforma] || product.plataforma || 'Afiliado'
  const affiliateMeta = esAfiliado ? getAffiliateMeta({ ...product, id: sel.id ?? product.id }) : null
  // "Adquirir curso en X" (2026-09-15, Jose) — solo para Cursos; cualquier
  // otra categoría afiliada usa un verbo genérico que no asume qué es.
  const ctaLabel = product.categoria === 'Cursos' ? `Adquirir curso en ${plataformaLabel}` : `Ver en ${plataformaLabel}`

  const proveedorId = sel.estudio_id ?? product.estudio_id ?? null
  const proveedorNombre = sel.estudio_nombre_supply || sel.estudio_nombre || product.estudio_nombre_supply || product.estudio_nombre || null
  const proveedorSlug = sel.estudio_slug || product.estudio_slug || null
  const proveedorMp = sel.estudio_mp_conectado ?? product.estudio_mp_conectado ?? false

  const productId = product.name + (sel.variant ? '-' + sel.variant : '')
  const cartKey = `${product.categoria}-${productId}`
  const enCarrito = cartItems.some(i => i.key === cartKey)

  const handleAdd = () => {
    const resultado = addItem({
      id: productId,
      inventoryId: sel.id ?? null,
      name: product.name + (sel.variant ? ` (${sel.variant})` : ''),
      price: resolvedPrice || '—',
      brand: product.categoria || '',
      image: images[0] || '',
      envioGratisTipo: product.envio_gratis_tipo || 'ninguno',
      estudioMunicipio: tienda?.municipio || product.estudio_municipio || null,
    }, product.categoria, {
      estudioId: proveedorId,
      estudioNombre: proveedorNombre,
      mpConectado: !!proveedorMp,
      politicaEnvio: product.estudio_politica_envio || 'cliente_paga',
      envioGratisMonto: product.estudio_envio_gratis_monto ?? null,
    })
    if (!resultado.ok) {
      setBloqueoMsg(`Ya tienes productos de ${resultado.nombreActual} en tu carrito — termina esa compra antes de agregar de otro proveedor.`)
      setTimeout(() => setBloqueoMsg(null), 5000)
    }
  }

  // Parpadeo del botón al agregar (2026-09-15, Jose: "el agregar al
  // carrito debería de parpadear cuando agregue") — feedback visual corto,
  // no cambia el estado real del carrito (eso ya lo hace enCarrito).
  const handleToggle = () => {
    if (enCarrito) {
      removeItem(cartKey)
      return
    }
    handleAdd()
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 500)
  }

  // "Comprar ahora" (2026-09-15, referencia de Mercado Libre) — mismo
  // patrón que PedidoOnlineButton en ProductLandingPage.jsx:
  // setSingleItem() REEMPLAZA todo el carrito por este único producto
  // (no lo suma a lo que ya había) y navega directo a /pedido/supply.
  const handleComprarAhora = () => {
    if (sinStock) return
    const resultado = setSingleItem({
      id: productId,
      inventoryId: sel.id ?? null,
      name: product.name + (sel.variant ? ` (${sel.variant})` : ''),
      price: resolvedPrice || '—',
      brand: product.categoria || '',
      image: images[0] || '',
      envioGratisTipo: product.envio_gratis_tipo || 'ninguno',
      estudioMunicipio: tienda?.municipio || product.estudio_municipio || null,
    }, product.categoria, {
      estudioId: proveedorId,
      estudioNombre: proveedorNombre,
      mpConectado: !!proveedorMp,
      politicaEnvio: product.estudio_politica_envio || 'cliente_paga',
      envioGratisMonto: product.estudio_envio_gratis_monto ?? null,
    })
    if (!resultado.ok) {
      setBloqueoMsg(`Ya tienes productos de ${resultado.nombreActual} en tu carrito — termina esa compra antes de agregar de otro proveedor.`)
      setTimeout(() => setBloqueoMsg(null), 5000)
      return
    }
    navigate('/pedido/supply')
  }

  // Compartir (2026-09-15, Jose: "quitar el botón del carrito y poner un
  // botón de compartir, para que puedan compartir el producto con otros
  // tatuadores") — reemplaza al botón de carrito del navbar superior
  // (el carrito sigue accesible desde la barra inferior). Web Share API
  // nativa en móvil (abre el selector de WhatsApp/etc. del sistema); en
  // navegadores sin soporte, copia el link.
  const handleShare = async () => {
    const url = `${window.location.origin}/supply/producto/${sel.id ?? id}`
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
      {/* Título chico, sin mayúsculas forzadas (2026-09-15, Jose: "el
          nombre del producto ahora será mucho más pequeño, lo que ayuda a
          poner más datos en él") — mismo criterio que un título real de
          marketplace: deja espacio para nombres largos/con más
          información (marca, calibre, cantidad) sin dominar la pantalla. */}
      {esAfiliado && (
        <p className="uppercase tracking-[0.2em] text-amber-600 text-[10px] font-bold">
          {plataformaLabel}{product.categoria ? ` · ${product.categoria}` : ''}
        </p>
      )}
      <h1 className="text-sm font-medium leading-snug text-zinc-900">{product.name}</h1>
      {esAfiliado && affiliateMeta && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {affiliateMeta.priceLabel && (
            <p className="text-zinc-900 font-bold text-2xl">{affiliateMeta.priceLabel}</p>
          )}
          {affiliateMeta.rating && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-zinc-800">
              <Star size={14} className="text-amber-500 fill-amber-500" />
              {affiliateMeta.rating}
              {affiliateMeta.reviews && <span className="font-normal text-zinc-500">({affiliateMeta.reviews} reseñas)</span>}
            </span>
          )}
          {affiliateMeta.temperatura && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600">
              <Flame size={14} className="text-orange-500 fill-orange-500" />
              {affiliateMeta.temperatura}° Hotmart
            </span>
          )}
          {affiliateMeta.shipping && (
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              {affiliateMeta.shipping}
            </span>
          )}
        </div>
      )}
      {!esAfiliado && (
        <>
          {/* Precio con el peso estándar de marketplace, no font-black (Jose:
              "la tipografía de los precios está algo gruesa"). */}
          {resolvedPrice && <p className="text-zinc-900 font-bold text-2xl">{resolvedPrice}</p>}
          <EnvioGratisBadge tipo={product.envio_gratis_tipo} ciudad={tienda?.municipio || product.estudio_municipio} variant="detail" />
          {/* Medio de pago (2026-09-15, Jose: "debajo del precio, por el
              método de pago, que es Mercado Pago") — solo si ESTE proveedor
              está conectado (proveedorMp): si no, el cobro real no pasa por
              Mercado Pago (cae al flujo manual de WhatsApp/Nequi), mostrar el
              logo igual sería prometer algo que no aplica para este producto. */}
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
          {variantes.length > 1 && (
            <VariantSelectorSupply variantObjs={variantes} selIdx={activeVariant} onChange={setActiveVariant} light />
          )}
        </>
      )}
      {product.descripcion && (
        <p className="text-zinc-600 text-sm leading-relaxed whitespace-pre-line">{product.descripcion}</p>
      )}
      {esAfiliado && product.categoria === 'Cursos' && (
        <p className="text-zinc-500 text-[10px] uppercase tracking-widest">Acceso inmediato · Aprende a tu ritmo</p>
      )}
      {/* TODO fase 2: "productos similares" (de OTRAS tiendas, por
          categoría/afinidad) — distinto de "más de esta tienda", que ya
          se construyó más abajo en proveedorBlock (2026-09-15). */}
      {bloqueoMsg && (
        <p className="text-[11px] leading-snug text-amber-700 bg-amber-100 border border-amber-200 rounded-lg px-3 py-2">{bloqueoMsg}</p>
      )}
    </div>
  )

  // Afiliado (Hotmart/Amazon/AliExpress) — un solo CTA hacia la
  // plataforma real, nunca "agregar al carrito" (no hay carrito real acá).
  // "Adquirir curso en X" para Cursos (2026-09-15, Jose), "Ver en X" para
  // cualquier otra categoría afiliada.
  const ctaButtons = esAfiliado ? (
    afiliadoUrl && (
      <a
        href={afiliadoUrl}
        target="_blank"
        rel="noopener noreferrer sponsored"
        onClick={() => trackAffiliateClick({
          inventoryId: sel?.id ?? Number(id) ?? null,
          product: product.name,
          module: 'supply',
          categoria: product.categoria,
          plataforma: product.plataforma || 'Hotmart',
          destinoUrl: afiliadoUrl,
        })}
        className="w-full inline-flex items-center justify-center gap-2 py-4 rounded-xl font-bold tracking-[0.1em] text-xs bg-amber-500 text-black hover:bg-amber-400 transition-all duration-300"
      >
        {ctaLabel} <ExternalLink size={14} />
      </a>
    )
  ) : (
    // Orden tomado de la referencia real de Mercado Libre que mandó Jose:
    // "Comprar ahora" primero (acción principal, resuelve carrito+checkout
    // de una), "Agregar al carrito" debajo como secundaria.
    <div className="flex flex-col gap-3">
      <button
        onClick={handleComprarAhora}
        disabled={sinStock}
        className={`w-full py-4 rounded-xl font-bold tracking-[0.1em] text-xs transition-all duration-300 ${
          sinStock ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed' : 'bg-blue-500 text-white hover:bg-blue-600'
        }`}
      >
        {sinStock ? 'Sin stock' : 'Comprar ahora'}
      </button>
      {/* Sin estado "Agregado" (verde) a propósito (2026-09-15, Jose: "que
          no se modifique a verde, solo parpadea, y se suma el número uno
          encima del ícono, y se quita si presiono nuevamente, esta vez
          sin parpadeo") — el único feedback es el parpadeo (solo al
          agregar, ver handleToggle) y el badge sobre el ícono. */}
      <button
        onClick={handleToggle}
        disabled={sinStock}
        className={`w-full py-4 rounded-xl font-bold tracking-[0.1em] text-xs flex items-center justify-center gap-2 transition-all duration-200 border-2 ${justAdded ? 'cta-blink' : ''} ${
          sinStock ? 'border-zinc-200 text-zinc-400 cursor-not-allowed' : 'border-blue-500 text-blue-500 hover:bg-blue-50'
        }`}
      >
        <span className="relative flex-shrink-0">
          <ShoppingCart size={16} />
          {enCarrito && (
            <span className="absolute -top-2 -right-2 w-3.5 h-3.5 rounded-full bg-blue-500 text-white text-[9px] font-black flex items-center justify-center">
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
  const cantidadBlock = !esAfiliado && typeof sel.stock === 'number' && (
    <p className="text-sm"><span className="font-bold text-zinc-900">Cantidad:</span> <span className="font-semibold text-zinc-700">{sel.stock}</span></p>
  )

  // Módulo de tienda — debajo de los botones (2026-09-15, referencia real
  // de Mercado Libre que mandó Jose, corregida: "no debe aparecer un
  // ícono de una tienda sino el logo de la tienda real, tal como aparece
  // en proveedores... debe mostrar sus datos geográficos, su producto
  // también debe cargar su propia foto"). Mismos campos reales que ya usan
  // SupplyProveedoresPage.jsx/EstudioSupplyPage.jsx (logo_url, municipio,
  // departamento vía GET /api/estudios/:id) — nada inventado. Sin
  // reputación/seguidores/MercadoLíder: no tenemos ese sistema. Lleva a
  // la tienda real de ese proveedor dentro del ecosistema.
  const proveedorBlock = proveedorNombre && (
    <div className="border border-zinc-200 rounded-xl overflow-hidden">
      <Link to={`/supply/${proveedorSlug || `estudio/${proveedorId}`}`} className="flex items-center gap-3 px-4 py-3">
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
              to={`/supply/producto/${p.id}`}
              className="flex items-center gap-3 px-4 py-3 border-b border-zinc-100 last:border-b-0 hover:bg-zinc-50"
            >
              {/* Foto más grande + nombre/precio en dos filas (2026-09-15,
                  Jose: "la imagen del producto más grande, y que el
                  nombre y precio ocupen dos filas, y no una como ahora"). */}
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
          to={`/supply/${proveedorSlug || `estudio/${proveedorId}`}`}
          className="flex items-center justify-between px-4 py-3 border-t border-zinc-100 text-blue-500 text-sm font-bold"
        >
          Ir a la página del vendedor
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  )

  const relacionadosConfig = {
    Cursos: { titulo: 'Más cursos disponibles', ruta: '/supply/aprende/cursos' },
    Recursos: { titulo: 'Más recursos', ruta: '/supply/aprende/recursos' },
  }[product.categoria] || { titulo: `Más en ${product.categoria || 'Supply'}`, ruta: '/supply' }

  const relacionadosBlock = esAfiliado && relacionadosAfiliados.length > 0 && (
    <div className="pt-2 border-t border-zinc-100">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-xs font-black tracking-[0.14em] text-zinc-900">
          {relacionadosConfig.titulo}
        </h2>
        <Link
          to={relacionadosConfig.ruta}
          className="text-[11px] font-bold text-blue-600 hover:text-blue-700 whitespace-nowrap"
        >
          Ver todo →
        </Link>
      </div>
      <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory -mx-5 px-5 md:mx-0 md:px-0 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {relacionadosAfiliados.map(rel => {
          const relMeta = getAffiliateMeta(rel)
          return (
            <Link
              key={rel.id}
              to={`/supply/producto/${rel.id}`}
              className="group snap-start flex-shrink-0 w-[156px] sm:w-[176px] border border-zinc-200 hover:border-blue-400 rounded-2xl overflow-hidden bg-white flex flex-col transition-all duration-200 hover:shadow-sm"
            >
              <div className="w-full aspect-square bg-zinc-50 border-b border-zinc-100 overflow-hidden flex items-center justify-center p-2">
                {rel.image_url ? (
                  <img
                    src={rel.image_url}
                    alt={rel.name}
                    loading="lazy"
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <span className="text-[10px] font-bold uppercase text-zinc-400 text-center px-2">{rel.name}</span>
                )}
              </div>
              <div className="p-2.5 flex flex-col gap-1 flex-1 min-w-0">
                <p className="text-[11.5px] font-semibold text-zinc-900 leading-snug line-clamp-2 [text-wrap:pretty] break-words group-hover:text-blue-600 transition-colors">
                  {rel.name}
                </p>
                {relMeta && (
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] mt-auto pt-0.5">
                    {relMeta.rating && (
                      <span className="inline-flex items-center gap-0.5 font-bold text-zinc-800">
                        <Star size={10} className="text-amber-500 fill-amber-500" />
                        {relMeta.rating}
                      </span>
                    )}
                    {relMeta.temperatura && (
                      <span className="inline-flex items-center gap-0.5 font-bold text-orange-600">
                        <Flame size={10} className="text-orange-500 fill-orange-500" />
                        {relMeta.temperatura}°
                      </span>
                    )}
                    {relMeta.priceLabel && (
                      <span className="font-black text-zinc-900">{relMeta.priceLabel}</span>
                    )}
                  </div>
                )}
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-white">

      {/* ===== MÓVIL — cuadro de foto estándar (mismo tamaño para todos
          los productos, sin importar el alto/ancho real de la imagen) +
          navbar transparente ===== */}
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
            {/* Antes mostraba el nombre del producto acá al hacer scroll
                (2026-09-15, Jose: "quita el texto que aparece en el
                navbar cuando hago scroll") — la barra sólida se queda sin
                título, solo volver/compartir. */}
            <span />
            <div className="flex items-center gap-1.5">
              <div className={`rounded-full transition-colors duration-300 ${scrolled ? '' : 'bg-white/80 backdrop-blur-md'}`}>
                <EcosystemAppLauncher current="supply" theme="light" />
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
          {relacionadosBlock}
        </div>

        <SupplyMobileNav active="categorias" light />
      </div>

      {/* ===== ESCRITORIO — Ficha de producto estilo Mercado Libre PC ===== */}
      <div className="hidden md:block min-h-screen bg-zinc-100">
        <NavbarCategory pageName={product.categoria || 'Producto'} hideMenu light />
        <div className="pt-24 pb-8 max-w-6xl mx-auto px-6 space-y-5">
          {/* Breadcrumb + Compartir */}
          <div className="flex items-center justify-between gap-4 text-xs text-zinc-500">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-1 font-semibold text-zinc-700 hover:text-blue-600 cursor-pointer"
              >
                <ArrowLeft size={14} /> Volver
              </button>
              <span className="text-zinc-300">|</span>
              <Link to="/supply" className="hover:text-blue-600">Inicio</Link>
              <span className="text-zinc-300">/</span>
              <Link to="/supply/categorias" className="hover:text-blue-600">Categorías</Link>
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-zinc-200 hover:border-blue-400 text-zinc-700 hover:text-blue-600 font-semibold transition-colors cursor-pointer"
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
                            i === imgIdx ? 'border-blue-600 ring-2 ring-blue-500/15' : 'border-zinc-200 hover:border-zinc-400'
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

          {relacionadosBlock && (
            <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs p-6">
              {relacionadosBlock}
            </div>
          )}
        </div>
      </div>

      <FooterSupply light />
    </div>
  )
}
