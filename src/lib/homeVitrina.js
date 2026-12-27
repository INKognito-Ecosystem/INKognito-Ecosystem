// Motor de vitrina justa para el Home de todos los módulos (Supply, Suple, Store).
//
// Reglas:
// 1. Muestra como máximo `max` (20) productos físicos en el Home — evita scroll
//    infinito y que una sola tienda acapare toda la portada al importar cientos
//    de referencias por Excel.
// 2. Si solo hay 1 tienda registrada, muestra máximo 20 productos de esa tienda,
//    diversificados por categoría y rotados periódicamente.
// 3. Cuando hay 2 o más tiendas registradas, intercala 1 producto por tienda en
//    orden round-robin (Tienda A → Tienda B → Tienda C → ...), rotando qué tienda
//    arranca primero y qué productos salen según una semilla temporal determinista
//    (cada 30 min) para que la exposición sea imparcial y consistente entre SSR y
//    cliente sin errores de hidratación.

const ROTATION_WINDOW_MS = 30 * 60 * 1000 // Rota automáticamente cada 30 minutos

export function getVitrinaSeed(now = Date.now()) {
  return Math.floor(now / ROTATION_WINDOW_MS)
}

// Hash determinista simple (FNV-1a 32-bit) para ordenar sin Math.random()
function hashStr(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function deterministicShuffle(list, seed, keyFn) {
  return [...list].sort((a, b) => {
    const ha = hashStr(`${seed}:${keyFn(a)}`)
    const hb = hashStr(`${seed}:${keyFn(b)}`)
    return ha - hb
  })
}

// Diversifica los productos de una sola tienda por categoría (round-robin entre
// categorías) y rota el orden con la semilla para que no salgan 15 tintas seguidas.
function diversificarPorCategoria(items, seed) {
  const porCategoria = new Map()
  for (const item of items) {
    const cat = (item.categoria || 'General').trim()
    if (!porCategoria.has(cat)) porCategoria.set(cat, [])
    porCategoria.get(cat).push(item)
  }

  const categoriasRotadas = deterministicShuffle(
    [...porCategoria.keys()],
    seed,
    (c) => `cat:${c}`,
  )

  const colas = categoriasRotadas.map((cat) =>
    deterministicShuffle(
      porCategoria.get(cat),
      seed,
      (it) => `${it.id ?? it.name ?? ''}:${it.estudio_id ?? 'x'}`,
    ),
  )

  const resultado = []
  let idx = 0
  let quedan = true
  while (quedan) {
    quedan = false
    for (const cola of colas) {
      if (idx < cola.length) {
        resultado.push(cola[idx])
        quedan = true
      }
    }
    idx++
  }
  return resultado
}

/**
 * Selecciona hasta `max` (por defecto 20) productos físicos de forma justa entre
 * todas las tiendas disponibles, rotando periódicamente con `seed`.
 */
export function seleccionarVitrinaJusta(items = [], { max = 20, seed = getVitrinaSeed() } = {}) {
  if (!Array.isArray(items) || items.length === 0) return []

  // Agrupa por tienda (`estudio_id`). Si un ítem no tiene estudio_id, va al grupo 'propio'.
  const porTienda = new Map()
  for (const item of items) {
    const tiendaKey = item.estudio_id != null ? String(item.estudio_id) : 'propio'
    if (!porTienda.has(tiendaKey)) porTienda.set(tiendaKey, [])
    porTienda.get(tiendaKey).push(item)
  }

  const tiendaKeys = [...porTienda.keys()]

  // Caso 1: solo hay 1 tienda registrada -> máximo `max` productos diversificados y rotados
  if (tiendaKeys.length === 1) {
    const diversificados = diversificarPorCategoria(porTienda.get(tiendaKeys[0]), seed)
    return diversificados.slice(0, max)
  }

  // Caso 2: 2 o más tiendas -> rota el orden de las tiendas y toma 1 producto por
  // tienda en round-robin hasta completar `max` (o agotar el inventario disponible).
  const tiendasRotadas = deterministicShuffle(tiendaKeys, seed, (k) => `tienda:${k}`)
  const colasPorTienda = tiendasRotadas.map((k) =>
    diversificarPorCategoria(porTienda.get(k), seed + hashStr(k)),
  )

  const vitrina = []
  const punteros = colasPorTienda.map(() => 0)

  while (vitrina.length < max) {
    let agregoEnRonda = false
    for (let t = 0; t < colasPorTienda.length && vitrina.length < max; t++) {
      const cola = colasPorTienda[t]
      const ptr = punteros[t]
      if (ptr < cola.length) {
        vitrina.push(cola[ptr])
        punteros[t] = ptr + 1
        agregoEnRonda = true
      }
    }
    if (!agregoEnRonda) break
  }

  return vitrina
}

/**
 * Intercala TODOS los productos de una categoría/listado en orden round-robin
 * por tienda (`estudio_id`), rotando cada 30 minutos qué tienda arranca primero.
 * A diferencia de `seleccionarVitrinaJusta`, NO recorta a 20 ítems para que el
 * usuario vea la categoría completa sin que una sola tienda acapare los primeros
 * bloques.
 */
export function intercalarCatalogoJusto(items = [], { seed = getVitrinaSeed() } = {}) {
  if (!Array.isArray(items) || items.length <= 1) return Array.isArray(items) ? items : []
  return seleccionarVitrinaJusta(items, { max: items.length, seed })
}

/**
 * Intercala y rota gimnasios cada 30 minutos manteniendo siempre el beneficio
 * del Plan Pro primero (Pro destacados arriba, Inicial después), e intercalando
 * por municipio dentro de cada grupo para exposición justa sin romper SSR.
 */
export function intercalarGimnasiosJusto(gimnasios = [], { seed = getVitrinaSeed() } = {}) {
  if (!Array.isArray(gimnasios) || gimnasios.length <= 1) return Array.isArray(gimnasios) ? gimnasios : []

  const intercalarGrupo = (grupo, salt) => {
    if (grupo.length <= 1) return grupo
    const porCiudad = new Map()
    for (const g of grupo) {
      const ciudadKey = (g.ciudad || 'General').trim().toLowerCase()
      if (!porCiudad.has(ciudadKey)) porCiudad.set(ciudadKey, [])
      porCiudad.get(ciudadKey).push(g)
    }
    const ciudadesRotadas = deterministicShuffle([...porCiudad.keys()], seed + salt, (c) => `gym-ciudad:${c}`)
    const colas = ciudadesRotadas.map((c) =>
      deterministicShuffle(porCiudad.get(c), seed + salt + hashStr(c), (g) => `gym:${g.id ?? g.slug ?? g.nombre ?? ''}`),
    )
    const out = []
    let idx = 0
    let quedan = true
    while (quedan) {
      quedan = false
      for (const cola of colas) {
        if (idx < cola.length) {
          out.push(cola[idx])
          quedan = true
        }
      }
      idx++
    }
    return out
  }

  const pro = gimnasios.filter((g) => g.plan === 'pro' || g.destacado)
  const inicial = gimnasios.filter((g) => !(g.plan === 'pro' || g.destacado))
  return [...intercalarGrupo(pro, 17), ...intercalarGrupo(inicial, 53)]
}

/**
 * Selecciona `count` (por defecto 2) productos dinámicos de una tienda para
 * mostrarlos en el bloque "Más de esta tienda" de la ficha de producto.
 * Usa `seed` (p. ej. `Date.now()` dentro del loader) para que cada vez que el
 * usuario salga y vuelva a entrar aparezcan referencias distintas sin romper
 * la hidratación SSR.
 */
export function seleccionarMuestraDinamica(items = [], { count = 2, excludeName = null, seed = Date.now() } = {}) {
  if (!Array.isArray(items) || items.length === 0) return []
  const candidatos = excludeName
    ? items.filter((p) => p?.name !== excludeName)
    : items
  if (candidatos.length <= count) return candidatos
  return deterministicShuffle(
    candidatos,
    seed,
    (it) => `${it.variantes?.[0]?.id ?? it.id ?? ''}:${it.name ?? ''}`,
  ).slice(0, count)
}

