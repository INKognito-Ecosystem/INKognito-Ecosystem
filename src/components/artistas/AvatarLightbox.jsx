import { useEffect } from 'react'
import { X } from 'lucide-react'
import { cloudinaryFill } from '../../lib/cloudinary'

// Lightbox circular estilo Instagram para fotos de perfil de artistas y estudios.
export default function AvatarLightbox({ src, alt = '', onClose }) {
  useEffect(() => {
    if (!src) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [src, onClose])

  if (!src) return null

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={alt || 'Foto de perfil'}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar"
        className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
      >
        <X size={20} />
      </button>

      <div
        className="w-64 h-64 sm:w-80 sm:h-80 rounded-full overflow-hidden shadow-2xl ring-2 ring-white/25 bg-gray-900"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={cloudinaryFill(src, 700, 700)}
          alt={alt}
          className="w-full h-full object-cover"
        />
      </div>

      {alt && (
        <p className="mt-4 text-xs font-black uppercase tracking-widest text-white/80 text-center max-w-xs truncate">
          {alt}
        </p>
      )}
    </div>
  )
}
