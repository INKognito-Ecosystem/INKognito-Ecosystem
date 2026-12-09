// Subcategorías y tipos por categoría para INKognito Store.
// Misma lógica limpia de Supply:
// 1) Empata productos reales por marca o palabras clave.
// 2) Sin fallback falso: si una tienda sube un producto con marca nueva o que no
//    encaja en una subcategoría fija, genera automáticamente su propia tarjeta
//    limpia con su foto real y nombre (enlazando directo a /p/:id si es producto
//    individual), nunca "Otros" ni dentro de una subcategoría ajena.

const normaliza = (s) =>
  (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

function formatBrandLabel(slug = '') {
  return String(slug)
    .trim()
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export const STORE_SUBCATEGORIES = {
  'Ropa Dama': [
    { id: 'dama-sets', name: 'Sets Deportivos', keywords: ['set', 'conjunto', 'enterizo', 'body'] },
    { id: 'dama-leggings', name: 'Leggings', keywords: ['legging', 'licra larga', 'malla', 'pantalon deportivo'] },
    { id: 'dama-tops', name: 'Tops & Bras', keywords: ['top', 'bra', 'brasier', 'blusa', 'camiseta', 'crop'] },
    { id: 'dama-shorts', name: 'Shorts & Licras', keywords: ['short', 'licra', 'biker', 'falda'] },
    { id: 'dama-buzos', name: 'Buzos & Chaquetas', keywords: ['buzo', 'chaqueta', 'hoodie', 'sudadera', 'rompeviento'] },
  ],

  'Ropa Caballeros': [
    { id: 'cab-camisetas', name: 'Camisetas Dry-Fit', keywords: ['camiseta', 'dry', 'dry-fit', 'playera', 'esqueleto', 'tank', 'polo'] },
    { id: 'cab-shorts', name: 'Shorts Deportivos', keywords: ['short', 'pantaloneta', 'bermuda', 'licra'] },
    { id: 'cab-joggers', name: 'Joggers & Sudaderas', keywords: ['jogger', 'sudadera', 'pantalon', 'cargo'] },
    { id: 'cab-conjuntos', name: 'Conjuntos Deportivos', keywords: ['conjunto', 'set', 'uniforme', 'traje'] },
    { id: 'cab-buzos', name: 'Buzos & Hoodies', keywords: ['buzo', 'hoodie', 'chaqueta', 'saco', 'rompeviento'] },
  ],

  'Zapatos Deportivos': [
    { id: 'zdep-running', name: 'Running', keywords: ['running', 'run', 'pegasus', 'ultraboost', 'zoom', 'correr', 'vapor'] },
    { id: 'zdep-gym', name: 'Entrenamiento & Gym', keywords: ['gym', 'training', 'metcon', 'entrenamiento', 'crossfit', 'sport'] },
    { id: 'zdep-basket', name: 'Basketball', keywords: ['basket', 'jordan', 'lebron', 'kobe', 'dunk', 'bota'] },
    { id: 'zdep-trail', name: 'Trail & Outdoor', keywords: ['trail', 'outdoor', 'terrex', 'senderismo', 'todo terreno'] },
  ],

  'Zapatos Casuales': [
    { id: 'zcas-urbanos', name: 'Sneakers Urbanos', keywords: ['sneaker', 'urbano', 'air force', 'af1', 'dunk', 'campus', 'samba', 'gazelle', 'superstar', 'tenis'] },
    { id: 'zcas-clasicos', name: 'Clásicos & Retro', keywords: ['clasico', 'retro', 'vans', 'converse', 'chuck', 'old skool', 'stan smith', 'new balance'] },
    { id: 'zcas-mocasines', name: 'Mocasines & Casual', keywords: ['mocasin', 'casual', 'cuero', 'bota', 'botin', 'oxford', 'loafer'] },
    { id: 'zcas-sandalias', name: 'Sandalias & Slides', keywords: ['sandalia', 'slide', 'chancla', 'crocs', 'yeezy slide'] },
  ],

  'Guayos': [
    { id: 'guay-fg', name: 'Terreno Firme (FG)', keywords: ['fg', 'terreno firme', 'cesped', 'grama', 'taches', 'guayo'] },
    { id: 'guay-botin', name: 'Con Botín / Media Caña', keywords: ['botin', 'media cana', 'tobillera', 'superfly', 'phantom', 'predator'] },
    { id: 'guay-velocidad', name: 'Velocidad & Ligeros', keywords: ['mercurial', 'vapor', 'f50', 'ultra', 'crazyfast', 'speed'] },
    { id: 'guay-clasicos', name: 'Clásicos & Control', keywords: ['tiempo', 'copa', 'classic', 'cuero', 'control', 'king'] },
  ],

  'Tenis y guayo': [
    { id: 'tg-sintetica', name: 'Cancha Sintética (TF)', keywords: ['sintetica', 'sintetico', 'tf', 'turf', 'tache corto', 'teniguayo'] },
    { id: 'tg-futsal', name: 'Futsal / Microfútbol', keywords: ['futsal', 'microfutbol', 'salon', 'ic', 'suela lisa', 'indoor'] },
    { id: 'tg-multi', name: 'Multisuperficie', keywords: ['multisuperficie', 'polvo', 'calle', 'todoterreno', 'mixto'] },
  ],

  'Ropa General': [
    { id: 'gen-camisetas', name: 'Camisetas & Polos', keywords: ['camiseta', 'polo', 'oversize', 'basica', 'playera'] },
    { id: 'gen-pantalones', name: 'Jeans & Pantalones', keywords: ['jean', 'pantalon', 'cargo', 'dril', 'chino'] },
    { id: 'gen-camisas', name: 'Camisas', keywords: ['camisa', 'guayabera', 'manga larga', 'manga corta'] },
    { id: 'gen-chaquetas', name: 'Chaquetas & Hoodies', keywords: ['chaqueta', 'hoodie', 'buzo', 'saco', 'abrigo'] },
    { id: 'gen-bermudas', name: 'Bermudas & Shorts', keywords: ['bermuda', 'short', 'pantaloneta'] },
  ],

  'Accesorios': [
    { id: 'acc-gorras', name: 'Gorras', keywords: ['gorra', 'cap', 'new era', 'beisbolera', 'trucker', 'visera'] },
    { id: 'acc-bolsos', name: 'Bolsos & Morrales', keywords: ['bolso', 'morral', 'maleta', 'rinonera', 'canguro', 'tula'] },
    { id: 'acc-medias', name: 'Medias & Calcetines', keywords: ['media', 'calcetin', 'tobillera', 'canillera'] },
    { id: 'acc-relojes', name: 'Relojes & Pulseras', keywords: ['reloj', 'pulsera', 'cadena', 'anillo', 'billetera', 'correa', 'cinturon'] },
    { id: 'acc-gafas', name: 'Gafas', keywords: ['gafa', 'lente', 'sol'] },
  ],
}

export function matchStoreProductsToSubcategories(categoria, products = []) {
  const subs = STORE_SUBCATEGORIES[categoria] || []
  const buckets = subs.map((sub) => ({ ...sub, products: [], image: null }))
  const dynamicBuckets = new Map()

  for (const item of products) {
    const rawMarca = String(item.marca || '').trim()
    const itemMarca = normaliza(rawMarca)
    const hay = normaliza(`${item.name || ''} ${rawMarca} ${item.descripcion || ''}`)
    let matchedIdx = -1
    let bestScore = 0

    buckets.forEach((b, idx) => {
      let score = 0
      for (const kw of b.keywords || []) {
        if (hay.includes(normaliza(kw))) {
          score += kw.length
        }
      }
      if (score > bestScore) {
        bestScore = score
        matchedIdx = idx
      }
    })

    const foto = item.image_url || item.variantes?.find((v) => v.image_url)?.image_url || null

    if (matchedIdx >= 0) {
      buckets[matchedIdx].products.push(item)
      if (!buckets[matchedIdx].image && foto) {
        buckets[matchedIdx].image = foto
      }
    } else if (itemMarca && itemMarca !== 'generica' && itemMarca !== 'sin marca') {
      if (!dynamicBuckets.has(itemMarca)) {
        dynamicBuckets.set(itemMarca, {
          id: `dyn-store-${normaliza(categoria)}-${itemMarca.replace(/\s+/g, '-')}`,
          name: formatBrandLabel(rawMarca),
          image: foto,
          isDynamic: true,
          products: [],
        })
      }
      const b = dynamicBuckets.get(itemMarca)
      b.products.push(item)
      if (!b.image && foto) b.image = foto
    } else {
      const prodKey = `prod-${normaliza(item.name)}-${item.estudio_id ?? 'x'}`
      if (!dynamicBuckets.has(prodKey)) {
        dynamicBuckets.set(prodKey, {
          id: `dyn-store-item-${normaliza(categoria)}-${dynamicBuckets.size}`,
          name: item.name,
          image: foto,
          isDynamic: true,
          products: [],
        })
      }
      dynamicBuckets.get(prodKey).products.push(item)
    }
  }

  return [...buckets, ...dynamicBuckets.values()]
    .map((b) => ({ ...b, count: b.products.length }))
    .sort((a, b) => (b.count > 0 ? 1 : 0) - (a.count > 0 ? 1 : 0))
}
