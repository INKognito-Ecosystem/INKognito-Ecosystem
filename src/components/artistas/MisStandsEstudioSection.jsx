import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import {
  CalendarRange, ImagePlus, Trash2, LoaderCircle, CheckCircle2, Wallet, X, ExternalLink, Clock,
} from 'lucide-react'
import { cloudinaryFill } from '../../lib/cloudinary'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#B3202F'
const MP_BLUE = '#3483FA'

export default function MisStandsEstudioSection({ token, cloud_name: cloudProp, upload_preset: presetProp }) {
  const [cargando, setCargando] = useState(true)
  const [mpConectado, setMpConectado] = useState(false)
  const [stands, setStands] = useState([])
  const [reservas, setReservas] = useState([])

  const [titulo, setTitulo] = useState('')
  const [precioHora, setPrecioHora] = useState('')
  const [precioDia, setPrecioDia] = useState('')
  const [incluye, setIncluye] = useState('')
  const [reglas, setReglas] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [fotoUrl, setFotoUrl] = useState(null)
  const [subiendoFoto, setSubiendoFoto] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(null)
  const [exito, setExito] = useState(null)
  const fileRef = useRef(null)

  const cargar = async () => {
    if (!token) return
    setCargando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/stands-por-token?token=${encodeURIComponent(token)}`)
      if (res.ok) {
        const data = await res.json()
        setMpConectado(!!data.mp_conectado)
        setStands(Array.isArray(data.stands) ? data.stands : [])
        setReservas(Array.isArray(data.reservas) ? data.reservas : [])
      }
    } catch {}
    finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
  }, [token])

  const subirFoto = async (file) => {
    if (!file) return
    setSubiendoFoto(true)
    setError(null)
    try {
      let cloudName = cloudProp
      let uploadPreset = presetProp
      if (!cloudName || !uploadPreset) {
        const cfgRes = await fetch(`${PANEL_URL}/api/upload-config`)
        const cfg = cfgRes.ok ? await cfgRes.json() : {}
        cloudName = cfg.cloud_name
        uploadPreset = cfg.upload_preset
      }
      if (!cloudName || !uploadPreset) throw new Error('No se pudo preparar la subida de foto.')
      const fd = new FormData()
      fd.append('file', file)
      fd.append('upload_preset', uploadPreset)
      const r = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: fd })
      const d = await r.json()
      if (!r.ok || !d.secure_url) throw new Error('No pudimos subir la foto.')
      setFotoUrl(d.secure_url)
    } catch (err) {
      setError(err.message || 'Error subiendo imagen.')
    } finally {
      setSubiendoFoto(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const publicarStand = async (e) => {
    e.preventDefault()
    setError(null)
    setExito(null)
    if (titulo.trim().length < 3) {
      setError('Escribe un nombre para el stand o cabina.')
      return
    }
    if (!precioHora && !precioDia) {
      setError('Define al menos una tarifa por hora o por día.')
      return
    }
    setGuardando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/stands-por-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          titulo: titulo.trim(),
          precio_hora: precioHora ? Number(precioHora) : null,
          precio_dia: precioDia ? Number(precioDia) : null,
          incluye: incluye.trim() || null,
          reglas: reglas.trim() || null,
          descripcion: descripcion.trim() || null,
          foto_url: fotoUrl,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'No pudimos publicar el stand.')
      setStands((prev) => [data, ...prev])
      setTitulo('')
      setPrecioHora('')
      setPrecioDia('')
      setIncluye('')
      setReglas('')
      setDescripcion('')
      setFotoUrl(null)
      setExito('Stand publicado. Ya aparece en Arriendo de Stands si tienes Mercado Pago conectado.')
    } catch (err) {
      setError(err.message || 'Error guardando stand.')
    } finally {
      setGuardando(false)
    }
  }

  const eliminarStand = async (id) => {
    try {
      const res = await fetch(`${PANEL_URL}/api/stands-por-token/${id}?token=${encodeURIComponent(token)}`, {
        method: 'DELETE',
      })
      if (res.ok) setStands((prev) => prev.filter((s) => s.id !== id))
    } catch {}
  }

  const mpConectarUrl = `${PANEL_URL}/api/estudios-mp-conectar?token=${encodeURIComponent(token || '')}`

  return (
    <div className="space-y-5">
      {/* Estado Mercado Pago (requisito para recibir el 100% de la tarifa por adelantado) */}
      <div className={`-mx-4 md:mx-0 border-y md:border md:rounded-2xl px-4 py-4 md:p-5 ${mpConectado ? 'bg-emerald-50/60 border-emerald-200' : 'bg-amber-50/70 border-amber-200'}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-black uppercase tracking-wider text-gray-900 flex items-center gap-1.5">
              <Wallet size={15} className={mpConectado ? 'text-emerald-700' : 'text-amber-700'} />
              {mpConectado ? 'Mercado Pago conectado' : 'Conecta Mercado Pago para publicar tus stands'}
            </p>
            <p className="text-xs text-gray-600 mt-1 leading-relaxed">
              {mpConectado
                ? 'Recibirás el 100% de tu tarifa por adelantado en tu cuenta. El tatuador invitado asume una tarifa fija de servicio de $2.000 COP.'
                : 'Para que tus stands aparezcan en el catálogo público y recibas el 100% de tu tarifa por adelantado, vincula tu cuenta de Mercado Pago.'}
            </p>
          </div>
          {!mpConectado && (
            <a
              href={mpConectarUrl}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-white text-xs font-bold whitespace-nowrap hover:opacity-90 transition-opacity"
              style={{ backgroundColor: MP_BLUE }}
            >
              Conectar Mercado Pago
            </a>
          )}
        </div>
      </div>

      {/* Formulario para publicar un stand/cabina */}
      <div className="-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-black uppercase tracking-wider text-gray-900 flex items-center gap-2">
            <CalendarRange size={16} className="text-[#B3202F]" />
            Publicar puesto o cabina
          </h2>
          <Link to="/tattoo-artist-colombia/stands" className="text-xs font-semibold text-gray-500 hover:text-gray-900 inline-flex items-center gap-1">
            Ver catálogo <ExternalLink size={12} />
          </Link>
        </div>

        <form onSubmit={publicarStand} className="space-y-3.5">
          {/* Foto opcional del stand */}
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => subirFoto(e.target.files?.[0])}
            />
            {fotoUrl ? (
              <div className="relative w-full h-44 rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                <img src={cloudinaryFill(fotoUrl, 700, 350)} alt="Stand" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setFotoUrl(null)}
                  aria-label="Quitar foto"
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                >
                  <X size={13} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={subiendoFoto}
                onClick={() => fileRef.current?.click()}
                className="w-full py-3.5 px-4 rounded-xl border-2 border-dashed border-gray-300 hover:border-gray-500 bg-white text-xs font-bold text-gray-600 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                {subiendoFoto ? <LoaderCircle size={15} className="animate-spin" /> : <ImagePlus size={15} />}
                {subiendoFoto ? 'Subiendo foto...' : 'Subir foto de la cabina o puesto (recomendado)'}
              </button>
            )}
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
              Nombre del stand o cabina *
            </label>
            <input
              required
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              maxLength={120}
              placeholder="Ej. Cabina privada #1 con luz natural"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-gray-700"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                Tarifa por hora (COP)
              </label>
              <input
                type="number"
                min={5000}
                step={1000}
                value={precioHora}
                onChange={(e) => setPrecioHora(e.target.value)}
                placeholder="Ej. 25000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-gray-700"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                Tarifa por día (COP)
              </label>
              <input
                type="number"
                min={10000}
                step={5000}
                value={precioDia}
                onChange={(e) => setPrecioDia(e.target.value)}
                placeholder="Ej. 120000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-gray-700"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
              Qué incluye <span className="font-normal lowercase text-gray-400">(separado por comas)</span>
            </label>
            <input
              type="text"
              value={incluye}
              onChange={(e) => setIncluye(e.target.value)}
              maxLength={300}
              placeholder="Ej. Camilla, Lámpara, Mesa auxiliar, Aire acondicionado, Wi-Fi"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-gray-700"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
              Descripción y reglas del estudio <span className="font-normal lowercase text-gray-400">(opcional)</span>
            </label>
            <textarea
              rows={2}
              value={reglas}
              onChange={(e) => setReglas(e.target.value)}
              maxLength={500}
              placeholder="Ej. Traer máquina, tintas y cartuchos. Cumplir protocolo de bioseguridad."
              className="w-full px-3.5 py-2 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-gray-700 resize-none"
            />
          </div>

          {error && <p className="text-xs font-semibold text-[#B3202F]">{error}</p>}
          {exito && (
            <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 size={14} /> {exito}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={guardando || subiendoFoto}
              className="px-5 py-2.5 rounded-full text-white text-xs font-black uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: ACCENT }}
            >
              {guardando ? 'Publicando...' : 'Publicar stand'}
            </button>
          </div>
        </form>
      </div>

      {/* Stands publicados */}
      <div className="-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6">
        <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-3">
          Tus stands publicados ({stands.length})
        </h3>
        {cargando ? (
          <div className="py-5 flex items-center justify-center gap-2 text-xs text-gray-400">
            <LoaderCircle size={14} className="animate-spin" /> Cargando...
          </div>
        ) : stands.length === 0 ? (
          <p className="text-xs text-gray-400 py-2">Aún no has publicado puestos o cabinas en arriendo.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {stands.map((s) => (
              <div key={s.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {s.foto_url && (
                    <img src={cloudinaryFill(s.foto_url, 120, 120)} alt={s.titulo} className="w-12 h-12 rounded-xl object-cover flex-shrink-0 bg-gray-100" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">{s.titulo}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {[
                        s.precio_hora ? `$${Number(s.precio_hora).toLocaleString('es-CO')}/h` : null,
                        s.precio_dia ? `$${Number(s.precio_dia).toLocaleString('es-CO')}/día` : null,
                      ].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => eliminarStand(s.id)}
                  aria-label={`Eliminar ${s.titulo}`}
                  className="p-2 rounded-lg text-gray-400 hover:text-[#B3202F] hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reservas recibidas */}
      {reservas.length > 0 && (
        <div className="-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6">
          <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-3">
            Reservas de stands ({reservas.length})
          </h3>
          <div className="divide-y divide-gray-100">
            {reservas.map((r) => (
              <div key={r.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs sm:text-sm font-bold text-gray-900">{r.artista_nombre}</p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    r.estado === 'aprobado' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}>
                    {r.estado === 'aprobado' ? 'Pagada' : 'Pendiente'}
                  </span>
                </div>
                <p className="text-[11px] text-gray-600 flex items-center gap-1.5">
                  <Clock size={11} className="text-gray-400" />
                  {r.stand_titulo} · {String(r.fecha_inicio).slice(0, 10)}
                  {r.hora_inicio ? ` · ${r.hora_inicio}` : ''} ({r.cantidad} {r.modalidad === 'hora' ? 'h' : 'd'})
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500 pt-0.5">
                  <span className="font-bold text-emerald-700">
                    Recibes: ${Number(r.subtotal_estudio).toLocaleString('es-CO')} COP
                  </span>
                  {r.artista_telefono && (
                    <a href={`https://wa.me/${r.artista_telefono}`} target="_blank" rel="noreferrer" className="text-green-700 font-semibold hover:underline">
                      WhatsApp →
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
