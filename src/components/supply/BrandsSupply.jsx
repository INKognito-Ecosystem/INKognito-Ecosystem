import { Link } from 'react-router'
import { motion } from 'motion/react'
import CoverflowRow from '../CoverflowRow'

// Exportados (2026-09-13) para que BrandsMarquee.jsx (prueba en el hero,
// mismo scroll infinito que TechMarquee.jsx pero con logos de marcas) los
// reuse sin duplicar la lista — sin cambios de comportamiento acá.
export const brandKey = (name) => 'supply_brand_' + name.toLowerCase()
  .replace(/[áéíóú]/g, c => ({á:'a',é:'e',í:'i',ó:'o',ú:'u'})[c])
  .replace(/[^a-z0-9]/g, '_').replace(/_+/g,'_').replace(/^_|_$/g,'')

const DOT_PATTERN = {
  backgroundImage: 'radial-gradient(rgba(161,161,170,1) 1px, transparent 1px)',
  backgroundSize: '18px 18px',
}

// Mismo patrón de aparición al hacer scroll que StorePage.jsx — Jose notó
// que Supply se quedó sin esto mientras Store sí lo tenía (2026-09-12).
const REVEAL = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
}

// Decisión de Jose (2026-07-30): reducir a estas 7 marcas destacadas en el
// hub — las otras 6 (EZ Tattoo, Eternal, Intenze, Fusion, World Famous,
// Solid Ink) siguen existiendo como páginas reales, ya conectadas a
// inventario real y sin productos/precios inventados, solo que no se listan
// acá. Si se necesitan de nuevo, sus rutas ya funcionan.
// Orden balanceado por color (2026-12-20, Jose: "no hayan 3 tonos negros
// consecutivos") — intercala los 5 logos negros (Tattoo Vision, Heaven Pro,
// Dynamic, MamaCure, Difuso Galeria) con los 7 logos a color para que
// nunca queden dos logos negros pegados, ni siquiera al cerrar el bucle.
export const brands = [
  { name: 'TATTOO VISION', to: '/supply/brands/tattoo-vision' },
  { name: 'WJX', to: '/supply/cartridges/wjx' },
  { name: 'HEAVEN PRO', to: '/supply/brands/heaven-pro', img: '/marcas-marquee/heaven-pro.png' },
  { name: 'VICE COLORS', to: '/supply/ink/vice-colors' },
  { name: 'DYNAMIC', to: '/supply/ink/dynamic' },
  { name: 'HYPE INK', to: '/supply/ink/hype-ink', img: '/marcas-marquee/hype-ink.png' },
  { name: 'MAMACURE', to: '/supply/brands/mamacure', img: '/marcas-marquee/mamacure.png' },
  { name: 'PROTON', to: '/supply/brands/proton', img: '/marcas-marquee/proton.png' },
  { name: 'DON MELO', to: '/supply/brands/don-melo', img: '/marcas-marquee/don-melo.png' },
  { name: 'DIFUSO GALERIA', to: '/supply/brands/difuso-galeria', img: '/marcas-marquee/difuso-galeria.png' },
  { name: 'ROYAL THREE', to: '/supply/brands/royal-three' },
  { name: 'INDUSTRIAS WARLOCK', to: '/supply/mobiliario/warlock', imgKey: 'supply_brand_kwadron', imgFit: 'cover' },
]

// imgs viene del loader de SupplyPage.jsx (2026-09-13, Jose: "al volver
// atrás... espabila primero sin imagen luego aparece") — antes este
// componente pedía `/api/visual/supply` por su cuenta; al remontarse en
// cada navegación de vuelta arrancaba en `{}` antes de que llegara la
// respuesta, mostrando la marca sin logo un instante. Ahora llega ya
// resuelto desde el loader, sin parpadeo.
export default function BrandsSupply({ imgs = {} }) {
  return (
    <motion.section
      {...REVEAL}
      id="marcas"
      className="relative overflow-hidden pt-3 md:pt-6 pb-8 md:pb-12 px-6 bg-gray-950 border-t border-zinc-900"
    >
      <div className="absolute inset-0 opacity-[0.11]" style={DOT_PATTERN} />
      <div className="relative z-10 max-w-7xl mx-auto">

        <div className="mb-4 md:mb-8">
          <h2 className="float-left mr-6 md:mr-8 mb-2 text-2xl md:text-4xl font-black leading-none">
            Marcas
          </h2>
          <p className="text-zinc-500 text-sm leading-relaxed text-justify [hyphens:auto]">
            Reunimos las marcas más reconocidas del sector en un solo lugar. Consulta la oferta
            de distintos proveedores nacionales, compara alternativas y selecciona los productos
            ideales para tu trabajo.
          </p>
          <div className="clear-both" />
        </div>

        <CoverflowRow desktopClassName="md:grid md:grid-cols-4 lg:grid-cols-7 gap-4" autoplay={false}>
          {brands.map((brand, i) => {
            const key = brand.imgKey || brandKey(brand.name)
            // Cloudinary/settings (imgs[key]) manda si existe; si no, cae al
            // archivo local propio de la marca (brand.img, ver arriba) —
            // así Don Melo/Difuso Galeria se ven sin depender de que ya se
            // hayan subido al panel.
            const src = imgs[key] || brand.img
            const Wrapper = brand.to ? Link : 'div'
            const wrapperProps = brand.to
              ? { to: brand.to }
              : { 'aria-label': `${brand.name} — próximamente` }
            return (
            <div key={brand.name} className="w-full">
            <Wrapper
              {...wrapperProps}
              className="relative h-36 w-full border border-blue-500 md:border-blue-500/30 bg-black flex items-center justify-center overflow-hidden transition-all duration-300 md:hover:border-blue-500 md:hover:shadow-[0_0_25px_rgba(59,130,246,0.15)]"
            >
              {src
                ? <img src={src} alt={brand.name}
                    className={brand.imgFit === 'cover'
                      ? 'w-full h-full object-cover'
                      : 'max-h-full max-w-full object-contain p-3'} />
                : <p className="text-zinc-500 font-black tracking-[0.15em] text-[10px] md:text-xs text-center px-2">
                    {brand.name}
                  </p>
              }
            </Wrapper>
            {i === 0 && (
              <div className="md:hidden mt-1.5 flex items-center justify-end gap-1 text-zinc-500 text-[9px] font-bold uppercase tracking-widest">
                <span>Desliza</span>
                <span className="animate-bounce">→</span>
              </div>
            )}
            </div>
            )
          })}
        </CoverflowRow>

      </div>
    </motion.section>
  )
}
