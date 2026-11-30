import { useState } from 'react'
import { Sparkles, Send, QrCode, Copy, Check, ExternalLink, LoaderCircle, CheckCircle2 } from 'lucide-react'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export default function CuidadosPostTatuajeCard({ token, tipo, autorId }) {
  const esEstudio = tipo === 'estudio'
  const [email, setEmail] = useState('')
  const [nombre, setNombre] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState(null)
  const [mostrarQr, setMostrarQr] = useState(false)
  const [copiado, setCopiado] = useState(false)

  const origin = typeof window !== 'undefined'
    ? window.location.origin
    : (import.meta.env.VITE_SITE_URL || 'https://inkognito-ecosystem.com')
  const rutaGuia = `/tattoo-artist-colombia/cuidados/${tipo}/${autorId}`
  const urlGuia = `${origin}${rutaGuia}`
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&format=svg&data=${encodeURIComponent(urlGuia)}`

  const enviar = async (e) => {
    e.preventDefault()
    setError(null)
    setEnviado(false)
    setEnviando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/cuidados-enviar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          cliente_email: email.trim(),
          cliente_nombre: nombre.trim() || null,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'No pudimos enviar el correo.')
      setEnviado(true)
      setEmail('')
      setNombre('')
    } catch (err) {
      setError(err.message || 'Error enviando cuidados.')
    } finally {
      setEnviando(false)
    }
  }

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(urlGuia)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {}
  }

  return (
    <div className="-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6 space-y-4">
      <div>
        <h2 className="text-sm font-black uppercase tracking-wider text-gray-900 flex items-center gap-2">
          <Sparkles size={15} className="text-emerald-600" />
          Cuidados post-tatuaje
        </h2>
        <p className="text-xs text-gray-500 mt-1 leading-relaxed">
          {esEstudio
            ? 'Envía desde recepción la guía paso a paso (Día 1 a Día 30) firmada con el nombre de tu estudio, o muestra el QR en caja al finalizar cada sesión.'
            : 'Envía a tu cliente la guía paso a paso (Día 1 a Día 30) firmada con tu perfil, o muéstrale tu QR en cabina al terminar la sesión.'}
        </p>
      </div>

      {/* Envío rápido por correo (Resend, sin depender de WhatsApp) */}
      <form onSubmit={enviar} className="space-y-2.5 pt-3 border-t border-gray-100">
        <div className="grid sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Nombre del cliente (opcional)"
            className="w-full px-3.5 py-2 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-gray-700"
          />
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Correo del cliente *"
            className="w-full px-3.5 py-2 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-gray-700"
          />
        </div>
        {error && <p className="text-xs font-semibold text-red-700">{error}</p>}
        {enviado && (
          <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 size={14} /> Guía de cuidados enviada al correo del cliente.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={enviando || !email.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-40"
          >
            {enviando ? <LoaderCircle size={13} className="animate-spin" /> : <Send size={13} />}
            {enviando ? 'Enviando...' : 'Enviar por correo'}
          </button>
          <button
            type="button"
            onClick={() => setMostrarQr((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:border-gray-500 transition-colors cursor-pointer"
          >
            <QrCode size={13} />
            {mostrarQr ? 'Ocultar QR' : 'QR de cabina'}
          </button>
          <button
            type="button"
            onClick={copiar}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-700 hover:border-gray-400 transition-colors cursor-pointer"
          >
            {copiado ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
            {copiado ? 'Copiado' : 'Copiar link'}
          </button>
          <a
            href={rutaGuia}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-900 ml-auto"
          >
            Ver guía <ExternalLink size={12} />
          </a>
        </div>
      </form>

      {mostrarQr && (
        <div className="rounded-2xl border border-gray-200 bg-white p-4 flex flex-col items-center text-center">
          <div className="bg-white p-2.5 rounded-xl border border-gray-200">
            <img src={qrSrc} alt="QR guía de cuidados" className="w-40 h-40 block" />
          </div>
          <p className="text-[11px] text-gray-500 mt-2">
            Tu cliente escanea este código y abre tu guía de cuidados al instante.
          </p>
        </div>
      )}
    </div>
  )
}
