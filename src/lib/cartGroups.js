// Utilidad compartida para agrupar el carrito multi-tienda por vendedor (`estudioId`)
// en Supply, Suple y Store. Permite agregar productos de varias tiendas sin bloqueo
// y pagar cada tienda en orden con Mercado Pago directo.

export function parsePriceNum(price) {
  return parseInt(String(price ?? 0).replace(/[^0-9]/g, ''), 10) || 0
}

export function agruparCarritoPorTienda(items = [], selectedKeys = null) {
  const map = new Map()
  for (const item of items) {
    const groupKey = item.estudioId != null ? String(item.estudioId) : 'general'
    if (!map.has(groupKey)) {
      map.set(groupKey, {
        groupKey,
        estudioId: item.estudioId ?? null,
        estudioNombre: item.estudioNombre || 'Tienda verificada',
        mpConectado: Boolean(item.mpConectado),
        politicaEnvio: item.politicaEnvio || 'cliente_paga',
        envioGratisMonto: item.envioGratisMonto ?? null,
        items: [],
        selectedItems: [],
        total: 0,
        selectedTotal: 0,
        count: 0,
        selectedCount: 0,
      })
    }
    const g = map.get(groupKey)
    const unit = parsePriceNum(item.price)
    const qty = Number(item.qty) || 1
    const lineTotal = unit * qty

    g.items.push(item)
    g.total += lineTotal
    g.count += qty

    const isSel = !selectedKeys || selectedKeys.has(item.key)
    if (isSel) {
      g.selectedItems.push(item)
      g.selectedTotal += lineTotal
      g.selectedCount += qty
    }
  }
  return [...map.values()]
}
