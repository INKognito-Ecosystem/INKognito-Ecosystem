// Helpers de sesión y constantes para INKognito Gym System (SaaS de gimnasios)

const GYM_TOKEN_KEY = 'inkognito_gym_token'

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
    limite: 'Hasta 80 alumnos activos',
    destacado: false,
    items: [
      'Control de entradas con QR y cédula',
      'Registro de alumnos y planes ilimitados',
      'Control antropométrico con cálculo de IMC',
      'Caja diaria y pagos en efectivo / Nequi',
      'Carnet digital QR para cada alumno',
    ],
  },
  {
    id: 'pro',
    nombre: 'Plan Pro',
    precio: 99000,
    limite: 'Alumnos ilimitados',
    destacado: true,
    items: [
      'Todo lo del Plan Inicial sin límite de alumnos',
      'Cobro de mensualidades online (Mercado Pago Split)',
      'Tarifa por transacción online: $2.000 COP',
      'Alertas de vencimientos y alumnos inactivos',
      'Soporte prioritario y acompañamiento en Urabá',
    ],
  },
]
