import { useEffect, useRef, useState } from 'react'
import { Camera, RotateCcw, Check, X, SwitchCamera, LoaderCircle } from 'lucide-react'

// Cámara web integrada (getUserMedia): toma la foto directo en memoria sin
// guardarla en la galería del entrenador. Permite confirmar o repetir antes de subir.
export default function CamaraProgresoModal({ open, onClose, onConfirmFile, subiendo = false }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)

  const [facingMode, setFacingMode] = useState('environment')
  const [previewUrl, setPreviewUrl] = useState(null)
  const [capturedBlob, setCapturedBlob] = useState(null)
  const [errorCam, setErrorCam] = useState(null)
  const [iniciando, setIniciando] = useState(false)

  const detenerStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }

  const iniciarCamara = async (modo = facingMode) => {
    detenerStream()
    setErrorCam(null)
    setIniciando(true)
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Tu navegador no permite abrir la cámara directa. Usa "Subir de galería".')
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: modo }, width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
    } catch (e) {
      setErrorCam(e?.name === 'NotAllowedError'
        ? 'Permiso de cámara denegado. Habilítalo en tu navegador o usa "Subir de galería".'
        : (e.message || 'No pudimos acceder a la cámara.'))
    } finally {
      setIniciando(false)
    }
  }

  useEffect(() => {
    if (!open) {
      detenerStream()
      if (previewUrl) URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
      setCapturedBlob(null)
      setErrorCam(null)
      return
    }
    iniciarCamara(facingMode)
    return () => detenerStream()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, facingMode])

  if (!open) return null

  const capturar = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || !video.videoWidth) return
    const maxDim = 1280
    const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight))
    canvas.width = Math.round(video.videoWidth * scale)
    canvas.height = Math.round(video.videoHeight * scale)
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob((blob) => {
      if (!blob) return
      detenerStream()
      const url = URL.createObjectURL(blob)
      setCapturedBlob(blob)
      setPreviewUrl(url)
    }, 'image/jpeg', 0.86)
  }

  const repetir = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(null)
    setCapturedBlob(null)
    iniciarCamara(facingMode)
  }

  const confirmar = async () => {
    if (!capturedBlob) return
    const file = new File([capturedBlob], `progreso-${Date.now()}.jpg`, { type: 'image/jpeg' })
    await onConfirmFile(file)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[95] bg-black/95 text-white flex flex-col">
      {/* Barra superior */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div>
          <p className="text-xs font-black">Evidencia fotográfica</p>
          <p className="text-[10.5px] text-zinc-400">No se guarda en tu celular · sube directo a la ficha</p>
        </div>
        <button type="button" onClick={onClose} className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer">
          <X size={18} />
        </button>
      </div>

      {/* Visor */}
      <div className="flex-1 flex items-center justify-center p-4 overflow-hidden relative">
        {errorCam ? (
          <div className="max-w-sm text-center space-y-3 bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            <p className="text-xs text-red-300 font-semibold leading-relaxed">{errorCam}</p>
            <button type="button" onClick={onClose} className="px-5 py-2 rounded-full bg-white text-zinc-950 text-xs font-bold cursor-pointer">
              Cerrar
            </button>
          </div>
        ) : previewUrl ? (
          <img src={previewUrl} alt="Vista previa" className="max-h-[70vh] max-w-full rounded-2xl object-contain border border-white/15" />
        ) : (
          <div className="relative w-full max-w-md aspect-[3/4] max-h-[70vh] bg-zinc-900 rounded-2xl overflow-hidden border border-white/15 flex items-center justify-center">
            {iniciando && <LoaderCircle size={28} className="animate-spin text-zinc-400 absolute" />}
            <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
          </div>
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Controles inferiores */}
      {!errorCam && (
        <div className="px-4 py-5 border-t border-white/10 flex items-center justify-center gap-3">
          {previewUrl ? (
            <>
              <button
                type="button"
                disabled={subiendo}
                onClick={repetir}
                className="flex-1 max-w-[160px] py-3 rounded-full border border-white/30 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RotateCcw size={15} /> Repetir foto
              </button>
              <button
                type="button"
                disabled={subiendo}
                onClick={confirmar}
                className="flex-1 max-w-[190px] py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {subiendo ? <LoaderCircle size={15} className="animate-spin" /> : <Check size={16} />}
                {subiendo ? 'Subiendo...' : 'Aceptar y subir'}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))}
                aria-label="Cambiar cámara"
                className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <SwitchCamera size={18} />
              </button>
              <button
                type="button"
                disabled={iniciando}
                onClick={capturar}
                className="px-7 py-3.5 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Camera size={16} /> Tomar foto
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
