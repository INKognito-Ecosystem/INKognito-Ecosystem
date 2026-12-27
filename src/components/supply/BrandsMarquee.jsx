import { useCallback, useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { brands, brandKey } from './BrandsSupply'

const RECORTE_LOCAL = {
  'HEAVEN PRO': '/marcas-marquee/heaven-pro.png',
  'HYPE INK': '/marcas-marquee/hype-ink.png',
  MAMACURE: '/marcas-marquee/mamacure.png',
  PROTON: '/marcas-marquee/proton.png',
  'ROYAL THREE': '/marcas-marquee/royal-three.png',
  DYNAMIC: '/marcas-marquee/dynamic.png',
  'INDUSTRIAS WARLOCK': '/marcas-marquee/warlock.png',
  'VICE COLORS': '/marcas-marquee/vice-colors.png',
}

const ALTO_EXTRA = {
  'ROYAL THREE': 'h-12 md:h-14',
  PROTON: 'h-12 md:h-14',
}

const RECOLOR_LIGHT = {
  WJX: 'bg-blue-500',
}

function BrandLogo({ brand, img, light = false }) {
  const local = RECORTE_LOCAL[brand.name]
  const src = local || img || brand.img
  const alto = ALTO_EXTRA[brand.name] || 'h-10 md:h-12'
  const recolor = light ? RECOLOR_LIGHT[brand.name] : null
  const Wrapper = brand.to ? Link : 'div'
  const wrapperProps = brand.to ? { to: brand.to } : {}
  return (
    <Wrapper {...wrapperProps} className={`group flex items-center justify-center flex-shrink-0 ${alto}`}>
      {src ? recolor ? (
        <span className="relative inline-flex items-center justify-center h-full">
          <img src={src} alt={brand.name} className="h-full w-auto max-w-[9rem] md:max-w-[11rem] object-contain opacity-0" />
          <span
            aria-hidden="true"
            className={`absolute inset-0 ${recolor}`}
            style={{
              WebkitMaskImage: `url(${src})`, maskImage: `url(${src})`,
              WebkitMaskSize: 'contain', maskSize: 'contain',
              WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center', maskPosition: 'center',
            }}
          />
        </span>
      ) : (
        <img
          src={src}
          alt={brand.name}
          className={`h-full w-auto max-w-[9rem] md:max-w-[11rem] object-contain transition-all duration-300 ${light ? '' : 'opacity-50 grayscale group-hover:opacity-100 group-hover:grayscale-0'}`}
        />
      ) : (
        <span className={`text-zinc-600 ${light ? 'group-hover:text-zinc-900' : 'group-hover:text-white'} text-[9px] font-black uppercase tracking-widest text-center px-2 transition-colors duration-300`}>
          {brand.name}
        </span>
      )}
    </Wrapper>
  )
}

function useAutoScrollCarousel(active, speedPxPerSec = 26) {
  const trackRef = useRef(null)
  const pausedRef = useRef(false)
  const resumeTimeoutRef = useRef(null)
  const posRef = useRef(null)

  useEffect(() => {
    if (!active) return
    const el = trackRef.current
    if (!el) return
    if (posRef.current == null) posRef.current = el.scrollLeft
    let rafId
    let lastTs = null
    const step = (ts) => {
      if (lastTs == null) lastTs = ts
      const dt = (ts - lastTs) / 1000
      lastTs = ts
      if (!pausedRef.current) {
        const half = el.scrollWidth / 2
        posRef.current += speedPxPerSec * dt
        if (half > 0 && posRef.current >= half) posRef.current -= half
        el.scrollLeft = posRef.current
      } else {
        posRef.current = el.scrollLeft
      }
      rafId = requestAnimationFrame(step)
    }
    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [active, speedPxPerSec])

  useEffect(() => () => { if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current) }, [])

  const pause = useCallback(() => {
    pausedRef.current = true
    if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current)
  }, [])

  const scheduleResume = useCallback(() => {
    if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current)
    resumeTimeoutRef.current = setTimeout(() => { pausedRef.current = false }, 1500)
  }, [])

  return { trackRef, pause, scheduleResume }
}

// Orden visual doblemente alternado (Ancho ↔ Compacto y Negro ↔ Color):
// 6 logos anchos y 6 compactos intercalados 1 a 1, sin juntar nunca dos
// logos negros ni dos compactos, incluso al cerrar el bucle infinito.
const MARQUEE_ORDER = [
  'TATTOO VISION',      // Ancho · Negro
  'DON MELO',           // Compacto · Dorado
  'WJX',                // Ancho · Azul
  'HEAVEN PRO',         // Compacto · Negro
  'VICE COLORS',        // Ancho · Rojo
  'MAMACURE',           // Compacto · Negro
  'HYPE INK',           // Ancho · Cobre
  'DIFUSO GALERIA',     // Compacto · Negro
  'PROTON',             // Ancho · Celeste
  'ROYAL THREE',        // Compacto · Rojo
  'DYNAMIC',            // Ancho · Negro
  'INDUSTRIAS WARLOCK', // Compacto · Azul
]

const marqueeBrands = [
  ...MARQUEE_ORDER.map((name) => brands.find((b) => b.name === name)).filter(Boolean),
  ...brands.filter((b) => !MARQUEE_ORDER.includes(b.name)),
]

export default function BrandsMarquee({ imgs = {}, light = false }) {
  const { trackRef, pause, scheduleResume } = useAutoScrollCarousel(light)

  // Solo light — HeroSupply.jsx/BrandsSupply.jsx (escritorio) siguen con
  // el marquee animado por CSS de siempre, sin cambios (ver abajo).
  if (light) {
    return (
      <div
        className="relative mt-6 md:mt-10"
        style={{
          maskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)',
          WebkitMaskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)',
        }}
      >
        <div
          ref={trackRef}
          className="flex items-center overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onPointerDown={pause}
          onPointerUp={scheduleResume}
          onPointerCancel={scheduleResume}
          onWheel={() => { pause(); scheduleResume() }}
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center gap-8 md:gap-12 pr-8 md:pr-12 flex-shrink-0">
              {marqueeBrands.map((brand) => (
                <BrandLogo key={brand.name} brand={brand} img={imgs[brand.imgKey || brandKey(brand.name)]} light />
              ))}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div
      className="relative mt-6 md:mt-10 overflow-hidden"
      style={{
        maskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)',
        WebkitMaskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)',
      }}
    >
      <div className="brands-marquee-track flex items-center w-max">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-8 md:gap-12 pr-8 md:pr-12 flex-shrink-0">
            {marqueeBrands.map((brand) => (
              <BrandLogo key={brand.name} brand={brand} img={imgs[brand.imgKey || brandKey(brand.name)]} light={light} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
