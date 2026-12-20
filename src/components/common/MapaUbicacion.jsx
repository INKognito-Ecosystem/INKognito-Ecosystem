import { useEffect, useRef, useState } from 'react'
import { MapPin, Navigation, ExternalLink, Crosshair, LoaderCircle } from 'lucide-react'
import { getCoordsMunicipio } from '../../data/colombiaGeo'

// Tiles oficiales 100% gratuitos y abiertos de OpenStreetMap (sin API key)
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

function resolverCoords(lat, lng, departamento, municipio) {
  const latN = lat !== null && lat !== undefined && lat !== '' ? Number(lat) : NaN
  const lngN = lng !== null && lng !== undefined && lng !== '' ? Number(lng) : NaN
  if (Number.isFinite(latN) && Number.isFinite(lngN) && (latN !== 0 || lngN !== 0)) {
    return { lat: latN, lng: lngN, exacta: true }
  }
  const fallback = getCoordsMunicipio(departamento, municipio)
  if (fallback && Number.isFinite(fallback.lat) && Number.isFinite(fallback.lng)) {
    return { lat: fallback.lat, lng: fallback.lng, exacta: false }
  }
  // Centro de Urabá (Chigorodó) como respaldo último
  return { lat: 7.667, lng: -76.681, exacta: false }
}

function crearPinIcon(L, color = '#18181b') {
  return L.divIcon({
    className: 'ink-map-pin',
    html: `<div style="
      width:30px;height:30px;border-radius:999px 999px 999px 0;
      background:${color};border:3px solid #ffffff;
      transform:rotate(-45deg);box-shadow:0 6px 14px rgba(0,0,0,0.32);
      display:flex;align-items:center;justify-content:center;
    "><div style="width:8px;height:8px;border-radius:999px;background:#ffffff;transform:rotate(45deg);"></div></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -28],
  })
}

async function cargarLeaflet() {
  const [{ default: L }] = await Promise.all([
    import('leaflet'),
    import('leaflet/dist/leaflet.css'),
  ])
  return L
}

/**
 * Mapa interactivo real para la ficha de un negocio (Hotel, Artista, Estudio, Tienda o Gimnasio)
 * con botones de 1 toque para iniciar recorrido guiado en Google Maps o Waze.
 */
export default function MapaUbicacion({
  lat,
  lng,
  departamento,
  municipio,
  nombre = 'Ubicación',
  direccion = '',
  googleMapsUrl = '',
  accentColor = '#9A7B2C',
  heightClass = 'h-48 sm:h-52 md:h-56',
}) {
  const mapElRef = useRef(null)
  const mapInstRef = useRef(null)
  const coords = resolverCoords(lat, lng, departamento, municipio)

  useEffect(() => {
    if (typeof window === 'undefined' || !mapElRef.current) return
    let active = true

    cargarLeaflet().then((L) => {
      if (!active || !mapElRef.current) return
      if (mapInstRef.current) {
        mapInstRef.current.remove()
        mapInstRef.current = null
      }

      const map = L.map(mapElRef.current, {
        center: [coords.lat, coords.lng],
        zoom: coords.exacta ? 16 : 13,
        scrollWheelZoom: false,
      })

      L.tileLayer(TILE_URL, { attribution: TILE_ATTR, maxZoom: 19 }).addTo(map)
      const marker = L.marker([coords.lat, coords.lng], { icon: crearPinIcon(L, accentColor) }).addTo(map)
      const label = [nombre, direccion || [municipio, departamento].filter(Boolean).join(', ')]
        .filter(Boolean)
        .join('<br/>')
      marker.bindPopup(`<div style="font-family:system-ui,sans-serif;font-size:12px;line-height:1.35;"><strong>${label.replace(/</g, '&lt;').replace(/&lt;br\/&gt;/g, '<br/>')}</strong></div>`)

      mapInstRef.current = map
      setTimeout(() => map.invalidateSize(), 150)
    })

    return () => {
      active = false
      if (mapInstRef.current) {
        mapInstRef.current.remove()
        mapInstRef.current = null
      }
    }
  }, [coords.lat, coords.lng, coords.exacta, nombre, direccion, municipio, departamento, accentColor])

  const queryDest = coords.exacta
    ? `${coords.lat},${coords.lng}`
    : encodeURIComponent([nombre, direccion, municipio, departamento, 'Colombia'].filter(Boolean).join(', '))

  const urlGoogleRuta =
    googleMapsUrl ||
    `https://www.google.com/maps/dir/?api=1&destination=${queryDest}`

  const urlWaze = coords.exacta
    ? `https://waze.com/ul?ll=${coords.lat},${coords.lng}&navigate=yes`
    : `https://waze.com/ul?q=${encodeURIComponent([nombre, municipio, departamento, 'Colombia'].filter(Boolean).join(', '))}&navigate=yes`

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-100 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-black text-zinc-900">
            <MapPin size={14} style={{ color: accentColor }} className="shrink-0" />
            <span>Ubicación en el mapa</span>
          </div>
          {(direccion || municipio) && (
            <p className="text-[11px] text-zinc-500 truncate mt-0.5">
              {[direccion, municipio, departamento].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
          {coords.exacta ? 'Ubicación exacta' : 'Zona aproximada'}
        </span>
      </div>

      <div ref={mapElRef} className={`w-full ${heightClass} bg-zinc-100 z-0`} />

      <div className="p-3 bg-zinc-50 border-t border-zinc-100 space-y-2">
        <p className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
          <Navigation size={11} style={{ color: accentColor }} className="shrink-0" />
          <span>Iniciar ruta guiada</span>
        </p>
        <div className="grid grid-cols-2 gap-2">
          <a
            href={urlGoogleRuta}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black whitespace-nowrap transition-colors"
          >
            <Navigation size={12} className="shrink-0" />
            <span>Google Maps</span>
          </a>
          <a
            href={urlWaze}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-xs font-bold whitespace-nowrap transition-colors"
          >
            <ExternalLink size={12} className="shrink-0" />
            <span>Waze</span>
          </a>
        </div>
      </div>
    </div>
  )
}

/**
 * Selector interactivo de pin para formularios de registro y edición:
 * el dueño puede tocar "Usar mi ubicación actual" o arrastrar/tocar el mapa
 * para fijar la puerta exacta de su negocio.
 */
export function SelectorPinMapa({
  lat,
  lng,
  departamento,
  municipio,
  onChange,
  accentColor = '#9A7B2C',
}) {
  const mapElRef = useRef(null)
  const mapInstRef = useRef(null)
  const markerRef = useRef(null)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const [ubicando, setUbicando] = useState(false)
  const [geoErr, setGeoErr] = useState(null)
  const coords = resolverCoords(lat, lng, departamento, municipio)

  useEffect(() => {
    if (typeof window === 'undefined' || !mapElRef.current) return
    let active = true

    cargarLeaflet().then((L) => {
      if (!active || !mapElRef.current) return
      if (mapInstRef.current) {
        mapInstRef.current.setView([coords.lat, coords.lng], coords.exacta ? 16 : 13)
        markerRef.current?.setLatLng([coords.lat, coords.lng])
        return
      }

      const map = L.map(mapElRef.current, {
        center: [coords.lat, coords.lng],
        zoom: coords.exacta ? 16 : 13,
        scrollWheelZoom: false,
      })

      L.tileLayer(TILE_URL, { attribution: TILE_ATTR, maxZoom: 19 }).addTo(map)
      const marker = L.marker([coords.lat, coords.lng], {
        draggable: true,
        icon: crearPinIcon(L, accentColor),
      }).addTo(map)

      marker.on('dragend', () => {
        const pos = marker.getLatLng()
        onChangeRef.current?.({
          lat: Number(pos.lat.toFixed(6)),
          lng: Number(pos.lng.toFixed(6)),
        })
      })

      map.on('click', (e) => {
        marker.setLatLng(e.latlng)
        onChangeRef.current?.({
          lat: Number(e.latlng.lat.toFixed(6)),
          lng: Number(e.latlng.lng.toFixed(6)),
        })
      })

      mapInstRef.current = map
      markerRef.current = marker
      setTimeout(() => map.invalidateSize(), 150)
    })

    return () => {
      active = false
    }
  }, [coords.lat, coords.lng, coords.exacta, accentColor])

  useEffect(() => {
    return () => {
      if (mapInstRef.current) {
        mapInstRef.current.remove()
        mapInstRef.current = null
        markerRef.current = null
      }
    }
  }, [])

  const usarGps = () => {
    setGeoErr(null)
    if (!navigator.geolocation) {
      setGeoErr('Tu navegador no permite geolocalización; toca directamente en el mapa.')
      return
    }
    setUbicando(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nueva = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        }
        onChangeRef.current?.(nueva)
        if (mapInstRef.current && markerRef.current) {
          mapInstRef.current.setView([nueva.lat, nueva.lng], 17)
          markerRef.current.setLatLng([nueva.lat, nueva.lng])
        }
        setUbicando(false)
      },
      () => {
        setGeoErr('No pudimos leer tu GPS — puedes arrastrar el pin o tocar el punto exacto en el mapa.')
        setUbicando(false)
      },
      { enableHighAccuracy: true, timeout: 9000 }
    )
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
      <div className="px-3.5 py-2.5 bg-zinc-50 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-2">
        <div className="text-[11px] font-bold text-zinc-700">
          {coords.exacta
            ? `Pin fijado (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`
            : 'Toca el mapa o arrastra el pin hasta tu puerta'}
        </div>
        <button
          type="button"
          onClick={usarGps}
          disabled={ubicando}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900 hover:bg-black text-white text-[11px] font-bold disabled:opacity-60 cursor-pointer"
        >
          {ubicando ? <LoaderCircle size={12} className="animate-spin" /> : <Crosshair size={12} />}
          <span>{ubicando ? 'Ubicando...' : 'Usar mi ubicación actual'}</span>
        </button>
      </div>
      <div ref={mapElRef} className="w-full h-56 bg-zinc-100 z-0" />
      {geoErr && <p className="px-3.5 py-2 text-[11px] text-amber-700 bg-amber-50">{geoErr}</p>}
    </div>
  )
}

/**
 * Mapa multi-pin estilo Airbnb para el directorio de Hoteles (o cualquier directorio).
 */
export function MapaDirectorio({
  items = [],
  accentColor = '#9A7B2C',
  heightClass = 'h-[420px] sm:h-[480px]',
  getHref = (item) => `/store/hoteles/${encodeURIComponent(item.slug || item.id)}`,
  getSubtitulo = (item) =>
    item.precio_desde
      ? `$${Math.round(Number(item.precio_desde)).toLocaleString('es-CO')} / noche`
      : 'Ver habitaciones',
  getFoto = (item) => item.foto_destacada || item.foto_portada || item.logo_url || '',
  ctaLabel = 'Ver hotel →',
}) {
  const mapElRef = useRef(null)
  const mapInstRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined' || !mapElRef.current) return
    let active = true

    cargarLeaflet().then((L) => {
      if (!active || !mapElRef.current) return
      if (mapInstRef.current) {
        mapInstRef.current.remove()
        mapInstRef.current = null
      }

      const puntos = items.map((item) => {
        const c = resolverCoords(item.lat, item.lng, item.departamento, item.municipio || item.ciudad)
        return { item, ...c }
      })

      const centro = puntos[0] ? [puntos[0].lat, puntos[0].lng] : [7.667, -76.681]
      const map = L.map(mapElRef.current, { center: centro, zoom: 11, scrollWheelZoom: true })
      L.tileLayer(TILE_URL, { attribution: TILE_ATTR, maxZoom: 19 }).addTo(map)

      const bounds = []
      for (const p of puntos) {
        bounds.push([p.lat, p.lng])
        const sub = getSubtitulo(p.item)
        const foto = getFoto(p.item)
        const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
        const href = getHref(p.item)
        const popupHtml = `
          <div style="font-family:system-ui,sans-serif;min-width:170px;max-width:210px;">
            ${foto ? `<img src="${esc(foto)}" style="width:100%;height:88px;object-fit:cover;border-radius:8px;margin-bottom:6px;" />` : ''}
            <div style="font-weight:800;font-size:12.5px;color:#18181b;line-height:1.25;">${esc(p.item.nombre)}</div>
            <div style="font-size:11px;color:#71717a;margin-top:2px;">${esc([p.item.municipio || p.item.ciudad, p.item.departamento].filter(Boolean).join(', '))}</div>
            <div style="font-weight:800;font-size:12px;color:${accentColor};margin-top:4px;">${esc(sub)}</div>
            <a href="${href}" style="display:inline-block;margin-top:6px;padding:5px 10px;border-radius:999px;background:#18181b;color:#fff;font-size:11px;font-weight:700;text-decoration:none;">${esc(ctaLabel)}</a>
          </div>
        `
        L.marker([p.lat, p.lng], { icon: crearPinIcon(L, accentColor) })
          .addTo(map)
          .bindPopup(popupHtml)
      }

      if (bounds.length > 1) {
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 })
      }

      mapInstRef.current = map
      setTimeout(() => map.invalidateSize(), 150)
    })

    return () => {
      active = false
      if (mapInstRef.current) {
        mapInstRef.current.remove()
        mapInstRef.current = null
      }
    }
  }, [items, accentColor])

  return (
    <div className="rounded-2xl border border-zinc-200 overflow-hidden bg-white shadow-xs">
      <div ref={mapElRef} className={`w-full ${heightClass} bg-zinc-100 z-0`} />
    </div>
  )
}
