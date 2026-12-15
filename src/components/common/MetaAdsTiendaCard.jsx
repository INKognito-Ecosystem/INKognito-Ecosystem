import { useState } from 'react'
import { Copy, Check, Megaphone } from 'lucide-react'

const PANEL_URL = (import.meta.env.VITE_PANEL_URL || 'https://panel.inkognito-ecosystem.com').replace(/\/+$/, '')
const PUBLIC_FEED_BASE = 'https://panel.inkognito-ecosystem.com'

// Pantalla dedicada "Anuncios y Meta" dentro del menú hamburguesa del panel
// de cada tienda (Store, Supply y Suple). Permite copiar el enlace vivo de
// catálogo para Meta Commerce Manager y guardar opcionalmente el Meta Pixel ID
// propio del vendedor.
export default function MetaAdsTiendaCard({ token, estudio, module = 'store', onSaved }) {
  const [metaPixelId, setMetaPixelId] = useState(estudio?.meta_pixel_id || '')
  const [copiado, setCopiado] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [guardado, setGuardado] = useState(false)
  const [error, setError] = useState(null)

  const slugOId = estudio?.slug || estudio?.id
  const feedUrl = slugOId
    ? `${PUBLIC_FEED_BASE}/api/meta-catalog-feed/tienda/${encodeURIComponent(slugOId)}.csv?module=${encodeURIComponent(module)}`
    : ''

  const copiar = async () => {
    if (!feedUrl) return
    try {
      await navigator.clipboard.writeText(feedUrl)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2200)
    } catch {}
  }

  const guardarPixel = async (e) => {
    e.preventDefault()
    setError(null)
    setGuardando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/estudios-editar-por-token`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, meta_pixel_id: metaPixelId }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setGuardado(true)
      setTimeout(() => setGuardado(false), 2500)
      onSaved?.(data)
    } catch {
      setError('No pudimos guardar tu Meta Pixel ID — intenta de nuevo.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-800 flex-shrink-0">
          <Megaphone size={17} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-black text-zinc-900">Conecta tu tienda con Meta Ads</p>
          <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
            Opcional: si haces publicidad en Facebook o Instagram, sincroniza tu catálogo con stock real y mide las ventas que llegan a tu tienda en INKognito.
          </p>
        </div>
      </div>

      {feedUrl && (
        <div className="rounded-xl border border-zinc-200 bg-white p-4 space-y-2.5">
          <label className="block text-xs font-bold text-zinc-800">
            Enlace de catálogo automático para Meta Commerce Manager
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={feedUrl}
              onFocus={(e) => e.target.select()}
              className="flex-1 min-w-0 bg-zinc-50 border border-zinc-300 rounded-lg px-3 py-2 text-[11px] text-zinc-700 font-mono"
            />
            <button
              type="button"
              onClick={copiar}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-900 hover:bg-black text-white text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
            >
              {copiado ? <><Check size={13} /> Copiado</> : <><Copy size={13} /> Copiar</>}
            </button>
          </div>
          <ol className="text-[11px] text-zinc-500 space-y-1 pl-4 list-decimal pt-1 leading-relaxed">
            <li>Abre <strong>Meta Commerce Manager</strong> en computador → <em>Catálogo → Orígenes de datos → Lista de datos</em>.</li>
            <li>Elige <strong>Feed programado</strong> y pega este enlace (actualización cada hora).</li>
            <li>Tus productos con stock se sincronizan solos y envían compradores directo a pagar en tu tienda de INKognito.</li>
          </ol>
        </div>
      )}

      <form onSubmit={guardarPixel} className="rounded-xl border border-zinc-200 bg-white p-4 space-y-3">
        <div className="space-y-1">
          <label className="block text-xs font-bold text-zinc-800">
            Tu Meta Pixel ID (opcional)
          </label>
          <input
            type="text"
            inputMode="numeric"
            value={metaPixelId}
            onChange={(e) => setMetaPixelId(e.target.value.replace(/\D/g, '').slice(0, 25))}
            placeholder="Ej. 123456789012345 (déjalo vacío si no pautas)"
            className="w-full bg-zinc-50 border border-zinc-300 rounded-lg px-3 py-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-700"
          />
          <p className="text-[11px] text-zinc-500 leading-relaxed">
            Pega aquí el número de Pixel de tu propia cuenta publicitaria de Meta. Así, cuando alguien compre en tu tienda dentro de INKognito, tus anuncios recibirán el reporte de conversión.
          </p>
        </div>

        {error && <p className="text-red-600 text-xs">{error}</p>}

        <button
          type="submit"
          disabled={guardando}
          className="w-full py-2.5 rounded-lg bg-zinc-900 hover:bg-black text-white text-xs font-black transition-colors disabled:opacity-60 cursor-pointer"
        >
          {guardando ? 'Guardando...' : guardado ? '✓ Guardado' : 'Guardar Meta Pixel ID'}
        </button>
      </form>
    </div>
  )
}
