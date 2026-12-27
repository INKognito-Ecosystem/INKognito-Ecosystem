export function slugifyNombre(nombre) {
  return (nombre || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function artistaUrl(artista) {
  const slug = slugifyNombre(artista?.nombre)
  return `/artista/${slug ? `${slug}-` : ''}${artista.id}`
}

// Un link viejo sin slug (solo "/artista/11") o uno nuevo ("/artista/
// jhumaneztattoo-11") deben apuntar al mismo perfil — se toma el último
// grupo de dígitos de la URL, sin importar qué haya antes.
export function idDesdeParam(param) {
  const m = String(param || '').match(/(\d+)$/)
  return m ? m[1] : param
}
