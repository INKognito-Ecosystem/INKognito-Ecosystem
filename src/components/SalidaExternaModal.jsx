import { useEffect } from 'react'
import { ShieldCheck, CheckCircle2, Clock, ExternalLink, X } from 'lucide-react'
import { safeHttpUrl } from '../utils/safeUrl'

const MODULE_ACCENT = {
  supply: 'bg-blue-600 hover:bg-blue-700 text-white',
  store: 'bg-[#1A2024] hover:bg-black text-[#E6C767]',
  suplementos: 'bg-zinc-900 hover:bg-black text-white',
  gym: 'bg-zinc-900 hover:bg-black text-white',
  ink: 'bg-zinc-900 hover:bg-black text-white',
}

/**
 * Modal profesional que aparece antes de abrir WhatsApp o redes sociales
 * externas desde el perfil de una tienda o artista.
 * Resalta el valor de comprar/agendar dentro de INKognito, pero siempre
 * permite al usuario continuar libremente al enlace externo si lo desea.
 */
export default function SalidaExternaModal({ destino, modulo = 'supply', onClose }) {
  useEffect(() => {
    if (!destino) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [destino, onClose])

  if (!destino) return null

  const { url, canal = 'este enlace', nombre = 'esta tienda' } = destino
  const esInk = modulo === 'ink'
  const ctaCls = MODULE_ACCENT[modulo] || MODULE_ACCENT.supply

  const beneficios = esInk
    ? [
        {
          icon: ShieldCheck,
          titulo: 'Pago respaldado por Mercado Pago',
          texto: 'Tus reservas y diseños se procesan con tarjeta, PSE o Efecty sin transferencias a ciegas.',
        },
        {
          icon: CheckCircle2,
          titulo: 'Confirmación inmediata',
          texto: 'Tu cita o solicitud queda registrada al instante con confirmación por correo.',
        },
        {
          icon: Clock,
          titulo: 'Respaldo y seguimiento directo',
          texto: 'Mantienes el historial claro de tu proceso dentro de INKognito.',
        },
      ]
    : [
        {
          icon: ShieldCheck,
          titulo: 'Pago respaldado por Mercado Pago',
          texto: 'Paga con tarjeta, PSE o Efecty directo a la tienda verificada, sin transferencias a ciegas.',
        },
        {
          icon: CheckCircle2,
          titulo: 'Stock reservado al instante',
          texto: 'Aseguras tus productos de inmediato sin esperar respuestas manuales ni cambios de precio.',
        },
        {
          icon: Clock,
          titulo: 'Seguimiento en «Mis compras»',
          texto: 'Recibes confirmación de pago por correo y el estado de tu pedido dentro de la plataforma.',
        },
      ]

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white border border-zinc-200 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 pt-5 pb-4 border-b border-zinc-100 flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700 mb-1">
              Compra protegida · INKognito
            </p>
            <h3 className="text-lg font-black tracking-tight text-zinc-900 leading-snug">
              Estás saliendo hacia {canal}
            </h3>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
              {esInk
                ? `Agendar o comprar dentro de INKognito con ${nombre} te da mayor seguridad y respaldo.`
                : `Comprar dentro de INKognito en ${nombre} es más rápido y seguro:`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors flex-shrink-0 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-4 space-y-3">
          {beneficios.map((b) => {
            const Icon = b.icon
            return (
              <div key={b.titulo} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200/70 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Icon size={15} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-zinc-900 leading-tight">{b.titulo}</p>
                  <p className="text-[11.5px] text-zinc-500 leading-snug mt-0.5">{b.texto}</p>
                </div>
              </div>
            )
          })}
        </div>

        <div className="px-5 py-4 bg-zinc-50/80 border-t border-zinc-100 flex flex-col gap-2">
          <button
            type="button"
            onClick={onClose}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer ${ctaCls}`}
          >
            {esInk ? 'Seguir en INKognito' : 'Seguir comprando en INKognito'}
          </button>
          {safeHttpUrl(url) && (
            <a
              href={safeHttpUrl(url)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="w-full py-2 px-4 rounded-xl text-xs font-semibold text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Continuar a {canal}</span>
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
