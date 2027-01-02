import { useEffect, useMemo, useState } from 'react'
import { Dumbbell, Play, CheckCircle2, Clock, Camera, Lock, Flame, LoaderCircle } from 'lucide-react'
import CamaraProgresoModal from './CamaraProgresoModal'
import { MUSCULO_LABELS, fetchEjerciciosCatalogo, generarRutinaAutomatica } from '../../../data/gymEjerciciosDb'
import { subirImagenMedia } from '../../../lib/mediaUpload'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

function formatCronometro(seg) {
  const s = Math.max(0, Math.floor(seg))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
}

export default function MiRutinaAlumnoSection({
  codigoQr,
  alumnoId = null,
  paseDigitalActivo = false,
  esDemo = false,
  entrenadorNombre = '',
  onSesionValidada,
}) {
  const [cargando, setCargando] = useState(true)
  const [rutina, setRutina] = useState(null)
  const [sesionHoy, setSesionHoy] = useState(null)
  const [requiereFotoOnline, setRequiereFotoOnline] = useState(false)
  const [minutosMinimos, setMinutosMinimos] = useState(20)
  const [sesiones30d, setSesiones30d] = useState(0)

  const [diaSel, setDiaSel] = useState(1)
  const [completados, setCompletados] = useState({}) // { [ejercicio_key]: { done: true, peso: '' } }
  const [segundosTranscurridos, setSegundosTranscurridos] = useState(0)
  const [ocupado, setOcupado] = useState(false)
  const [camaraAbierta, setCamaraAbierta] = useState(false)
  const [subiendoFoto, setSubiendoFoto] = useState(false)
  const [gifModal, setGifModal] = useState(null)
  const [aviso, setAviso] = useState(null)

  const aplicarSesion = (ses) => {
    setSesionHoy(ses)
    if (ses?.dia_numero) setDiaSel(Number(ses.dia_numero))
    if (Array.isArray(ses?.ejercicios_completados)) {
      const map = {}
      for (const item of ses.ejercicios_completados) {
        if (item?.key) map[item.key] = { done: Boolean(item.done), peso: item.peso || '' }
      }
      setCompletados(map)
    }
    if (ses?.iniciado_at && ses.estado === 'en_curso') {
      setSegundosTranscurridos(Math.max(0, Math.floor((Date.now() - new Date(ses.iniciado_at).getTime()) / 1000)))
    }
  }

  useEffect(() => {
    let mounted = true
    if (esDemo) {
      const leerRutinaDemoGuardada = () => {
        try {
          const porAlumno = alumnoId ? localStorage.getItem(`kg_demo_rutina_alumno_${alumnoId}`) : null
          const raw = porAlumno || localStorage.getItem('kg_demo_rutina_ultima')
          if (raw) {
            const parsed = JSON.parse(raw)
            if (Array.isArray(parsed?.ejercicios_snapshot) && parsed.ejercicios_snapshot.length > 0) {
              return parsed
            }
          }
        } catch {}
        return null
      }

      const guardada = leerRutinaDemoGuardada()
      if (guardada) {
        setRutina(guardada)
        setDiaSel(1)
        setRequiereFotoOnline(true)
        setMinutosMinimos(0)
        setSesiones30d(12)
        setCargando(false)
      } else {
        fetchEjerciciosCatalogo()
          .then((cat) => {
            if (!mounted) return
            const ej = generarRutinaAutomatica({ enfoque: 'superior_inferior', nivel: 'intermedio', dias: 4, catalogo: cat })
            setRutina({
              id: 999,
              nombre: 'Tren Superior / Tren Inferior · Intermedio',
              nivel: 'intermedio',
              entrenador_nombre: entrenadorNombre || 'Coach INKognito',
              notas_entrenador: 'Calienta 5 min antes de iniciar. Controla la bajada en 2 segundos en cada repetición.',
              ejercicios_snapshot: ej,
            })
            setRequiereFotoOnline(true)
            setMinutosMinimos(0)
            setSesiones30d(12)
          })
          .catch(() => {})
          .finally(() => { if (mounted) setCargando(false) })
      }

      // Sincronización instantánea entre pestañas en local (Entrenador -> Portal del Alumno)
      const onStorage = (e) => {
        if (!e.key || (!e.key.startsWith('kg_demo_rutina_'))) return
        const fresh = leerRutinaDemoGuardada()
        if (fresh && mounted) {
          setRutina(fresh)
          setDiaSel(1)
        }
      }
      window.addEventListener('storage', onStorage)
      return () => { mounted = false; window.removeEventListener('storage', onStorage) }
    }

    if (!codigoQr) { setCargando(false); return }
    fetch(`${PANEL_URL}/api/gym-training-alumno/${encodeURIComponent(codigoQr)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!mounted || !d) return
        setRutina(d.rutina || null)
        setRequiereFotoOnline(Boolean(d.requiere_foto_online))
        setMinutosMinimos(Number(d.minutos_minimos_online ?? 20))
        setSesiones30d(Number(d.sesiones_validadas_30d || 0))
        if (d.sesion_hoy) aplicarSesion(d.sesion_hoy)
      })
      .catch(() => {})
      .finally(() => { if (mounted) setCargando(false) })
    return () => { mounted = false }
  }, [codigoQr, alumnoId, esDemo, entrenadorNombre])

  // Cronómetro en vivo mientras la sesión está en curso
  useEffect(() => {
    if (sesionHoy?.estado !== 'en_curso' || !sesionHoy?.iniciado_at) return
    const tick = () => {
      const secs = Math.max(0, Math.floor((Date.now() - new Date(sesionHoy.iniciado_at).getTime()) / 1000))
      setSegundosTranscurridos(secs)
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [sesionHoy?.estado, sesionHoy?.iniciado_at])

  const ejerciciosTodos = useMemo(() => {
    const raw = rutina?.ejercicios_snapshot
    return Array.isArray(raw) ? raw : []
  }, [rutina])

  const diasDisponibles = useMemo(() => {
    const set = new Set(ejerciciosTodos.map((e) => Number(e.dia_numero) || 1))
    return [...set].sort((a, b) => a - b)
  }, [ejerciciosTodos])

  const ejerciciosDia = useMemo(
    () => ejerciciosTodos.filter((e) => Number(e.dia_numero) === Number(diaSel)),
    [ejerciciosTodos, diaSel]
  )

  const completadosDiaCount = useMemo(
    () => ejerciciosDia.filter((e) => completados[e.ejercicio_key]?.done).length,
    [ejerciciosDia, completados]
  )

  if (cargando) return null
  if (!rutina) {
    return (
      <div className="rounded-none sm:rounded-3xl border-y sm:border border-zinc-200 bg-white px-5 py-7 sm:p-6 text-center space-y-2">
        <div className="w-11 h-11 rounded-2xl bg-zinc-100 text-zinc-700 flex items-center justify-center mx-auto">
          <Dumbbell size={20} />
        </div>
        <p className="text-sm font-black text-zinc-900">
          {entrenadorNombre ? `${entrenadorNombre} está preparando tu rutina` : 'Tu entrenador está preparando tu rutina'}
        </p>
        <p className="text-xs text-zinc-500 max-w-xs mx-auto leading-relaxed">
          Apenas te asignen tu plan de entrenamiento, verás aquí tus ejercicios con GIFs animados y el botón para iniciar y reportar tu entrenamiento del día.
        </p>
      </div>
    )
  }

  if (!paseDigitalActivo) {
    return (
      <div className="rounded-3xl border border-zinc-200 bg-white p-5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-black text-zinc-900 flex items-center gap-1.5">
            <Dumbbell size={14} /> Mi Rutina · Training Digital
          </p>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
            <Lock size={10} /> Pase Digital
          </span>
        </div>
        <p className="text-xs text-zinc-500 leading-relaxed">
          Tu entrenador ya te asignó <strong>{rutina.nombre}</strong> ({ejerciciosTodos.length} ejercicios con GIFs animados). Activa tu Pase Digital renovando en línea para desbloquear tu rutina interactiva.
        </p>
      </div>
    )
  }

  const persistirProgreso = (nextMap) => {
    if (esDemo || sesionHoy?.estado !== 'en_curso') return
    const payload = Object.entries(nextMap).map(([key, v]) => ({ key, done: !!v.done, peso: v.peso || '' }))
    fetch(`${PANEL_URL}/api/gym-training-sesion-progreso`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codigo_qr: codigoQr, ejercicios_completados: payload }),
    }).catch(() => {})
  }

  const toggleEjercicio = (key) => {
    setCompletados((prev) => {
      const cur = prev[key] || { done: false, peso: '' }
      const next = { ...prev, [key]: { ...cur, done: !cur.done } }
      persistirProgreso(next)
      return next
    })
  }

  const setPesoEjercicio = (key, peso) => {
    setCompletados((prev) => {
      const cur = prev[key] || { done: false, peso: '' }
      const next = { ...prev, [key]: { ...cur, peso } }
      persistirProgreso(next)
      return next
    })
  }

  const iniciarEntrenamiento = async () => {
    setAviso(null)
    setOcupado(true)
    try {
      if (esDemo) {
        aplicarSesion({
          id: Date.now(),
          dia_numero: diaSel,
          estado: 'en_curso',
          iniciado_at: new Date().toISOString(),
          ejercicios_completados: [],
        })
        return
      }
      const res = await fetch(`${PANEL_URL}/api/gym-training-sesion-iniciar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo_qr: codigoQr, dia_numero: diaSel }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No pudimos iniciar el entrenamiento.')
      aplicarSesion(data.sesion)
    } catch (e) {
      setAviso(e.message)
    } finally {
      setOcupado(false)
    }
  }

  const finalizarEntrenamiento = async () => {
    setAviso(null)
    setOcupado(true)
    const payload = Object.entries(completados).map(([key, v]) => ({ key, done: !!v.done, peso: v.peso || '' }))
    try {
      if (esDemo) {
        const nextEstado = requiereFotoOnline ? 'pendiente_foto' : 'validada'
        aplicarSesion({ ...sesionHoy, estado: nextEstado, finalizado_at: new Date().toISOString() })
        if (nextEstado === 'pendiente_foto') setCamaraAbierta(true)
        else setSesiones30d((n) => n + 1)
        return
      }
      const res = await fetch(`${PANEL_URL}/api/gym-training-sesion-finalizar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo_qr: codigoQr, ejercicios_completados: payload }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Aún no puedes finalizar el entrenamiento.')
      aplicarSesion(data.sesion)
      if (data.requiere_foto) {
        setCamaraAbierta(true)
      } else if (data.sesion?.estado === 'validada') {
        setSesiones30d((n) => n + 1)
        onSesionValidada?.()
      }
    } catch (e) {
      setAviso(e.message)
    } finally {
      setOcupado(false)
    }
  }

  const confirmarFotoEvidencia = async (file) => {
    if (!file) return
    setSubiendoFoto(true)
    setAviso(null)
    try {
      if (esDemo) {
        const reader = new FileReader()
        reader.onload = () => {
          aplicarSesion({ ...sesionHoy, estado: 'validada', foto_evidencia_url: String(reader.result) })
          setSesiones30d((n) => n + 1)
          setCamaraAbierta(false)
          setSubiendoFoto(false)
        }
        reader.readAsDataURL(file)
        return
      }
      const url = await subirImagenMedia(file, { folder: 'inkognito-gym-progreso', maxDimension: 1200 })
      const res = await fetch(`${PANEL_URL}/api/gym-training-sesion-foto`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo_qr: codigoQr, foto_evidencia_url: url }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No pudimos guardar la foto de comprobante.')
      aplicarSesion(data.sesion)
      setSesiones30d((n) => n + 1)
      setCamaraAbierta(false)
      onSesionValidada?.()
    } catch (e) {
      setAviso(e.message || 'No pudimos subir la foto. Intenta de nuevo.')
    } finally {
      if (!esDemo) setSubiendoFoto(false)
    }
  }

  const minutosActuales = Math.floor(segundosTranscurridos / 60)
  const faltanMin = Math.max(0, minutosMinimos - minutosActuales)
  const puedeFinalizarTiempo = !requiereFotoOnline || faltanMin === 0

  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
            Mi Rutina · Training Digital
          </p>
          <h3 className="text-base font-black text-zinc-900 mt-0.5">{rutina.nombre}</h3>
          {rutina.entrenador_nombre && (
            <p className="text-[11px] text-zinc-500">
              Diseñada por <strong>{rutina.entrenador_nombre}</strong> · {sesiones30d} sesiones validadas (30d)
            </p>
          )}
        </div>
        {sesionHoy?.estado === 'en_curso' && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 text-white text-xs font-mono font-bold">
            <Clock size={12} /> {formatCronometro(segundosTranscurridos)}
          </span>
        )}
      </div>

      {rutina.notas_entrenador && (
        <p className="text-xs text-zinc-600 bg-zinc-50 border border-zinc-100 rounded-xl px-3 py-2 leading-relaxed">
          {rutina.notas_entrenador}
        </p>
      )}

      {aviso && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold px-3 py-2">
          {aviso}
        </div>
      )}

      {/* BLINDAJE ANTI-DESCONEXIÓN: si el alumno finalizó pero se le fueron los datos o cerró la app antes de la foto */}
      {sesionHoy?.estado === 'pendiente_foto' && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-2.5">
          <p className="text-xs font-black text-amber-950 flex items-center gap-1.5">
            <Camera size={14} /> ¡Entrenamiento terminado! Solo falta tu foto en vivo
          </p>
          <p className="text-[11.5px] text-amber-900 leading-relaxed">
            Tu sesión quedó guardada aunque se hayan ido los datos o hayas salido. Toma una foto rápida desde tu cámara para validarla y sumar tu día al Ranking.
          </p>
          <button
            type="button"
            onClick={() => setCamaraAbierta(true)}
            className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Camera size={14} /> Tomar foto de comprobante ahora
          </button>
        </div>
      )}

      {sesionHoy?.estado === 'validada' && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0" />
            <div>
              <p className="text-xs font-black text-emerald-900">¡Entrenamiento de hoy validado!</p>
              <p className="text-[11px] text-emerald-700">Ya sumaste tu día al Ranking de Constancia.</p>
            </div>
          </div>
          <Flame size={18} className="text-emerald-600 flex-shrink-0" />
        </div>
      )}

      {/* Selector de días */}
      {diasDisponibles.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {diasDisponibles.map((d) => (
            <button
              key={d}
              type="button"
              disabled={sesionHoy?.estado === 'en_curso'}
              onClick={() => setDiaSel(d)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50 ${
                Number(diaSel) === d ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              Día {d}
            </button>
          ))}
        </div>
      )}

      {/* Lista de ejercicios del día con GIF animado real */}
      <div className="space-y-2.5">
        {ejerciciosDia.map((ej, i) => {
          const st = completados[ej.ejercicio_key] || { done: false, peso: '' }
          return (
            <div
              key={`${ej.ejercicio_key}-${i}`}
              className={`rounded-2xl border p-3 transition-colors ${
                st.done ? 'border-emerald-200 bg-emerald-50/50' : 'border-zinc-200 bg-zinc-50/60'
              }`}
            >
              <div className="flex items-center gap-3">
                {ej.gif_url ? (
                  <img
                    src={ej.gif_url}
                    alt={ej.nombre}
                    loading="lazy"
                    onClick={() => setGifModal(ej)}
                    className="w-16 h-16 rounded-xl object-cover bg-white border border-zinc-200 flex-shrink-0 cursor-pointer"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-zinc-200 flex items-center justify-center flex-shrink-0">
                    <Dumbbell size={18} className="text-zinc-500" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-black leading-snug ${st.done ? 'text-emerald-900 line-through' : 'text-zinc-900'}`}>
                    {ej.nombre}
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    <strong>{ej.series}×{ej.repeticiones}</strong> · Descanso {ej.descanso_seg}s · {MUSCULO_LABELS[ej.musculo_primario] || ej.musculo_primario}
                  </p>
                  {sesionHoy?.estado === 'en_curso' && (
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="text"
                        value={st.peso}
                        onChange={(e) => setPesoEjercicio(ej.ejercicio_key, e.target.value)}
                        placeholder="Peso (ej. 20kg)"
                        className="w-28 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] text-zinc-900 placeholder:text-zinc-400"
                      />
                      <button
                        type="button"
                        onClick={() => toggleEjercicio(ej.ejercicio_key)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                          st.done ? 'bg-emerald-600 text-white' : 'bg-zinc-900 text-white hover:bg-black'
                        }`}
                      >
                        {st.done ? '✓ Listo' : 'Marcar'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Botón principal de sesión (Iniciar / Finalizar) */}
      {!sesionHoy && (
        <button
          type="button"
          disabled={ocupado}
          onClick={iniciarEntrenamiento}
          className="w-full py-3 rounded-2xl bg-zinc-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {ocupado ? <LoaderCircle size={14} className="animate-spin" /> : <Play size={14} />}
          Iniciar entrenamiento · Día {diaSel}
        </button>
      )}

      {sesionHoy?.estado === 'en_curso' && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-[11px] text-zinc-500">
            <span>Progreso: <strong>{completadosDiaCount}/{ejerciciosDia.length}</strong> ejercicios</span>
            {requiereFotoOnline && faltanMin > 0 && (
              <span className="text-amber-700 font-semibold">Faltan {faltanMin} min para validar</span>
            )}
          </div>
          <button
            type="button"
            disabled={ocupado || !puedeFinalizarTiempo}
            onClick={finalizarEntrenamiento}
            className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {ocupado ? <LoaderCircle size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
            {puedeFinalizarTiempo
              ? (requiereFotoOnline ? 'Finalizar y tomar foto en vivo' : 'Finalizar entrenamiento')
              : `Disponible en ${faltanMin} min`}
          </button>
        </div>
      )}

      {/* Cámara en vivo directa (SIN galería) para comprobante de sesión online */}
      <CamaraProgresoModal
        open={camaraAbierta}
        onClose={() => setCamaraAbierta(false)}
        onConfirmFile={confirmarFotoEvidencia}
        subiendo={subiendoFoto}
      />

      {/* Modal GIF ampliado */}
      {gifModal && (
        <div className="fixed inset-0 z-[96] bg-black/80 flex items-center justify-center p-4" onClick={() => setGifModal(null)}>
          <div className="bg-white rounded-2xl max-w-sm w-full p-4 space-y-2.5 text-center" onClick={(e) => e.stopPropagation()}>
            <img src={gifModal.gif_url} alt={gifModal.nombre} className="w-full max-h-72 object-contain rounded-xl bg-zinc-50" />
            <p className="text-sm font-black text-zinc-900">{gifModal.nombre}</p>
            <p className="text-xs text-zinc-500">
              {gifModal.series}×{gifModal.repeticiones} · Descanso {gifModal.descanso_seg}s
            </p>
            {gifModal.notas && <p className="text-[11px] text-zinc-600 leading-relaxed">{gifModal.notas}</p>}
            <button type="button" onClick={() => setGifModal(null)} className="w-full py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold cursor-pointer">
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
