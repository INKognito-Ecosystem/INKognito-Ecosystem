import { useState } from 'react'
import { Link } from 'react-router'
import { FaWhatsapp } from 'react-icons/fa'
import { ShieldCheck } from 'lucide-react'
import SupplyProductCard from './SupplyProductCard'
import SalidaExternaModal from '../SalidaExternaModal'

// Reescrito 2026-07-30 — antes era 100% estático, nunca leía inventario real
// sin importar lo que Jose cargara en el panel (o, en otras páginas de marca,
// mostraba productos y precios inventados tipo "$XX.XXX" con un botón que sí
// agregaba al carrito real). Ahora recibe `products` ya filtrados por marca
// desde el loader() de cada página — ver cómo cada archivo en
// marcasProfesionales/ y categories/{ink,Cartridges}/ llama fetchCatalogFull
// y filtra por `p.marca === '<slug>'`.
// supplierBadge: texto de la insignia de confianza sobre el proveedor —
// cada página de marca puede pasar la suya (ver IndustriasWarlockPage.jsx).
// Sin default (2026-09-12): Supply pasó a ser nacional/multi-proveedor
// (fase 5), así que ya no se puede asumir que un proveedor fijo (Tommy
// Tattoo Supply) esté detrás de cualquier marca — la atribución real ahora
// es dinámica por producto (ver SupplyProductCard.jsx, estudio_nombre_supply).

// whatsapp (2026-08-07, bug real reportado por Jose): antes SIEMPRE usaba
// el WhatsApp de INKognito acá, aunque la página fuera de un proveedor con
// su propio número real (estudio.whatsapp) — alguien preguntando por un
// producto sin stock de un "Distribuidor Oficial" terminaba escribiéndole
// a INKognito en vez de al proveedor. Opcional, cae al número de INKognito
// si no se pasa (las 4 páginas de marcasProfesionales/ no tienen un
// WhatsApp propio registrado, siguen igual que siempre).
// hasMore/onLoadMore/loadingMore (2026-09-14, paginación real) — el loader
// de cada página de marca ya no trae "todo lo de esta marca" de una vez
// (fetchCatalogMarca pide como máximo 100 de entrada); sin esta salida,
// una marca que algún día supere los 100 productos quedaría con un techo
// silencioso. Opcionales: las páginas que todavía no los pasan (ninguna
// marca hoy tiene más de 100) siguen mostrando el catálogo tal cual, sin
// botón de más.
// light (2026-09-15, Jose: "el perfil de una tienda de proveedor... tema
// blanco también... actualiza cómo se ven y se interactúan las card") —
// default false para no tocar los 17 consumidores existentes (páginas de
// marca, categorías EZ/WJX, colores de tinta...), que siguen oscuros.
export default function BrandCatalogSection({
  brandName,
  products = [],
  supplierBadge = null,
  whatsapp = null,
  showEstudioBadge = true,
  hasMore = false,
  onLoadMore = null,
  loadingMore = false,
  light = false,
  officialUrl = null,
  emptyTitle = null,
  emptyMessage = null,
  hideWhatsapp = false,
  staggeredMobile = false,
}) {
  const [salidaExterna, setSalidaExterna] = useState(null)
  if (products.length === 0) {
    return (
      <>
      <div className={`border rounded-2xl p-10 md:p-16 text-center ${light ? 'border-zinc-200 bg-zinc-50' : 'border-zinc-800 bg-zinc-950'}`}>
        <p className={`uppercase tracking-[0.25em] text-[10px] font-bold md:text-sm mb-4 ${light ? 'text-zinc-500' : 'text-zinc-500'}`}>
          {emptyTitle || 'Marca de referencia'}
        </p>
        <p className={`text-sm md:text-base max-w-lg mx-auto mb-8 leading-relaxed ${light ? 'text-zinc-600' : 'text-zinc-400'}`}>
          {emptyMessage || `Aún no tenemos catálogo activo de ${brandName}. Si buscas algo puntual de esta marca, escríbenos y te orientamos.`}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          {officialUrl && (
            <a
              href={officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-zinc-900 hover:bg-black text-white font-bold tracking-[0.15em] text-xs rounded transition shadow-md"
            >
              Visitar Web Oficial de {brandName} ↗
            </a>
          )}
          {!hideWhatsapp && !officialUrl && whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hola, quiero orientación sobre productos ${brandName}.`)}`}
              onClick={(e) => {
                e.preventDefault()
                setSalidaExterna({
                  url: `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hola, quiero orientación sobre productos ${brandName}.`)}`,
                  canal: 'WhatsApp',
                  nombre: brandName || 'esta tienda',
                })
              }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 text-white font-bold text-xs rounded hover:opacity-90 transition cursor-pointer"
            >
              <FaWhatsapp size={16} />
              Escribir por WhatsApp →
            </a>
          )}
          {!officialUrl && !whatsapp && (
            <Link
              to="/supply/proveedores"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition"
            >
              Ver tiendas verificadas →
            </Link>
          )}
        </div>
      </div>
      <SalidaExternaModal destino={salidaExterna} modulo="supply" onClose={() => setSalidaExterna(null)} />
      </>
    )
  }

  return (
    <>
      {supplierBadge && (
        <div className={`flex items-center gap-2 text-xs rounded-lg px-3 py-2 w-fit mb-4 border ${
          light ? 'text-zinc-600 bg-zinc-50 border-zinc-200' : 'text-zinc-400 bg-zinc-900/60 border-zinc-800'
        }`}>
          <ShieldCheck size={14} className="shrink-0 text-blue-400" />
          <span>{supplierBadge}</span>
        </div>
      )}
      {/* light: grilla fija 2x2 en móvil, sin scroll horizontal
          (2026-09-15, Jose: "las card se muestran en filas y columnas
          2x2 y no scroll horizontal") — mismo patrón que
          SupplyCategoriasPage.jsx/SupplyProductDetailPage.jsx. Los demás
          17 consumidores (páginas de marca oscuras) se quedan con el
          carrusel de swipe de siempre. */}
      {staggeredMobile ? (
        <>
          {/* Móvil: 2 columnas escalonadas intercaladas (mismo patrón visual que el Home) */}
          <div className="md:hidden flex gap-3 items-start">
            <div className="flex-1 min-w-0 flex flex-col gap-3">
              {products.filter((_, i) => i % 2 === 0).map(item => (
                <SupplyProductCard
                  key={`${item.name}-${item.estudio_id ?? 'x'}`}
                  item={item}
                  categoria={item.categoria}
                  showEstudioBadge={showEstudioBadge}
                  light={light}
                />
              ))}
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-3 pt-5">
              {products.filter((_, i) => i % 2 === 1).map(item => (
                <SupplyProductCard
                  key={`${item.name}-${item.estudio_id ?? 'x'}`}
                  item={item}
                  categoria={item.categoria}
                  showEstudioBadge={showEstudioBadge}
                  light={light}
                />
              ))}
            </div>
          </div>
          {/* Escritorio: grilla compacta uniforme */}
          <div className="hidden md:grid md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
            {products.map(item => (
              <div key={`${item.name}-${item.estudio_id ?? 'x'}`}>
                <SupplyProductCard item={item} categoria={item.categoria} showEstudioBadge={showEstudioBadge} light={light} />
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className={light
          ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-3.5'
          : 'flex md:grid md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 pb-3 md:pb-0 scrollbar-hide'
        }>
          {products.map(item => (
            <div key={`${item.name}-${item.estudio_id ?? 'x'}`} className={light ? '' : 'snap-start flex-shrink-0 w-[44vw] md:w-auto'}>
              <SupplyProductCard item={item} categoria={item.categoria} showEstudioBadge={showEstudioBadge} light={light} />
            </div>
          ))}
        </div>
      )}
      {hasMore && onLoadMore && (
        <div className="flex justify-center mt-6">
          <button
            onClick={onLoadMore}
            disabled={loadingMore}
            className="px-6 py-2.5 border border-blue-500/40 text-blue-400 text-xs font-bold tracking-[0.15em] rounded hover:border-blue-500 hover:bg-blue-500/10 transition-all duration-300 disabled:opacity-50"
          >
            {loadingMore ? 'Cargando…' : 'Cargar más'}
          </button>
        </div>
      )}
    </>
  )
}
