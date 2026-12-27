import { categories } from './storeCategories.jsx'

export function getAdjacentCategories(slug) {
  const current = categories.find(c => c.link === `/store/${slug}`)
  if (!current) return { prev: null, next: null }

  const groupItems = categories.filter(c => c.group === current.group)
  const total = groupItems.length
  const idx = groupItems.findIndex(c => c.link === current.link)
  const toRef = c => ({ name: c.name, slug: c.link.replace('/store/', '') })

  return {
    prev: toRef(groupItems[(idx - 1 + total) % total]),
    next: toRef(groupItems[(idx + 1) % total]),
  }
}
