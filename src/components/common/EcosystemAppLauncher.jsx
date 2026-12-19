import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import {
  PenTool,
  ShoppingBag,
  Building2,
  Pill,
  Package,
  Dumbbell,
  Truck,
  Home,
  Store,
} from 'lucide-react'

// Ícono de 4 puntos circulares con los 4 colores firma del ecosistema:
// arriba-izq rojo (INK), arriba-der azul (Supply), abajo-izq dorado (Store), abajo-der gris (Gym System).
function EcosystemDotsIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="5.5" cy="5.5" r="3.2" fill="#dc2626" />
      <circle cx="14.5" cy="5.5" r="3.2" fill="#2563eb" />
      <circle cx="5.5" cy="14.5" r="3.2" fill="#C9A84C" />
      <circle cx="14.5" cy="14.5" r="3.2" fill="#6b7280" />
    </svg>
  )
}

const EXPLORE_APPS = [
  { id: 'ink', name: 'INK', sub: 'Tatuadores', to: '/tattoo-artist-colombia', Icon: PenTool, color: '#dc2626' },
  { id: 'store', name: 'Store', sub: 'Tiendas locales', to: '/store', Icon: ShoppingBag, color: '#C9A84C' },
  { id: 'hoteles', name: 'Hoteles', sub: 'Hospedaje RNT', to: '/store/hoteles', Icon: Building2, color: '#d97706' },
  { id: 'suple', name: 'Suple', sub: 'Suplementación', to: '/suplementos', Icon: Pill, color: '#10b981' },
]

const BUSINESS_APPS = [
  { id: 'supply', name: 'Supply', sub: 'Insumos tatuaje', to: '/supply', Icon: Package, color: '#2563eb' },
  { id: 'gym', name: 'Gym System', sub: 'Gyms y equipos', to: '/gym', Icon: Dumbbell, color: '#6b7280' },
  { id: 'suple-vender', name: 'Vender Suple', sub: 'Tiendas nutrición', to: '/suplementos/proveedores/unete', Icon: Store, color: '#10b981' },
  { id: 'logistica', name: 'Ruta del Golfo', sub: 'Red logística', to: '/transportadoras/unete', Icon: Truck, color: '#0284c7' },
]

export default function EcosystemAppLauncher({
  current = '',
  theme = 'dark',
  className = '',
  buttonClassName = '',
}) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    document.addEventListener('touchstart', onOutside)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      document.removeEventListener('touchstart', onOutside)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const isLight = theme === 'light'

  const renderTile = (app) => {
    const Icon = app.Icon
    const isActive = current === app.id
    return (
      <Link
        key={app.id}
        to={app.to}
        onClick={() => setOpen(false)}
        className={`group flex flex-col items-center justify-center gap-1.5 rounded-xl p-2.5 text-center transition-all ${
          isLight
            ? isActive
              ? 'bg-zinc-100 ring-1 ring-zinc-300'
              : 'hover:bg-zinc-100/90'
            : isActive
              ? 'bg-white/12 ring-1 ring-white/25'
              : 'hover:bg-white/[0.08]'
        }`}
      >
        <span
          className="relative flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
          style={{ backgroundColor: `${app.color}20`, color: app.color }}
        >
          <Icon size={18} strokeWidth={2} aria-hidden="true" />
          {isActive && (
            <span
              className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-white dark:ring-zinc-900"
              style={{ backgroundColor: app.color }}
            />
          )}
        </span>
        <div className="min-w-0 leading-tight">
          <div className={`text-[11.5px] font-bold truncate ${isLight ? 'text-zinc-900' : 'text-white'}`}>
            {app.name}
          </div>
          <div className={`text-[9.5px] truncate ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
            {app.sub}
          </div>
        </div>
      </Link>
    )
  }

  return (
    <div ref={wrapRef} className={`relative inline-flex items-center ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Módulos de INKognito Ecosystem"
        aria-expanded={open}
        title="INKognito Ecosystem"
        className={
          buttonClassName ||
          `inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer ${
            isLight
              ? open
                ? 'bg-zinc-200 text-zinc-900'
                : 'text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950'
              : open
                ? 'bg-white/20 text-white'
                : 'text-white/80 hover:bg-white/10 hover:text-white'
          }`
        }
      >
        <EcosystemDotsIcon size={18} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Selector de módulos INKognito Ecosystem"
          className={`fixed sm:absolute right-3 sm:right-0 top-[60px] sm:top-full sm:mt-2.5 z-[120] w-[min(312px,calc(100vw-24px))] rounded-2xl border p-3.5 shadow-2xl ${
            isLight
              ? 'border-zinc-200 bg-white text-zinc-900 shadow-black/15'
              : 'border-white/15 bg-[#111318] text-white shadow-black/70'
          }`}
        >
          <div className="mb-2 flex items-center justify-between px-1">
            <span className={`text-[10px] font-bold uppercase tracking-[0.14em] ${isLight ? 'text-zinc-400' : 'text-zinc-400'}`}>
              Explorar y comprar
            </span>
            <span className={`text-[10px] font-medium ${isLight ? 'text-zinc-400' : 'text-zinc-500'}`}>
              INKognito
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {EXPLORE_APPS.map(renderTile)}
          </div>

          <div className={`my-2.5 border-t ${isLight ? 'border-zinc-200' : 'border-white/10'}`} />

          <div className="mb-2 px-1">
            <span className={`text-[10px] font-bold uppercase tracking-[0.14em] ${isLight ? 'text-zinc-400' : 'text-zinc-400'}`}>
              Para negocios y aliados
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {BUSINESS_APPS.map(renderTile)}
          </div>

          <div className={`mt-2.5 pt-2 border-t ${isLight ? 'border-zinc-200' : 'border-white/10'}`}>
            <Link
              to="/"
              onClick={() => setOpen(false)}
              className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-semibold transition-colors ${
                isLight
                  ? 'bg-zinc-100 text-zinc-800 hover:bg-zinc-200'
                  : 'bg-white/[0.06] text-zinc-200 hover:bg-white/[0.12]'
              }`}
            >
              <Home size={13} aria-hidden="true" />
              <span>Ir al inicio del Ecosistema</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
