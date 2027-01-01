import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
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
  ExternalLink,
} from 'lucide-react'
import JoinEcosystemModal from './JoinEcosystemModal'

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

// Cada botón lleva a la página principal de su módulo (ninguno abre formularios de registro).
const ECOSYSTEM_MODULES = [
  { id: 'ink', name: 'INK', sub: 'Tatuadores', to: '/tattoo-artist-colombia', Icon: PenTool, color: '#dc2626' },
  { id: 'supply', name: 'Supply', sub: 'Insumos tatuaje', to: '/supply', Icon: Package, color: '#2563eb' },
  { id: 'store', name: 'Store', sub: 'Tiendas locales', to: '/store', Icon: ShoppingBag, color: '#C9A84C' },
  { id: 'hoteles', name: 'Hoteles', sub: 'Hospedaje RNT', to: '/store/hoteles', Icon: Building2, color: '#d97706' },
  { id: 'gym', name: 'Gym System', sub: 'Gyms y equipos', to: '/gym', Icon: Dumbbell, color: '#6b7280' },
  { id: 'suple', name: 'Suple', sub: 'Suplementación', to: '/suplementos', Icon: Pill, color: '#10b981' },
  { id: 'logistica', name: 'Ruta del Golfo', sub: 'Red logística', href: 'https://rutadelgolfo.inkognito-ecosystem.com/', Icon: Truck, color: '#0284c7' },
]

export default function EcosystemAppLauncher({
  current = '',
  theme = 'dark',
  className = '',
  buttonClassName = '',
}) {
  const [open, setOpen] = useState(false)
  const [joinOpen, setJoinOpen] = useState(false)
  const [menuPos, setMenuPos] = useState(null)
  const wrapRef = useRef(null)
  const panelRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const updatePosition = () => {
      const btn = wrapRef.current
      if (!btn) return
      const rect = btn.getBoundingClientRect()
      const vw = window.innerWidth
      const vh = window.innerHeight
      const panelW = Math.min(320, vw - 24)
      // En móvil: siempre anclado limpio a la derecha (12px, igual que right-3)
      // En desktop: alineado al borde derecho del botón dentro del viewport
      const right = vw < 640
        ? 12
        : Math.max(12, Math.min(vw - rect.right, vw - panelW - 12))
      const top = Math.max(12, Math.min(rect.bottom + 10, vh - 120))
      setMenuPos({ top, right })
    }
    updatePosition()

    const onOutside = (e) => {
      if (wrapRef.current?.contains(e.target)) return
      if (panelRef.current?.contains(e.target)) return
      setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    document.addEventListener('touchstart', onOutside)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      document.removeEventListener('touchstart', onOutside)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [open])

  const isLight = theme === 'light'

  const renderTile = (app) => {
    const Icon = app.Icon
    const isActive = current === app.id
    const tileClass = `group flex flex-col items-center justify-center gap-1.5 rounded-xl p-2.5 text-center transition-all ${
      isActive
        ? 'bg-zinc-100 ring-1 ring-zinc-300'
        : 'hover:bg-zinc-100/90'
    }`

    const inner = (
      <>
        <span
          className="relative flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
          style={{ backgroundColor: `${app.color}18`, color: app.color }}
        >
          <Icon size={18} strokeWidth={2} aria-hidden="true" />
          {isActive && (
            <span
              className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-white"
              style={{ backgroundColor: app.color }}
            />
          )}
        </span>
        <div className="min-w-0 leading-tight">
          <div className="text-[11px] font-bold truncate inline-flex items-center gap-0.5 text-zinc-900">
            <span>{app.name}</span>
            {app.href && <ExternalLink size={9} className="opacity-60 shrink-0" aria-hidden="true" />}
          </div>
          <div className="text-[9.5px] truncate text-zinc-500">
            {app.sub}
          </div>
        </div>
      </>
    )

    if (app.href) {
      return (
        <a
          key={app.id}
          href={app.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setOpen(false)}
          className={tileClass}
        >
          {inner}
        </a>
      )
    }

    return (
      <Link
        key={app.id}
        to={app.to}
        prefetch="intent"
        onClick={() => setOpen(false)}
        className={tileClass}
      >
        {inner}
      </Link>
    )
  }

  return (
    <>
      <div ref={wrapRef} className={`relative inline-flex items-center ${className}`}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Módulos de INKognito Ecosystem"
          aria-expanded={open}
          title="INKognito Ecosystem"
          className={
            buttonClassName ||
            `inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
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
          <EcosystemDotsIcon size={17} />
        </button>

        {open && menuPos && typeof document !== 'undefined' && createPortal(
          <div
            ref={panelRef}
            role="dialog"
            aria-label="Selector de módulos INKognito Ecosystem"
            style={{ top: `${menuPos.top}px`, right: `${menuPos.right}px` }}
            className="fixed z-[120] w-[min(320px,calc(100vw-24px))] max-h-[calc(100vh-24px)] overflow-y-auto rounded-2xl border border-zinc-200 bg-white text-zinc-900 p-3.5 shadow-2xl shadow-black/20"
          >
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-400">
                Módulos del ecosistema
              </span>
              <span className="text-[10px] font-medium text-zinc-400">
                INKognito
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1">
              {ECOSYSTEM_MODULES.map(renderTile)}
            </div>

            <div className="mt-3 pt-2.5 border-t border-zinc-200 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  setJoinOpen(true)
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-bold transition-colors cursor-pointer bg-zinc-900 text-white hover:bg-zinc-800"
              >
                <Store size={13} aria-hidden="true" />
                <span>Unirme / Registrar mi negocio</span>
              </button>

              <Link
                to="/"
                onClick={() => setOpen(false)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-semibold transition-colors bg-zinc-100 text-zinc-800 hover:bg-zinc-200"
              >
                <Home size={13} aria-hidden="true" />
                <span>Ir al inicio del Ecosistema</span>
              </Link>
            </div>
          </div>,
          document.body
        )}
      </div>

      <JoinEcosystemModal open={joinOpen} onClose={() => setJoinOpen(false)} />
    </>
  )
}
