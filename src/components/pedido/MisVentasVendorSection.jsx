import { useEffect, useState } from 'react'
import { ZONAS_FLETE } from '../../data/colombiaGeo'
import VentasTable from './VentasTable'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

const VENTAS_ENDPOINT = {
  store: 'estudios-ventas-tienda-por-token',
  suplementos: 'estudios-ventas-suple-por-token',
}

export default function MisVentasVendorSection({ token, module = 'store', vendorNombre }) {
  const [ventas, setVentas] = useState(null)

  useEffect(() => {
    const endpoint = VENTAS_ENDPOINT[module] || VENTAS_ENDPOINT.store
    fetch(`${PANEL_URL}/api/${endpoint}?token=${encodeURIComponent(token)}`)
      .then((r) => r.ok ? r.json() : [])
      .then(setVentas)
      .catch(() => setVentas([]))
  }, [token, module])

  if (ventas === null) {
    return <p className="text-gray-400 text-xs text-center py-6">Cargando...</p>
  }

  if (ventas.length === 0) {
    return <p className="text-gray-400 text-xs text-center py-6">Todavía no tienes ventas.</p>
  }

  // Store guarda el municipio como clave corta (ZONAS_FLETE, ej.
  // "chigorodo") — Suple guarda el nombre real de una vez (nacional). El
  // mapa cubre el caso de Store y no le hace nada al de Suple (una clave
  // que no calza en ZONAS_FLETE se muestra tal cual).
  return <VentasTable ventas={ventas} municipioLabel={(m) => ZONAS_FLETE[m] || m} module={module} vendorNombre={vendorNombre} />
}
