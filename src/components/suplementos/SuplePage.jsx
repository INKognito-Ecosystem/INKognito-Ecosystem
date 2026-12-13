import { useLoaderData } from 'react-router'
import MobileHomeSuple from './MobileHomeSuple'
import DesktopHomeSuple from './DesktopHomeSuple'
import { fetchCatalogCounts, fetchCatalogPage } from '../../hooks/useCatalog'
import { getVitrinaSeed, seleccionarVitrinaJusta } from '../../lib/homeVitrina'

export async function loader() {
  const seed = getVitrinaSeed()
  const [counts, afiliadosPage, productosPage] = await Promise.all([
    fetchCatalogCounts('suplementos'),
    fetchCatalogPage('suplementos', { tipo: 'afiliado', limit: 100 }),
    fetchCatalogPage('suplementos', { tipo: 'fisico', limit: 120 }),
  ])
  const vitrinaFisicos = seleccionarVitrinaJusta(productosPage.items, { max: 20, seed })
  return {
    counts,
    afiliados: afiliadosPage.items,
    products: vitrinaFisicos,
    nextCursor: null,
    hasMore: false,
  }
}

export function meta() {
  const title = 'Suplementos y Accesorios para Entrenar | INKognito Suple — Urabá y Colombia'
  const description = 'Tienda online de proteína, creatina, pre-entreno y accesorios para entrenar. Potencia tus entrenamientos y optimiza tus resultados. Suplementos deportivos en Urabá, Chigorodó, Antioquia. Envíos a toda Colombia.'
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/suplementos` },
  ]
}

export default function SuplePage() {
  const { counts, afiliados: apiAfiliados, products, nextCursor, hasMore } = useLoaderData()

  return (
    <>
      {/* ── VERSIÓN ESCRITORIO (PC) estilo Mercado Libre ── */}
      <div className="hidden md:block">
        <DesktopHomeSuple
          counts={counts}
          afiliados={apiAfiliados}
          products={products}
          nextCursor={nextCursor}
          hasMore={hasMore}
        />
      </div>

      {/* ── VERSIÓN MÓVIL (intacta) ── */}
      <MobileHomeSuple
        afiliados={apiAfiliados}
        products={products}
        nextCursor={nextCursor}
        hasMore={hasMore}
      />
    </>
  )
}
