const EDIT_TOKEN_KEY_PREFIX = 'supply_edit_token_'

export function irAMiSupply(navigate) {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key || !key.startsWith(EDIT_TOKEN_KEY_PREFIX)) continue
      const id = key.slice(EDIT_TOKEN_KEY_PREFIX.length)
      const token = localStorage.getItem(key)
      if (id && token) {
        navigate(`/supply/estudio/${id}?token=${encodeURIComponent(token)}`)
        return
      }
    }
  } catch {}
  navigate('/supply/mi-supply')
}
