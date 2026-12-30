import { useState } from 'react'
import { useLoaderData, Link } from 'react-router'
import MobileHomeSupply from './MobileHomeSupply'
import DesktopHomeSupply from './DesktopHomeSupply'
import TechMarquee from '../TechMarquee'
import FooterSupply from './FooterSupply'
import { GraduationCap, Package, BookOpen } from 'lucide-react'
import { fetchCatalogCounts, fetchCatalogPage } from '../../hooks/useCatalog'
import { getVitrinaSeed, seleccionarVitrinaJusta } from '../../lib/homeVitrina'
import { withRouteCache } from '../../lib/routeCache'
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

async function fetchJsonWithTimeout(url, timeoutMs = 5500) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const r = await fetch(url, { signal: controller.signal })
    return r.ok ? await r.json() : {}
  } catch {
    return {}
  } finally {
    clearTimeout(timer)
  }
}

export async function loader() {
  const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
  try {
    const seed = getVitrinaSeed()
    const [counts, imgs, fisicosPage, afiliadosPage] = await Promise.all([
      fetchCatalogCounts('supply'),
      fetchJsonWithTimeout(`${PANEL_URL}/api/visual/supply`, 5500),
      // Separar físicos y afiliados evita que importaciones masivas de tiendas
      // desplacen Selección internacional, Cursos y Recursos del Home.
      fetchCatalogPage('supply', { tipo: 'fisico', limit: 48 }),
      fetchCatalogPage('supply', { tipo: 'afiliado', limit: 24 }),
    ])
    const vitrinaFisicos = seleccionarVitrinaJusta(Array.isArray(fisicosPage?.items) ? fisicosPage.items : [], { max: 20, seed })
    const afiliadosItems = Array.isArray(afiliadosPage?.items) ? afiliadosPage.items : []
    const productsInitial = {
      items: [...vitrinaFisicos, ...afiliadosItems],
      nextCursor: null,
      hasMore: false,
    }
    return { counts: counts || {}, imgs: imgs || {}, productsInitial }
  } catch {
    return {
      counts: {},
      imgs: {},
      productsInitial: { items: [], nextCursor: null, hasMore: false },
    }
  }
}

export async function clientLoader({ serverLoader }) {
  return withRouteCache('home:supply', () => serverLoader(), 60_000)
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

const EDUCACION_DESC = {
  cursos: {
    titulo: 'Domina tu oficio',
    texto: 'Formación en técnica, higiene y gestión de estudio. Acceso ilimitado para aprender a tu propio ritmo.',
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
        <FooterSupply light mostrarInfo />
      </div>
    </main>
  )
}

