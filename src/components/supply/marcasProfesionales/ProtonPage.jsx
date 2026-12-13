import { useLoaderData } from 'react-router'
import FooterSupply from '../FooterSupply'
import NavbarCategory from '../NavbarCategory'
import BrandCatalogSection from '../BrandCatalogSection'
import SupplyFAQ from '../SupplyFAQ'
import SupplyMobileNav from '../SupplyMobileNav'
import BrandShowcaseHero from '../BrandShowcaseHero'
import { getAdjacentBrands, SUPPLY_BRANDS_ORDER } from '../../../data/supplyBrandsOrder'
import { fetchCatalogMarca, fetchSupplyFaq, useLoadMore } from '../../../hooks/useCatalog'

export async function loader({ request }) {
  const [catalogo, faqItems] = await Promise.all([
    fetchCatalogMarca('supply', 'proton'),
    fetchSupplyFaq({ marca: 'proton' }),
  ])
  const mostrarFlechas = new URL(request.url).searchParams.get('flechas') !== '0'
  return { ...catalogo, mostrarFlechas, faqItems }
}

export function meta() {
  const title = 'Proton Professional | Stencil Primer & Cuidado Tattoo — INKognito Supply Colombia'
  const description =
    'Proton Professional: fórmula maestra nacida en Medellín y fabricada en España bajo estándares europeos. Stencil Primer +15 horas, Remover, Process Butter y jabones veganos.'
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/supply/brands/proton` },
  ]
}

export default function ProtonPage() {
  const { products: productosIniciales, nextCursor, hasMore, mostrarFlechas = true, faqItems } = useLoaderData()
  const { items: products, hasMore: hasMoreProductos, loading: cargandoMasProductos, loadMore: cargarMasProductos } =
    useLoadMore('supply', { marca: 'proton' }, { items: productosIniciales, nextCursor, hasMore })
  const brandIndex = SUPPLY_BRANDS_ORDER.findIndex((b) => b.path === '/supply/brands/proton')
  const { prev, next } = getAdjacentBrands(brandIndex >= 0 ? brandIndex : SUPPLY_BRANDS_ORDER.length - 1)

  const handleScrollToCatalog = () => {
    const el = document.getElementById('catalogo-marca')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  const shareUrl =
    typeof window !== 'undefined' && window.location?.href
      ? window.location.href
      : 'https://inkognito-ecosystem.com/supply/brands/proton'

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <NavbarCategory pageName="Proton" light hideWordmark hideCart hideMenu shareUrl={shareUrl} />

      <BrandShowcaseHero
        brandKey="proton"
        logoUrl="/marcas-marquee/proton.png"
        distribuidorOficial={false}
        onExploreCatalog={handleScrollToCatalog}
        brandNav={{ show: mostrarFlechas, prev, next }}
      />

      <div id="catalogo-marca" className="pt-10 md:pt-14 pb-16 md:pb-20 px-4 md:px-6 max-w-7xl mx-auto">
        <div className="text-center mb-8 pb-4 border-b border-zinc-100">
          <p className="uppercase tracking-[0.25em] text-zinc-400 text-[10px] font-bold font-semibold">
            Vitrina Multi-Tienda · Stencil &amp; Cuidado Profesional
          </p>
          <h3 className="text-xl sm:text-2xl font-black text-zinc-900 tracking-tight mt-0.5">
            Catálogo Proton en INKognito Supply
          </h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-md mx-auto">
            Productos Proton publicados por distribuidores y tiendas aliadas en INKognito Supply.
          </p>
        </div>

        <BrandCatalogSection
          brandName="Proton"
          products={products}
          supplierBadge={null}
          hasMore={hasMoreProductos}
          onLoadMore={cargarMasProductos}
          loadingMore={cargandoMasProductos}
          light
          officialUrl="https://www.tattooproton.com"
          hideWhatsapp={true}
        />

        <SupplyFAQ items={faqItems} nombre="Proton" light />
      </div>

      <FooterSupply light />
      <SupplyMobileNav active="marcas" light />
      <div className="h-16 md:hidden bg-white" />
    </div>
  )
}
