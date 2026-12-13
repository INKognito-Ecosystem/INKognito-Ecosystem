import { useEffect, useRef } from 'react'

const ENV_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim() || null
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

let turnstileScriptPromise = null

function cargarTurnstileScript() {
  if (typeof window === 'undefined') return Promise.resolve(null)
  if (window.turnstile) return Promise.resolve(window.turnstile)
  if (turnstileScriptPromise) return turnstileScriptPromise

  turnstileScriptPromise = new Promise((resolve) => {
    const existente = document.querySelector(`script[src^="${SCRIPT_SRC}"]`)
    if (existente) {
      const check = () => {
        if (window.turnstile) resolve(window.turnstile)
        else setTimeout(check, 80)
      }
      check()
      return
    }
    const script = document.createElement('script')
    script.src = SCRIPT_SRC
    script.async = true
    script.defer = true
    script.onload = () => resolve(window.turnstile || null)
    script.onerror = () => resolve(null)
    document.head.appendChild(script)
  })

  return turnstileScriptPromise
}

/**
 * Widget reutilizable de Cloudflare Turnstile para todo el ecosistema INKognito.
 *
 * - Si existe siteKey (desde /api/upload-config o VITE_TURNSTILE_SITE_KEY),
 *   renderiza el widget oficial de Cloudflare Turnstile.
 * - Si aún no hay siteKey configurada y se pasan captchaA/captchaB, muestra el
 *   respaldo matemático clásico para evitar caídas durante la transición.
 */
export default function TurnstileWidget({
  siteKey = null,
  onToken,
  resetKey = 0,
  theme = 'light',
  captchaA = null,
  captchaB = null,
  captchaRespuesta = '',
  onCaptchaRespuestaChange = null,
  labelClass = 'text-xs font-semibold text-gray-600 mb-1.5 block',
  inputClass = 'w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-500 transition-colors',
}) {
  const activeSiteKey = (siteKey || ENV_SITE_KEY || '').trim() || null
  const containerRef = useRef(null)
  const widgetIdRef = useRef(null)
  const onTokenRef = useRef(onToken)
  onTokenRef.current = onToken

  useEffect(() => {
    if (!activeSiteKey) return
    let cancelado = false

    cargarTurnstileScript().then((ts) => {
      if (cancelado || !ts || !containerRef.current) return
      if (widgetIdRef.current != null) {
        try { ts.remove(widgetIdRef.current) } catch {}
        widgetIdRef.current = null
      }
      widgetIdRef.current = ts.render(containerRef.current, {
        sitekey: activeSiteKey,
        theme,
        language: 'es',
        callback: (token) => onTokenRef.current?.(token || ''),
        'expired-callback': () => onTokenRef.current?.(''),
        'error-callback': () => onTokenRef.current?.(''),
      })
    })

    return () => {
      cancelado = true
      if (widgetIdRef.current != null && window.turnstile) {
        try { window.turnstile.remove(widgetIdRef.current) } catch {}
        widgetIdRef.current = null
      }
    }
  }, [activeSiteKey, theme])

  useEffect(() => {
    if (!activeSiteKey || !resetKey || widgetIdRef.current == null || !window.turnstile) return
    try {
      window.turnstile.reset(widgetIdRef.current)
      onTokenRef.current?.('')
    } catch {}
  }, [activeSiteKey, resetKey])

  if (activeSiteKey) {
    return (
      <div className="space-y-1.5">
        <div ref={containerRef} />
      </div>
    )
  }

  // Fallback temporal a sumita matemática mientras no se configuren las llaves
  if (captchaA != null && captchaB != null && onCaptchaRespuestaChange) {
    return (
      <div>
        <label className={labelClass}>
          Verificación — ¿cuánto es {captchaA} + {captchaB}? *
        </label>
        <input
          type="number"
          inputMode="numeric"
          required
          className={inputClass}
          value={captchaRespuesta}
          onChange={(e) => onCaptchaRespuestaChange(e.target.value)}
          placeholder="Escribe el resultado"
        />
      </div>
    )
  }

  return null
}

/**
 * Helper para saber si Turnstile está activo en el cliente.
 */
export function tieneTurnstileKey(siteKey) {
  return Boolean((siteKey || ENV_SITE_KEY || '').trim())
}
