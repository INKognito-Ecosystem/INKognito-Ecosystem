import { useState } from 'react'
import { ecosystemConfirm } from '../common/EcosystemConfirmHost'
import { Sparkles, Send, QrCode, Copy, Check, ExternalLink, LoaderCircle, CheckCircle2, Pencil, Plus, Trash2, RotateCcw, X } from 'lucide-react'
import {
  CUIDADOS_DEFAULT_INTRO,
  clonarEtapasDefault,
  CUIDADOS_ANTES_DEFAULT_INTRO,
  clonarEtapasAntesDefault,
} from './cuidadosDefault'
import QrLocalImg from './QrLocalImg'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export default function CuidadosPostTatuajeCard({ token, tipo, autorId }) {
  const esEstudio = tipo === 'estudio'
  const [momento, setMomento] = useState('antes')
  const esAntes = momento === 'antes'
  const defaultIntro = esAntes ? CUIDADOS_ANTES_DEFAULT_INTRO : CUIDADOS_DEFAULT_INTRO
  const clonarDefault = esAntes ? clonarEtapasAntesDefault : clonarEtapasDefault

  const [email, setEmail] = useState('')
  const [nombre, setNombre] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState(null)
  const [mostrarQr, setMostrarQr] = useState(false)
  const [copiado, setCopiado] = useState(false)

  // Editor de guía personalizada
  const [editandoGuia, setEditandoGuia] = useState(false)
  const [cargandoGuia, setCargandoGuia] = useState(false)
  const [personalizada, setPersonalizada] = useState(false)
  const [introGuia, setIntroGuia] = useState(CUIDADOS_ANTES_DEFAULT_INTRO)
  const [etapas, setEtapas] = useState(() => clonarEtapasAntesDefault())
  const [guardandoGuia, setGuardandoGuia] = useState(false)
  const [guiaGuardada, setGuiaGuardada] = useState(false)
  const [errorGuia, setErrorGuia] = useState(null)

  const cargarGuia = async (m) => {
    const defIntro = m === 'antes' ? CUIDADOS_ANTES_DEFAULT_INTRO : CUIDADOS_DEFAULT_INTRO
    const clonar = m === 'antes' ? clonarEtapasAntesDefault : clonarEtapasDefault
    setErrorGuia(null)
    setGuiaGuardada(false)
    setCargandoGuia(true)
    try {
      const r = await fetch(`${PANEL_URL}/api/cuidados-guia-por-token?token=${encodeURIComponent(token)}&momento=${m}`)
      const data = r.ok ? await r.json() : null
      if (data?.personalizada && Array.isArray(data.etapas) && data.etapas.length > 0) {
        setPersonalizada(true)
        setIntroGuia(data.introduccion || defIntro)
        setEtapas(data.etapas.map((et) => ({ ...et, puntos: [...(et.puntos || [])] })))
      } else {
        setPersonalizada(false)
        setIntroGuia(defIntro)
        setEtapas(clonar())
      }
    } catch {
      setIntroGuia(defIntro)
      setEtapas(clonar())
    } finally {
      setCargandoGuia(false)
    }
  }

  const cambiarMomento = (m) => {
    if (m === momento) return
    setMomento(m)
    setEnviado(false)
    setError(null)
    setCopiado(false)
    if (editandoGuia) cargarGuia(m)
  }

  const abrirEditorGuia = async () => {
    if (editandoGuia) {
      setEditandoGuia(false)
      return
    }
    setEditandoGuia(true)
    await cargarGuia(momento)
  }

  const actualizarEtapa = (idx, campo, valor) => {
    setEtapas((prev) => prev.map((et, i) => (i === idx ? { ...et, [campo]: valor } : et)))
  }

  const actualizarPunto = (etapaIdx, puntoIdx, valor) => {
    setEtapas((prev) =>
      prev.map((et, i) =>
        i === etapaIdx
          ? { ...et, puntos: et.puntos.map((p, j) => (j === puntoIdx ? valor : p)) }
          : et
      )
    )
  }

  const agregarPunto = (etapaIdx) => {
    setEtapas((prev) =>
      prev.map((et, i) => (i === etapaIdx && et.puntos.length < 12 ? { ...et, puntos: [...et.puntos, ''] } : et))
    )
  }

  const quitarPunto = (etapaIdx, puntoIdx) => {
    setEtapas((prev) =>
      prev.map((et, i) =>
        i === etapaIdx ? { ...et, puntos: et.puntos.filter((_, j) => j !== puntoIdx) } : et
      )
    )
  }

  const agregarEtapa = () => {
    if (etapas.length >= 10) return
    setEtapas((prev) => [...prev, { dia: '', titulo: '', puntos: [''] }])
  }

  const quitarEtapa = (etapaIdx) => {
    if (etapas.length <= 1) return
    setEtapas((prev) => prev.filter((_, i) => i !== etapaIdx))
  }

  const guardarGuia = async () => {
    setErrorGuia(null)
    setGuiaGuardada(false)
    setGuardandoGuia(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/cuidados-guia-por-token`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, momento, introduccion: introGuia, etapas }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'No pudimos guardar tu guía.')
      setPersonalizada(true)
      if (Array.isArray(data.etapas)) setEtapas(data.etapas.map((et) => ({ ...et, puntos: [...(et.puntos || [])] })))
      setGuiaGuardada(true)
      setTimeout(() => setGuiaGuardada(false), 3000)
    } catch (err) {
      setErrorGuia(err.message || 'Error guardando la guía.')
    } finally {
      setGuardandoGuia(false)
    }
  }

  const restaurarGuia = async () => {
    if (!(await ecosystemConfirm('¿Restaurar la guía de cuidados predeterminada? Se descartarán tus textos personalizados.', { title: 'Restaurar guía', confirmText: 'Restaurar', danger: true }))) return
    setErrorGuia(null)
    setGuardandoGuia(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/cuidados-guia-por-token`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, momento, restaurar: true }),
      })
      if (!res.ok) throw new Error('No pudimos restaurar la guía.')
      setPersonalizada(false)
      setIntroGuia(defaultIntro)
      setEtapas(clonarDefault())
      setGuiaGuardada(true)
      setTimeout(() => setGuiaGuardada(false), 3000)
    } catch (err) {
      setErrorGuia(err.message || 'Error restaurando la guía.')
    } finally {
      setGuardandoGuia(false)
    }
  }

  const origin = typeof window !== 'undefined'
    ? window.location.origin
    : (import.meta.env.VITE_SITE_URL || 'https://inkognito-ecosystem.com')
  const rutaGuia = `/tattoo-artist-colombia/cuidados/${tipo}/${autorId}${esAntes ? '?momento=antes' : ''}`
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
          momento,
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
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-black tracking-tight text-gray-900 flex items-center gap-2">
            <Sparkles size={15} className="text-emerald-600" />
            Guías de cuidados del tatuaje
          </h2>
          <div className="inline-flex p-0.5 rounded-xl bg-white border border-gray-200">
            <button
              type="button"
              onClick={() => cambiarMomento('antes')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                esAntes ? 'bg-gray-900 text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Antes de la sesión
            </button>
            <button
              type="button"
              onClick={() => cambiarMomento('despues')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                !esAntes ? 'bg-gray-900 text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Después del tatuaje
            </button>
          </div>
        </div>
        <p className="text-xs text-gray-500 leading-relaxed">
          {esAntes
            ? (esEstudio
                ? 'Envía a tus clientes las recomendaciones previas a la cita (descanso, hidratación, cero alcohol) firmadas con tu estudio y enlace directo a tu perfil.'
                : 'Envía a tu cliente cómo prepararse antes de la cita (se incluye automáticamente en la confirmación de cita) firmada con tu perfil.')
            : (esEstudio
                ? 'Envía desde recepción la guía paso a paso (Día 1 a Día 30) firmada con el nombre de tu estudio, o muestra el QR en caja al finalizar cada sesión.'
                : 'Envía a tu cliente la guía paso a paso (Día 1 a Día 30) firmada con tu perfil, o muéstrale tu QR en cabina al terminar la sesión.')}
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
          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              onClick={abrirEditorGuia}
              className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700 hover:text-gray-900 cursor-pointer"
            >
              <Pencil size={12} /> {editandoGuia ? 'Cerrar editor' : 'Editar guía'}
            </button>
            <a
              href={rutaGuia}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-900"
            >
              Ver guía <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </form>

      {editandoGuia && (
        <div className="pt-4 border-t border-gray-200 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-gray-900">
                Personalizar guía de cuidados
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Ajusta textos, quita o agrega recomendaciones. Se refleja en tu enlace, QR y correo.
              </p>
            </div>
            {personalizada && (
              <button
                type="button"
                disabled={guardandoGuia}
                onClick={restaurarGuia}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-red-700 cursor-pointer disabled:opacity-50"
              >
                <RotateCcw size={11} /> Restaurar predeterminada
              </button>
            )}
          </div>

          {cargandoGuia ? (
            <div className="py-6 flex items-center justify-center gap-2 text-xs text-gray-400">
              <LoaderCircle size={14} className="animate-spin" /> Cargando tu guía...
            </div>
          ) : (
            <>
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">
                  Introducción
                </label>
                <textarea
                  rows={2}
                  maxLength={400}
                  value={introGuia}
                  onChange={(e) => setIntroGuia(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white text-xs text-gray-900 focus:outline-none focus:border-gray-700 resize-none"
                />
              </div>

              <div className="space-y-3">
                {etapas.map((et, etapaIdx) => (
                  <div key={etapaIdx} className="rounded-xl border border-gray-200 bg-white p-3.5 space-y-2.5">
                    <div className="flex items-start gap-2">
                      <div className="grid sm:grid-cols-2 gap-2 flex-1 min-w-0">
                        <input
                          type="text"
                          maxLength={80}
                          value={et.dia}
                          onChange={(e) => actualizarEtapa(etapaIdx, 'dia', e.target.value)}
                          placeholder="Etapa (ej. Día 1 · Primeras 24 horas)"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-700 focus:bg-white focus:outline-none focus:border-gray-600"
                        />
                        <input
                          type="text"
                          maxLength={120}
                          value={et.titulo}
                          onChange={(e) => actualizarEtapa(etapaIdx, 'titulo', e.target.value)}
                          placeholder="Título (ej. Limpieza inicial)"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-bold text-gray-900 focus:bg-white focus:outline-none focus:border-gray-600"
                        />
                      </div>
                      {etapas.length > 1 && (
                        <button
                          type="button"
                          onClick={() => quitarEtapa(etapaIdx)}
                          aria-label="Eliminar etapa"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer flex-shrink-0"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      {(et.puntos || []).map((punto, puntoIdx) => (
                        <div key={puntoIdx} className="flex items-start gap-1.5">
                          <input
                            type="text"
                            maxLength={320}
                            value={punto}
                            onChange={(e) => actualizarPunto(etapaIdx, puntoIdx, e.target.value)}
                            placeholder="Escribe una recomendación..."
                            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs text-gray-800 focus:outline-none focus:border-gray-600"
                          />
                          {et.puntos.length > 1 && (
                            <button
                              type="button"
                              onClick={() => quitarPunto(etapaIdx, puntoIdx)}
                              aria-label="Quitar recomendación"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 transition-colors cursor-pointer flex-shrink-0"
                            >
                              <X size={13} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {et.puntos.length < 12 && (
                      <button
                        type="button"
                        onClick={() => agregarPunto(etapaIdx)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                      >
                        <Plus size={12} /> Agregar recomendación
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {etapas.length < 10 && (
                <button
                  type="button"
                  onClick={agregarEtapa}
                  className="w-full py-2 rounded-xl border border-dashed border-gray-300 hover:border-gray-500 bg-white text-xs font-semibold text-gray-600 hover:text-gray-900 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus size={13} /> Agregar etapa
                </button>
              )}

              {errorGuia && <p className="text-xs font-semibold text-red-700">{errorGuia}</p>}
              {guiaGuardada && (
                <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 size={14} /> Guía de cuidados actualizada.
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditandoGuia(false)}
                  className="px-3.5 py-2 rounded-full border border-gray-300 bg-white text-xs font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={guardandoGuia}
                  onClick={guardarGuia}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {guardandoGuia ? <LoaderCircle size={13} className="animate-spin" /> : <Check size={13} />}
                  {guardandoGuia ? 'Guardando...' : 'Guardar guía'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {mostrarQr && (
        <div className="rounded-2xl border border-gray-200 bg-white p-4 flex flex-col items-center text-center">
          <div className="bg-white p-2.5 rounded-xl border border-gray-200">
            <QrLocalImg value={urlGuia} size={240} alt="QR guía de cuidados" className="w-40 h-40 block" />
          </div>
          <p className="text-[11px] text-gray-500 mt-2">
            Tu cliente escanea este código y abre tu guía de cuidados al instante.
          </p>
        </div>
      )}
    </div>
  )
}
