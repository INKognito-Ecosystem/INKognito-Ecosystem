import { safeHttpUrl } from '../../utils/safeUrl'

export function urlGoogleMaps({ google_maps_url, lat, lng, nombre, municipio, departamento }) {
  const safeMaps = safeHttpUrl(google_maps_url)
  if (safeMaps) return safeMaps
  if (lat != null && lng != null) return `https://www.google.com/maps?q=${lat},${lng}`
  const query = [nombre, municipio, departamento].filter(Boolean).join(' ')
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}
