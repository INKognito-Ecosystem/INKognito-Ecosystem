import { useEffect, useState } from 'react'
import { CheckCircle2, ExternalLink, KeyRound, LoaderCircle, MessageCircle, PackageCheck, Unlink } from 'lucide-react'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

/**
 * Asistente guiado de 3 pasos para que cualquier tienda de Store, Suple o Supply
 * conecte opcionalmente su propia cuenta de MiPaquete.com y genere guías PDF
 * nacionales (Servientrega, Envía, Coordinadora, TCC) en contraentrega o prepago.
 */
export default function MiPaqueteConectorCard({ token, onStatusChange }) {
  const [conectado, setConectado] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [apiKey, setApiKey] = useState('')
  const [env, setEnv] = useState('prod')
  const [guardando, setGuardando] = useState(false)
  const [desconectando, setDesconectando] = useState(false)
  const [error, setError] = useState(null)
  const [exito, setExito] = useState(null)

  useEffect(() => {
    if (!token) { setCargando(false); return }
    fetch(`${PANEL_URL}/api/envios-nacionales/config?token=${encodeURIComponent(token)}`)
      .then((r) => r.ok ? r.json() : {})
      .then((d) => {
        setConectado(Boolean(d.mipaquete_conectado))
        if (d.mipaquete_env) setEnv(d.mipaquete_env)
      })
      .catch(() => {})
      .finally(() => setCargando(false))
  }, [token])

  const conectar = async (e) => {
    e.preventDefault()
    if (!apiKey.trim()) return
    setError(null)
    setExito(null)
    setGuardando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/envios-nacionales/mipaquete-conectar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, api_key: apiKey.trim(), env }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No pudimos conectar con MiPaquete.')
      setConectado(true)
      setApiKey('')
      setExito('¡Listo! Tu cuenta de MiPaquete quedó conectada. Ya puedes cotizar y generar guías PDF desde "Mis envíos".')
      onStatusChange?.(true)
    } catch (err) {
      setError(err.message || 'No pudimos validar tu API Key.')
    } finally {
      setGuardando(false)
    }
  }

  const desconectar = async () => {
    setError(null)
    setExito(null)
    setDesconectando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/envios-nacionales/mipaquete-desconectar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
      if (!res.ok) throw new Error()
      setConectado(false)
      onStatusChange?.(false)
    } catch {
      setError('No pudimos desconectar en este momento.')
    } finally {
      setDesconectando(false)
    }
  }

  if (cargando) {
    return <p className="text-xs text-zinc-400 text-center py-6">Verificando estado...</p>
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PackageCheck size={18} className="text-zinc-900 shrink-0" />
            <h3 className="text-sm font-black text-zinc-900">Envíos nacionales automáticos</h3>
          </div>
          {conectado && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase">
              <CheckCircle2 size={11} /> Conectado
            </span>
          )}
        </div>
        <p className="text-xs text-zinc-600 leading-relaxed">
          Conecta tu propia cuenta gratis de <strong>MiPaquete.com</strong> para cotizar y generar guías PDF de <strong>Servientrega, Envía, Coordinadora y TCC</strong> sin salir de INKognito (contraentrega o prepago desde tu saldo si das envío gratis).
        </p>
        <p className="text-[11px] text-zinc-500">
          <em>Es 100% opcional:</em> sin conectarlo igual puedes registrar el número de guía manual en <strong>Mis envíos</strong> y enviar rastreo automático por WhatsApp.
        </p>
      </div>

      {conectado ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
          <div className="flex items-start gap-2 text-emerald-900 text-xs">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-black">Tu cuenta de MiPaquete está activa</p>
              <p className="text-emerald-800/80 mt-0.5">
                Entra a <strong>Mis envíos</strong> en cualquier pedido fuera de Urabá y verás el botón para cotizar y generar guías PDF al instante.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={desconectar}
            disabled={desconectando}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-600 text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            <Unlink size={13} />
            {desconectando ? 'Desconectando...' : 'Desconectar cuenta'}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Paso 1 */}
          <div className="rounded-xl border border-zinc-200 bg-white p-3.5 space-y-2">
            <p className="text-xs font-black text-zinc-900">Paso 1 · Crea tu cuenta gratis (2 minutos)</p>
            <p className="text-[11px] text-zinc-500 leading-relaxed">
              Sin contratos ni mensualidades. Solo pagas las guías prepagas que generes (o usas pago contraentrega).
            </p>
            <a
              href="https://app-v2.mipaquete.com/registro"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-black text-white text-xs font-bold transition-colors"
            >
              <span>Abrir registro en MiPaquete.com</span>
              <ExternalLink size={12} />
            </a>
          </div>

          {/* Paso 2 */}
          <div className="rounded-xl border border-zinc-200 bg-white p-3.5 space-y-1">
            <p className="text-xs font-black text-zinc-900">Paso 2 · Copia tu API Key</p>
            <p className="text-[11px] text-zinc-600 leading-relaxed">
              Dentro de tu cuenta de MiPaquete, entra al menú <strong>Perfil → Integraciones → API Key</strong> y toca <strong>Copiar</strong>.
            </p>
          </div>

          {/* Paso 3 */}
          <form onSubmit={conectar} className="rounded-xl border border-zinc-200 bg-white p-3.5 space-y-3">
            <p className="text-xs font-black text-zinc-900 flex items-center gap-1.5">
              <KeyRound size={13} className="text-zinc-500" />
              Paso 3 · Pega tu API Key aquí
            </p>
            <input
              type="password"
              required
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Pega aquí tu API Key de MiPaquete..."
              className="w-full bg-zinc-50 border border-zinc-300 rounded-lg px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-600"
            />
            {error && <p className="text-xs text-red-600 font-semibold">{error}</p>}
            {exito && <p className="text-xs text-emerald-700 font-semibold">{exito}</p>}
            <button
              type="submit"
              disabled={guardando || !apiKey.trim()}
              className="w-full py-2.5 rounded-lg bg-zinc-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider disabled:opacity-50 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {guardando ? <LoaderCircle size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
              <span>{guardando ? 'Verificando con MiPaquete...' : 'Probar y conectar'}</span>
            </button>
          </form>
        </div>
      )}

      {/* Apoyo asistido por WhatsApp */}
      <a
        href={`https://wa.me/573019194732?text=${encodeURIComponent('Hola, necesito ayuda para conectar mi cuenta de MiPaquete en mi tienda de INKognito.')}`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-800 text-xs font-bold transition-colors"
      >
        <MessageCircle size={14} />
        <span>¿Necesitas ayuda? Te lo conectamos por WhatsApp</span>
      </a>
    </div>
  )
}
