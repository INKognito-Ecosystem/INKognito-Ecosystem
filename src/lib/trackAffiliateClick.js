// Rastreo ligero de clics salientes en productos afiliados (Hotmart / Mercado Libre).
// 1. Dispara evento personalizado `AffiliateClick` en Meta Pixel (si está cargado).
// 2. Dispara evento `affiliate_click` en Google Analytics 4 (si está cargado).
// 3. Envía un POST no bloqueante (sendBeacon / keepalive) a /api/affiliate-click
//    para alimentar el ranking en Panel Admin → Estadísticas.

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export function trackAffiliateClick({
  inventoryId = null,
  product = '',
  module = 'otro',
  categoria = null,
  plataforma = null,
  destinoUrl = null,
} = {}) {
  if (typeof window === 'undefined' || !product) return

  const sourcePage = window.location?.pathname || ''

  // 1. Meta Pixel
  try {
    if (typeof window.fbq === 'function') {
      window.fbq('trackCustom', 'AffiliateClick', {
        content_id: inventoryId ? String(inventoryId) : undefined,
        content_name: product,
        content_category: categoria || module,
        plataforma: plataforma || 'Externo',
        module,
      })
    }
  } catch {}

  // 2. Google Analytics 4
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'affiliate_click', {
        item_id: inventoryId ? String(inventoryId) : undefined,
        item_name: product,
        item_category: categoria || module,
        affiliate_platform: plataforma || 'Externo',
        module,
      })
    }
  } catch {}

  // 3. Backend propio (Estadísticas en Panel Admin)
  try {
    const payload = JSON.stringify({
      inventory_id: inventoryId || null,
      product,
      module,
      categoria,
      plataforma,
      destino_url: destinoUrl,
      source_page: sourcePage,
    })
    const endpoint = `${PANEL_URL}/api/affiliate-click`
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' })
      navigator.sendBeacon(endpoint, blob)
    } else {
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {})
    }
  } catch {}
}
