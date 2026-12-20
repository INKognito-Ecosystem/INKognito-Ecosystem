import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Flag, X, CheckCircle2, ShieldAlert } from 'lucide-react'
import SelectLimpio from './SelectLimpio'

const PANEL_URL =
  import.meta.env.VITE_PANEL_URL || 'https://panel.inkognito-ecosystem.com'

const MOTIVOS = [
  { value: 'violencia_odio', label: 'Violencia, amenazas o discurso de odio' },
  { value: 'contenido_explicito', label: 'Contenido sexual explícito o inapropiado' },
  { value: 'menores', label: 'Posible vulneración de menores de edad' },
  { value: 'suplantacion_robo', label: 'Suplantación o fotos/portafolio robado' },
  { value: 'fraude_estafa', label: 'Posible fraude, estafa o producto ilegal' },
  { value: 'mal_trato', label: 'Acoso, insultos o mal trato' },
]

export default function ReportarContenidoButton({
  tipoEntidad,
  entidadId,
  entidadNombre = '',
  className = '',
  label = 'Reportar',
}) {
  const [abierto, setAbierto] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [detalle, setDetalle] = useState('')
  const [contacto, setContacto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState(null)

  const cerrar = () => {
    setAbierto(false)
    setTimeout(() => {
      setMotivo('')
      setDetalle('')
      setContacto('')
      setEnviado(false)
      setError(null)
    }, 200)
  }

  const enviar = async (e) => {
    e.preventDefault()
    if (!motivo) {
      setError('Selecciona el motivo del reporte.')
      return
    }
    setEnviando(true)
    setError(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/reportes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo_entidad: tipoEntidad,
          entidad_id: String(entidadId),
          entidad_nombre: entidadNombre,
          motivo,
          detalle: detalle.trim(),
          reportado_por: contacto.trim() || undefined,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'No se pudo enviar el reporte.')
      setEnviado(true)
    } catch (err) {
      setError(err?.message || 'Error al enviar el reporte.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400 hover:text-red-600 transition-colors cursor-pointer ${className}`}
      >
        <Flag size={12} />
        <span>{label}</span>
      </button>

      {abierto &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[210] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            onClick={cerrar}
          >
            <div
              className="w-full max-w-md rounded-2xl bg-white border border-zinc-200 shadow-2xl overflow-hidden text-zinc-900"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100">
                <div className="flex items-center gap-2">
                  <ShieldAlert size={17} className="text-red-600" />
                  <h3 className="text-sm font-black text-zinc-900">Reportar contenido o perfil</h3>
                </div>
                <button
                  type="button"
                  onClick={cerrar}
                  className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                  aria-label="Cerrar"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-5">
                {enviado ? (
                  <div className="text-center py-4">
                    <CheckCircle2 size={40} className="mx-auto mb-3 text-emerald-600" />
                    <p className="text-base font-black text-zinc-900">Reporte recibido</p>
                    <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
                      Gracias por ayudarnos a mantener INKognito seguro. Nuestro equipo revisará el caso conforme a nuestras Normas de Comunidad.
                    </p>
                    <button
                      type="button"
                      onClick={cerrar}
                      className="mt-5 px-5 py-2 rounded-full bg-zinc-900 text-white text-xs font-bold cursor-pointer"
                    >
                      Entendido
                    </button>
                  </div>
                ) : (
                  <form onSubmit={enviar} className="space-y-3.5">
                    {entidadNombre && (
                      <p className="text-xs text-zinc-500">
                        Reportando: <strong className="text-zinc-800">{entidadNombre}</strong>
                      </p>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-zinc-600 mb-1.5">
                        Motivo *
                      </label>
                      <SelectLimpio
                        value={motivo}
                        onChange={setMotivo}
                        options={MOTIVOS}
                        placeholder="Selecciona un motivo..."
                        className="w-full bg-zinc-50 border border-zinc-300 rounded-lg px-3.5 py-2.5 text-sm text-zinc-900"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-600 mb-1.5">
                        Cuéntanos brevemente qué ocurrió (opcional)
                      </label>
                      <textarea
                        rows={3}
                        value={detalle}
                        onChange={(e) => setDetalle(e.target.value)}
                        placeholder="Describe el problema para acelerar la revisión..."
                        className="w-full bg-zinc-50 border border-zinc-300 rounded-lg px-3.5 py-2 text-xs text-zinc-900 focus:outline-none focus:border-zinc-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-600 mb-1.5">
                        Tu correo o WhatsApp (opcional, por si requerimos evidencia)
                      </label>
                      <input
                        type="text"
                        value={contacto}
                        onChange={(e) => setContacto(e.target.value)}
                        placeholder="Opcional"
                        className="w-full bg-zinc-50 border border-zinc-300 rounded-lg px-3.5 py-2 text-xs text-zinc-900 focus:outline-none focus:border-zinc-500"
                      />
                    </div>

                    {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={cerrar}
                        className="px-4 py-2 rounded-full border border-zinc-200 text-xs font-bold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={enviando}
                        className="px-5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-black disabled:opacity-60 cursor-pointer"
                      >
                        {enviando ? 'Enviando...' : 'Enviar reporte'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}
