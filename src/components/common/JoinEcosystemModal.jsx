import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router'
import {
  X,
  PenTool,
  Building2,
  Package,
  ShoppingBag,
  BedDouble,
  Pill,
  Dumbbell,
  Truck,
  ArrowRight,
} from 'lucide-react'

const JOIN_ROLES = [
  {
    label: 'Registrarme como tatuador (INK)',
    desc: 'Recibe citas con horario y anticipo asegurado, y vende tus diseños.',
    to: '/tattoo-artist-colombia/unete',
    Icon: PenTool,
    color: '#dc2626',
  },
  {
    label: 'Registrar mi estudio de tatuaje',
    desc: 'Publica tu estudio oficial, vincula a tus artistas y alquila stands.',
    to: '/tattoo-artist-colombia/estudio/unete',
    Icon: Building2,
    color: '#b91c1c',
  },
  {
    label: 'Vender insumos (Supply)',
    desc: 'Vende máquinas, tintas y cartuchos a tatuadores de toda Colombia.',
    to: '/supply/proveedores/unete',
    Icon: Package,
    color: '#2563eb',
  },
  {
    label: 'Vender en Store',
    desc: 'Crea tu tienda online de ropa, calzado y comercio local con pago seguro.',
    to: '/tattoo-artist-colombia/tienda/unete',
    Icon: ShoppingBag,
    color: '#C9A84C',
  },
  {
    label: 'Registrar mi hotel u hospedaje',
    desc: 'Publica tus habitaciones con RNT, cobra reservas online y entrega voucher QR.',
    to: '/store/hoteles/unete',
    Icon: BedDouble,
    color: '#d97706',
  },
  {
    label: 'Vender suplementos (Suple)',
    desc: 'Publica proteínas, creatinas y nutrición deportiva con stock real.',
    to: '/suplementos/proveedores/unete',
    Icon: Pill,
    color: '#10b981',
  },
  {
    label: 'Administrar mi gimnasio (Gym System)',
    desc: 'Controla accesos con carnet QR, vencimientos, cobros online y caja sin papel.',
    to: '/gym/para-gimnasios',
    Icon: Dumbbell,
    color: '#4b5563',
  },
  {
    label: 'Unirme como transportadora',
    desc: 'Conéctate a Ruta del Golfo para recibir y gestionar envíos de tiendas aliadas.',
    to: '/transportadoras/unete',
    Icon: Truck,
    color: '#0284c7',
  },
]

export default function JoinEcosystemModal({ open, onClose, onNavigate }) {
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="¿Cómo quieres usar INKognito?"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[620px] max-h-[86dvh] flex flex-col overflow-hidden bg-white border border-zinc-200 shadow-2xl rounded-3xl text-left"
      >
        <div className="relative bg-zinc-950 text-white px-5 sm:px-6 pt-5 sm:pt-6 pb-4 sm:pb-5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar selector"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-400">
            Registro de aliados
          </p>
          <h2 className="mt-1 text-lg sm:text-xl font-black tracking-tight text-white pr-8">
            ¿Cómo quieres usar INKognito?
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Elige qué quieres hacer en la plataforma para ir directo a tu formulario.
          </p>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {JOIN_ROLES.map(({ label, desc, to, Icon, color }) => (
            <Link
              key={to}
              to={to}
              onClick={() => {
                onClose?.()
                onNavigate?.()
              }}
              className="group flex items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50/70 hover:bg-white hover:border-zinc-400 p-3 transition-all"
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
                style={{ backgroundColor: `${color}18`, color }}
              >
                <Icon size={19} strokeWidth={2} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-extrabold text-zinc-900 leading-tight">{label}</div>
                <div className="text-[11px] text-zinc-500 leading-snug mt-0.5">{desc}</div>
              </div>
              <ArrowRight
                size={14}
                className="text-zinc-400 group-hover:text-zinc-900 group-hover:translate-x-0.5 transition-all shrink-0"
              />
            </Link>
          ))}
        </div>
      </div>
    </div>,
    document.body
  )
}
