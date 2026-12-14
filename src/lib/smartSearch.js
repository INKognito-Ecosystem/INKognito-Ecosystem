// Motor de búsqueda inteligente cliente-side para buscadores internos de tiendas
// (Supply, Store, Suple, Gym). Espejo exacto de la lógica de backend en server.js:
// normalización sin tildes, separación por palabras (sin stopwords), singular/plural,
// sinónimos del negocio, tolerancia ligera a typos y orden por relevancia.

const STOPWORDS = new Set([
  'de', 'del', 'la', 'las', 'el', 'los', 'para', 'por', 'con', 'en',
  'un', 'una', 'unos', 'unas', 'y', 'o', 'a', 'al', 'lo', 'su', 'sus',
])

const SYNONYM_GROUPS = [
  ['cubre grip', 'cubregrip', 'grip', 'cinta', 'tape', 'cohesiva', 'venda', 'agarre'],
  ['cubre', 'protector', 'funda', 'film', 'campo', 'babero', 'manga'],
  ['tinta', 'ink', 'pigmento', 'color', 'negro', 'black'],
  ['cartucho', 'aguja', 'rl', 'rs', 'rm', 'magnum'],
  ['maquina', 'rotativa', 'pen', 'inalambrica', 'wireless', 'bobina'],
  ['fuente', 'power', 'bateria', 'pedal', 'clipcord', 'cable'],
  ['guante', 'nitrilo', 'latex'],
  ['vaselina', 'crema', 'aftercare', 'cicatrizante', 'jabon', 'espuma', 'foam', 'unguento', 'mantequilla', 'butter'],
  ['stencil', 'transfer', 'hectografico', 'papel', 'termocopiadora', 'impresora', 'gel'],
  ['piel', 'sintetica', 'practica'],
  ['lampara', 'aro', 'luz', 'led'],
  ['camilla', 'silla', 'apoyabrazos', 'descansabrazos', 'mobiliario', 'mesa', 'estacion'],
  ['caps', 'copita', 'porta'],
  ['proteina', 'whey', 'isolate', 'iso', 'bipro', 'megaplex', 'ganador', 'mass', 'gainer'],
  ['creatina', 'monohidrato', 'hcl'],
  ['preentreno', 'pre-entreno', 'pre', 'entreno', 'pump', 'energia', 'cafeina'],
  ['aminoacido', 'bcaa', 'eaa', 'glutamina'],
  ['vitamina', 'multivitaminico', 'omega', 'colageno', 'magnesio', 'zinc', 'ashwagandha'],
  ['quemador', 'termogenico', 'carnitina', 'cla', 'fuxion'],
  ['shaker', 'termo', 'botella', 'vaso', 'mezclador'],
  ['tenis', 'zapatilla', 'zapato', 'calzado', 'sneaker', 'bota', 'sandalia'],
  ['camiseta', 'camisa', 'playera', 'polo', 'blusa', 'top', 'esqueleto'],
  ['pantalon', 'jean', 'jogger', 'sudadera', 'short', 'bermuda', 'licra', 'leggins'],
  ['chaqueta', 'buzo', 'hoodie', 'saco', 'abrigo', 'sueter', 'chompa'],
  ['gorra', 'sombrero', 'bolso', 'morral', 'mochila', 'billetera', 'reloj', 'gafas'],
  ['mancuerna', 'pesa', 'disco', 'barra', 'kettlebell'],
  ['banco', 'banca', 'press', 'pecho', 'inclinado', 'plano', 'declinado'],
  ['polea', 'jalon', 'espalda', 'remo', 'crossover'],
  ['pierna', 'prensa', 'sentadilla', 'rack', 'jaula', 'smith', 'hack', 'extension', 'femoral'],
]

export function normalizarBusqueda(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function stemEs(tok) {
  if (tok.length > 4 && tok.endsWith('es') && !tok.endsWith('tes')) return tok.slice(0, -2)
  if (tok.length > 3 && tok.endsWith('s') && tok !== 'tenis' && tok !== 'caps' && tok !== 'jeans' && tok !== 'press' && tok !== 'mass') return tok.slice(0, -1)
  return tok
}

function expandirSinonimos(token, stem) {
  const out = new Set()
  for (const grp of SYNONYM_GROUPS) {
    if (grp.some((g) => g === token || g === stem || stemEs(g) === stem)) {
      for (const g of grp) {
        if (g !== token && g !== stem && !g.includes(' ')) out.add(g)
      }
    }
  }
  return Array.from(out)
}

// Distancia de edición acotada a 1–2 errores para tolerar typos simples
function fuzzyWordMatch(token, words) {
  if (token.length < 4) return false
  const maxDist = token.length >= 6 ? 2 : 1
  for (const w of words) {
    if (Math.abs(w.length - token.length) > maxDist) continue
    if (w === token || w.startsWith(token) || token.startsWith(w)) return true
    let prev = Array.from({ length: w.length + 1 }, (_, i) => i)
    for (let i = 1; i <= token.length; i++) {
      const curr = [i]
      let rowMin = i
      for (let j = 1; j <= w.length; j++) {
        const cost = token[i - 1] === w[j - 1] ? 0 : 1
        const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost)
        curr.push(val)
        if (val < rowMin) rowMin = val
      }
      if (rowMin > maxDist) break
      prev = curr
    }
    if (prev[w.length] <= maxDist) return true
  }
  return false
}

/**
 * Filtra y ordena por relevancia un arreglo de productos del catálogo.
 * Soporta objetos con { name, marca, categoria, descripcion, variantes }.
 */
export function filtrarProductosInteligente(products, rawQuery) {
  const norm = normalizarBusqueda(rawQuery)
  if (norm.length < 2) return products

  const rawTokens = norm.split(/[\s-]+/).filter(Boolean)
  let tokens = rawTokens.filter((t) => t.length >= 2 && !STOPWORDS.has(t))
  if (tokens.length === 0) tokens = rawTokens
  tokens = Array.from(new Set(tokens)).slice(0, 6)

  const phraseSyns = []
  for (const grp of SYNONYM_GROUPS) {
    if (grp.some((g) => g.includes(' ') && norm.includes(g))) {
      for (const g of grp) {
        if (!g.includes(' ')) phraseSyns.push(g)
      }
    }
  }

  const scored = []
  for (const item of products) {
    const title = normalizarBusqueda(item.name || item.product || item.nombre || '')
    const meta = normalizarBusqueda([
      item.marca,
      item.categoria,
      ...(Array.isArray(item.variantes) ? item.variantes.map((v) => v.variante || v.nombre || '') : []),
    ].filter(Boolean).join(' '))
    const desc = normalizarBusqueda(item.descripcion || '')
    const full = `${title} ${meta} ${desc}`.trim()
    const titleWords = title.split(/\s+/).filter(Boolean)

    let score = 0
    if (title.includes(norm)) score += 120
    else if (full.includes(norm)) score += 50

    for (const ps of phraseSyns) {
      if (title.includes(ps)) score += 25
      else if (full.includes(ps)) score += 12
    }

    for (const tok of tokens) {
      const stem = stemEs(tok)
      if (title.includes(stem)) score += 40
      else if (meta.includes(stem)) score += 20
      else if (desc.includes(stem)) score += 12
      else if (fuzzyWordMatch(stem, titleWords)) score += 10
      else {
        const syns = expandirSinonimos(tok, stem)
        for (const syn of syns) {
          if (title.includes(syn)) { score += 14; break }
          if (full.includes(syn)) { score += 6; break }
        }
      }
    }

    if (score > 0) scored.push({ item, score })
  }

  scored.sort((a, b) => b.score - a.score)
  return scored.map((s) => s.item)
}
