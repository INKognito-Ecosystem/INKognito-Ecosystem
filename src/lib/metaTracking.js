// Helper ligero para Meta Pixel + deduplicación con Meta Conversions API (CAPI).
// Soporta el Pixel global de INKognito (988223313973699) y opcionalmente un
// Pixel adicional propio de cada tienda (vendorPixelId) sin interferir con SSR.

export const INKOGNITO_META_PIXEL_ID = '988223313973699'
const _initedVendorPixels = new Set([INKOGNITO_META_PIXEL_ID])

export function parsePrecioNum(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) return Math.round(raw)
  const digits = String(raw || '').replace(/[^\d]/g, '')
  return digits ? Number(digits) : 0
}

export function generarMetaEventId(prefix = 'evt') {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${prefix}_${crypto.randomUUID()}`
    }
  } catch {}
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

export function leerMetaCookies() {
  if (typeof document === 'undefined') return { fbp: null, fbc: null }
  const read = (name) => {
    const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`))
    return m ? decodeURIComponent(m[1]) : null
  }
  return { fbp: read('_fbp'), fbc: read('_fbc') }
}

function _cleanPixelId(id) {
  const s = String(id || '').replace(/\D/g, '')
  return s.length >= 5 && s.length <= 25 ? s : null
}

export function trackMetaEvent(eventName, params = {}, { eventId = null, vendorPixelId = null } = {}) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return
  const opts = eventId ? { eventID: String(eventId) } : undefined
  try {
    if (opts) window.fbq('trackSingle', INKOGNITO_META_PIXEL_ID, eventName, params, opts)
    else window.fbq('trackSingle', INKOGNITO_META_PIXEL_ID, eventName, params)

    const vId = _cleanPixelId(vendorPixelId)
    if (vId && vId !== INKOGNITO_META_PIXEL_ID) {
      if (!_initedVendorPixels.has(vId)) {
        window.fbq('init', vId)
        _initedVendorPixels.add(vId)
      }
      if (opts) window.fbq('trackSingle', vId, eventName, params, opts)
      else window.fbq('trackSingle', vId, eventName, params)
    }
  } catch {}
}
