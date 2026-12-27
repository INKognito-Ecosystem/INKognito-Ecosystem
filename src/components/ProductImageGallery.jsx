import { useRef, useState } from 'react'
import { cloudinarySquare } from '../lib/cloudinary'

export default function ProductImageGallery({
  images,
  alt,
  imgClassName = '',
  containerClassName = '',
  activeIndex,
  onIndexChange,
  eager = false,
  onImgError,
  square = false,
  hoverScrub = true,
}) {
  const [internalIdx, setInternalIdx] = useState(0)
  const controlled = activeIndex != null
  const idx = controlled ? activeIndex : internalIdx
  const setIdx = controlled ? onIndexChange : setInternalIdx
  const touchStartX = useRef(null)
  const multi = images.length > 1
  const src = square ? cloudinarySquare(images[idx]) : images[idx]

  const handleMouseMove = (e) => {
    if (!multi || !hoverScrub) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = (e.clientX - rect.left) / rect.width
    const next = Math.min(images.length - 1, Math.max(0, Math.floor(ratio * images.length)))
    setIdx(next)
  }

  const handleMouseLeave = () => {
    if (!multi || controlled) return
    setInternalIdx(0)
  }

  const handleTouchStart = (e) => {
    if (!multi) return
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e) => {
    if (!multi || touchStartX.current == null) return
    const delta = e.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(delta) < 40) return
    const dir = delta < 0 ? 1 : -1
    setIdx(Math.min(images.length - 1, Math.max(0, idx + dir)))
  }

  return (
    <div
      className={`relative ${containerClassName}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <img
        key={src}
        src={src}
        alt={alt}
        className={`transition-opacity duration-200 ${imgClassName}`}
        loading={eager ? undefined : 'lazy'}
        onError={onImgError}
      />
      {multi && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 pointer-events-none">
          {images.map((_, i) => (
            <span
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                i === idx ? 'bg-white' : 'bg-white/40'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
