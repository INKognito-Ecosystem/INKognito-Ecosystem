export const APRENDE_ORDER = [
  { name: 'Cursos', slug: 'cursos' },
  { name: 'Recursos', slug: 'recursos' },
]

export function getAdjacentAprende(slug) {
  const total = APRENDE_ORDER.length
  const idx = APRENDE_ORDER.findIndex(c => c.slug === slug)
  if (idx === -1) return { prev: null, next: null }
  const prev = APRENDE_ORDER[(idx - 1 + total) % total]
  const next = APRENDE_ORDER[(idx + 1) % total]
  return { prev, next }
}
