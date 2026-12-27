const MIS_COMPRAS_KEY = 'inkognito-mis-compras'
const MIS_COMPRAS_MAX = 20

export function leerMisCompras() {
  try {
    const raw = localStorage.getItem(MIS_COMPRAS_KEY)
    const lista = raw ? JSON.parse(raw) : []
    return Array.isArray(lista) ? lista : []
  } catch {
    return []
  }
}

// { compraId, token, module: 'store'|'suplementos'|'supply', fecha }
export function guardarCompra({ compraId, token, module }) {
  if (!compraId || !token || !module) return
  try {
    const lista = leerMisCompras().filter(c => !(c.compraId === compraId && c.module === module))
    lista.unshift({ compraId, token, module, fecha: Date.now() })
    localStorage.setItem(MIS_COMPRAS_KEY, JSON.stringify(lista.slice(0, MIS_COMPRAS_MAX)))
  } catch {}
}
