import { Truck } from 'lucide-react'

export function textoEnvioGratis(tipo, ciudad = null, variant = 'card') {
  if (tipo === 'colombia') {
    if (variant === 'detail') return 'Envío gratis a toda Colombia'
    if (variant === 'cart') return 'Envío gratis · Colombia'
    return 'Envío gratis'
  }
  if (tipo === 'ciudad') {
    if (variant === 'detail') return ciudad ? `Envío gratis en ${ciudad}` : 'Envío gratis en tu ciudad'
    if (variant === 'cart') return ciudad ? `Envío gratis · ${ciudad}` : 'Envío gratis local'
    return ciudad ? `Envío gratis · ${ciudad}` : 'Envío gratis local'
  }
  return null
}

export default function EnvioGratisBadge({ tipo, ciudad = null, variant = 'card', className = '' }) {
  const texto = textoEnvioGratis(tipo, ciudad, variant)
  if (!texto) return null

  if (variant === 'detail') {
    return (
      <div className={`inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-lg w-fit ${className}`}>
        <Truck size={14} className="flex-shrink-0" />
        <span>{texto}</span>
      </div>
    )
  }

  if (variant === 'cart') {
    return (
      <p className={`inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 mt-0.5 ${className}`}>
        <Truck size={11} className="flex-shrink-0" />
        <span className="truncate">{texto}</span>
      </p>
    )
  }

  // 'card' — compacto estilo Mercado Libre
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 leading-tight ${className}`}>
      <Truck size={11} className="flex-shrink-0" />
      <span className="truncate">{texto}</span>
    </span>
  )
}

const OPCIONES_ENVIO = [
  { value: 'ninguno', label: 'No aplica' },
  { value: 'ciudad', label: 'En mi ciudad' },
  { value: 'colombia', label: 'Toda Colombia' },
]

export function EnvioGratisSelector({ value = 'ninguno', onChange }) {
  const actual = value === 'ciudad' || value === 'colombia' ? value : 'ninguno'
  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-2.5">
      <div className="flex items-center gap-1.5 mb-2">
        <Truck size={13} className="text-emerald-600 flex-shrink-0" />
        <span className="text-[11px] font-bold text-gray-700">Envío gratis para este producto</span>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {OPCIONES_ENVIO.map((op) => {
          const activo = actual === op.value
          return (
            <button
              key={op.value}
              type="button"
              onClick={() => onChange(op.value)}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                activo
                  ? op.value === 'ninguno'
                    ? 'bg-zinc-900 text-white border-zinc-900'
                    : 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
              }`}
            >
              {op.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
