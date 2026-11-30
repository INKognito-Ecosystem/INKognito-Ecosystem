import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import {
  FileText, Upload, Trash2, Download, ExternalLink, LoaderCircle, CheckCircle2, X,
} from 'lucide-react'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#B3202F'
const MAX_PDF_MB = 15

const CATEGORIAS_PDF = [
  'Guía',
  'Plantillas / Stencil',
  'Ejercicios',
  'Cuidados',
  'Bioseguridad',
  'Otro',
]

function formatearTamano(kb) {
  if (!kb) return ''
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`
  return `${kb} KB`
}

export default function MisRecursosPdfSection({ token, cloud_name: cloudProp, upload_preset: presetProp }) {
  const [items, setItems] = useState([])
  const [cargando, setCargando] = useState(true)

  const [titulo, setTitulo] = useState('')
  const [categoria, setCategoria] = useState('Guía')
  const [descripcion, setDescripcion] = useState('')
  const [archivoUrl, setArchivoUrl] = useState(null)
  const [archivoNombre, setArchivoNombre] = useState('')
  const [tamanoKb, setTamanoKb] = useState(null)

  const [subiendoPdf, setSubiendoPdf] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(null)
  const [exito, setExito] = useState(null)
  const fileRef = useRef(null)

  useEffect(() => {
    if (!token) return
    let cancelado = false
    setCargando(true)
    fetch(`${PANEL_URL}/api/recursos-por-token?token=${encodeURIComponent(token)}`)
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (!cancelado) setItems(Array.isArray(data.items) ? data.items : [])
      })
      .catch(() => {
        if (!cancelado) setItems([])
      })
      .finally(() => {
        if (!cancelado) setCargando(false)
      })
    return () => { cancelado = true }
  }, [token])

  const subirPdf = async (file) => {
    if (!file) return
    setError(null)
    setExito(null)

    const esPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
    if (!esPdf) {
      setError('Solo se permiten archivos en formato PDF.')
      return
    }
    if (file.size > MAX_PDF_MB * 1024 * 1024) {
      setError(`El archivo supera el máximo de ${MAX_PDF_MB} MB.`)
      return
    }

    setSubiendoPdf(true)
    try {
      let cloudName = cloudProp
      let uploadPreset = presetProp
      if (!cloudName || !uploadPreset) {
        const cfgRes = await fetch(`${PANEL_URL}/api/upload-config`)
        if (!cfgRes.ok) throw new Error('No se pudo preparar la subida del PDF.')
        const cfg = await cfgRes.json()
        cloudName = cfg.cloud_name
        uploadPreset = cfg.upload_preset
      }
      if (!cloudName || !uploadPreset) throw new Error('Falta configuración de subida en el panel.')

      const intentarSubida = async (resourceType) => {
        const fd = new FormData()
        fd.append('file', file)
        fd.append('upload_preset', uploadPreset)
        const r = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, {
          method: 'POST',
          body: fd,
        })
        const data = await r.json().catch(() => ({}))
        return { ok: r.ok && !!data.secure_url, data }
      }

      let up = await intentarSubida('raw')
      if (!up.ok) up = await intentarSubida('auto')
      if (!up.ok) throw new Error(up.data?.error?.message || 'No pudimos subir el PDF en este momento.')

      setArchivoUrl(up.data.secure_url)
      setArchivoNombre(file.name)
      setTamanoKb(Math.max(1, Math.round(file.size / 1024)))
      if (!titulo.trim()) {
        setTitulo(file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').slice(0, 100))
      }
    } catch (err) {
      setError(err.message || 'Error subiendo el PDF.')
    } finally {
      setSubiendoPdf(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const publicarRecurso = async (e) => {
    e.preventDefault()
    setError(null)
    setExito(null)
    if (!archivoUrl) {
      setError('Primero selecciona un archivo PDF.')
      return
    }
    if (titulo.trim().length < 3) {
      setError('Escribe un título de al menos 3 caracteres.')
      return
    }

    setGuardando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/recursos-por-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          titulo: titulo.trim(),
          categoria,
          descripcion: descripcion.trim() || null,
          archivo_url: archivoUrl,
          archivo_nombre: archivoNombre || null,
          tamano_kb: tamanoKb,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'No pudimos guardar el recurso.')

      setItems((prev) => [data, ...prev])
      setTitulo('')
      setDescripcion('')
      setCategoria('Guía')
      setArchivoUrl(null)
      setArchivoNombre('')
      setTamanoKb(null)
      setExito('Tu PDF ya está publicado en la biblioteca gratuita de Supply.')
    } catch (err) {
      setError(err.message || 'No pudimos publicar el recurso.')
    } finally {
      setGuardando(false)
    }
  }

  const eliminarRecurso = async (id) => {
    if (!token) return
    try {
      const res = await fetch(`${PANEL_URL}/api/recursos-por-token/${id}?token=${encodeURIComponent(token)}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setItems((prev) => prev.filter((it) => it.id !== id))
      }
    } catch {}
  }

  const totalDescargas = items.reduce((acc, it) => acc + (Number(it.descargas) || 0), 0)

  return (
    <div className="space-y-5">
      {/* Intro + resumen de descargas */}
      <div className="-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-black uppercase tracking-wider text-gray-900">
              Recursos gratuitos (PDF)
            </h2>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              Comparte guías, hojas de práctica, stencils o cuidados en PDF. Se publican automáticamente en{' '}
              <Link to="/supply/aprende/recursos" className="font-semibold text-gray-800 underline underline-offset-2">
                Recursos de Supply
              </Link>{' '}
              con enlace directo a tu perfil.
            </p>
          </div>
          {items.length > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-gray-800 text-xs font-bold flex-shrink-0">
              <Download size={13} className="text-emerald-600" />
              <span>{totalDescargas} {totalDescargas === 1 ? 'descarga total' : 'descargas totales'}</span>
            </div>
          )}
        </div>

        {/* Formulario para subir PDF */}
        <form onSubmit={publicarRecurso} className="mt-4 pt-4 border-t border-gray-100 space-y-3.5">
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => subirPdf(e.target.files?.[0])}
            />
            {archivoUrl ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText size={16} className="text-emerald-700 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-900 truncate">{archivoNombre || 'Archivo PDF cargado'}</p>
                    {tamanoKb && <p className="text-[10px] text-emerald-700">{formatearTamano(tamanoKb)} · Listo para publicar</p>}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => { setArchivoUrl(null); setArchivoNombre(''); setTamanoKb(null) }}
                  aria-label="Quitar PDF"
                  className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={subiendoPdf}
                onClick={() => fileRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl border-2 border-dashed border-gray-300 hover:border-gray-500 bg-white text-xs font-bold text-gray-700 transition-colors cursor-pointer disabled:opacity-50"
              >
                {subiendoPdf ? (
                  <><LoaderCircle size={15} className="animate-spin" /> Subiendo PDF...</>
                ) : (
                  <><Upload size={15} /> Seleccionar archivo PDF (máx. {MAX_PDF_MB} MB)</>
                )}
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                Título del recurso
              </label>
              <input
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                maxLength={120}
                placeholder="Ej. Guía práctica de sombreado en black & grey"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-gray-700"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                Categoría
              </label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-gray-700"
              >
                {CATEGORIAS_PDF.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
              Descripción breve <span className="font-normal lowercase text-gray-400">(opcional)</span>
            </label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={2}
              maxLength={260}
              placeholder="Cuenta en 1 o 2 líneas qué aprenderán o encontrarán dentro de este PDF..."
              className="w-full px-3.5 py-2 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-gray-700 resize-none"
            />
          </div>

          {error && <p className="text-xs font-semibold text-[#B3202F]">{error}</p>}
          {exito && (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-800">
              <span className="flex items-center gap-1.5 font-semibold">
                <CheckCircle2 size={14} className="flex-shrink-0" />
                {exito}
              </span>
              <Link to="/supply/aprende/recursos" className="font-bold underline underline-offset-2 whitespace-nowrap">
                Ver en Supply
              </Link>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={guardando || subiendoPdf || !archivoUrl || titulo.trim().length < 3}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-white text-xs font-black uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: ACCENT }}
            >
              {guardando ? <LoaderCircle size={14} className="animate-spin" /> : <Upload size={14} />}
              {guardando ? 'Publicando...' : 'Publicar PDF gratis'}
            </button>
          </div>
        </form>
      </div>

      {/* Lista de PDFs publicados por este perfil con su contador de descargas */}
      <div className="-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6">
        <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-3">
          Tus PDFs publicados ({items.length})
        </h3>
        {cargando ? (
          <div className="py-6 flex items-center justify-center gap-2 text-xs text-gray-400">
            <LoaderCircle size={14} className="animate-spin" /> Cargando tus recursos...
          </div>
        ) : items.length === 0 ? (
          <p className="text-xs text-gray-400 py-3">
            Aún no has compartido ningún PDF gratuito. Sube tu primero arriba para aparecer en la biblioteca de Supply.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {items.map((it) => (
              <div key={it.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-xl bg-gray-100 border border-gray-200 flex flex-col items-center justify-center flex-shrink-0 text-gray-600 mt-0.5">
                    <FileText size={14} />
                    <span className="text-[7px] font-black leading-none mt-0.5">PDF</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-bold text-gray-900 leading-snug">{it.titulo}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-gray-500">
                      <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 font-semibold text-[10px]">
                        {it.categoria}
                      </span>
                      {it.tamano_kb && <span>{formatearTamano(it.tamano_kb)}</span>}
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                        <Download size={11} />
                        {it.descargas || 0} {(it.descargas || 0) === 1 ? 'descarga' : 'descargas'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <a
                    href={it.archivo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Abrir ${it.titulo}`}
                    className="p-2 rounded-lg text-gray-400 hover:text-gray-800 hover:bg-gray-100 transition-colors"
                  >
                    <ExternalLink size={14} />
                  </a>
                  <button
                    type="button"
                    onClick={() => eliminarRecurso(it.id)}
                    aria-label={`Eliminar ${it.titulo}`}
                    className="p-2 rounded-lg text-gray-400 hover:text-[#B3202F] hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
