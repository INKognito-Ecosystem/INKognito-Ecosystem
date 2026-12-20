import { useEffect, useRef, useState } from 'react'
import { LoaderCircle } from 'lucide-react'

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '1028291156683-vnu6v9nudl4p1ire6bup1amuqjgl8f10.apps.googleusercontent.com'

const PANEL_URL =
  import.meta.env.VITE_PANEL_URL || 'https://panel.inkognito-ecosystem.com'

let gsiScriptPromise = null

function loadGsiScript() {
  if (typeof window === 'undefined') return Promise.resolve(false)
  if (window.google?.accounts?.id) return Promise.resolve(true)
  if (gsiScriptPromise) return gsiScriptPromise
  gsiScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]')
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true })
      existing.addEventListener('error', () => resolve(false), { once: true })
      return
    }
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.defer = true
    s.onload = () => resolve(true)
    s.onerror = () => resolve(false)
    document.head.appendChild(s)
  })
  return gsiScriptPromise
}

export default function GoogleLoginButton({
  rolEsperado = null,
  onSuccess,
  onError,
  theme = 'outline',
  text = 'continue_with',
  width = 300,
  className = '',
}) {
  const btnHostRef = useRef(null)
  const onSuccessRef = useRef(onSuccess)
  const onErrorRef = useRef(onError)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  onSuccessRef.current = onSuccess
  onErrorRef.current = onError

  useEffect(() => {
    let active = true
    loadGsiScript().then((ok) => {
      if (!active || !ok || !btnHostRef.current || !window.google?.accounts?.id) return
      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (response) => {
            if (!response?.credential) return
            setLoading(true)
            setError(null)
            try {
              const res = await fetch(`${PANEL_URL}/api/auth/google`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  credential: response.credential,
                  rol_esperado: rolEsperado || undefined,
                }),
              })
              const data = await res.json().catch(() => ({}))
              if (!res.ok) {
                throw new Error(data.error || 'No se pudo iniciar sesión con Google.')
              }
              onSuccessRef.current?.(data, response.credential)
            } catch (err) {
              const msg = err?.message || 'Error al validar tu cuenta de Google.'
              setError(msg)
              onErrorRef.current?.(msg)
            } finally {
              if (active) setLoading(false)
            }
          },
        })
        btnHostRef.current.innerHTML = ''
        window.google.accounts.id.renderButton(btnHostRef.current, {
          type: 'standard',
          theme,
          size: 'large',
          shape: 'pill',
          text,
          locale: 'es',
          width: Math.min(width, Math.max(240, btnHostRef.current.parentElement?.clientWidth || width)),
        })
      } catch (e) {
        console.warn('[GoogleLoginButton]', e)
      }
    })
    return () => {
      active = false
    }
  }, [rolEsperado, theme, text, width])

  return (
    <div className={`flex flex-col items-center w-full ${className}`}>
      {loading ? (
        <div className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full border border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-700">
          <LoaderCircle size={15} className="animate-spin text-zinc-600" />
          <span>Verificando tu cuenta de Google...</span>
        </div>
      ) : (
        <div ref={btnHostRef} className="flex justify-center w-full min-h-[42px]" />
      )}
      {error && (
        <p className="mt-2 text-[11px] font-medium text-red-600 text-center max-w-xs">{error}</p>
      )}
    </div>
  )
}
