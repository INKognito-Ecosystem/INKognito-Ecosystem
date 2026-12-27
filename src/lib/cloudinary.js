export function cloudinarySquare(url, size = 800) {
  if (!url || !url.includes('/upload/')) return url
  return url.replace('/upload/', `/upload/c_pad,w_${size},h_${size},b_white,f_auto,q_auto/`)
}

export function cloudinaryFill(url, w, h) {
  if (!url || !url.includes('/upload/')) return url
  return url.replace('/upload/', `/upload/c_fill,g_auto,w_${w},h_${h},f_auto,q_auto/`)
}

// Para vistas tipo lightbox (object-contain, sin recorte): c_limit solo
// reduce si la imagen original es más grande que `max`, nunca recorta ni
// agranda — mantiene la proporción original tal cual la subió el usuario.
export function cloudinaryLimit(url, max = 1600) {
  if (!url || !url.includes('/upload/')) return url
  return url.replace('/upload/', `/upload/c_limit,w_${max},h_${max},f_auto,q_auto/`)
}
