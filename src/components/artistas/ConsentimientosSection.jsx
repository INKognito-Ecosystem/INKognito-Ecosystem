import { useEffect, useMemo, useState } from 'react'
import {
  FileSignature, QrCode, Copy, Check, ExternalLink, Search, LoaderCircle, RefreshCw, ShieldCheck,
} from 'lucide-react'
import QrLocalImg from './QrLocalImg'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

function formatearFecha(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString('es-CO', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    })
  } catch {
    return String(iso).slice(0, 16)
  }
}

export default function ConsentimientosSection({ token, tipo, autorId, children }) {
  const esEstudio = tipo === 'estudio'
  const [items, setItems] = useState([])
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [mostrarQr, setMostrarQr] = useState(false)
  const [copiado, setCopiado] = useState(false)

  const cargar = async () => {
    if (!token) return
    setCargando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/consentimientos-por-token?token=${encodeURIComponent(token)}`)
      if (res.ok) {
        const data = await res.json()
        setItems(Array.isArray(data.items) ? data.items : [])
      }
    } catch {}
    finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
  }, [token])

  const origin = typeof window !== 'undefined'
    ? window.location.origin
    : (import.meta.env.VITE_SITE_URL || 'https://inkognito-ecosystem.com')
  const rutaFirma = `/tattoo-artist-colombia/consentimiento/${tipo}/${autorId}`
  const urlFirma = `${origin}${rutaFirma}`
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&format=svg&data=${encodeURIComponent(urlFirma)}`

  const copiarLink = async () => {
    try {
      await navigator.clipboard.writeText(urlFirma)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {}
  }

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    if (!q) return items
    return items.filter((it) =>
      `${it.cliente_nombre || ''} ${it.cliente_documento || ''} ${it.zona_tatuaje || ''}`.toLowerCase().includes(q)
    )
  }, [items, busqueda])

  return (
    <div className="space-y-5">
      {/* 1. ENLACE Y QR DE CABINA (MARCA BLANCA) */}
      <div className="-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-gray-900 flex items-center gap-2">
              <FileSignature size={16} className="text-gray-800" />
              Consentimiento Informado Digital
            </h2>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              {esEstudio
                ? <>Control sanitario <strong>100% marca blanca de tu estudio</strong>. Aquí se archivan automáticamente los consentimientos firmados en recepción, los de tus artistas residentes (con respaldo histórico) y los de artistas invitados que elijan tu estudio.</>
                : <>Formato ejecutivo <strong>100% marca blanca con tu nombre y logo</strong> (sin logos externos). Tu cliente escanea el QR en cabina, firma en su celular y ambos reciben copia automática por correo lista para guardar en PDF.</>}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMostrarQr((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-gray-900 text-white text-xs font-bold hover:bg-gray-800 transition-colors cursor-pointer"
          >
            <QrCode size={14} />
            {mostrarQr ? 'Ocultar QR de cabina' : 'Mostrar QR de cabina'}
          </button>
          <button
            type="button"
            onClick={copiarLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:border-gray-500 transition-colors cursor-pointer"
          >
            {copiado ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
            {copiado ? 'Enlace copiado' : 'Copiar enlace'}
          </button>
          <a
            href={rutaFirma}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-700 hover:border-gray-400 transition-colors"
          >
            <ExternalLink size={13} />
            Abrir formulario
          </a>
        </div>

        {mostrarQr && (
          <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 flex flex-col items-center text-center">
            <div className="bg-white p-3 rounded-2xl border border-gray-200">
              <QrLocalImg value={urlFirma} size={240} alt="QR de consentimiento informado" className="w-48 h-48 block" />
            </div>
            <p className="text-xs font-bold text-gray-900 mt-3">
              QR permanente para tu cabina
            </p>
            <p className="text-[11px] text-gray-500 mt-0.5 max-w-xs">
              Puedes imprimir este código o mostrarlo en pantalla antes de cada sesión para que el cliente firme desde su teléfono.
            </p>
          </div>
        )}
      </div>

      {children}

      {/* 2. BÓVEDA PRIVADA DE CONSENTIMIENTOS FIRMADOS */}
      <div className="-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-gray-500">
              Tu archivo privado ({items.length})
            </h3>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              <ShieldCheck size={11} /> Solo visible para ti
            </span>
          </div>
          <button
            type="button"
            onClick={cargar}
            className="text-[11px] font-semibold text-gray-400 hover:text-gray-700 inline-flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw size={11} /> Actualizar
          </button>
        </div>

        {items.length > 0 && (
          <div className="relative mb-3">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre o documento..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-200 bg-white text-xs text-gray-900 focus:outline-none focus:border-gray-500"
            />
          </div>
        )}

        {cargando ? (
          <div className="py-6 flex items-center justify-center gap-2 text-xs text-gray-400">
            <LoaderCircle size={14} className="animate-spin" /> Cargando archivo...
          </div>
        ) : filtrados.length === 0 ? (
          <p className="text-xs text-gray-400 py-3">
            {items.length === 0
              ? 'Todavía no tienes consentimientos firmados. Comparte tu QR arriba antes de tu próxima sesión.'
              : 'No se encontraron coincidencias con esa búsqueda.'}
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {filtrados.map((it) => (
              <div key={it.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                      {it.cliente_nombre}
                    </p>
                    {esEstudio && it.origen_estudio && (
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        it.origen_estudio === 'invitado'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : it.origen_estudio === 'residente'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-gray-100 text-gray-700'
                      }`}>
                        {it.origen_estudio === 'invitado' ? 'Invitado' : it.origen_estudio === 'residente' ? 'Residente' : 'Recepción'}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-500 truncate mt-0.5">
                    Doc. {it.cliente_documento}
                    {it.artista_nombre_sesion && esEstudio ? ` · Artista: ${it.artista_nombre_sesion}` : ''}
                    {it.zona_tatuaje ? ` · ${it.zona_tatuaje}` : ''}
                    {' · '}{formatearFecha(it.firmado_en)}
                  </p>
                </div>
                <a
                  href={`/tattoo-artist-colombia/consentimiento/ver/${it.codigo_publico}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-gray-300 bg-white hover:border-gray-600 text-[11px] font-bold text-gray-800 transition-colors flex-shrink-0"
                >
                  Ver / PDF <ExternalLink size={11} />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
