export function safeHttpUrl(raw) {
  if (!raw || typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  try {
    const u = new URL(trimmed)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null
  } catch {
    return null
  }
}

export function safeCloudinaryUrl(raw) {
  const safe = safeHttpUrl(raw)
  if (!safe) return null
  try {
    const u = new URL(safe)
    return u.hostname === 'res.cloudinary.com' ? safe : null
  } catch {
    return null
  }
}
