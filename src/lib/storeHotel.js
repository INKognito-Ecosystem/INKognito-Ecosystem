// Helper de sesión local para "Mi Hotel" en INKognito Store.
// Mismo patrón que storeTienda.js: recuerda el último hotel abierto con token
// válido en este navegador para entrar directo sin pedir el correo cada vez.

const LAST_HOTEL_KEY = 'store_hotel_last'
const TOKEN_PREFIX = 'store_hotel_token_'

export function guardarSesionHotel(slugOrId, token) {
  if (!slugOrId || !token) return
  try {
    localStorage.setItem(`${TOKEN_PREFIX}${slugOrId}`, token)
    localStorage.setItem(LAST_HOTEL_KEY, String(slugOrId))
  } catch {}
}

export function leerTokenHotel(slugOrId) {
  if (!slugOrId) return null
  try {
    return localStorage.getItem(`${TOKEN_PREFIX}${slugOrId}`) || null
  } catch {
    return null
  }
}

export function limpiarSesionHotel(slugOrId) {
  try {
    if (slugOrId) localStorage.removeItem(`${TOKEN_PREFIX}${slugOrId}`)
    if (!slugOrId || localStorage.getItem(LAST_HOTEL_KEY) === String(slugOrId)) {
      localStorage.removeItem(LAST_HOTEL_KEY)
    }
  } catch {}
}

export function irAMiHotel(navigate) {
  try {
    const last = localStorage.getItem(LAST_HOTEL_KEY)
    const tok = last ? localStorage.getItem(`${TOKEN_PREFIX}${last}`) : null
    if (last && tok) {
      navigate(`/store/hoteles/${encodeURIComponent(last)}?token=${encodeURIComponent(tok)}`)
      return
    }
  } catch {}
  navigate('/store/hoteles/mi-hotel')
}

export const AMENIDADES_HOTEL = [
  { key: 'ac', label: 'Aire acondicionado' },
  { key: 'wifi', label: 'Wi-Fi gratis' },
  { key: 'parqueadero', label: 'Parqueadero' },
  { key: 'piscina', label: 'Piscina' },
  { key: 'desayuno', label: 'Desayuno' },
  { key: 'pet_friendly', label: 'Pet-friendly' },
  { key: 'agua_caliente', label: 'Agua caliente' },
  { key: 'planta_electrica', label: 'Planta eléctrica' },
  { key: 'recepcion_24h', label: 'Recepción 24h' },
  { key: 'restaurante', label: 'Restaurante' },
]

export const TIPOS_ALOJAMIENTO = [
  { value: 'hotel', label: 'Hotel' },
  { value: 'hostal', label: 'Hostal' },
  { value: 'cabana', label: 'Cabaña' },
  { value: 'apartahotel', label: 'Apartahotel' },
  { value: 'ecolodge', label: 'Eco-lodge / Finca' },
]

export const POLITICAS_CANCELACION = [
  { value: 'flexible', label: 'Flexible — Cancelación gratuita hasta 24h antes' },
  { value: 'moderada', label: 'Moderada — Cancelación gratuita hasta 48h antes' },
  { value: 'estricta', label: 'Estricta — Reembolso parcial según condiciones (respetando retracto Ley 1480)' },
]

export const TEXTO_ESCNNA =
  'En desarrollo de lo dispuesto en el artículo 17 de la Ley 679 de 2001 y la Ley 1336 de 2009, advertimos al turista que la explotación y el abuso sexual de menores de edad en el país son sancionados penal y administrativamente, conforme a las leyes vigentes.'
