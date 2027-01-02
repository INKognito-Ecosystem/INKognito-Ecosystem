// Helpers de sesión y constantes para INKognito Gym System (SaaS de gimnasios)

const GYM_TOKEN_KEY = 'inkognito_gym_token'
const GYM_COACH_TOKEN_KEY = 'inkognito_gym_coach_token'

export function guardarSesionGym(token) {
  if (!token) return
  try { localStorage.setItem(GYM_TOKEN_KEY, token) } catch {}
}

export function leerTokenGym() {
  try { return localStorage.getItem(GYM_TOKEN_KEY) || null } catch { return null }
}

export function limpiarSesionGym() {
  try { localStorage.removeItem(GYM_TOKEN_KEY) } catch {}
}

export function guardarSesionCoach(token) {
  if (!token) return
  try { localStorage.setItem(GYM_COACH_TOKEN_KEY, token) } catch {}
}

export function leerTokenCoach() {
  try { return localStorage.getItem(GYM_COACH_TOKEN_KEY) || null } catch { return null }
}

export function limpiarSesionCoach() {
  try { localStorage.removeItem(GYM_COACH_TOKEN_KEY) } catch {}
}

export function irAMiGimnasio(navigate) {
  const tok = leerTokenGym()
  if (tok) {
    navigate(`/gym/panel?token=${encodeURIComponent(tok)}`)
    return
  }
  navigate('/gym/mi-gimnasio')
}

export const OBJETIVOS_GYM = [
  { value: 'ganar_masa', label: 'Ganar masa muscular' },
  { value: 'definicion', label: 'Definición / bajar grasa' },
  { value: 'recomposicion', label: 'Recomposición corporal' },
  { value: 'salud', label: 'Salud y acondicionamiento' },
]

export const METODOS_PAGO_GYM = [
  { value: 'efectivo', label: 'Efectivo (recepción)' },
  { value: 'nequi', label: 'Nequi / Daviplata' },
  { value: 'transferencia', label: 'Transferencia bancaria' },
]

export const PLANES_SAAS_GYM = [
  {
    id: 'inicial',
    nombre: 'Plan Inicial',
    precio: 59000,
    subtitulo: 'Control esencial sin papel',
    limite: 'Hasta 80 alumnos activos · 14 días gratis',
    destacado: false,
    items: [
      'Control de entradas QR + pantalla en vivo + alerta roja',
      'Perfil público completo (logo, fachada y 3 fotos internas)',
      'Caja diaria y cobros online con Mercado Pago (24/7)',
      'Tienda conectada en INKognito Suple en 1 clic',
      'Antropometría numérica (peso, IMC, % grasa y perímetros)',
    ],
  },
  {
    id: 'pro',
    nombre: 'Plan Pro',
    precio: 99000,
    subtitulo: 'Retención, evolución visual y reportes',
    limite: 'Alumnos ilimitados · 14 días gratis',
    destacado: true,
    items: [
      'Todo lo del Plan Inicial sin límite de alumnos',
      'Antropometría visual: cámara web, fotos de progreso y comparador Inicial vs. Actual',
      'Recuperación de alumnos por vencer (5 días), vencidos e inactivos (+7 días) por WhatsApp en 1 clic',
      'Desglose de caja por método de pago + exportación a Excel (CSV)',
      'Posición destacada en el directorio + soporte prioritario',
    ],
  },
]
