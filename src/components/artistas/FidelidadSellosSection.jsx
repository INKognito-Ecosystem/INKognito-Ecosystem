import { useEffect, useState } from 'react'
import {
  QrCode, Gift, CheckCircle2, Copy, Check, LoaderCircle, RefreshCw, Award, ExternalLink,
} from 'lucide-react'
import QrLocalImg from './QrLocalImg'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#B3202F'
const METAS_OPCIONES = [3, 4, 5, 6, 8, 10]

export default function FidelidadSellosSection({ token, tipo = 'artista' }) {
  const esEstudio = tipo === 'estudio'
  const [cargando, setCargando] = useState(true)
  const [config, setConfig] = useState({ activo: true, meta_sellos: 5, premio: '' })
  const [tarjetas, setTarjetas] = useState([])

  const [guardandoCfg, setGuardandoCfg] = useState(false)
  const [cfgGuardada, setCfgGuardada] = useState(false)
  const [error, setError] = useState(null)

  const [qrActual, setQrActual] = useState(null) // { codigo, expira_en, url }
  const [generandoQr, setGenerandoQr] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const [canjeandoId, setCanjeandoId] = useState(null)

  const cargar = async () => {
    if (!token) return
    setCargando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/fidelidad-por-token?token=${encodeURIComponent(token)}`)
      if (res.ok) {
        const data = await res.json()
        if (data.config) setConfig(data.config)
        if (Array.isArray(data.tarjetas)) setTarjetas(data.tarjetas)
      }
    } catch {}
    finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
  }, [token])

  const guardarConfig = async (e) => {
    e.preventDefault()
    setGuardandoCfg(true)
    setCfgGuardada(false)
    setError(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/fidelidad-por-token`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, ...config }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'No pudimos guardar tu regla.')
      if (data.config) setConfig(data.config)
      setCfgGuardada(true)
      setTimeout(() => setCfgGuardada(false), 2500)
    } catch (err) {
      setError(err.message || 'Error guardando configuración.')
    } finally {
      setGuardandoCfg(false)
    }
  }

  const generarQr = async () => {
    setGenerandoQr(true)
    setError(null)
    setCopiado(false)
    try {
      const res = await fetch(`${PANEL_URL}/api/fidelidad-qr`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.codigo) throw new Error(data.error || 'No pudimos generar el QR.')
      const origin = typeof window !== 'undefined' ? window.location.origin : (import.meta.env.VITE_SITE_URL || 'https://inkognito-ecosystem.com')
      setQrActual({
        codigo: data.codigo,
        expira_en: data.expira_en,
        url: `${origin}${data.path}`,
      })
    } catch (err) {
      setError(err.message || 'Error generando el QR.')
    } finally {
      setGenerandoQr(false)
    }
  }

  const copiarLinkQr = async () => {
    if (!qrActual?.url) return
    try {
      await navigator.clipboard.writeText(qrActual.url)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {}
  }

  const canjearPremio = async (tarjetaId) => {
    setCanjeandoId(tarjetaId)
    setError(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/fidelidad-canjear`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, tarjeta_id: tarjetaId }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'No se pudo canjear.')
      if (data.tarjeta) {
        setTarjetas((prev) => prev.map((t) => (t.id === tarjetaId ? data.tarjeta : t)))
      }
    } catch (err) {
      setError(err.message || 'Error al canjear.')
    } finally {
      setCanjeandoId(null)
    }
  }

  const qrImgSrc = qrActual?.url
    ? `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&format=svg&data=${encodeURIComponent(qrActual.url)}`
    : null

  return (
    <div className="space-y-5">
      {/* 1. GENERAR QR DE SELLO EN CABINA */}
      <div className="-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-gray-900 flex items-center gap-2">
              <QrCode size={16} className="text-[#B3202F]" />
              {esEstudio ? 'Dar sello de stand (QR)' : 'Dar sello en cabina (QR)'}
            </h2>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              {esEstudio
                ? <>Fideliza a los tatuadores invitados que arriendan stand en tu estudio. Genera un QR de <strong>un solo uso</strong> (válido por 10 min) para que sumen +1 sello a su tarjeta de arriendos.</>
                : <>Al terminar un tatuaje, genera un QR de <strong>un solo uso</strong> (válido por 10 min). Tu cliente lo escanea con su cámara y suma +1 sello a su tarjeta digital sin descargar apps.</>}
            </p>
          </div>
        </div>

        <div className="mt-4">
          {qrActual ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-5 flex flex-col items-center text-center">
              <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-xs">
                <QrLocalImg value={qrActual?.url} size={260} alt="QR de sello" className="w-48 h-48 sm:w-52 sm:h-52 block" />
              </div>
              <p className="text-xs font-bold text-gray-900 mt-3">
                {esEstudio ? 'Pídele al tatuador invitado que escanee este código' : 'Pídele a tu cliente que escanee este código'}
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Válido por 10 minutos · Se desactiva automáticamente tras usarse 1 vez
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={copiarLinkQr}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:border-gray-500 transition-colors cursor-pointer"
                >
                  {copiado ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                  {copiado ? 'Enlace copiado' : 'Copiar enlace'}
                </button>
                <button
                  type="button"
                  disabled={generandoQr}
                  onClick={generarQr}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gray-900 text-white text-xs font-semibold hover:bg-gray-800 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw size={13} className={generandoQr ? 'animate-spin' : ''} />
                  Generar otro QR
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={generandoQr}
              onClick={generarQr}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-white text-xs font-black uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: ACCENT }}
            >
              {generandoQr ? <LoaderCircle size={15} className="animate-spin" /> : <QrCode size={15} />}
              {generandoQr ? 'Generando QR...' : esEstudio ? 'Generar QR de sello (+1 arriendo de stand)' : 'Generar QR de sello (+1 tatuaje)'}
            </button>
          )}
        </div>
      </div>

      {/* 2. CONFIGURACIÓN DE TU REGLA DE FIDELIZACIÓN */}
      <form onSubmit={guardarConfig} className="-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-gray-900 flex items-center gap-1.5">
            <Gift size={14} className="text-gray-600" />
            Tu regla de recompensa
          </h3>
          <span className="text-[11px] font-semibold text-gray-500">
            {config.meta_sellos} sellos = premio
          </span>
        </div>

        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 block">
            {esEstudio ? '¿Cuántos arriendos de stand para completar la tarjeta?' : '¿Cuántos tatuajes para completar la tarjeta?'}
          </label>
          <div className="flex flex-wrap gap-1.5">
            {METAS_OPCIONES.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setConfig((c) => ({ ...c, meta_sellos: n }))}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  Number(config.meta_sellos) === n
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                }`}
              >
                {n} {esEstudio ? 'stands' : 'tatuajes'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
            Premio al completar la tarjeta
          </label>
          <input
            required
            type="text"
            value={config.premio}
            onChange={(e) => setConfig((c) => ({ ...c, premio: e.target.value }))}
            maxLength={140}
            placeholder={esEstudio ? 'Escribe el beneficio que ofreces (ej. 1 día de stand gratis o 50% en tu próximo arriendo)' : 'Escribe el beneficio que ofreces (ej. 1 mini tatuaje gratis, 30% de descuento o retoque gratis)'}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-700"
          />
          <p className="text-[11px] text-gray-400 mt-1">
            Define con tus propias palabras qué recibe quien complete los {config.meta_sellos} sellos.
          </p>
        </div>

        {error && <p className="text-xs font-semibold text-[#B3202F]">{error}</p>}

        <div className="flex items-center justify-end gap-3">
          {cfgGuardada && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 size={14} /> Guardado
            </span>
          )}
          <button
            type="submit"
            disabled={guardandoCfg}
            className="px-4 py-2 rounded-full bg-gray-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-gray-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            {guardandoCfg ? 'Guardando...' : 'Guardar regla'}
          </button>
        </div>
      </form>

      {/* 3. CLIENTES CON TARJETA ACTIVA */}
      <div className="-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-xs font-black uppercase tracking-wider text-gray-500">
            {esEstudio ? `Artistas invitados con tarjeta (${tarjetas.length})` : `Clientes con tarjeta (${tarjetas.length})`}
          </h3>
          <button
            type="button"
            onClick={cargar}
            className="text-[11px] font-semibold text-gray-400 hover:text-gray-700 inline-flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw size={11} /> Actualizar
          </button>
        </div>

        {cargando ? (
          <div className="py-6 flex items-center justify-center gap-2 text-xs text-gray-400">
            <LoaderCircle size={14} className="animate-spin" /> Cargando tarjetas...
          </div>
        ) : tarjetas.length === 0 ? (
          <p className="text-xs text-gray-400 py-3">
            Aún no hay clientes con sellos. Genera tu primer QR arriba al terminar una sesión.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {tarjetas.map((t) => {
              const listoParaCanjear = t.sellos >= (config.meta_sellos || 5)
              return (
                <div key={t.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                      {t.cliente_nombre || t.cliente_clave}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[11px] text-gray-500">
                      <span className={`font-bold ${listoParaCanjear ? 'text-emerald-700' : 'text-gray-700'}`}>
                        {t.sellos} / {config.meta_sellos || 5} sellos
                      </span>
                      {t.cliente_nombre && <span className="text-gray-400 truncate">· {t.cliente_clave}</span>}
                      {t.premios_canjeados > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-amber-700 font-semibold">
                          <Award size={11} /> {t.premios_canjeados} canjeado{t.premios_canjeados === 1 ? '' : 's'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <a
                      href={`/tattoo-artist-colombia/tarjeta/${t.codigo_publico}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Ver tarjeta del cliente"
                      className="p-2 rounded-lg text-gray-400 hover:text-gray-800 hover:bg-gray-100 transition-colors"
                    >
                      <ExternalLink size={14} />
                    </a>
                    {listoParaCanjear && (
                      <button
                        type="button"
                        disabled={canjeandoId === t.id}
                        onClick={() => canjearPremio(t.id)}
                        className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {canjeandoId === t.id ? 'Canjeando...' : 'Canjear premio'}
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
