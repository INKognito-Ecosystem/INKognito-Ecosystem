/**
 * Animación fluida "Vuela a la bolsa / carrito" usando Web Animations API (GPU).
 * Toma la posición real del elemento origen (foto o botón) y lanza una miniatura
 * en parábola hacia el botón de carrito visible del módulo, generando un rebote
 * elástico al aterrizar.
 */
export function flyToCart(sourceEl, imageUrl, { targetSelector = '[data-cart-target="supply"]', accent = '#2563EB' } = {}) {
  if (typeof window === 'undefined' || !sourceEl) return
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  } catch {}

  const candidates = Array.from(document.querySelectorAll(targetSelector))
  const targetEl = candidates.find((el) => {
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0
  })
  if (!targetEl) return

  const src = sourceEl.getBoundingClientRect()
  const dst = targetEl.getBoundingClientRect()
  const startX = src.left + src.width / 2
  const startY = src.top + src.height / 2
  const endX = dst.left + dst.width / 2
  const endY = dst.top + dst.height / 2

  const size = 56
  const flyer = document.createElement('div')
  flyer.style.cssText = `
    position: fixed;
    left: ${startX - size / 2}px;
    top: ${startY - size / 2}px;
    width: ${size}px;
    height: ${size}px;
    border-radius: 16px;
    overflow: hidden;
    z-index: 9999;
    pointer-events: none;
    background: #ffffff;
    border: 2px solid ${accent};
    box-shadow: 0 14px 32px rgba(0, 0, 0, 0.28);
    will-change: transform, opacity;
  `

  if (imageUrl) {
    const img = document.createElement('img')
    img.src = imageUrl
    img.alt = ''
    img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;'
    flyer.appendChild(img)
  } else {
    flyer.style.background = accent
  }

  document.body.appendChild(flyer)

  const dx = endX - startX
  const dy = endY - startY
  // Punto intermedio elevado para crear parábola orgánica
  const midX = dx * 0.48
  const midY = Math.min(dy * 0.35, -75) - 45

  const anim = flyer.animate(
    [
      { transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translate3d(${midX}px, ${midY}px, 0) scale(0.88) rotate(-10deg)`, opacity: 0.96, offset: 0.45 },
      { transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.24) rotate(14deg)`, opacity: 0.2 },
    ],
    {
      duration: 620,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
    }
  )

  anim.onfinish = () => {
    flyer.remove()
    // Rebote elástico en el ícono del carrito al recibir el producto
    targetEl.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.26)' },
        { transform: 'scale(0.92)' },
        { transform: 'scale(1.06)' },
        { transform: 'scale(1)' },
      ],
      { duration: 380, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }
    )
  }
}
