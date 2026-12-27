export const GYM_CART_CATEGORY = 'maquinas'

export const gymProductId = (nombre, variant) => nombre + (variant ? `-${variant}` : '')

export const gymCartKey = (nombre, variant) => `${GYM_CART_CATEGORY}-${gymProductId(nombre, variant)}`

// Con "COP" al final — mismo formato que ya usaba `fmtPrecio()` en
// MaquinasPedidoPage.jsx, a diferencia de Suple/Supply que no lo agregan.
export const gymFormatPrice = (price) => (price ? '$' + Math.round(price).toLocaleString('es-CO') + ' COP' : null)

// Ítem que se guarda en el carrito. `brand` queda fijo en "Bajo pedido" —
// mismo rótulo que ya mostraba CartDrawerGym antes de este cambio.
export function gymCartItem({ nombre, variant, price, inventoryId, image, stock }) {
  return {
    id: gymProductId(nombre, variant),
    inventoryId: inventoryId ?? null,
    name: variant ? `${nombre} — ${variant}` : nombre,
    price,
    brand: 'Bajo pedido',
    image: image || '',
    stock: stock ?? null,
  }
}
