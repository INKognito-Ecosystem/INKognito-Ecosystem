import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  Check, Gift, Sparkles, LoaderCircle, AlertCircle, BadgeCheck, CalendarCheck, Share2,
} from 'lucide-react'
import NavbarArtistas from './NavbarArtistas'
import { cloudinaryFill } from '../../lib/cloudinary'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#B3202F'

export function meta() {
  return [
    { title: 'Tarjeta de Sellos Digital | Tattoo Artist Colombia — INK' },
    { name: 'description', content: 'Acumula sellos por cada tatuaje y desbloquea tu premio exclusivo.' },
  ]
}

function TarjetaVisual({ autor, config, tarjeta, recienMarcado }) {
  const meta = config?.meta_sellos || 5
  const sellos = Number(tarjeta?.sellos) || 0
  const completada = sellos >= meta
  const [copiado, setCopiado] = useState(false)

  const compartir = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Mi tarjeta de sellos con ${autor?.nombre || 'INK'}`,
          text: `Llevo ${sellos}/${meta} tatuajes con ${autor?.nombre || ''}`,
          url,
        })
        return
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {}
  }

  return (
    <div className="max-w-md mx-auto w-full space-y-5">
      {recienMarcado && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center gap-2.5 text-emerald-800">
          <Sparkles size={16} className="flex-shrink-0 text-emerald-600" />
          <p className="text-xs font-semibold leading-snug">
            ¡Sello agregado con éxito! Guarda este enlace para ver tu progreso cuando quieras.
          </p>
        </div>
      )}

      {/* Tarjeta estilo Apple Wallet / ejecutiva */}
      <div className="rounded-3xl bg-gradient-to-br from-zinc-950 via-stone-900 to-zinc-900 text-white p-6 shadow-xl border border-white/10 relative overflow-hidden">
        <div className="flex items-center justify-between gap-3">
          <Link to={autor?.url || '/tattoo-artist-colombia'} className="flex items-center gap-3 min-w-0 group">
            <div className="w-12 h-12 rounded-full overflow-hidden bg-white/10 border border-white/20 flex-shrink-0 flex items-center justify-center">
              {autor?.foto ? (
                <img src={cloudinaryFill(autor.foto, 120, 120)} alt={autor.nombre} className="w-full h-full object-cover" />
              ) : (
                <span className="text-base font-black text-white/60">{autor?.nombre?.[0]?.toUpperCase() || 'I'}</span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                Tarjeta de fidelidad
              </p>
              <h1 className="text-base font-black leading-tight truncate flex items-center gap-1.5 group-hover:underline">
                <span>{autor?.nombre || 'Artista INK'}</span>
                <BadgeCheck size={14} className="text-white/80 flex-shrink-0" />
              </h1>
              {autor?.municipio && <p className="text-[11px] text-zinc-400">{autor.municipio}</p>}
            </div>
          </Link>

          <button
            type="button"
            onClick={compartir}
            aria-label="Compartir tarjeta"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 transition-colors flex-shrink-0 cursor-pointer"
          >
            <Share2 size={15} />
          </button>
        </div>

        {/* Cuadrícula de sellos */}
        <div className="mt-6 grid grid-cols-5 gap-2.5">
          {Array.from({ length: meta }).map((_, i) => {
            const marcado = i < sellos
            const esUltimo = i === meta - 1
            return (
              <div
                key={i}
                className={`aspect-square rounded-2xl flex flex-col items-center justify-center border transition-all ${
                  marcado
                    ? 'bg-white text-zinc-950 border-white shadow-sm'
                    : esUltimo
                      ? 'bg-white/5 border-dashed border-amber-400/60 text-amber-300'
                      : 'bg-white/5 border-white/15 text-white/30'
                }`}
              >
                {marcado ? (
                  <Check size={20} strokeWidth={3} />
                ) : esUltimo ? (
                  <Gift size={18} />
                ) : (
                  <span className="text-xs font-bold">{i + 1}</span>
                )}
              </div>
            )
          })}
        </div>

        {/* Progreso + Premio */}
        <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
              {completada ? '¡Tarjeta completada!' : 'Tu premio al completar'}
            </p>
            <p className="text-sm font-bold text-white leading-snug mt-0.5">
              {config?.premio || 'Beneficio especial definido por el perfil'}
            </p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-xl font-black leading-none">
              {Math.min(sellos, meta)}<span className="text-zinc-500 text-sm">/{meta}</span>
            </p>
            <p className="text-[10px] text-zinc-400 mt-0.5">sellos</p>
          </div>
        </div>

        {tarjeta?.cliente_nombre && (
          <p className="text-[10px] text-zinc-500 mt-4 flex items-center justify-between">
            <span>Titular: {tarjeta.cliente_nombre}</span>
            <span>INKognito</span>
          </p>
        )}
      </div>

      {copiado && (
        <p className="text-center text-xs font-semibold text-emerald-700">Enlace de tu tarjeta copiado</p>
      )}

      {completada && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-center">
          <p className="text-xs font-black uppercase tracking-wider text-amber-900">
            ¡Completaste tus {meta} sellos!
          </p>
          <p className="text-xs text-amber-800 mt-1">
            Muéstrale esta tarjeta a {autor?.nombre} en tu próxima visita para redimir tu premio.
          </p>
        </div>
      )}

      {/* CTA volver al perfil del artista para agendar el próximo */}
      {autor?.url && (
        <Link
          to={autor.url}
          className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-full text-white text-xs font-black uppercase tracking-wider hover:opacity-90 transition-opacity"
          style={{ backgroundColor: ACCENT }}
        >
          <CalendarCheck size={15} />
          {autor.tipo === 'estudio' ? 'Ver perfil del estudio' : 'Ver perfil y agendar próxima cita'}
        </Link>
      )}
    </div>
  )
}

export default function TarjetaSelloClientePage() {
  const { codigo, codigoPublico } = useParams()
  const navigate = useNavigate()
  const esModoQr = !!codigo

  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [qrInfo, setQrInfo] = useState(null)
  const [tarjetaData, setTarjetaData] = useState(null)
  const [recienMarcado, setRecienMarcado] = useState(false)

  const [clienteClave, setClienteClave] = useState('')
  const [clienteNombre, setClienteNombre] = useState('')
  const [reclamando, setReclamando] = useState(false)

  // Precargar contacto guardado en este celular para que en la 2da visita sea 1 solo toque
  useEffect(() => {
    try {
      const savedClave = localStorage.getItem('ink_fidelidad_clave') || ''
      const savedNombre = localStorage.getItem('ink_fidelidad_nombre') || ''
      if (savedClave) setClienteClave(savedClave)
      if (savedNombre) setClienteNombre(savedNombre)
    } catch {}
  }, [])

  useEffect(() => {
    let cancelado = false
    setCargando(true)
    setError(null)
    if (esModoQr) {
      fetch(`${PANEL_URL}/api/fidelidad-qr/${encodeURIComponent(codigo)}`)
        .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
        .then(({ ok, d }) => {
          if (cancelado) return
          if (!ok) setError(d.error || 'QR no válido.')
          else setQrInfo(d)
        })
        .catch(() => { if (!cancelado) setError('No pudimos verificar el código QR.') })
        .finally(() => { if (!cancelado) setCargando(false) })
    } else if (codigoPublico) {
      fetch(`${PANEL_URL}/api/fidelidad-tarjeta/${encodeURIComponent(codigoPublico)}`)
        .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
        .then(({ ok, d }) => {
          if (cancelado) return
          if (!ok) setError(d.error || 'Tarjeta no encontrada.')
          else setTarjetaData(d)
        })
        .catch(() => { if (!cancelado) setError('No pudimos cargar tu tarjeta.') })
        .finally(() => { if (!cancelado) setCargando(false) })
    }
    return () => { cancelado = true }
  }, [esModoQr, codigo, codigoPublico])

  const reclamarSello = async (e) => {
    e.preventDefault()
    if (!clienteClave.trim()) return
    setReclamando(true)
    setError(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/fidelidad-qr/${encodeURIComponent(codigo)}/reclamar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cliente_clave: clienteClave.trim(),
          cliente_nombre: clienteNombre.trim() || null,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'No pudimos registrar tu sello.')
      try {
        localStorage.setItem('ink_fidelidad_clave', clienteClave.trim())
        if (clienteNombre.trim()) localStorage.setItem('ink_fidelidad_nombre', clienteNombre.trim())
      } catch {}
      setTarjetaData(data)
      setRecienMarcado(true)
      if (data.tarjeta?.codigo_publico) {
        navigate(`/tattoo-artist-colombia/tarjeta/${data.tarjeta.codigo_publico}`, { replace: true })
      }
    } catch (err) {
      setError(err.message || 'No pudimos reclamar el sello.')
    } finally {
      setReclamando(false)
    }
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <NavbarArtistas />

      <main className="flex-1 pt-24 pb-16 px-4 flex flex-col items-center justify-center">
        {cargando ? (
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <LoaderCircle size={16} className="animate-spin" /> Cargando tarjeta...
          </div>
        ) : tarjetaData ? (
          <TarjetaVisual
            autor={tarjetaData.autor}
            config={tarjetaData.config}
            tarjeta={tarjetaData.tarjeta}
            recienMarcado={recienMarcado}
          />
        ) : esModoQr && qrInfo?.valido ? (
          <div className="max-w-sm w-full bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center mb-3">
                {qrInfo.autor?.foto ? (
                  <img src={cloudinaryFill(qrInfo.autor.foto, 140, 140)} alt={qrInfo.autor.nombre} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xl font-black text-gray-400">{qrInfo.autor?.nombre?.[0]?.toUpperCase()}</span>
                )}
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                {qrInfo.autor?.tipo === 'estudio' ? '+1 Sello de arriendo de stand' : '+1 Sello de tatuaje'}
              </p>
              <h1 className="text-lg font-black text-gray-900 mt-0.5">{qrInfo.autor?.nombre}</h1>
              <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                Completa <strong>{qrInfo.config?.meta_sellos || 5} sellos</strong> y recibe:{' '}
                <span className="font-semibold text-gray-800">{qrInfo.config?.premio || 'tu beneficio de fidelidad'}</span>
              </p>
            </div>

            <form onSubmit={reclamarSello} className="mt-5 space-y-3">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                  Tu WhatsApp o correo *
                </label>
                <input
                  required
                  type="text"
                  value={clienteClave}
                  onChange={(e) => setClienteClave(e.target.value)}
                  placeholder="Ej. 3001234567 o tu@correo.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-gray-700"
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  Usa siempre el mismo para acumular tus sellos en una sola tarjeta.
                </p>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                  Tu nombre <span className="font-normal lowercase text-gray-400">(opcional)</span>
                </label>
                <input
                  type="text"
                  value={clienteNombre}
                  onChange={(e) => setClienteNombre(e.target.value)}
                  placeholder="¿Cómo te llamas?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-gray-700"
                />
              </div>

              {error && <p className="text-xs font-semibold text-[#B3202F]">{error}</p>}

              <button
                type="submit"
                disabled={reclamando || !clienteClave.trim()}
                className="w-full py-3 rounded-full text-white text-xs font-black uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-40 flex items-center justify-center gap-1.5"
                style={{ backgroundColor: ACCENT }}
              >
                {reclamando ? <LoaderCircle size={14} className="animate-spin" /> : <Check size={15} />}
                {reclamando ? 'Guardando sello...' : 'Reclamar mi sello'}
              </button>
            </form>
          </div>
        ) : (
          <div className="max-w-sm w-full rounded-2xl border border-gray-200 bg-gray-50 p-6 text-center">
            <AlertCircle size={28} className="mx-auto text-gray-400 mb-2.5" />
            <p className="text-sm font-black text-gray-900">
              {qrInfo?.usado ? 'Este código QR ya fue utilizado' : qrInfo?.expirado ? 'Este código QR venció' : 'Enlace no disponible'}
            </p>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              {error || 'Pídele al artista o estudio que genere un código QR nuevo desde su perfil.'}
            </p>
            <Link
              to="/tattoo-artist-colombia"
              className="mt-4 inline-flex items-center px-4 py-2 rounded-full bg-gray-900 text-white text-xs font-bold"
            >
              Ir a Tattoo Artist Colombia
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}
