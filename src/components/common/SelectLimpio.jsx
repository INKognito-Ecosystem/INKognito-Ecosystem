import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Check } from 'lucide-react'

// Reemplazo universal del <select> nativo de HTML en toda la plataforma.
// Evita que Android/iOS abran el modal gigante nativo del sistema y despliega
// siempre una lista limpia justo debajo del campo.
//
// Props:
// - value: valor actual (string | number)
// - onChange: (nuevoValor) => void
// - options: Array<string | { value: string | number, label: string, disabled?: boolean }>
// - placeholder: texto cuando value está vacío
// - className: clases del botón (reutiliza inputClass / inputCls existente)
// - disabled: boolean
// - dark: boolean (para temas oscuros como AgendaPublica o Supply oscuro)
// - ariaLabel: string opcional
export default function SelectLimpio({
  value = '',
  onChange,
  options = [],
  placeholder = 'Selecciona una opción',
  className = '',
  disabled = false,
  dark = false,
  ariaLabel,
}) {
  const [abierto, setAbierto] = useState(false)
  const wrapRef = useRef(null)

  const normalizadas = options.map((o) =>
    typeof o === 'object' && o !== null
      ? { value: o.value, label: o.label ?? String(o.value), disabled: !!o.disabled }
      : { value: o, label: String(o), disabled: false }
  )

  const seleccionada = normalizadas.find((o) => String(o.value) === String(value))

  useEffect(() => {
    if (!abierto) return
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setAbierto(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setAbierto(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [abierto])

  const menuCls = dark
    ? 'bg-zinc-900 border-zinc-700 text-zinc-100 shadow-2xl'
    : 'bg-white border-zinc-200 text-zinc-900 shadow-xl'
  const itemHoverCls = dark ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'
  const itemSelectedCls = dark ? 'bg-zinc-800/90 text-white font-bold' : 'bg-zinc-100 text-zinc-900 font-bold'

  return (
    <div ref={wrapRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={abierto}
        onClick={() => !disabled && setAbierto((v) => !v)}
        className={`${className} flex items-center justify-between gap-2 text-left cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        <span className={`truncate ${!seleccionada ? (dark ? 'text-zinc-500' : 'text-zinc-400') : ''}`}>
          {seleccionada ? seleccionada.label : placeholder}
        </span>
        <ChevronDown
          size={15}
          className={`flex-shrink-0 transition-transform duration-150 ${dark ? 'text-zinc-400' : 'text-zinc-500'} ${abierto ? 'rotate-180' : ''}`}
        />
      </button>

      {abierto && (
        <ul
          role="listbox"
          className={`absolute left-0 top-full mt-1 z-[120] min-w-full w-max max-w-[min(320px,calc(100vw-24px))] max-h-60 overflow-y-auto rounded-xl border py-1 ${menuCls}`}
        >
          {normalizadas.length === 0 ? (
            <li className={`px-3.5 py-2 text-xs ${dark ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Sin opciones disponibles
            </li>
          ) : (
            normalizadas.map((opt) => {
              const esActiva = String(opt.value) === String(value)
              return (
                <li key={String(opt.value)}>
                  <button
                    type="button"
                    disabled={opt.disabled}
                    onClick={() => {
                      if (opt.disabled) return
                      onChange?.(opt.value)
                      setAbierto(false)
                    }}
                    className={`w-full px-3.5 py-2 text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      esActiva ? itemSelectedCls : itemHoverCls
                    }`}
                  >
                    <span className="whitespace-normal leading-snug">{opt.label}</span>
                    {esActiva && <Check size={14} className="flex-shrink-0 text-emerald-600" />}
                  </button>
                </li>
              )
            })
          )}
        </ul>
      )}
    </div>
  )
}
