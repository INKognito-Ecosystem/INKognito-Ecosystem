import { useState } from 'react'
import { Share2, Check } from 'lucide-react'

export default function SharePageButton({ title = 'INKognito', url = '', theme = 'light', size = 18, className = '' }) {
  const [copiado, setCopiado] = useState(false)

  const handleShare = async () => {
    let target = url
    if (!target && typeof window !== 'undefined') {
      try {
        const u = new URL(window.location.href)
        u.searchParams.delete('token')
        target = u.toString()
      } catch {
        target = window.location.href
      }
    }
    if (!target) return
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, url: target })
      } catch {}
      return
    }
    try {
      await navigator.clipboard.writeText(target)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {}
  }

  const baseColor = theme === 'dark'
    ? 'text-zinc-300 hover:text-white hover:bg-white/10'
    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label="Compartir página"
      className={`inline-flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0 transition-colors cursor-pointer ${baseColor} ${className}`}
    >
      {copiado ? <Check size={size} className="text-emerald-600" /> : <Share2 size={size} />}
    </button>
  )
}
