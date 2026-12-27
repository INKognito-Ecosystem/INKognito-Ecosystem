import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ShoppingCart, Check, ExternalLink, GraduationCap, Star, Flame } from 'lucide-react'
import { useSupplyCart } from '../../contexts/SupplyCartContext'
import { flyToCart } from '../../lib/flyToCart'
import EnvioGratisBadge from '../pedido/EnvioGratisBadge'
import ProductImageGallery from '../ProductImageGallery'
import { getAffiliateMeta } from '../../data/affiliateMeta'

const VAR_THRESHOLD = 3

// Mismo criterio de nombre por plataforma que ProductLandingPage.jsx —
// solo para la insignia/CTA, no repite toda su lógica de afiliados.
const PLATAFORMA_LABEL = {
  hotmart: 'Hotmart',
  amazon: 'Amazon',
  aliexpress: 'AliExpress',
  mercadolibre: 'Mercado Libre',
}

export function VariantSelectorSupply({ variantObjs, selIdx, onChange, light = false }) {
  const [open, setOpen] = useState(false)
  if (!variantObjs || variantObjs.length <= 1) return null
  const inactiveClass = light
    ? 'border-zinc-300 text-zinc-600 hover:border-blue-400 hover:text-zinc-900'
    : 'border-zinc-700 text-zinc-500 hover:border-blue-400 hover:text-white'

  if (variantObjs.length <= VAR_THRESHOLD) {
    return (
      <div className="grid gap-1 w-full" style={{ gridTemplateColumns: `repeat(${variantObjs.length}, 1fr)` }}>
        {variantObjs.map((v, i) => (
          <button
            key={i}
            onClick={() => onChange(i)}
            className={`text-[9px] font-bold py-1 rounded border transition-all duration-200 text-center truncate ${
              selIdx === i ? 'bg-blue-500 text-white border-blue-500' : inactiveClass
            }`}
          >
            {v.variant}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className="w-full">
      <button
        onClick={() => setOpen(o => !o)}
        className={`w-full flex items-center justify-between py-1.5 px-2 rounded border text-[9px] font-bold transition-all duration-200 ${light ? 'border-zinc-300 text-zinc-700 hover:border-blue-400' : 'border-zinc-700 text-zinc-300 hover:border-blue-400'}`}
      >
        <span className="truncate">{variantObjs[selIdx]?.variant || '—'}</span>
        <span className={`ml-1 flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-90' : ''}`}>▶</span>
      </button>
      {open && (
        <div className="mt-1 grid grid-cols-2 gap-1">
          {variantObjs.map((v, i) => (
            <button
              key={i}
              onClick={() => { onChange(i); setOpen(false) }}
              className={`text-[9px] font-bold py-1.5 px-1 rounded border transition-all duration-200 text-center truncate ${
                selIdx === i ? 'bg-blue-500 text-white border-blue-500' : inactiveClass
              }`}
            >
              {v.variant}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function SupplyProductCard({ item, categoria, showEstudioBadge = true, light = false }) {
  const { items: cartItems, addItem, removeItem } = useSupplyCart()
  const navigate = useNavigate()
  const t = light ? {
    cardBg: 'bg-white', photoBg: 'bg-zinc-50', text: 'text-zinc-900', textMuted: 'text-zinc-500', noImg: 'text-zinc-400',
    sheetBg: 'bg-white', sheetBorder: 'border-zinc-200',
    cardBorder: 'border-black/80 hover:border-black', photoSeparator: 'border-b border-zinc-200',
  } : {
    cardBg: 'bg-zinc-950', photoBg: 'bg-zinc-900', text: 'text-white', textMuted: 'text-zinc-500', noImg: 'text-zinc-700',
    sheetBg: 'bg-zinc-950', sheetBorder: 'border-zinc-800',
    cardBorder: 'border-blue-500/40 hover:border-blue-500', photoSeparator: '',
  }
  const [selIdx, setSelIdx] = useState(0)
  const [showDesc, setShowDesc] = useState(false)
  const [descExpanded, setDescExpanded] = useState(false)
  const [bloqueoMsg, setBloqueoMsg] = useState(null)

  const allVariants = item.variantes ?? []
  const variantObjs = allVariants
  const totalStock  = allVariants.reduce((s, v) => s + (v.stock || 0), 0)
  const sel         = variantObjs[selIdx] || variantObjs[0] || {}

  const resolvedPrice = sel.price
    ? '$' + Math.round(sel.price).toLocaleString('es-CO')
    : null
  const fallbackVariant = allVariants.find(v => v.image_url)
  const activeImage = sel.image_url || fallbackVariant?.image_url || item.image_url || null
  const galleryImages = [activeImage].filter(Boolean)

  const description = sel.descripcion || item.descripcion

  // Dueño real de la variante seleccionada — no del producto agrupado
  // (que puede mezclar variantes de más de un estudio desde que el
  // catálogo maestro permite compartir el mismo nombre de producto).
  // Con fallback al nivel de producto por compatibilidad con datos
  // viejos, pero la variante siempre gana si trae su propio dato.
  const proveedorId      = sel.estudio_id ?? item.estudio_id ?? null
  const proveedorNombre  = sel.estudio_nombre_supply || sel.estudio_nombre || item.estudio_nombre_supply || item.estudio_nombre || null
  const proveedorSlug    = sel.estudio_slug || item.estudio_slug || null
  const proveedorMp      = sel.estudio_mp_conectado ?? item.estudio_mp_conectado ?? false
  const proveedorMunicipio = sel.estudio_municipio || item.estudio_municipio || null
  const proveedorPoliticaEnvio = sel.estudio_politica_envio ?? item.estudio_politica_envio ?? 'cliente_paga'
  const proveedorEnvioGratisMonto = sel.estudio_envio_gratis_monto ?? item.estudio_envio_gratis_monto ?? null
  const envioGratisTipo = sel.envio_gratis_tipo || item.envio_gratis_tipo || 'ninguno'

  const productId = item.name + (sel.variant ? '-' + sel.variant : '')
  const cartKey = `${proveedorId ?? 'x'}-${categoria}-${productId}`
  const enCarrito = cartItems.some(i => i.key === cartKey || i.key === `${categoria}-${productId}`)

  const esAfiliado = item.tipo === 'afiliado'
  const afiliadoUrl = item.url_checkout || item.url_ventas
  const plataformaLabel = PLATAFORMA_LABEL[item.plataforma] || item.plataforma || 'Afiliado'
  const affiliateMeta = esAfiliado ? getAffiliateMeta(item) : null

  const handleAdd = (sourceEl) => {
    const resultado = addItem({
      id:          productId,
      inventoryId: sel.id ?? null,
      name:        item.name + (sel.variant ? ` (${sel.variant})` : ''),
      price:       resolvedPrice || '—',
      brand:       item.categoria || '',
      image:       activeImage || '',
      stock:       sel.stock ?? null,
      envioGratisTipo,
      estudioMunicipio: proveedorMunicipio,
    }, categoria, {
      estudioId:      proveedorId,
      estudioNombre:  proveedorNombre,
      mpConectado:    !!proveedorMp,
      politicaEnvio:  proveedorPoliticaEnvio,
      envioGratisMonto: proveedorEnvioGratisMonto,
    })
    if (resultado.ok && sourceEl) {
      flyToCart(sourceEl, activeImage || '', { targetSelector: '[data-cart-target="supply"]', accent: '#2563EB' })
    }
    if (!resultado.ok) {
      setBloqueoMsg(`Ya tienes productos de ${resultado.nombreActual} en tu carrito — termina esa compra antes de agregar de otro proveedor.`)
      setTimeout(() => setBloqueoMsg(null), 5000)
    }
  }

  const handleToggle = (e) => {
    if (enCarrito) removeItem(cartKey)
    else handleAdd(e?.currentTarget)
  }

  return (
    <div className={`border ${t.cardBorder} ${t.cardBg} rounded-2xl overflow-hidden hover:shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-all duration-300 flex flex-col h-full`}>

      <div
        className={`relative aspect-square w-full ${t.photoBg} ${t.photoSeparator} overflow-hidden flex-shrink-0 ${light && sel.id ? 'cursor-pointer' : ''}`}
        onClick={light && sel.id ? () => navigate(`/supply/producto/${sel.id}`) : undefined}
      >
        {galleryImages.length > 0 ? (
          <ProductImageGallery
            images={galleryImages}
            alt={`${item.name}${sel.variant ? ' ' + sel.variant : ''}`}
            containerClassName="w-full h-full"
            imgClassName="w-full h-full object-cover"
            square
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <p className={`${t.noImg} tracking-wide text-[11px] text-center px-3`}>{item.name}</p>
          </div>
        )}
        {light && (
          esAfiliado ? (
            <a
              href={afiliadoUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              onClick={(e) => e.stopPropagation()}
              aria-label={`Ver en ${plataformaLabel}`}
              className="absolute bottom-2 right-2 w-7 h-7 rounded-full flex items-center justify-center shadow-md transition-all duration-300 bg-blue-50 text-blue-400 hover:bg-blue-100"
            >
              <ExternalLink size={12} />
            </a>
          ) : (
            <button
              onClick={(e) => { e.stopPropagation(); handleToggle(e) }}
              aria-label={enCarrito ? 'Quitar del carrito' : 'Agregar al carrito'}
              className={`absolute bottom-2 right-2 w-7 h-7 rounded-full flex items-center justify-center shadow-md transition-all duration-300 ${
                enCarrito ? 'bg-blue-500 text-white' : 'bg-blue-50 text-blue-400 hover:bg-blue-100'
              }`}
            >
              {enCarrito ? <Check size={13} /> : <ShoppingCart size={12} />}
            </button>
          )
        )}
      </div>

      <div className="p-2.5 sm:p-3 flex flex-col flex-1 gap-1.5 min-h-0 min-w-0">
        {esAfiliado && (
          <span className={`inline-flex items-center gap-1 w-fit text-[8px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
            item.categoria === 'Cursos'
              ? (light ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-amber-500/10 text-amber-400 border border-amber-500/30')
              : (light ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-blue-500/10 text-blue-400 border border-blue-500/30')
          }`}>
            {item.categoria === 'Cursos' ? <GraduationCap size={10} /> : <ExternalLink size={9} />}
            {item.categoria === 'Cursos' ? `Curso ${plataformaLabel}` : plataformaLabel}
          </span>
        )}
        {showEstudioBadge && proveedorNombre && !light && (
          proveedorId ? (
            <Link
              to={`/supply/${proveedorSlug || `estudio/${proveedorId}`}`}
              onClick={(e) => e.stopPropagation()}
              className="text-[8px] font-bold uppercase tracking-wide text-blue-400 hover:text-blue-300 underline underline-offset-2 w-fit"
            >
              Suministrado por {proveedorNombre}
            </Link>
          ) : (
            <p className="text-[10px] font-semibold text-blue-500">Suministrado por {proveedorNombre}</p>
          )
        )}
        <h3 className={light ? `text-[11.5px] sm:text-xs font-semibold leading-snug [text-wrap:pretty] break-words ${t.text}` : `text-xs font-bold leading-snug [text-wrap:pretty] break-words ${t.text}`}>{item.name}</h3>
        {affiliateMeta && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px]">
            {affiliateMeta.rating && (
              <span className={`inline-flex items-center gap-0.5 font-bold ${t.text}`}>
                <Star size={10} className="text-amber-500 fill-amber-500" />
                {affiliateMeta.rating}
                {affiliateMeta.reviews && <span className={`font-normal ${t.textMuted}`}>({affiliateMeta.reviews})</span>}
              </span>
            )}
            {affiliateMeta.temperatura && (
              <span className="inline-flex items-center gap-0.5 font-bold text-orange-500">
                <Flame size={10} className="text-orange-500 fill-orange-500" />
                {affiliateMeta.temperatura}°
              </span>
            )}
            {affiliateMeta.priceLabel && (
              <span className={`${t.text} font-bold text-xs`}>{affiliateMeta.priceLabel}</span>
            )}
          </div>
        )}
        {resolvedPrice && <p className={`${t.text} font-bold text-sm`}>{resolvedPrice}</p>}
        {!esAfiliado && <EnvioGratisBadge tipo={envioGratisTipo} ciudad={proveedorMunicipio} variant="card" />}
        {totalStock <= 3 && totalStock > 0 && (
          <p className="text-yellow-500 text-[9px] font-bold">⚠️ Últimas {totalStock}</p>
        )}
        {description && (
          <>
            {/* Escritorio — compacta a 2 líneas con botón Ver más / Ver menos */}
            <div className="hidden md:block">
              <p className={`${t.textMuted} text-[10px] leading-snug ${descExpanded ? '' : 'line-clamp-2'}`}>
                {description}
              </p>
              {description.length > 68 && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setDescExpanded((v) => !v) }}
                  className={`mt-0.5 text-[10px] font-bold underline underline-offset-2 cursor-pointer ${
                    light ? 'text-blue-600 hover:text-blue-800' : 'text-blue-400 hover:text-blue-300'
                  }`}
                >
                  {descExpanded ? 'Ver menos' : 'Ver más'}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowDesc(true)}
              className={`md:hidden self-start ${t.textMuted} text-[9px] font-bold uppercase tracking-[0.15em] underline underline-offset-2`}
            >
              Ver descripción
            </button>
          </>
        )}
        {variantObjs.length > 1 && (
          <div className="mt-auto pt-1">
            <VariantSelectorSupply variantObjs={variantObjs} selIdx={selIdx} onChange={setSelIdx} light={light} />
          </div>
        )}
      </div>

      {bloqueoMsg && (
        <p className="px-3 pb-2 text-[9px] leading-snug text-amber-400 bg-amber-950/40">{bloqueoMsg}</p>
      )}
      {/* Botón de texto de siempre — solo cuando NO hay ícono incrustado en
          la foto (light lo reemplaza por completo). Afiliado: nunca
          "agregar al carrito" (no hay carrito real), va directo al
          embudo de venta de su plataforma. */}
      {!light && (
        esAfiliado ? (
          <a
            href={afiliadoUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="w-full py-2.5 font-bold uppercase tracking-[0.1em] text-[10px] flex-shrink-0 text-center transition-all duration-300 bg-amber-500 text-black hover:bg-amber-400"
          >
            Comprar en {plataformaLabel}
          </a>
        ) : (
          <button
            onClick={handleToggle}
            className={`w-full py-2.5 font-bold uppercase tracking-[0.1em] text-[10px] flex-shrink-0 transition-all duration-300 ${
              enCarrito ? 'bg-green-500 text-white' : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
          >
            {enCarrito ? '✓ Agregado' : '+ Agregar al carrito'}
          </button>
        )
      )}

      {showDesc && (
        <div
          className="md:hidden fixed inset-0 z-[75] bg-black/70 flex items-end justify-center"
          onClick={() => setShowDesc(false)}
        >
          <div
            className={`w-full max-w-md ${t.sheetBg} border-t ${t.sheetBorder} rounded-t-2xl p-5`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className={`text-xs font-black ${t.text}`}>Descripción</h4>
              <button onClick={() => setShowDesc(false)} className={`${t.textMuted} text-lg leading-none px-1`}>✕</button>
            </div>
            <p className={`${t.textMuted} text-sm leading-relaxed`}>{description}</p>
          </div>
        </div>
      )}
    </div>
  )
}
