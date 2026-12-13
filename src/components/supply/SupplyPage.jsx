import { useState } from 'react'
import { useLoaderData, Link } from 'react-router'
import MobileHomeSupply from './MobileHomeSupply'
import DesktopHomeSupply from './DesktopHomeSupply'
import TechMarquee from '../TechMarquee'
import FooterSupply from './FooterSupply'
import { GraduationCap, Package, BookOpen } from 'lucide-react'
import { fetchCatalogCounts, fetchCatalogPage } from '../../hooks/useCatalog'
import { getVitrinaSeed, seleccionarVitrinaJusta } from '../../lib/homeVitrina'
const ogSupply = '/og/supply.webp'

const DOT_PATTERN = {
  backgroundImage: 'radial-gradient(rgba(161,161,170,1) 1px, transparent 1px)',
  backgroundSize: '18px 18px',
}

const supplyJsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  "@id": `${import.meta.env.VITE_SITE_URL}/supply#business`,
  "name": "INKognito Supply",
  "description": "Tienda online de insumos y equipos profesionales para tatuadores, con productos de proveedores locales y nacionales verificados. Máquinas, tintas, cartuchos, agujas y accesorios. Despacho a toda Colombia.",
  "url": `${import.meta.env.VITE_SITE_URL}/supply`,
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Chigorodó",
    "addressRegion": "Antioquia",
    "addressCountry": "CO"
  },
  "areaServed": "Colombia"
}

// 2026-09-13, Jose: "al volver atrás, las imágenes de cada card de
// categorías y marcas espabila — primero sin imagen, luego aparece" — las
// 3 secciones (Categorías, Marcas, el carrusel del hero) pedían
// `/api/visual/supply` cada una por su cuenta con su propio useEffect,
// así que cada vez que se remonta la página (cualquier navegación de
// vuelta, no solo un refresh real) arrancaban de nuevo en `{}` antes de
// que la respuesta llegara — 3 fetches duplicados y 3 parpadeos. Al traer
// esas imágenes acá, en el loader (mismo momento que ya trae el
// catálogo), quedan listas ANTES del primer render — cero parpadeo, sin
// importar si es la primera carga o una vuelta atrás.
//
// fetchCatalogCounts (2026-09-14, paginación real) — CategoriesSupply solo
// necesita `{categoria: cantidad}`, nunca los productos en sí; antes este
// loader traía el catálogo COMPLETO del módulo (fetchCatalogFull) solo
// para que CategoriesSupply hiciera `.length` — el home de Supply ya no
// transfiere ni un producto, solo el conteo agregado.
export async function loader() {
  const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
  const seed = getVitrinaSeed()
  const [counts, imgs, fisicosPage, afiliadosPage] = await Promise.all([
    fetchCatalogCounts('supply'),
    fetch(`${PANEL_URL}/api/visual/supply`).then(r => r.ok ? r.json() : {}).catch(() => ({})),
    // Separar físicos y afiliados evita que importaciones masivas de tiendas
    // desplacen Selección internacional, Cursos y Recursos del Home.
    fetchCatalogPage('supply', { tipo: 'fisico', limit: 120 }),
    fetchCatalogPage('supply', { tipo: 'afiliado', limit: 60 }),
  ])
  const vitrinaFisicos = seleccionarVitrinaJusta(fisicosPage.items, { max: 20, seed })
  const productsInitial = {
    items: [...vitrinaFisicos, ...afiliadosPage.items],
    nextCursor: null,
    hasMore: false,
  }
  return { counts, imgs, productsInitial }
}

export function meta() {
  const title = 'INKognito Supply | Insumos y equipos para tatuaje en Colombia'
  const description = 'Tienda online de insumos para tatuadores — máquinas, cartuchos, tintas, agujas y accesorios de proveedores locales y nacionales verificados. Despacho a toda Colombia.'
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:image', content: `${import.meta.env.VITE_SITE_URL}${ogSupply}` },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/supply` },
    { 'script:ld+json': supplyJsonLd },
  ]
}

// Textos completos de Educación para el modal "Ver más" del home móvil
// (2026-09-15) — las cards compactas muestran una versión recortada con
// line-clamp-2, este es el texto íntegro, igual al que ya usa la versión
// desktop, mismo patrón que "Ver descripción" en SupplyProductCard.jsx.
const EDUCACION_DESC = {
  cursos: {
    titulo: 'Domina tu oficio',
    texto: 'Formación en técnica, higiene y gestión de estudio. Acceso ilimitado para aprender a tu propio ritmo.',
  },
  kit: {
    titulo: 'Equípate bien',
    texto: 'Equipamiento complementario y referencias internacionales seleccionadas con criterio profesional para tu mesa de trabajo.',
  },
  recursos: {
    titulo: 'Conocimiento',
    texto: 'Guías, plantillas y herramientas descargables diseñadas para potenciar tu técnica y el rendimiento de tu trabajo.',
  },
}

export default function SupplyPage() {
  const { counts, imgs, productsInitial } = useLoaderData()
  const [descAbierta, setDescAbierta] = useState(null)

  return (
    <main className="bg-white text-zinc-900 min-h-screen">
      {/* VISTA ESCRITORIO MODERNA (DesktopHomeSupply) */}
      <div className="hidden md:block">
        <DesktopHomeSupply counts={counts} imgs={imgs} initialProducts={productsInitial} />
      </div>

      {/* VISTA MÓVIL INTACTA (MobileHomeSupply + secciones móviles de Supply) */}
      <div className="md:hidden">
        {/* Home móvil — formato marketplace limpio con tab bar */}
        <MobileHomeSupply imgs={imgs} initialProducts={productsInitial} onOpenEducacionDesc={setDescAbierta} />

        {/* Sección educación móvil: Equípate bien a ancho completo (mismo diseño ejecutivo) */}
        <section id="educacion" className="bg-zinc-50/70 border-t border-zinc-200 py-6">
          <div className="max-w-7xl mx-auto px-4">
            <div className="group relative overflow-hidden w-full bg-white border border-zinc-200/90 rounded-2xl shadow-xs flex flex-col">
              <div className="h-1 w-full bg-gradient-to-r from-blue-600 to-sky-500" />
              <div className="p-4 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200/70 flex items-center justify-center text-blue-600 flex-shrink-0">
                      <Package size={16} />
                    </div>
                    <h3 className="text-sm font-black leading-tight text-zinc-900">Equípate bien</h3>
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/70 flex-shrink-0">
                    Amazon · ML
                  </span>
                </div>
                <p className="text-zinc-500 text-xs leading-relaxed">
                  Equipamiento complementario y referencias internacionales seleccionadas con criterio profesional para tu mesa de trabajo.
                </p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setDescAbierta('kit')}
                    className="text-zinc-500 hover:text-zinc-900 text-[11px] font-semibold underline underline-offset-2 cursor-pointer"
                  >
                    Ver detalles
                  </button>
                  <Link
                    to="/supply/aprende/kit"
                    className="flex-1 max-w-[200px] bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold py-2.5 px-4 rounded-xl text-center shadow-xs transition-colors"
                  >
                    Ver kit →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {descAbierta && (
          <div
            className="fixed inset-0 z-[75] bg-black/70 flex items-end"
            onClick={() => setDescAbierta(null)}
          >
            <div
              className="w-full max-w-md bg-white border-t border-zinc-200 rounded-t-2xl p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-black text-zinc-900">
                  {EDUCACION_DESC[descAbierta].titulo}
                </h4>
                <button onClick={() => setDescAbierta(null)} className="text-zinc-500 text-lg leading-none px-1">✕</button>
              </div>
              <p className="text-zinc-600 text-sm leading-relaxed">
                {EDUCACION_DESC[descAbierta].texto}
              </p>
            </div>
          </div>
        )}

        <TechMarquee light />
        <FooterSupply light />
        <div className="h-16 bg-white" />
      </div>
    </main>
  )
}

