export const SUPLE_CART_CATEGORY = 'suplementos'

export const supleProductId = (nombre, variant) => nombre + (variant ? `-${variant}` : '')

export const supleCartKey = (nombre, variant) => `${SUPLE_CART_CATEGORY}-${supleProductId(nombre, variant)}`

export const supleFormatPrice = (price) => (price ? '$' + Math.round(price).toLocaleString('es-CO') : null)

// Ítem que se guarda en el carrito. `name` conserva el formato
// "<producto> — <variante>" que ya leen CartDrawerSuple y PedidoOnlinePage.
export function supleCartItem({ nombre, variant, price, inventoryId, categoria, image, stock }) {
  return {
    id: supleProductId(nombre, variant),
    inventoryId: inventoryId ?? null,
    name: variant ? `${nombre} — ${variant}` : nombre,
    price,
    brand: categoria || '',
    image: image || '',
    stock: stock ?? null,
  }
}
