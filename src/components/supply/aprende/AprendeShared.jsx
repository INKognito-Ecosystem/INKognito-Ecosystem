import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, ExternalLink, BookOpen, Package, PlayCircle, Star, Flame } from 'lucide-react'
import NavbarCategory from '../NavbarCategory'
import FooterSupply from '../FooterSupply'
import SupplyMobileNav from '../SupplyMobileNav'
import { APRENDE_ORDER } from '../../../data/aprendeOrder'
import { getAffiliateMeta } from '../../../data/affiliateMeta'
import { trackAffiliateClick } from '../../../lib/trackAffiliateClick'

import CategoriaVaciaCard from '../../CategoriaVaciaCard'

export const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export const DOT_PATTERN = {
  backgroundImage: 'radial-gradient(rgba(161,161,170,1) 1px, transparent 1px)',
  backgroundSize: '18px 18px',
}

export function AfiliadoCard({ item, color, onShowDesc }) {
  const borderHover = `hover:border-${color}-500/50`
  const url = item.url_ventas || item.url_checkout
  const esCurso = item.categoria === 'Cursos'
  const detailId = item.variantes?.[0]?.id
  const meta = getAffiliateMeta(item)
  const detailPath = detailId ? `/supply/producto/${detailId}` : null
  const photoNode = item.image_url ? (
    <div className="w-full aspect-square bg-white overflow-hidden flex-shrink-0">
      <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
    </div>
  ) : (
    <div className="w-full aspect-square bg-white flex items-center justify-center flex-shrink-0">
      {color === 'orange' && <BookOpen size={28} className="text-zinc-300" strokeWidth={1} />}
      {color === 'blue'   && <Package size={28}  className="text-zinc-300" strokeWidth={1} />}
      {color === 'green'  && <PlayCircle size={28} className="text-zinc-300" strokeWidth={1} />}
    </div>
  )

  const card = (
    <div className={`border border-${color}-500/30 bg-${color}-500/5 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 ${borderHover}`}>
      {/* Foto — clic abre la landing del producto */}
      {detailPath && item.categoria === 'Kit Externo' ? (
        <Link to={detailPath} className="block flex-shrink-0">
          {photoNode}
        </Link>
      ) : photoNode}
      {/* Info */}
      <div className="p-2.5 sm:p-3 flex flex-col gap-1.5 flex-1 min-w-0">
        {detailPath && item.categoria === 'Kit Externo' ? (
          <Link to={detailPath} className="hover:text-blue-600 transition-colors">
            <h3 className="text-[11.5px] sm:text-xs font-semibold text-zinc-900 leading-snug [text-wrap:pretty] break-words">
              {item.name}
            </h3>
          </Link>
        ) : (
          <h3 className="text-[11.5px] sm:text-xs font-semibold text-zinc-900 leading-snug [text-wrap:pretty] break-words">
            {item.name}
          </h3>
        )}
        {/* Métricas reales de la plataforma (estrellas, reseñas, temperatura Hotmart, precio) */}
        {meta && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px]">
            {meta.rating && (
              <span className="inline-flex items-center gap-0.5 font-bold text-zinc-800">
                <Star size={11} className="text-amber-500 fill-amber-500" />
                {meta.rating}
                {meta.reviews && <span className="font-normal text-zinc-400">({meta.reviews})</span>}
              </span>
            )}
            {meta.temperatura && (
              <span className="inline-flex items-center gap-0.5 font-bold text-orange-600">
                <Flame size={11} className="text-orange-500 fill-orange-500" />
                {meta.temperatura}°
              </span>
            )}
            {meta.priceLabel && (
              <span className="font-black text-zinc-900">{meta.priceLabel}</span>
            )}
            {meta.shipping && (
              <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full">
                {meta.shipping}
              </span>
            )}
          </div>
        )}
        {!esCurso && item.descripcion && (
          <div className="flex flex-col gap-0.5">
            <p className="text-zinc-500 text-[10px] leading-relaxed line-clamp-2">{item.descripcion}</p>
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); onShowDesc(item) }}
              className="text-zinc-500 text-[10px] leading-relaxed underline underline-offset-2 self-start"
            >
              Ver descripción
            </button>
          </div>
        )}
        {/* Acciones según tipo */}
        {item.categoria === 'Kit Externo' ? (
          <div className="flex flex-col gap-1.5 mt-auto pt-2">
            {item.url_ventas && (
              <a href={item.url_ventas} target="_blank" rel="noopener noreferrer sponsored"
                className="text-center text-[11px] font-bold border border-zinc-300 text-zinc-700 py-1.5 rounded-lg hover:border-zinc-500 hover:text-zinc-950 transition-all duration-200">
                {item.url_ventas.includes('mercadolibre') || item.url_ventas.includes('meli') ? 'Mercado Libre →' : 'Amazon →'}
              </a>
            )}
            {item.url_checkout && item.url_checkout !== item.url_ventas && (
              <a href={item.url_checkout} target="_blank" rel="noopener noreferrer sponsored"
                className="text-center text-[11px] font-bold border border-zinc-300 text-zinc-700 py-1.5 rounded-lg hover:border-zinc-500 hover:text-zinc-950 transition-all duration-200">
                {item.url_checkout.includes('mercadolibre') || item.url_checkout.includes('meli') ? 'Mercado Libre →' : item.url_checkout.includes('amazon') || item.url_checkout.includes('amzn') ? 'Amazon →' : 'AliExpress →'}
              </a>
            )}
          </div>
        ) : (esCurso ? detailId : url) ? (
          <div className="mt-auto pt-2">
            {esCurso && (
              <p className="text-zinc-500 text-[10px] mb-1.5">Acceso inmediato · Aprende a tu ritmo</p>
            )}
            <span className={`text-${color}-600 text-[11px] font-bold flex items-center gap-1`}>
              {/* Flecha interna (no ExternalLink) para Cursos — ya no abre
                  Hotmart de una, abre la ficha propia del curso primero. */}
              {esCurso ? <>Ver detalles del curso <ArrowRight size={10} /></> : <>Ver <ExternalLink size={10} /></>}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  )

  // Cursos → card completa navega a su propia ficha interna, nunca a
  // Hotmart de una (el CTA a Hotmart vive en CursoDetailPage.jsx). Kit
  // Externo se queda sin wrapper (cada botón interno ya tiene su propio
  // href). Recursos → card completa sigue abriendo su link externo de una,
  // como siempre. El botón "Ver descripción" ya hace
  // preventDefault+stopPropagation en su onClick de arriba, así que abrir
  // la hoja inferior no dispara además la navegación de este wrapper.
  const wrapped = item.categoria !== 'Kit Externo' && detailPath ? (
    <Link to={detailPath} className="contents">
      {card}
    </Link>
  ) : item.categoria !== 'Kit Externo' && url ? (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackAffiliateClick({
        inventoryId: detailId || null,
        product: item.name,
        module: 'supply',
        categoria: item.categoria,
        plataforma: item.plataforma || 'Hotmart',
        destinoUrl: url,
      })}
      className="contents"
    >
      {card}
    </a>
  ) : card

  return wrapped
}

// mostrarTitulo (default true) — en las páginas dedicadas (CursosPage,
// KitPage, RecursosPage) ese título ya lo dice el hero de la página, así
// que repetirlo como h2 acá quedaba duplicado; `titulo` igual se sigue
// pasando porque el mensaje de WhatsApp del estado vacío lo necesita.
export function SeccionAfiliados({ id, label, titulo, subtitulo, items, color, cols, mostrarTitulo = true }) {
  const [descItem, setDescItem] = useState(null)
  return (
    <>
      <section id={id} className="relative overflow-hidden pt-3 md:pt-6 pb-8 md:pb-12 px-4 sm:px-6 bg-white">
        <div className="absolute inset-0 opacity-[0.05]" style={DOT_PATTERN} />
        <div className="relative z-10 max-w-7xl mx-auto">
          {mostrarTitulo && (
            <div className="mb-4 md:mb-8">
              <p className={`uppercase tracking-[0.22em] text-${color}-600 text-[10px] font-bold mb-1.5`}>{label}</p>
              <h2 className="text-2xl md:text-3xl font-black tracking-tight leading-tight mb-2 text-zinc-900">{titulo}</h2>
              {subtitulo && <p className="text-zinc-500 text-sm">{subtitulo}</p>}
            </div>
          )}
          {items.length > 0 ? (
            <>
              {/* Móvil: 2 columnas escalonadas tipo Mercado Libre (columna derecha desplazada) */}
              <div className="md:hidden flex gap-3 items-start">
                <div className="flex-1 min-w-0 flex flex-col gap-3">
                  {items.filter((_, i) => i % 2 === 0).map((item, i) => (
                    <AfiliadoCard key={`${item.name}-l-${i}`} item={item} color={color} onShowDesc={setDescItem} />
                  ))}
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-3 pt-5">
                  {items.filter((_, i) => i % 2 === 1).map((item, i) => (
                    <AfiliadoCard key={`${item.name}-r-${i}`} item={item} color={color} onShowDesc={setDescItem} />
                  ))}
                </div>
              </div>
              {/* Desktop: grilla multi-columna */}
              <div className={`hidden md:grid md:grid-cols-2 ${cols} gap-4`}>
                {items.map((item, i) => (
                  <AfiliadoCard key={item.name + i} item={item} color={color} onShowDesc={setDescItem} />
                ))}
              </div>
            </>
          ) : (
            <CategoriaVaciaCard className="border border-zinc-200 bg-zinc-50" labelClassName="text-zinc-500" titleClassName="text-zinc-900" />
          )}
        </div>
      </section>

      {descItem && (
        <div
          className="fixed inset-0 z-[75] bg-black/70 flex items-end justify-center"
          onClick={() => setDescItem(null)}
        >
          <div
            className="w-full max-w-md bg-white border-t border-zinc-200 rounded-t-2xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-zinc-900">Descripción</h4>
              <button onClick={() => setDescItem(null)} className="text-zinc-500 text-lg leading-none px-1">✕</button>
            </div>
            <p className="text-zinc-600 text-sm leading-relaxed">{descItem.descripcion}</p>
          </div>
        </div>
      )}
    </>
  )
}

// Armazón compartido: Navbar + mini-hero propio de la categoría + la
// sección de afiliados (children) + CTA de vuelta a Supply + Footer.
// Cada página (CursosPage/KitPage/RecursosPage) solo aporta su copy y su
// <SeccionAfiliados>, no repite este esqueleto 3 veces.
export function AprendePageShell({ eyebrow, titulo, descripcion, slug, children }) {
  return (
    <div className="min-h-screen bg-white text-zinc-900">

      <NavbarCategory
        pageName="Aprende a Tatuar"
        light
        hideMobileActions
        hideWordmark
        shareUrl={`${import.meta.env.VITE_SITE_URL}/supply/aprende/${slug}`}
      />

      <div className="md:hidden relative z-10 flex items-center gap-4 overflow-x-auto px-6 py-3 pt-20 bg-blue-500 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {APRENDE_ORDER.map(item => (
          <Link
            key={item.slug}
            to={`/supply/aprende/${item.slug}`}
            replace
            className={`flex-shrink-0 text-[12px] font-extrabold pb-1 border-b-2 whitespace-nowrap ${
              item.slug === slug ? 'text-white border-white' : 'text-blue-100 border-transparent'
            }`}
          >
            {item.name}
          </Link>
        ))}
      </div>
      <div className="hidden md:flex items-center justify-center gap-8 pt-24 pb-2.5 bg-blue-500">
        {APRENDE_ORDER.map(item => (
          <Link
            key={item.slug}
            to={`/supply/aprende/${item.slug}`}
            replace
            className={`text-sm font-bold pb-1 border-b-2 whitespace-nowrap transition-colors ${
              item.slug === slug ? 'text-white border-white' : 'text-blue-100 hover:text-white border-transparent'
            }`}
          >
            {item.name}
          </Link>
        ))}
      </div>

      <div className="relative overflow-hidden bg-white pt-6 md:pt-9">
        <div className="absolute inset-0 opacity-[0.04]" style={DOT_PATTERN} />
        <div className="relative z-10 px-4 sm:px-6 max-w-7xl mx-auto pb-5 md:pb-7">
          <p className="uppercase tracking-[0.2em] text-blue-600 text-[10px] font-bold mb-2">
            {eyebrow}
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-[1.12] mb-2.5 text-zinc-900">
            {titulo}
          </h1>
          <p className="text-zinc-600 text-sm md:text-base leading-relaxed max-w-2xl">
            {descripcion}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-2 md:mt-4">
        <div className="border-b border-zinc-200" />
      </div>

      {children}

      {/* CTA FINAL */}
      <section className="pt-3 md:pt-6 pb-8 md:pb-10 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="border border-blue-500/25 bg-blue-50/50 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-blue-500/45 transition-all duration-200">
            <div>
              <p className="uppercase tracking-[0.2em] text-blue-600 text-[10px] font-bold mb-1.5">Próximo paso</p>
              <h3 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-zinc-900">¿Listo para el siguiente nivel?</h3>
              <p className="text-zinc-600 mt-1.5 text-sm">Explora nuestro catálogo de insumos profesionales</p>
            </div>
            <Link to="/supply/categorias"
              className="shrink-0 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold py-3.5 px-6 rounded-xl shadow-xs transition-colors whitespace-nowrap">
              Ver catálogo completo →
            </Link>
          </div>
        </div>
      </section>

      <FooterSupply light />
      {/* h-16 (64px), no h-20 — mismo ajuste ya usado en el resto de Supply
          (SupplyPage.jsx/SupplyCategoryPage.jsx/SupplyProveedoresPage.jsx). */}
      <SupplyMobileNav active={null} light />
    </div>
  )
}
