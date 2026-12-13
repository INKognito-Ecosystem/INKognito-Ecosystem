import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { X, Upload, LoaderCircle, MessageSquareText, Sparkles, CheckCircle2, Trash2 } from 'lucide-react'
import TurnstileWidget, { tieneTurnstileKey } from '../common/TurnstileWidget'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

const PREFERENCIAS = [
  { id: 'chat', label: 'Chat en plataforma' },
  { id: 'videollamada', label: 'Videollamada' },
  { id: 'presencial', label: 'En el estudio' },
]

export default function ContarIdeaModal({ artista, onClose }) {
  const navigate = useNavigate()
  const [historia, setHistoria] = useState('')
  const [zonaCuerpo, setZonaCuerpo] = useState('')
  const [tamanoAprox, setTamanoAprox] = useState('')
  const [primerTatuaje, setPrimerTatuaje] = useState(false)
  const [preferenciaContacto, setPreferenciaContacto] = useState('chat')
  const [fotosUrls, setFotosUrls] = useState([])
  const [subiendoFoto, setSubiendoFoto] = useState(false)
  const [uploadConfig, setUploadConfig] = useState(null)

  const [clienteNombre, setClienteNombre] = useState('')
  const [clienteEmail, setClienteEmail] = useState('')
  const [clienteWhatsapp, setClienteWhatsapp] = useState('')

  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)

  useEffect(() => {
    fetch(`${PANEL_URL}/api/upload-config`)
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => { if (cfg?.cloud_name) setUploadConfig(cfg) })
      .catch(() => {})
  }, [])

  const subirFotoReferencia = async (e) => {
    const file = e.target.files?.[0]
    if (!file || fotosUrls.length >= 3) return
    if (!uploadConfig?.cloud_name || !uploadConfig?.upload_preset) {
      setError('No se pudo conectar con el servicio de imágenes. Puedes enviar tu idea sin fotos.')
      return
    }
    setError('')
    setSubiendoFoto(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('upload_preset', uploadConfig.upload_preset)
      fd.append('folder', 'inkognito/proyectos')
      const res = await fetch(`https://api.cloudinary.com/v1_1/${uploadConfig.cloud_name}/image/upload`, {
        method: 'POST',
        body: fd,
      })
      const data = await res.json()
      if (!res.ok || !data.secure_url) throw new Error('Error subiendo imagen')
      setFotosUrls((prev) => [...prev, data.secure_url].slice(0, 3))
    } catch {
      setError('No pudimos subir esa imagen. Intenta con otra más liviana.')
    } finally {
      setSubiendoFoto(false)
      e.target.value = ''
    }
  }

  const eliminarFoto = (idx) => {
    setFotosUrls((prev) => prev.filter((_, i) => i !== idx))
  }

  const enviar = async (e) => {
    e.preventDefault()
    setError('')
    if (historia.trim().length < 15) {
      setError('Cuéntale un poco más al artista sobre tu idea o su significado (mínimo 15 caracteres).')
      return
    }
    if (!clienteNombre.trim() || !clienteEmail.trim()) {
      setError('Por favor ingresa tu nombre y tu correo para enviarte el enlace privado del chat.')
      return
    }
    if (tieneTurnstileKey(uploadConfig?.turnstile_site_key) && !turnstileToken) {
      setError('Completa la verificación de seguridad antes de enviar.')
      return
    }
    setEnviando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-proyectos/crear`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artista_id: artista.id,
          cliente_nombre: clienteNombre.trim(),
          cliente_email: clienteEmail.trim(),
          cliente_whatsapp: clienteWhatsapp.trim() || null,
          historia: historia.trim(),
          zona_cuerpo: zonaCuerpo.trim() || null,
          tamano_aprox: tamanoAprox.trim() || null,
          primer_tatuaje: primerTatuaje,
          preferencia_contacto: preferenciaContacto,
          fotos_urls: fotosUrls,
          turnstile_token: turnstileToken || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.token_cliente) {
        setError(data.error || 'No pudimos enviar tu idea. Intenta de nuevo.')
        setTurnstileResetKey((k) => k + 1)
        setEnviando(false)
        return
      }
      try {
        localStorage.setItem(`kg_proyecto_artista_${artista.id}`, data.token_cliente)
      } catch {}
      onClose?.()
      navigate(`/proyecto/${data.token_cliente}`)
    } catch {
      setError('Error de conexión. Intenta nuevamente.')
      setEnviando(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-gray-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 bg-white/95 backdrop-blur-md border-b border-gray-100">
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
              Consulta previa sin costo inicial
            </p>
            <h3 className="text-base font-black text-gray-900 truncate">
              Cuéntale tu idea a {artista.nombre}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors cursor-pointer"
            aria-label="Cerrar"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={enviar} className="p-5 space-y-4">
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600 leading-relaxed">
            <Sparkles size={15} className="text-gray-800 flex-shrink-0 mt-0.5" />
            <p>
              No tienes que pagar nada todavía. Al enviar tu historia se abrirá un <strong className="text-gray-900">chat privado dentro de INKognito</strong> con {artista.nombre} para conversar, afinar la composición y acordar si hacen una valoración o una cita.
            </p>
          </div>

          {/* Historia */}
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1.5">
              ¿Qué historia, símbolo o significado quieres tatuarte? *
            </label>
            <textarea
              rows={4}
              required
              value={historia}
              onChange={(e) => setHistoria(e.target.value)}
              placeholder="Ej: Quiero una pieza que represente el proceso que viví con mi familia este año, me gusta el contraste en sombras y elementos botánicos..."
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-700"
            />
          </div>

          {/* Zona y tamaño */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1.5">
                Zona del cuerpo
              </label>
              <input
                type="text"
                value={zonaCuerpo}
                onChange={(e) => setZonaCuerpo(e.target.value)}
                placeholder="Ej: Antebrazo interno, espalda alta"
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-700"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1.5">
                Tamaño aproximado
              </label>
              <input
                type="text"
                value={tamanoAprox}
                onChange={(e) => setTamanoAprox(e.target.value)}
                placeholder="Ej: 15 cm o media manga"
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-700"
              />
            </div>
          </div>

          {/* Preferencia de conversación + primer tatuaje */}
          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1.5">
                ¿Cómo prefieres conversar con el artista?
              </label>
              <div className="grid grid-cols-3 gap-2">
                {PREFERENCIAS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPreferenciaContacto(p.id)}
                    className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      preferenciaContacto === p.id
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={primerTatuaje}
                onChange={(e) => setPrimerTatuaje(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
              />
              <span className="text-xs font-medium text-gray-700">
                Es mi primer tatuaje (ayuda al artista a guiarte mejor)
              </span>
            </label>
          </div>

          {/* Fotos de referencia (opcional, hasta 3) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-gray-700">
                Referencias visuales (opcional, máx. 3)
              </label>
              <span className="text-[11px] text-gray-400">{fotosUrls.length}/3</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {fotosUrls.map((url, idx) => (
                <div key={url} className="relative w-16 h-16 rounded-xl overflow-hidden border border-gray-200 bg-gray-100">
                  <img src={url} alt={`Referencia ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => eliminarFoto(idx)}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-black cursor-pointer"
                    aria-label="Quitar foto"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              ))}
              {fotosUrls.length < 3 && (
                <label className="w-16 h-16 rounded-xl border border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 flex flex-col items-center justify-center text-gray-500 cursor-pointer transition-colors">
                  {subiendoFoto ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <>
                      <Upload size={15} />
                      <span className="text-[10px] font-semibold mt-0.5">Subir</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={subirFotoReferencia}
                    disabled={subiendoFoto}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Datos de contacto */}
          <div className="pt-3 border-t border-gray-100 space-y-3">
            <p className="text-xs font-bold text-gray-900">
              Tus datos para recibir las respuestas
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">
                  Tu nombre *
                </label>
                <input
                  type="text"
                  required
                  value={clienteNombre}
                  onChange={(e) => setClienteNombre(e.target.value)}
                  placeholder="Nombre y apellido"
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-gray-700"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">
                  WhatsApp (opcional)
                </label>
                <input
                  type="tel"
                  value={clienteWhatsapp}
                  onChange={(e) => setClienteWhatsapp(e.target.value)}
                  placeholder="Ej: 3001234567"
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-gray-700"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1">
                Correo electrónico *
              </label>
              <input
                type="email"
                required
                value={clienteEmail}
                onChange={(e) => setClienteEmail(e.target.value)}
                placeholder="tucorreo@ejemplo.com"
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-gray-700"
              />
              <p className="text-[11px] text-gray-400 mt-1">
                Te enviaremos un enlace privado para retomar el chat cuando {artista.nombre} te responda.
              </p>
            </div>
          </div>

          <TurnstileWidget
            siteKey={uploadConfig?.turnstile_site_key}
            onToken={setTurnstileToken}
            resetKey={turnstileResetKey}
          />

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={enviando || subiendoFoto}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-sm transition-colors disabled:opacity-60 cursor-pointer"
          >
            {enviando ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Abriendo conversación...
              </>
            ) : (
              <>
                <MessageSquareText size={16} />
                Enviar mi idea y abrir chat privado
              </>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
            <CheckCircle2 size={12} className="text-emerald-600" />
            Sin compromiso ni pagos adelantados hasta que ambos acuerden.
          </p>
        </form>
      </div>
    </div>
  )
}
