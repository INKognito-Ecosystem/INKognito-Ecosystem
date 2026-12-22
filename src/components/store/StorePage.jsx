import { Link, useLoaderData } from 'react-router'
import { motion } from 'motion/react'
import MobileHomeStore from './MobileHomeStore'
import DesktopHomeStore from './DesktopHomeStore'
import FooterStore from './FooterStore'
import TechMarquee from '../TechMarquee'
import LlegamosDondeEstas from './LlegamosDondeEstas'
import { fetchCatalogPage } from '../../hooks/useCatalog'
import { getVitrinaSeed, seleccionarVitrinaJusta } from '../../lib/homeVitrina'
import { withRouteCache } from '../../lib/routeCache'

const ogStore = '/og/store.webp'

const REVEAL = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
}

const storeJsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  "@id": `${import.meta.env.VITE_SITE_URL}/store#business`,
  "name": "INKognito Store",
  "description": "Tienda online de ropa, zapatos y guayos, con proveedores verificados. Nike, Adidas, Puma y más. Chigorodó, Apartadó, Turbo, Carepa, Antioquia. Envío regional.",
  "url": `${import.meta.env.VITE_SITE_URL}/store`,
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Chigorodó",
    "addressRegion": "Antioquia",
    "addressCountry": "CO"
  },
  "areaServed": ["Chigorodó", "Apartadó", "Turbo", "Carepa", "Mutatá", "Necoclí"]
}

export async function loader() {
  const seed = getVitrinaSeed()
  const page = await fetchCatalogPage('store', { limit: 48 })
  const vitrina = seleccionarVitrinaJusta(page.items, { max: 20, seed })
  return {
    items: vitrina,
    nextCursor: null,
    hasMore: false,
  }
}

export async function clientLoader({ serverLoader }) {
  return withRouteCache('home:store', () => serverLoader(), 60_000)
}

export function meta() {
  const title = 'INKognito Store | Ropa y calzado en Urabá'
  const description = 'Tienda online de ropa para dama y caballero, zapatos deportivos, casuales y guayos, con proveedores verificados. En Chigorodó y el Urabá antioqueño. Pide por WhatsApp con entrega en la región.'
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:image', content: `${import.meta.env.VITE_SITE_URL}${ogStore}` },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/store` },
    { 'script:ld+json': storeJsonLd },
  ]
}

export default function StorePage() {
  const productsPage = useLoaderData()

  return (
    <main className="bg-white text-gray-900">
      {/* ── VERSIÓN ESCRITORIO (PC) estilo Mercado Libre ── */}
      <div className="hidden md:block">
        <DesktopHomeStore initialProducts={productsPage} />
      </div>

      {/* ── VERSIÓN MÓVIL (intacta) ── */}
      <div className="md:hidden">
        <MobileHomeStore initialProducts={productsPage} />

        <motion.section {...REVEAL} id="contacto">
          <LlegamosDondeEstas />
        </motion.section>

        <TechMarquee />

        <motion.section {...REVEAL} className="bg-white border-t border-gray-100 px-6 py-6 text-center">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <p className="text-gray-500 text-xs">
              ¿Buscas una tienda específica? <Link to="/store/tiendas" className="font-bold underline underline-offset-2 hover:text-[#C9A84C]">Ver tiendas verificadas →</Link>
            </p>
            <span className="text-gray-300 text-xs hidden sm:inline">·</span>
            <p className="text-gray-400 text-[11px]">
              ¿Tienes una tienda de ropa o calzado en Urabá? <Link to="/tattoo-artist-colombia/tienda/unete" className="underline underline-offset-2 hover:text-[#C9A84C]">Regístrala acá</Link>
            </p>
          </div>
        </motion.section>

        <FooterStore mostrarInfo />
      </div>
    </main>
  )
}
