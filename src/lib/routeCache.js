// Caché ligero en memoria (solo navegador) para React Router v7 clientLoader.
// Mantiene intacto el SSR (loader en servidor para Google y carga inicial),
// pero evita repetir el doble salto Celular -> Vercel -> Railway -> Postgres
// cuando el usuario navega entre módulos o entra/sale de tarjetas recientes.

const CACHE = new Map()
const MAX_ENTRIES = 80

export function clearRouteCache(prefix = '') {
  if (!prefix) {
    CACHE.clear()
    return
  }
  for (const key of CACHE.keys()) {
    if (key.startsWith(prefix)) CACHE.delete(key)
  }
}

export async function withRouteCache(key, fetcher, ttlMs = 60_000) {
  if (typeof window === 'undefined') return fetcher()
  const now = Date.now()
  const hit = CACHE.get(key)
  if (hit && hit.expiresAt > now) {
    return hit.data
  }
  if (hit && hit.promise) {
    return hit.promise
  }

  const promise = Promise.resolve()
    .then(fetcher)
    .then((data) => {
      if (CACHE.size >= MAX_ENTRIES) {
        const oldestKey = CACHE.keys().next().value
        if (oldestKey) CACHE.delete(oldestKey)
      }
      CACHE.set(key, { data, expiresAt: Date.now() + ttlMs })
      return data
    })
    .catch((err) => {
      CACHE.delete(key)
      throw err
    })

  CACHE.set(key, { promise, expiresAt: 0 })
  return promise
}
