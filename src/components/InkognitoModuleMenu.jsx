import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ChevronDown } from 'lucide-react'

const MODULES = [
  { key: 'supply', label: 'INKognito Supply', path: '/supply' },
  { key: 'store',  label: 'Moda & estilo',    path: '/store' },
  { key: 'suple',  label: 'INKognito Suple',  path: '/suplementos' },
]

// Desplegable flotante de módulos del ecosistema para headers horizontales de PC.
// Usa posicionamiento `absolute` (sin estirar la altura/ancho del navbar) y cierra
// al hacer clic fuera, presionar Escape o navegar a un módulo.
export default function InkognitoModuleMenu({
  current,
  textClassName = 'text-zinc-700 hover:text-zinc-950 font-semibold',
  onNavigate,
  only,
  label = 'INKognito',
  extraLinks = [],
  uppercase = true,
  textSize,
  icon: Icon = null,
}) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  const others = only ? MODULES.filter((m) => only.includes(m.key)) : MODULES.filter((m) => m.key !== current)
  const caseClass = uppercase ? 'uppercase tracking-[0.2em]' : 'tracking-normal'
  const mainSize = textSize || 'text-xs'

  useEffect(() => {
    if (!open) return
    const onOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    const onEsc = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      document.removeEventListener('keydown', onEsc)
    }
  }, [open])

  const handleSelect = () => {
    setOpen(false)
    if (onNavigate) onNavigate()
  }

  return (
    <div ref={menuRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg hover:bg-zinc-100 whitespace-nowrap transition-colors duration-200 cursor-pointer ${caseClass} ${mainSize} ${textClassName}`}
      >
        {Icon && <Icon size={16} className="flex-shrink-0" />}
        <span>{label}</span>
        <ChevronDown size={14} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-64 bg-white border border-zinc-200 rounded-2xl shadow-xl py-2 z-50"
        >
          <p className="px-4 pt-1.5 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-400 border-b border-zinc-100">
            Ecosistema INKognito
          </p>
          <div className="py-1">
            {extraLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                role="menuitem"
                onClick={handleSelect}
                className="block px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 transition-colors"
              >
                {item.label}
              </Link>
            ))}
            {others.map((m) => (
              <Link
                key={m.key}
                to={m.path}
                role="menuitem"
                prefetch="intent"
                onClick={handleSelect}
                className="block px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 transition-colors"
              >
                {m.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
