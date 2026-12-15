import { useState } from 'react'
import { ChevronDown, Copy, Check, Megaphone } from 'lucide-react'

const PANEL_URL = (import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app').replace(/\/+$/, '')

// Bloque opcional y colapsable para tiendas que hacen pauta en Meta Ads
// (Facebook / Instagram). No empuja a nadie a pautar, pero le da a quien sí
// pauta el feed automático de su catálogo y la opción de conectar su Pixel ID.
export default function MetaAdsTiendaCard({ estudio, module = 'store', metaPixelId = '', onChangeMetaPixelId }) {
  const [abierto, setAbierto] = useState(false)
  const [copiado, setCopiado] = useState(false)

  const slugOId = estudio?.slug || estudio?.id
  const feedUrl = slugOId
    ? `${PANEL_URL}/api/meta-catalog-feed/tienda/${encodeURIComponent(slugOId)}.csv?module=${encodeURIComponent(module)}`
    : ''

  const copiar = async () => {
    if (!feedUrl) return
    try {
      await navigator.clipboard.writeText(feedUrl)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2200)
    } catch {}
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 overflow-hidden">
      <button
        type="button"
        onClick={() => setAbierto(v => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-zinc-100/70 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-700 flex-shrink-0">
            <Megaphone size={15} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-zinc-900">¿Haces anuncios en Facebook o Instagram? (opcional)</p>
            <p className="text-[11px] text-zinc-500 truncate">Conecta tu catálogo de INKognito y tu Meta Pixel con Meta Ads.</p>
          </div>
        </div>
        <ChevronDown size={16} className={`text-zinc-400 flex-shrink-0 transition-transform ${abierto ? 'rotate-180' : ''}`} />
      </button>

      {abierto && (
        <div className="px-4 pb-4 pt-1 border-t border-zinc-200/80 space-y-4">
          {feedUrl && (
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-zinc-700">
                Enlace de catálogo automático para Meta Commerce Manager
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={feedUrl}
                  onFocus={(e) => e.target.select()}
                  className="flex-1 min-w-0 bg-white border border-zinc-300 rounded-lg px-3 py-2 text-[11px] text-zinc-700 font-mono"
                />
                <button
                  type="button"
                  onClick={copiar}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-900 hover:bg-black text-white text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                >
                  {copiado ? <><Check size={13} /> Copiado</> : <><Copy size={13} /> Copiar enlace</>}
                </button>
              </div>
              <ol className="text-[11px] text-zinc-500 space-y-0.5 pl-4 list-decimal pt-1 leading-relaxed">
                <li>Abre <strong>Meta Commerce Manager</strong> en computador → <em>Catálogo → Orígenes de datos → Lista de datos</em>.</li>
                <li>Elige <strong>Feed programado</strong> y pega este enlace (actualización cada hora).</li>
                <li>Listo: tus productos con stock se sincronizan solos y envían compradores directo a pagar en tu tienda de INKognito.</li>
              </ol>
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-[11px] font-bold text-zinc-700">
              Tu Meta Pixel ID (opcional)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={metaPixelId || ''}
              onChange={(e) => onChangeMetaPixelId?.(e.target.value.replace(/\D/g, '').slice(0, 25))}
              placeholder="Ej. 988223313973699 (déjalo vacío si no pautas)"
              className="w-full bg-white border border-zinc-300 rounded-lg px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-700"
            />
            <p className="text-[11px] text-zinc-500">
              Si corres tus propios anuncios en Meta Ads, al guardar tu Pixel ID mediremos tus compras y carritos también en tu cuenta publicitaria.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
