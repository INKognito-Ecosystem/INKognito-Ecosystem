export const GYM_CATEGORIES_ORDER = [
  { name: 'Máquinas', slug: 'maquinas-pedido' },
  { name: 'Repuestos', slug: 'materiales' },
  { name: 'Tutoriales', slug: 'tutoriales' },
  { name: 'Cursos', slug: 'cursos' },
  { name: 'Recursos', slug: 'recursos' },
]

export function getAdjacentCategories(slug) {
  const total = GYM_CATEGORIES_ORDER.length
  const idx = GYM_CATEGORIES_ORDER.findIndex(c => c.slug === slug)
  if (idx === -1) return { prev: null, next: null }
  const prev = GYM_CATEGORIES_ORDER[(idx - 1 + total) % total]
  const next = GYM_CATEGORIES_ORDER[(idx + 1) % total]
  return { prev, next }
}
