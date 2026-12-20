// Validador oficial de NIT colombiano (DIAN — Módulo 11 con pesos primos)
// Mismo algoritmo exacto que el backend (inkognito-panel/src/nitValidator.js).

const PESOS_DIAN = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71]

export function calcularDigitoVerificacionDIAN(baseDigits) {
  const clean = String(baseDigits || '').replace(/\D/g, '')
  if (clean.length < 5 || clean.length > 15) return null
  let suma = 0
  for (let i = 0; i < clean.length; i++) {
    const digito = Number(clean[clean.length - 1 - i])
    suma += digito * PESOS_DIAN[i]
  }
  const residuo = suma % 11
  return residuo > 1 ? 11 - residuo : residuo
}

export function validarNitColombia(raw) {
  const txt = String(raw || '').trim()
  if (!txt) return { valid: false, empty: true, reason: 'El NIT está vacío.' }

  let base = ''
  let dvStr = ''
  if (txt.includes('-')) {
    const partes = txt.split('-')
    if (partes.length !== 2) {
      return { valid: false, reason: 'Formato de NIT inválido. Escríbelo con guion y dígito de verificación (ej: 900.123.456-7).' }
    }
    base = partes[0].replace(/\D/g, '')
    dvStr = partes[1].replace(/\D/g, '')
  } else {
    const digits = txt.replace(/\D/g, '')
    if (digits.length < 7) {
      return { valid: false, reason: 'Incluye el NIT completo con su dígito de verificación (ej: 900.123.456-7).' }
    }
    base = digits.slice(0, -1)
    dvStr = digits.slice(-1)
  }

  if (base.length < 6 || base.length > 15 || dvStr.length !== 1) {
    return { valid: false, reason: 'El NIT debe tener entre 6 y 15 dígitos más 1 dígito de verificación (ej: 900.123.456-7).' }
  }
  if (/^(\d)\1+$/.test(base) || base === '123456789' || base === '987654321') {
    return { valid: false, reason: 'Ese NIT no parece real. Verifica el número en tu RUT.' }
  }

  const dvEsperado = calcularDigitoVerificacionDIAN(base)
  if (Number(dvStr) !== dvEsperado) {
    return {
      valid: false,
      reason: 'El dígito de verificación de este NIT no coincide con el cálculo oficial de la DIAN. Revisa tu RUT e incluye el dígito después del guion.',
    }
  }

  return { valid: true, base, dv: dvEsperado, formatted: `${base}-${dvEsperado}` }
}
