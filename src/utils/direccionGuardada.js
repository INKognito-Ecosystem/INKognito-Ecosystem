const KEY = 'inkognito-mi-direccion'

export function leerDireccionGuardada() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const datos = JSON.parse(raw)
    return datos && typeof datos === 'object' ? datos : null
  } catch {
    return null
  }
}

export function guardarDireccion(datos) {
  try {
    localStorage.setItem(KEY, JSON.stringify(datos))
  } catch {
    // localStorage puede fallar (ventana privada, storage bloqueado) — la
    // página sigue funcionando, el comprador solo no gana el atajo.
  }
}
