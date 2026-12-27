import { useState, useEffect } from 'react'
import { Link, useParams, useLoaderData, useNavigate } from 'react-router'
import { FaWhatsapp } from 'react-icons/fa'
import { Package, ExternalLink, Truck, Shield, ShieldCheck, MessageSquare, Zap, Globe, CalendarCheck } from 'lucide-react'
import EcosystemNavbar from '../ecosystem/EcosystemNavbar'
import ProductImageGallery from '../ProductImageGallery'
import { useSupplyCart } from '../../contexts/SupplyCartContext'
import { useStoreCart } from '../../contexts/StoreCartContext'
import { useGymCart } from '../../contexts/GymCartContext'
import { useSupleCart } from '../../contexts/SupleCartContext'

const PANEL_URL  = import.meta.env.VITE_PANEL_URL
const WA_NUMBER  = import.meta.env.VITE_WHATSAPP_NUMBER || ''

const PLATAFORMA_LABEL = {
  amazon:       'Amazon',
  aliexpress:   'AliExpress',
  mercadolibre: 'Mercado Libre',
  hotmart:      'Hotmart',
  dropi:        'Dropi',
}

const PLATAFORMA_BADGE = {
  hotmart:      { emoji: '📚', text: 'Curso digital — acceso inmediato tras la compra' },
  amazon:       { emoji: '📦', text: 'Producto físico — entregado por Amazon' },
  aliexpress:   { emoji: '📦', text: 'Producto físico — envío internacional desde AliExpress' },
  mercadolibre: { emoji: '🛍️', text: 'Producto físico — disponible en Mercado Libre' },
  dropi:        { emoji: '📦', text: 'Producto físico — pago contraentrega al recibir' },
}

const PLATAFORMA_TRUST = {
  hotmart: [
    { Icon: Zap,          text: 'Acceso inmediato — link directo a tu cuenta tras la compra' },
    { Icon: Shield,       text: 'Garantía de 7 días incluida por Hotmart' },
    { Icon: ExternalLink, text: 'Millones de estudiantes en Latinoamérica' },
  ],
  amazon: [
    { Icon: Truck,        text: 'Envío gestionado directamente por Amazon' },
    { Icon: Shield,       text: 'Compra protegida por Amazon' },
    { Icon: ExternalLink, text: 'La tienda online más grande del mundo' },
  ],
  aliexpress: [
    { Icon: Truck,        text: 'Envío internacional con seguimiento en tiempo real' },
    { Icon: Shield,       text: 'Protección al comprador incluida por AliExpress' },
    { Icon: ExternalLink, text: 'Millones de productos verificados' },
  ],
  mercadolibre: [
    { Icon: Truck,        text: 'Envío con Mercado Envíos — seguimiento en tiempo real' },
    { Icon: Shield,       text: 'Compra protegida por Mercado Libre' },
    { Icon: ExternalLink, text: 'Plataforma líder de comercio en Colombia' },
  ],
  dropi: [
    { Icon: Truck,        text: 'Contraentrega — pagas en efectivo solo cuando el producto llega a tu puerta' },
    { Icon: Shield,       text: 'Compra segura respaldada por Dropi y su red de transportadoras' },
    { Icon: Package,      text: 'Producto listo para despacho inmediato' },
  ],
}

const PLATAFORMA_TRUST_FALLBACK = [
  { Icon: Shield,       text: 'Compra directamente en la tienda oficial del producto' },
  { Icon: ExternalLink, text: 'Proceso de compra 100% en línea — sin intermediarios' },
  { Icon: Truck,        text: 'Envío y entrega gestionados por la plataforma' },
]

const MODULE_ACCENT = {
  supply:      '#3B82F6',
  store:       '#C9A84C',
  suplementos: '#9E9E9E',
  gym:         '#A1A1AA',
  dropi:       '#EC6F2D',
}

export async function loader({ params }) {
  try {
    const res = await fetch(`${PANEL_URL}/api/product/${params.id}`)
    const data = await res.json()
    if (data.error) return { product: null, warlockLogo: null }

    let warlockLogo = null
    if (data.module === 'supply' && data.categoria === 'Mobiliario') {
      try {
        const visualRes = await fetch(`${PANEL_URL}/api/visual/supply`)
        const visualData = await visualRes.json()
        warlockLogo = visualData.supply_brand_kwadron || null
      } catch {
        warlockLogo = null
      }
    }

    return { product: data, warlockLogo }
  } catch {
    return { product: null, warlockLogo: null }
  }
}

export function meta({ data }) {
  const product = data?.product
  if (!product) {
    return [{ title: 'Producto no encontrado | INKognito' }]
  }
  const title = `${product.name} | INKognito`
  const description = product.descripcion || `${product.name} — disponible con envío a toda Colombia`
  const imageUrl = product.variantes?.[0]?.image_url
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    ...(imageUrl ? [{ property: 'og:image', content: imageUrl }] : []),
  ]
}

const CART_MODULE = { supply: 'supply', store: 'store', gym: 'gym', suplementos: 'suplementos' }

export default function ProductLandingPage() {
  const { id } = useParams()
  const { product, warlockLogo } = useLoaderData()
  const navigate = useNavigate()
  const supplyCart = useSupplyCart()
  const storeCart = useStoreCart()
  const gymCart = useGymCart()
  const supleCart = useSupleCart()
  const [activeVariant, setActive] = useState(0)
  const [imgIdx, setImgIdx]        = useState(0)
  const [scrolled, setScrolled]    = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Cambiar de variante vuelve a la foto de portada de esa variante — si no
  // se resetea, el índice de la variante anterior podía apuntar a un slot
  // vacío en la nueva.
  useEffect(() => { setImgIdx(0) }, [activeVariant])

  useEffect(() => {
    if (!product || typeof window.fbq !== 'function') return
    const v = product.variantes[0]
    window.fbq('track', 'ViewContent', {
      content_name:  product.name,
      content_ids:   [String(id)],
      content_type:  'product',
      value:         v?.price ?? 0,
      currency:      'COP',
    })
  }, [product])

  if (!product) return (
    <div className="min-h-screen bg-black flex flex-col">
      <div className="flex-1 flex items-center justify-center text-zinc-500 text-sm uppercase tracking-widest">
        Producto no encontrado
      </div>
      <footer className="border-t border-white/10 py-6 px-4 text-center">
        <span className="text-gray-500 text-[12px]">Desarrollado por INKognito</span>
      </footer>
    </div>
  )

  const variant         = product.variantes[activeVariant] || product.variantes[0]
  const isAfiliado      = product.tipo === 'afiliado'
  const isSupply        = product.module === 'supply'
  const esMobiliario     = isSupply && product.categoria === 'Mobiliario'
  const nombreProveedorStore = variant?.estudio_nombre_display || product.estudio_nombre_display || null
  const esStoreConProveedor  = product.module === 'store' && !!nombreProveedorStore
  const nombreProveedorSuple = variant?.estudio_nombre_display || product.estudio_nombre_display || null
  const esSupleConProveedor  = product.module === 'suplementos' && !!nombreProveedorSuple
  const accent          = MODULE_ACCENT[product.module] || '#A1A1AA'
  const imageUrl        = variant?.image_url || product.variantes[0]?.image_url
  const images           = variant?.image_url
    ? [variant.image_url, variant.image_url_2, variant.image_url_3].filter(Boolean)
    : [product.variantes[0]?.image_url, product.variantes[0]?.image_url_2, product.variantes[0]?.image_url_3].filter(Boolean)
  const stockNum        = (!isAfiliado && variant?.stock != null) ? Number(variant.stock) : null
  const sinStock        = stockNum === 0
  const stockBajo       = stockNum !== null && stockNum > 0 && stockNum <= 5
  const plataformaKey   = product.plataforma?.toLowerCase().replace(/\s+/g, '')
  const plataformaLabel = PLATAFORMA_LABEL[plataformaKey] || product.plataforma || 'Tienda'
  const plataformaBadge = isAfiliado ? (PLATAFORMA_BADGE[plataformaKey] ?? null) : null
  const plataformaTrust = isAfiliado ? (PLATAFORMA_TRUST[plataformaKey] ?? PLATAFORMA_TRUST_FALLBACK) : []

  const waMessage = encodeURIComponent(
    `Hola, quiero pedir:\n• ${product.name}${variant?.variant ? ` — ${variant.variant}` : ''}\nPrecio: $${variant?.price?.toLocaleString('es-CO') ?? '?'}`
  )

  const cartModule = CART_MODULE[product.module]
  const cart = { supply: supplyCart, store: storeCart, gym: gymCart, suplementos: supleCart }[cartModule]
  const [bloqueoMsg, setBloqueoMsg] = useState(null)
  const tieneVendorLock = ['supply', 'store', 'suplementos'].includes(product.module)
  const vendorOpts = tieneVendorLock ? {
    estudioId:     variant?.estudio_id ?? product.estudio_id ?? null,
    estudioNombre: variant?.estudio_nombre_display || variant?.estudio_nombre || product.estudio_nombre_display || product.estudio_nombre || null,
    mpConectado:   !!(variant?.estudio_mp_conectado ?? product.estudio_mp_conectado),
  } : undefined
  const ocultarWhatsapp = tieneVendorLock
  const vendorSinMP = tieneVendorLock && !!cart && !vendorOpts?.mpConectado
  const handlePedidoOnline = () => {
    if (sinStock || !cart) return
    const productId = product.name + (variant?.variant ? '-' + variant.variant : '')
    const productoParaCarrito = {
      id:          productId,
      inventoryId: variant?.id ?? null,
      name:        product.name + (variant?.variant ? ` (${variant.variant})` : ''),
      price:       variant?.price ? '$' + Math.round(variant.price).toLocaleString('es-CO') : '—',
      brand:       product.categoria || '',
      image:       imageUrl || '',
    }
    const resultado = cartModule === 'store'
      ? cart.setSingleItem(productoParaCarrito, product.categoria, variant?.variant || '', vendorOpts)
      : cart.setSingleItem(productoParaCarrito, product.categoria, vendorOpts)
    if (resultado && resultado.ok === false) {
      setBloqueoMsg(`Ya tienes productos de ${resultado.nombreActual} en tu carrito — termina esa compra antes de agregar de otro proveedor.`)
      return
    }
    navigate(`/pedido/${cartModule}`)
  }

  const PedidoOnlineButton = ({ className = '' }) => (
    <div className={className}>
      <button
        type="button"
        onClick={handlePedidoOnline}
        disabled={sinStock}
        className={`w-full flex items-center justify-center gap-3 py-4 font-black uppercase tracking-widest rounded transition-all text-sm ${
          sinStock
            ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
            : 'border-2 text-white hover:bg-white/5'
        }`}
        style={sinStock ? {} : { borderColor: accent }}
      >
        <CalendarCheck size={18} />
        Agendar Pedido en Línea
      </button>
      {bloqueoMsg && <p className="mt-2 text-[11px] leading-snug text-amber-400">{bloqueoMsg}</p>}
    </div>
  )

  // Vendedor sin Mercado Pago conectado (ver vendorSinMP) — ni el pedido en
  // línea (no habría a quién pagarle) ni WhatsApp (ya no se ofrece para
  // estos módulos). Solo un aviso, nada que tocar.
  const SinPagoEnLineaAviso = ({ className = '' }) => (
    <p className={`text-center text-xs text-zinc-500 border border-zinc-800 rounded py-4 px-3 ${className}`}>
      Este vendedor todavía no tiene pago en línea disponible.
    </p>
  )

  const CTAButton = ({ className = '' }) => isAfiliado ? (
    <a
      href={product.url_checkout || product.url_ventas}
      target="_blank"
      rel="noopener noreferrer sponsored"
      className={`flex items-center justify-center gap-3 py-4 bg-white text-black font-black uppercase tracking-widest rounded hover:bg-zinc-200 transition-all text-sm ${className}`}
    >
      <ExternalLink size={18} />
      {plataformaKey === 'hotmart' ? `Comprar en ${plataformaLabel}` : `Ver en ${plataformaLabel}`}
    </a>
  ) : (
    <a
      href={sinStock ? undefined : `https://wa.me/${WA_NUMBER}?text=${waMessage}`}
      target={sinStock ? undefined : '_blank'}
      rel="noopener noreferrer"
      className={`flex items-center justify-center gap-3 py-4 font-black uppercase tracking-widest rounded transition-all text-sm ${
        sinStock
          ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
          : 'bg-green-600 text-white hover:bg-green-500'
      } ${className}`}
    >
      <FaWhatsapp size={20} />
      {sinStock ? 'Sin stock' : 'Pedir por WhatsApp'}
    </a>
  )

  return (
    <div className={`min-h-screen bg-black text-white md:pb-0 ${!isAfiliado && cart ? 'pb-36' : 'pb-20'}`}>
      <EcosystemNavbar logoFilter="brightness(0) invert(1)" showTagline hideMenu />

      <div className="pt-20 max-w-5xl mx-auto px-4 py-8 md:py-16">
        <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-start">

          {/* COLUMNA IZQUIERDA — imagen + descripción */}
          <div className="space-y-5">
            {images.length > 0
              ? (
                <>
                  <div className="relative">
                    <ProductImageGallery
                      images={images}
                      alt={product.name}
                      activeIndex={imgIdx}
                      onIndexChange={setImgIdx}
                      containerClassName="rounded-xl border border-zinc-800 overflow-hidden aspect-square bg-white"
                      imgClassName="w-full h-full object-contain"
                      eager
                      square
                    />
                    {esMobiliario && warlockLogo && (
                      <div
                        className="absolute bottom-3 right-3 w-12 h-12 md:w-14 md:h-14 rounded-full overflow-hidden border-2 border-white shadow-lg"
                        title="Fabricado por Industrias Warlock"
                      >
                        <img src={warlockLogo} alt="Industrias Warlock" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                  {images.length > 1 && (
                    <div className="hidden md:flex gap-2">
                      {images.map((src, i) => (
                        <button
                          key={src}
                          type="button"
                          onClick={() => setImgIdx(i)}
                          className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                            i === imgIdx ? 'border-white' : 'border-zinc-800 hover:border-zinc-600'
                          }`}
                        >
                          <img src={src} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )
              : (
                <div className="relative aspect-square rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-700">
                  <Package size={64} />
                  {esMobiliario && warlockLogo && (
                    <div
                      className="absolute bottom-3 right-3 w-12 h-12 md:w-14 md:h-14 rounded-full overflow-hidden border-2 border-white shadow-lg"
                      title="Fabricado por Industrias Warlock"
                    >
                      <img src={warlockLogo} alt="Industrias Warlock" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              )
            }

            {/* Descripción — debajo de la imagen en desktop, se oculta en móvil (va al final) */}
            {product.descripcion && (
              <p className="hidden md:block text-zinc-400 text-sm leading-relaxed">{product.descripcion}</p>
            )}
          </div>

          {/* COLUMNA DERECHA — decisión de compra */}
          <div className="space-y-5">

            <div>
              <p className="hidden md:block text-zinc-500 text-[11px] uppercase tracking-widest mb-1">{product.categoria}</p>

              <div className="md:hidden">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-zinc-500 text-[11px] uppercase tracking-widest">{product.categoria}</p>
                  {stockNum !== null && stockBajo && (
                    <span className="w-16 shrink-0 text-center text-sm font-black text-amber-400">{stockNum}</span>
                  )}
                </div>
                <div className="flex items-baseline justify-between gap-3 mt-1">
                  <h1 className="text-base font-black uppercase tracking-tight leading-tight truncate shrink min-w-0">
                    {product.name}
                  </h1>
                  {variant?.price != null && (
                    <span className="shrink-0 text-sm font-black whitespace-nowrap">${variant.price.toLocaleString('es-CO')}</span>
                  )}
                  {stockNum !== null && (
                    stockBajo ? (
                      <span className="w-16 shrink-0 text-center text-[8px] font-bold uppercase tracking-wide text-amber-400">disponibles</span>
                    ) : (
                      <span className={`shrink-0 whitespace-nowrap text-[11px] font-bold uppercase tracking-wide ${
                        sinStock ? 'text-red-500' : 'text-zinc-500'
                      }`}>
                        {sinStock ? 'Agotado' : `${stockNum} en stock`}
                      </span>
                    )
                  )}
                </div>
              </div>
              {product.descripcion && (
                <p className="md:hidden text-zinc-400 text-xs leading-relaxed mt-2">{product.descripcion}</p>
              )}

              {/* ESCRITORIO — layout original, sin cambios */}
              <div className="hidden md:flex md:items-start md:justify-between md:gap-4">
                <h1 className="text-4xl font-black uppercase tracking-tight leading-tight">
                  {product.name}
                </h1>
              </div>
              {variant?.price != null && (
                <p className="hidden md:block text-3xl font-black mt-3">
                  ${variant.price.toLocaleString('es-CO')}
                </p>
              )}
            </div>

            {product.variantes.length > 1 && (
              <div>
                <p className="text-zinc-500 text-[11px] uppercase tracking-widest mb-2">Variante</p>
                <div className="flex flex-wrap gap-2">
                  {product.variantes.map((v, i) => (
                    <button
                      key={i}
                      onClick={() => setActive(i)}
                      className={`px-4 py-2 rounded border text-sm font-bold transition-all ${
                        i === activeVariant
                          ? 'text-black'
                          : 'border-zinc-700 text-zinc-300 hover:border-zinc-500'
                      }`}
                      style={i === activeVariant ? { borderColor: accent, backgroundColor: accent } : {}}
                    >
                      {v.variant || 'Único'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Tagline — una sola copia para móvil y escritorio, ya no hay
                versión duplicada md:hidden porque las Variantes ahora van
                antes que esta frase en ambos layouts (ver nota arriba). */}
            {isSupply && (
              <p className="text-xs italic tracking-wide border-l-2 pl-3" style={{ borderColor: accent, color: accent }}>
                De un tatuador, para tatuadores.
              </p>
            )}

            {/* Badge de plataforma — solo afiliados */}
            {plataformaBadge && (
              <div className="flex items-center gap-2 text-xs text-zinc-300 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 w-fit">
                <span>{plataformaBadge.emoji}</span>
                <span>{plataformaBadge.text}</span>
              </div>
            )}

            {/* Stock — solo escritorio en móvil ya va en la línea compacta de arriba */}
            {stockNum !== null && (
              <div className={`hidden md:flex items-center gap-2 text-xs font-bold uppercase tracking-wide ${
                sinStock ? 'text-red-500' : stockBajo ? 'text-amber-400' : 'text-zinc-500'
              }`}>
                {(sinStock || stockBajo) && <Zap size={13} />}
                {sinStock
                  ? 'Agotado por el momento'
                  : stockBajo
                    ? `¡Solo ${stockNum} disponible${stockNum !== 1 ? 's' : ''}!`
                    : `${stockNum} en stock`}
              </div>
            )}

            {/* CTA desktop — un solo camino real por vendedor (ver
                ocultarWhatsapp/vendorSinMP arriba): supply/store/suplementos
                ya no ofrecen WhatsApp como vía de pedido. */}
            <div className="hidden md:flex md:flex-col md:gap-3">
              {!isAfiliado && cart && (vendorSinMP ? <SinPagoEnLineaAviso /> : <PedidoOnlineButton className="w-full" />)}
              {!ocultarWhatsapp && <CTAButton className="w-full" />}
            </div>

            {/* Trust signals — solo modulos con proveedor externo (no Gym: maquinas propias) */}
            {!isAfiliado && ['supply', 'suplementos', 'store'].includes(product.module) && (
              <div className="border-t border-zinc-800 pt-4 space-y-2">
                {/* Industrias Warlock (mobiliario) tiene su propia insignia —
                    mismo criterio que supplierBadge en BrandCatalogSection.jsx
                    (ver IndustriasWarlockPage.jsx). El resto de marcas sin
                    Tommy (Tattoo Vision, Heaven Pro) simplemente no muestran
                    insignia de proveedor, igual que en su página de marca. */}
                {esMobiliario ? (
                  <>
                    <div className="flex items-center gap-3 text-zinc-400 text-xs">
                      <ShieldCheck size={13} className="shrink-0" style={{ color: accent }} />
                      <span>Producto de Industrias Warlock — mobiliario fabricado para estudios de tatuaje</span>
                    </div>
                    <div className="flex items-center gap-3 text-zinc-400 text-xs">
                      <Truck size={13} className="shrink-0" style={{ color: accent }} />
                      <span>Envío a toda Colombia desde Bogotá — pago por Nequi antes del despacho, aún sin contraentrega para mobiliario</span>
                    </div>
                  </>
                ) : (
                  <>
                    {isSupply && (variant?.estudio_nombre_supply || product.estudio_nombre_supply) && (
                      <div className="flex items-center gap-3 text-zinc-400 text-xs">
                        <ShieldCheck size={13} className="shrink-0" style={{ color: accent }} />
                        <span>Suministrado por {variant?.estudio_nombre_supply || product.estudio_nombre_supply}</span>
                      </div>
                    )}
                    {esStoreConProveedor && (
                      <div className="flex items-center gap-3 text-zinc-400 text-xs">
                        <ShieldCheck size={13} className="shrink-0" style={{ color: accent }} />
                        <span>Vendido por {nombreProveedorStore}</span>
                      </div>
                    )}
                    {esSupleConProveedor && (
                      <div className="flex items-center gap-3 text-zinc-400 text-xs">
                        <ShieldCheck size={13} className="shrink-0" style={{ color: accent }} />
                        <span>Vendido por {nombreProveedorSuple}</span>
                      </div>
                    )}
                    {isSupply || esStoreConProveedor || esSupleConProveedor ? (
                      <div className="flex items-center gap-3 text-zinc-400 text-xs">
                        <Truck size={13} className="shrink-0" style={{ color: accent }} />
                        <span>Envío y forma de pago los coordina {variant?.estudio_nombre_supply || product.estudio_nombre_supply || nombreProveedorStore || nombreProveedorSuple || 'el vendedor'} directamente contigo al confirmar tu pedido</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 text-zinc-400 text-xs">
                        <Truck size={13} className="shrink-0" style={{ color: accent }} />
                        <span>Envío con Ruta del Golfo — 1 a 2 días en Urabá (Chigorodó, Apartadó, Carepa, Turbo), con pago contraentrega</span>
                      </div>
                    )}
                  </>
                )}
                <div className="flex items-center gap-3 text-zinc-400 text-xs">
                  <MessageSquare size={13} className="shrink-0" style={{ color: accent }} />
                  <span>Pago directo y seguro en línea, sin intermediarios</span>
                </div>
                {!esMobiliario && !isSupply && !esStoreConProveedor && !esSupleConProveedor && (
                  <div className="flex items-center gap-3 text-zinc-400 text-xs">
                    <Globe size={13} className="shrink-0" style={{ color: accent }} />
                    <span>¿Fuera de Urabá? También enviamos a toda Colombia — tiempo y costo se coordinan al confirmar (sin contraentrega fuera de la zona)</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-zinc-400 text-xs">
                  <Shield size={13} className="shrink-0" style={{ color: accent }} />
                  <span>Garantía en cada producto — si algo falla, lo resolvemos</span>
                </div>
              </div>
            )}

            {plataformaTrust.length > 0 && (
              <div className="border-t border-zinc-800 pt-4 space-y-2">
                {plataformaTrust.map(({ Icon, text }, i) => (
                  <div key={i} className="flex items-center gap-3 text-zinc-400 text-xs">
                    <Icon size={13} className="shrink-0" />
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>

      </div>

      <footer className="border-t border-white/10 py-6 px-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-gray-500 text-[12px] gap-3">
          <p className="text-[9.5px] sm:text-[12px] whitespace-nowrap">© {new Date().getFullYear()} INKognito. Todos los derechos reservados.</p>
          <div className="flex flex-wrap justify-center gap-6">
            <Link to="/terminos" className="hover:text-white transition-colors">Términos</Link>
            <Link to="/privacidad" className="hover:text-white transition-colors">Privacidad</Link>
            <span>Desarrollado por INKognito</span>
          </div>
        </div>
      </footer>

      {/* CTA fijo móvil — mismo criterio que el bloque desktop de arriba */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-black/95 backdrop-blur-sm border-t border-white/10 px-4 py-3 flex flex-col gap-2">
        {!isAfiliado && cart && (vendorSinMP ? <SinPagoEnLineaAviso /> : <PedidoOnlineButton className="w-full" />)}
        {!ocultarWhatsapp && <CTAButton className="w-full" />}
      </div>

    </div>
  )
}
