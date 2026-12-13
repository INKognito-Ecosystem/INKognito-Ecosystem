import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { FlaskConical, Dumbbell } from 'lucide-react'
import bannerGymSystem from '../../assets/gym/banner-gym-system.webp'
import bannerSupleUraba from '../../assets/suple/banner-suplementos-uraba.webp'

const ROTATE_MS = 6500

// Banner móvil rotativo compartido entre Gym System (/gym) y Suple (/suplementos).
// Arranca siempre en el módulo actual (`initial`), alterna suavemente cada ~6.5s,
// pausa al tocar/pasar el cursor, permite swipe horizontal y tiene 2 indicadores clicables.
export default function GymSupleMobileBanner({ initial = 'gym', className = 'mx-4 mt-4 mb-6' }) {
  const slides = initial === 'suple' ? ['suple', 'gym'] : ['gym', 'suple']
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStartX = useRef(null)

  useEffect(() => {
    if (paused) return
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length)
    }, ROTATE_MS)
    return () => clearInterval(id)
  }, [paused, slides.length])

  const active = slides[index]

  const handleTouchStart = (e) => {
    setPaused(true)
    touchStartX.current = e.touches?.[0]?.clientX ?? null
  }

  const handleTouchEnd = (e) => {
    const startX = touchStartX.current
    const endX = e.changedTouches?.[0]?.clientX ?? null
    if (startX != null && endX != null && Math.abs(endX - startX) > 40) {
      setIndex((prev) => (prev + 1) % slides.length)
    }
    touchStartX.current = null
    setTimeout(() => setPaused(false), 4000)
  }

  const GymHeading = initial === 'gym' ? 'h1' : 'h2'

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-zinc-400/20 bg-[#0B0D11] text-white shadow-md ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role="region"
      aria-roledescription="carrusel"
      aria-label="Destacados de Gym System y Suple"
    >
      {/* Grid apilado para mantener altura constante sin saltos de layout al rotar */}
      <div className="grid">
        {/* ── SLIDE 1: GYM SYSTEM ── */}
        <div
          aria-hidden={active !== 'gym'}
          className={`col-start-1 row-start-1 relative px-5 pt-5 pb-9 transition-opacity duration-700 ${
            active === 'gym' ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          <img
            src={bannerGymSystem}
            alt="INKognito Gym System"
            fetchPriority={initial === 'gym' ? 'high' : 'low'}
            className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none select-none"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(95deg, rgba(9,9,11,0.92) 0%, rgba(9,9,11,0.78) 55%, rgba(9,9,11,0.28) 100%)',
            }}
          />
          <div className="relative z-10">
            <p className="uppercase tracking-[0.22em] text-zinc-300 text-[9.5px] font-bold mb-1.5">
              INKognito Gym System · Urabá y Colombia
            </p>
            <GymHeading className="text-[22px] font-black leading-[1.12] mb-2 text-white">
              Entrena mejor,{' '}
              <span className="inline-block bg-white text-zinc-950 px-1.5 rounded-sm">
                en tu zona
              </span>
            </GymHeading>
            <p className="text-zinc-200 text-xs leading-relaxed mb-4 max-w-[17rem]">
              Encuentra gimnasios en tu ciudad, revisa planes y horarios, y accede a suplementación deportiva en un solo lugar.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/gym/gimnasios"
                tabIndex={active === 'gym' ? 0 : -1}
                className="px-4 py-2.5 rounded-lg bg-white text-zinc-950 text-xs font-black whitespace-nowrap shadow-sm hover:bg-zinc-100 transition-colors inline-flex items-center gap-1.5"
              >
                <Dumbbell size={13} /> Ver gimnasios
              </Link>
              <Link
                to="/suplementos"
                tabIndex={active === 'gym' ? 0 : -1}
                className="px-4 py-2.5 rounded-lg bg-black/35 backdrop-blur-xs border border-white/40 text-white text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 hover:bg-black/50 transition-colors"
              >
                <FlaskConical size={13} /> Suplementos
              </Link>
            </div>
          </div>
        </div>

        {/* ── SLIDE 2: SUPLE ── */}
        <div
          aria-hidden={active !== 'suple'}
          className={`col-start-1 row-start-1 relative px-4 pt-5 pb-9 transition-opacity duration-700 ${
            active === 'suple' ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          <img
            src={bannerSupleUraba}
            alt="INKognito Suple — Suplementos deportivos en Urabá"
            width={960}
            height={538}
            fetchPriority={initial === 'suple' ? 'high' : 'low'}
            className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D11] via-[#0B0D11]/85 to-[#0B0D11]/20 pointer-events-none" />

          <div className="relative z-10">
            <p className="uppercase tracking-[0.22em] text-zinc-300 text-[9.5px] font-bold mb-1.5">
              INKognito Suple — Urabá
            </p>
            <h2 className="text-xl font-black leading-[1.15] mb-3 max-w-[15rem]">
              Potencia tus{' '}
              <span className="inline-block bg-white text-zinc-950 px-2 py-0.5 rounded-sm mt-0.5">
                entrenamientos
              </span>
            </h2>

            <div className="flex flex-wrap gap-1.5 mb-4 max-w-[16.5rem]">
              {[
                { to: '/suplementos/proteinas', label: 'Ganar masa' },
                { to: '/suplementos/vitaminas', label: 'Definición' },
                { to: '/suplementos/pre-entreno', label: 'Rendimiento' },
              ].map((chip) => (
                <Link
                  key={chip.to}
                  to={chip.to}
                  tabIndex={active === 'suple' ? 0 : -1}
                  className="px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-xs border border-white/30 text-white text-[10px] font-bold tracking-wide hover:bg-white/20 transition-colors"
                >
                  {chip.label}
                </Link>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2.5 pt-0.5">
              <Link
                to="/suplementos/categorias"
                tabIndex={active === 'suple' ? 0 : -1}
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-white text-zinc-950 text-xs font-black shadow-sm hover:bg-zinc-100 transition-colors whitespace-nowrap"
              >
                Ver catálogo
              </Link>
              <div className="flex divide-x divide-white/25 bg-black/35 backdrop-blur-xs rounded-lg px-2.5 py-1.5 border border-white/10">
                {[{ n: '4', l: 'Municipios' }, { n: '100%', l: 'Stock real' }].map((s) => (
                  <div key={s.l} className="px-2.5 first:pl-0 last:pr-0 text-center">
                    <p className="text-sm font-black leading-none [font-variant-numeric:tabular-nums]">{s.n}</p>
                    <p className="text-zinc-300 uppercase tracking-[0.12em] text-[8px] mt-1">{s.l}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Indicadores discretos en la base para cambiar manualmente */}
      <div className="absolute bottom-2.5 inset-x-0 z-20 flex items-center justify-center gap-1.5">
        {slides.map((id, i) => {
          const isCurrent = i === index
          const label = id === 'gym' ? 'Gym System' : 'Suple'
          return (
            <button
              key={id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Ver banner ${label}`}
              aria-pressed={isCurrent}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                isCurrent ? 'w-6 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
            />
          )
        })}
      </div>
    </div>
  )
}
