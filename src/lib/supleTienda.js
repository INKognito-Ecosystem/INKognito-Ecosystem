const EDIT_TOKEN_KEY_PREFIX = 'suple_edit_token_'

export function irAMiSuple(navigate) {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key || !key.startsWith(EDIT_TOKEN_KEY_PREFIX)) continue
      const id = key.slice(EDIT_TOKEN_KEY_PREFIX.length)
      const token = localStorage.getItem(key)
      if (id && token) {
        navigate(`/suplementos/estudio/${id}?token=${encodeURIComponent(token)}`)
        return
      }
    }
  } catch {}
  navigate('/suplementos/mi-catalogo')
}
