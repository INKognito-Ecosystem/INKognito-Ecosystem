// Subcategorías y tipos por categoría para INKognito Suple.
// Misma lógica limpia de Supply y Store:
// 1) Empata productos reales por palabras clave.
// 2) Sin fallback falso: si una tienda sube un producto con marca nueva o que no
//    encaja en una subcategoría fija, genera automáticamente su propia tarjeta
//    limpia con su foto real y nombre (nunca "Otros" ni dentro de una subcategoría ajena).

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

export const SUPLE_CATEGORY_IMG = {
  'Proteínas': '/master-catalog/suplementos/on-gold-standard-whey-1.webp',
  'Creatina': '/master-catalog/suplementos/on-micronized-creatine-1.webp',
  'Pre-entreno': '/master-catalog/suplementos/cellucor-c4-original-1.webp',
  'Vitaminas y omega': '/master-catalog/suplementos/omega-3-fish-oil-1.webp',
  'Accesorios': '/master-catalog/suplementos/shaker-blenderbottle-1.webp',
}

export const SUPLE_SUBCATEGORIES = {
  'Proteínas': [
    { id: 'prot-whey', name: 'Whey Protein', image: '/master-catalog/suplementos/on-gold-standard-whey-1.webp', keywords: ['whey', 'suero', 'gold standard', 'nitro', 'prostar', 'bi pro', 'bipro', '100%'] },
    { id: 'prot-isolate', name: 'Isolate / Hidrolizada', image: '/master-catalog/suplementos/dymatize-iso-100-1.webp', keywords: ['isolate', 'iso', 'aislada', 'hidrolizada', 'hydro', 'zero carb', 'isopure', 'iso 100', 'iso100'] },
    { id: 'prot-hipercalorica', name: 'Hipercalóricas / Mass', image: '/master-catalog/suplementos/serious-mass-on-1.webp', keywords: ['mass', 'gainer', 'megaplex', 'mega', 'serious', 'hipercalorica', 'ganador', 'smart gainer', 'tnt'] },
    { id: 'prot-vegana', name: 'Vegana / Vegetal', image: '/suple-assets/subcategorias/prot-vegana.webp', keywords: ['vegana', 'vegan', 'vegetal', 'plant', 'arveja', 'soya'] },
    { id: 'prot-caseina', name: 'Caseína / Nocturna', image: '/master-catalog/suplementos/proscience-best-protein-1.webp', keywords: ['caseina', 'casein', 'nocturna', 'micelar'] },
  ],

  'Creatina': [
    { id: 'crea-monohidrato', name: 'Monohidratada', image: '/master-catalog/suplementos/on-micronized-creatine-1.webp', keywords: ['monohidrat', 'monohydrate', 'micronizada', 'micronized', 'creapure', 'creatina', 'creatine'] },
    { id: 'crea-hcl', name: 'Creatina HCL', image: '/master-catalog/suplementos/proscience-legacy-creatina-1.webp', keywords: ['hcl', 'clorhidrato', 'legacy', 'con-cret'] },
    { id: 'crea-capsulas', name: 'En Cápsulas / Gomitas', image: '/master-catalog/suplementos/allmax-creatine-1.webp', keywords: ['capsula', 'capsule', 'gomita', 'gummies', 'tableta'] },
  ],

  'Pre-entreno': [
    { id: 'pre-estimulante', name: 'Alta Energía / Estimulantes', image: '/master-catalog/suplementos/cellucor-c4-original-1.webp', keywords: ['pre', 'c4', 'intenze', 'psychotic', 'hyde', 'total war', 'curse', 'energia', 'cafeina', 'workout', 'entreno'] },
    { id: 'pre-pump', name: 'Pump / Sin Estimulantes', image: '/master-catalog/suplementos/proscience-intense-pre-1.webp', keywords: ['pump', 'oxido', 'nitrico', 'citrulina', 'arginina', 'sin cafeina', 'stim free'] },
    { id: 'pre-quemadores', name: 'Termogénicos / Quemadores', image: '/master-catalog/suplementos/nutrex-outlift-1.webp', keywords: ['quemador', 'lipo', 'hydroxycut', 'termogenico', 'carnitina', 'fat burner', 'cla'] },
    { id: 'pre-intra', name: 'Aminoácidos / BCAA / EAA', image: '/master-catalog/suplementos/proscience-army-bcaa-1.webp', keywords: ['bcaa', 'eaa', 'amino', 'glutamina', 'intra', 'electrolito', 'hidratacion'] },
  ],

  'Vitaminas y omega': [
    { id: 'vit-multi', name: 'Multivitamínicos', image: '/master-catalog/suplementos/animal-pak-multivitamin-1.webp', keywords: ['multi', 'vitamina', 'opti-men', 'opti-women', 'centrum', 'complejo b', 'vitamina c', 'vitamina d'] },
    { id: 'vit-omega', name: 'Omega 3 y Aceites', image: '/master-catalog/suplementos/omega-3-fish-oil-1.webp', keywords: ['omega', 'fish oil', 'aceite de pescado', 'epa', 'dha'] },
    { id: 'vit-minerales', name: 'Magnesio, Zinc y ZMA', image: '/master-catalog/suplementos/magnesio-citrato-1.webp', keywords: ['magnesio', 'zinc', 'zma', 'citrato', 'calcio', 'hierro', 'potasio'] },
    { id: 'vit-colageno', name: 'Colágeno y Articulaciones', image: '/master-catalog/suplementos/vitamina-d3-k2-1.webp', keywords: ['colageno', 'collagen', 'glucosamina', 'articulacion', 'biotina', 'ashwagandha', 'melatonina'] },
  ],

  'Accesorios': [
    { id: 'acc-shakers', name: 'Shakers y Termos', image: '/master-catalog/suplementos/shaker-blenderbottle-1.webp', keywords: ['shaker', 'termo', 'botella', 'mezclador', 'vaso', 'galon', 'blender'] },
    { id: 'acc-straps', name: 'Straps, Guantes y Muñequeras', image: '/suple-assets/subcategorias/acc-straps.webp', keywords: ['strap', 'guante', 'munequera', 'callera', 'agarre', 'grip'] },
    { id: 'acc-cinturones', name: 'Cinturones y Rodilleras', image: '/suple-assets/subcategorias/acc-cinturones.webp', keywords: ['cinturon', 'faja', 'rodillera', 'codera', 'tobillera'] },
    { id: 'acc-bandas', name: 'Bandas, Lazos y Maletas', image: '/suple-assets/subcategorias/acc-bandas.webp', keywords: ['banda', 'lazo', 'cuerda', 'maleta', 'morral', 'tula', 'pastillero'] },
  ],
}

export function matchSupleProductsToSubcategories(categoria, products = []) {
  const subs = SUPLE_SUBCATEGORIES[categoria] || []
  const buckets = subs.map((sub) => ({ ...sub, products: [], image: sub.image || null, isCutout: Boolean(sub.image) }))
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
          id: `dyn-suple-${normaliza(categoria)}-${itemMarca.replace(/\s+/g, '-')}`,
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
          id: `dyn-suple-item-${normaliza(categoria)}-${dynamicBuckets.size}`,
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
