import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router'
import { FlaskConical } from 'lucide-react'
import { GYM_SECCIONES } from '../../data/gymSecciones'

const RIBBON_BASE = 'flex-shrink-0 text-[13px] font-extrabold pb-1.5 border-b-2 whitespace-nowrap transition-colors'

export default function GymCategoryRibbon({ className = '' }) {
  const { pathname } = useLocation()
  const isHome = pathname === '/gym'
  const activeRef = useRef(null)

  useEffect(() => {
    const el = activeRef.current
    if (!el || typeof el.scrollIntoView !== 'function') return
    try {
      el.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' })
    } catch {
      el.scrollIntoView({ inline: 'center', block: 'nearest' })
    }
  }, [pathname])

  return (
    <div className={`pt-16 md:pt-20 ${className}`}>
      <div className="flex items-center gap-4 overflow-x-auto px-4 md:px-6 py-2.5 bg-zinc-700 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex items-center gap-4 md:max-w-7xl md:mx-auto md:w-full">
          <Link
            to="/gym"
            ref={isHome ? activeRef : null}
            className={`${RIBBON_BASE} ${
              isHome ? 'text-white border-white' : 'text-white/70 border-transparent hover:text-white'
            }`}
          >
            Todos
          </Link>
          {GYM_SECCIONES.map((s) => {
            const active = pathname === s.link
            if (s.link === '/suplementos') {
              return (
                <Link
                  key={s.titulo}
                  to={s.link}
                  className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-950 border border-white/15 text-white hover:bg-white hover:text-zinc-950 hover:border-white text-[12px] font-bold whitespace-nowrap transition-colors"
                >
                  <FlaskConical size={12} /> {s.titulo}
                </Link>
              )
            }
            return (
              <Link
                key={s.titulo}
                to={s.link}
                ref={active ? activeRef : null}
                className={`${RIBBON_BASE} ${
                  active ? 'text-white border-white' : 'text-white/70 border-transparent hover:text-white'
                }`}
              >
                {s.titulo}
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
