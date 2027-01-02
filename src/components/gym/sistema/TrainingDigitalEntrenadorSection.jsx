import { useEffect, useMemo, useRef, useState } from 'react'
import { Sparkles, Plus, Trash2, Save, Send, Search, Dumbbell, CheckCircle2, LoaderCircle, FolderOpen, ImagePlus, CreditCard, ExternalLink, Calendar, Pencil, Award } from 'lucide-react'
import SelectLimpio from '../../common/SelectLimpio'
import {
  ENFOQUES_RUTINA,
  GRUPOS_FILTRO,
  LUGARES_ENTRENO,
  MUSCULO_LABELS,
  NIVELES_RUTINA,
  OBJETIVOS_RUTINA,
  ejercicioAptoParaLugar,
  fetchEjerciciosCatalogo,
  generarRutinaAutomatica,
} from '../../../data/gymEjerciciosDb'
import { subirImagenMedia } from '../../../lib/mediaUpload'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

function normTxt(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export default function TrainingDigitalEntrenadorSection({
  seccion = 'rutinas', // 'rutinas' | 'planes' | 'perfil'
  token,
  esDemo = false,
  entrenador,
  onEntrenadorUpdated,
  alumnoActual,
  onFeedback,
}) {
  const [activo, setActivo] = useState(Boolean(entrenador?.training_digital_activo))
  const [cfgForm, setCfgForm] = useState({
    especialidad: entrenador?.especialidad || '',
    ciudad: entrenador?.ciudad || '',
    bio: entrenador?.bio || '',
    tarifa_online_cop: entrenador?.tarifa_online_cop || '',
    foto_url: entrenador?.foto_url || '',
  })
  const [guardandoCfg, setGuardandoCfg] = useState(false)
  const [subiendoLogo, setSubiendoLogo] = useState(false)
  const logoInputRef = useRef(null)

  // Certificados y diplomas del entrenador (hasta 6)
  const [certificados, setCertificados] = useState(() => (Array.isArray(entrenador?.certificados) ? entrenador.certificados : []))
  const [certForm, setCertForm] = useState({ titulo: '', institucion: '' })
  const [subiendoCert, setSubiendoCert] = useState(false)
  const [certZoom, setCertZoom] = useState(null)
  const certInputRef = useRef(null)

  // Catálogo completo de 1.323 ejercicios con GIF animado en español
  const [catalogo, setCatalogo] = useState([])
  const [cargandoCat, setCargandoCat] = useState(true)
  const [catError, setCatError] = useState(null)

  // Plantillas guardadas del entrenador
  const [plantillas, setPlantillas] = useState([])
  const [editPlantillaId, setEditPlantillaId] = useState(null)
  const [rutNombre, setRutNombre] = useState('Plan personalizado')
  const [enfoque, setEnfoque] = useState('superior_inferior')
  const [nivel, setNivel] = useState('intermedio')
  const [lugar, setLugar] = useState('gimnasio')
  const [objetivoRut, setObjetivoRut] = useState(alumnoActual?.objetivo || 'recomposicion')
  const [diasSemana, setDiasSemana] = useState('4')

  useEffect(() => {
    if (alumnoActual?.objetivo && OBJETIVOS_RUTINA.some((o) => o.id === alumnoActual.objetivo)) {
      setObjetivoRut(alumnoActual.objetivo)
    }
  }, [alumnoActual?.id, alumnoActual?.objetivo])
  const [diaActivo, setDiaActivo] = useState(1)
  const [ejercicios, setEjercicios] = useState([])
  const [notasCoach, setNotasCoach] = useState('')

  // Buscador 1 a 1 sobre los 1.323 GIFs
  const [busqEj, setBusqEj] = useState('')
  const [grupoEj, setGrupoEj] = useState('pecho')
  const [gifPreview, setGifPreview] = useState(null)

  const [guardandoTpl, setGuardandoTpl] = useState(false)
  const [asignando, setAsignando] = useState(false)
  const [estadoAccion, setEstadoAccion] = useState(null) // { tipo: 'ok' | 'err', texto: string }
  const [asignadoReciente, setAsignadoReciente] = useState(false)

  // Planes flexibles del entrenador (Mensual, Trimestral, Semestral, Anual o personalizado)
  const [planes, setPlanes] = useState([])
  const [editPlanId, setEditPlanId] = useState(null)
  const [planForm, setPlanForm] = useState({ nombre: '', duracion_preset: '30', duracion_custom: '', precio_cop: '', descripcion: '' })
  const [creandoPlan, setCreandoPlan] = useState(false)
  const [planMsg, setPlanMsg] = useState(null)

  useEffect(() => {
    setActivo(Boolean(entrenador?.training_digital_activo))
    setCfgForm({
      especialidad: entrenador?.especialidad || '',
      ciudad: entrenador?.ciudad || '',
      bio: entrenador?.bio || '',
      tarifa_online_cop: entrenador?.tarifa_online_cop || '',
      foto_url: entrenador?.foto_url || '',
    })
    if (Array.isArray(entrenador?.certificados)) {
      setCertificados(entrenador.certificados)
    }
  }, [entrenador])

  useEffect(() => {
    let mounted = true
    setCargandoCat(true)
    fetchEjerciciosCatalogo()
      .then((list) => {
        if (mounted) {
          setCatalogo(list)
          setCatError(null)
        }
      })
      .catch(() => {
        if (mounted) setCatError('No pudimos cargar el catálogo de ejercicios. Revisa tu conexión.')
      })
      .finally(() => {
        if (mounted) setCargandoCat(false)
      })
    return () => { mounted = false }
  }, [])

  const cargarPlantillas = () => {
    if (esDemo) {
      try {
        const raw = localStorage.getItem('kg_demo_plantillas_coach')
        if (raw) setPlantillas(JSON.parse(raw))
      } catch {}
      return
    }
    if (!token) return
    fetch(`${PANEL_URL}/api/gym-training-plantillas?token=${encodeURIComponent(token)}`)
      .then((r) => (r.ok ? r.json() : { plantillas: [] }))
      .then((d) => setPlantillas(d.plantillas || []))
      .catch(() => {})
  }

  useEffect(cargarPlantillas, [token, esDemo])

  const cargarPlanes = () => {
    if (esDemo) {
      try {
        const raw = localStorage.getItem('kg_demo_planes_coach')
        if (raw) {
          setPlanes(JSON.parse(raw))
          return
        }
      } catch {}
      const defaults = [
        { id: 101, nombre: 'Plan Mensual', duracion_dias: 30, precio_cop: 120000, descripcion: 'Rutina personalizada con GIFs, control de progreso y ranking nacional.' },
        { id: 102, nombre: 'Plan Trimestral', duracion_dias: 90, precio_cop: 310000, descripcion: '3 meses de acompañamiento continuo + ajustes mensuales de rutina.' },
        { id: 103, nombre: 'Plan Anual', duracion_dias: 365, precio_cop: 1080000, descripcion: 'Transformación completa todo el año con tarifa preferencial.' },
      ]
      setPlanes(defaults)
      return
    }
    if (!token) return
    fetch(`${PANEL_URL}/api/gym-training-planes?token=${encodeURIComponent(token)}`)
      .then((r) => (r.ok ? r.json() : { planes: [] }))
      .then((d) => setPlanes(d.planes || []))
      .catch(() => {})
  }

  useEffect(cargarPlanes, [token, esDemo])

  const PRESETS_DIAS = ['15', '30', '60', '90', '180', '365']

  const iniciarEdicionPlan = (p) => {
    const diasStr = String(p.duracion_dias || 30)
    const esPreset = PRESETS_DIAS.includes(diasStr)
    setEditPlanId(p.id)
    setPlanForm({
      nombre: p.nombre || '',
      duracion_preset: esPreset ? diasStr : 'custom',
      duracion_custom: esPreset ? '' : diasStr,
      precio_cop: String(p.precio_cop || ''),
      descripcion: p.descripcion || '',
    })
    setPlanMsg(null)
  }

  const cancelarEdicionPlan = () => {
    setEditPlanId(null)
    setPlanForm({ nombre: '', duracion_preset: '30', duracion_custom: '', precio_cop: '', descripcion: '' })
    setPlanMsg(null)
  }

  const crearPlanCoach = async (e) => {
    e.preventDefault()
    setPlanMsg(null)
    const dias = planForm.duracion_preset === 'custom'
      ? Math.max(1, parseInt(planForm.duracion_custom, 10) || 30)
      : parseInt(planForm.duracion_preset, 10) || 30
    const precio = Math.max(0, parseInt(planForm.precio_cop, 10) || 0)
    const nombre = planForm.nombre.trim()
    if (!nombre) { setPlanMsg({ tipo: 'err', texto: 'Escribe un nombre para el plan (ej. Plan Trimestral).' }); return }
    if (precio < 5000) { setPlanMsg({ tipo: 'err', texto: 'El precio mínimo del plan es $5.000 COP.' }); return }

    setCreandoPlan(true)
    try {
      if (esDemo) {
        const actualizado = { id: editPlanId || Date.now(), nombre, duracion_dias: dias, precio_cop: precio, descripcion: planForm.descripcion.trim() }
        setPlanes((prev) => {
          const base = editPlanId ? prev.filter((p) => p.id !== editPlanId) : prev
          const next = [...base, actualizado].sort((a, b) => a.duracion_dias - b.duracion_dias)
          try { localStorage.setItem('kg_demo_planes_coach', JSON.stringify(next)) } catch {}
          return next
        })
        const fueEdicion = Boolean(editPlanId)
        setEditPlanId(null)
        setPlanForm({ nombre: '', duracion_preset: '30', duracion_custom: '', precio_cop: '', descripcion: '' })
        setPlanMsg({ tipo: 'ok', texto: fueEdicion ? `✓ Plan "${nombre}" actualizado.` : `✓ Plan "${nombre}" agregado a tu ficha pública.` })
        return
      }
      const endpoint = editPlanId
        ? `${PANEL_URL}/api/gym-training-planes/${editPlanId}`
        : `${PANEL_URL}/api/gym-training-planes`
      const res = await fetch(endpoint, {
        method: editPlanId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          nombre,
          duracion_dias: dias,
          precio_cop: precio,
          descripcion: planForm.descripcion.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No se pudo guardar el plan.')
      const fueEdicion = Boolean(editPlanId)
      setEditPlanId(null)
      setPlanForm({ nombre: '', duracion_preset: '30', duracion_custom: '', precio_cop: '', descripcion: '' })
      setPlanMsg({ tipo: 'ok', texto: fueEdicion ? `✓ Plan "${nombre}" actualizado.` : `✓ Plan "${nombre}" publicado en tu ficha.` })
      cargarPlanes()
    } catch (err) {
      setPlanMsg({ tipo: 'err', texto: err.message })
    } finally {
      setCreandoPlan(false)
    }
  }

  const eliminarPlanCoach = async (planId) => {
    if (esDemo) {
      setPlanes((prev) => {
        const next = prev.filter((p) => p.id !== planId)
        try { localStorage.setItem('kg_demo_planes_coach', JSON.stringify(next)) } catch {}
        return next
      })
      return
    }
    await fetch(`${PANEL_URL}/api/gym-training-planes/${planId}?token=${encodeURIComponent(token)}`, { method: 'DELETE' })
    cargarPlanes()
  }

  const guardarConfigDigital = async (nextActivo = activo) => {
    setGuardandoCfg(true)
    try {
      if (esDemo) {
        setActivo(nextActivo)
        onEntrenadorUpdated?.({ ...entrenador, ...cfgForm, training_digital_activo: nextActivo })
        onFeedback?.(nextActivo ? 'Training Digital activado en modo demo.' : 'Training Digital desactivado.')
        return
      }
      const res = await fetch(`${PANEL_URL}/api/gym-training-config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          training_digital_activo: nextActivo,
          especialidad: cfgForm.especialidad,
          ciudad: cfgForm.ciudad,
          bio: cfgForm.bio,
          tarifa_online_cop: Number(cfgForm.tarifa_online_cop) || 0,
          foto_url: cfgForm.foto_url || undefined,
          certificados,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No se pudo guardar la configuración.')
      setActivo(Boolean(data.entrenador?.training_digital_activo))
      onEntrenadorUpdated?.({ ...entrenador, ...data.entrenador })
      onFeedback?.(data.entrenador?.training_digital_activo ? 'Training Digital activado y guardado.' : 'Configuración actualizada.')
    } catch (e) {
      onFeedback?.(e.message)
    } finally {
      setGuardandoCfg(false)
    }
  }

  const persistirCertificados = async (nuevaLista, mensajeOk) => {
    setCertificados(nuevaLista)
    if (esDemo) {
      try { localStorage.setItem('kg_demo_certificados_coach', JSON.stringify(nuevaLista)) } catch {}
      onEntrenadorUpdated?.({ ...entrenador, certificados: nuevaLista })
      onFeedback?.(mensajeOk)
      return
    }
    try {
      const res = await fetch(`${PANEL_URL}/api/gym-training-config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, certificados: nuevaLista }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No se pudieron guardar los certificados.')
      onEntrenadorUpdated?.({ ...entrenador, certificados: data.entrenador?.certificados || nuevaLista })
      onFeedback?.(mensajeOk)
    } catch (err) {
      onFeedback?.(err.message)
    }
  }

  const subirCertificado = async (file) => {
    if (!file) return
    if (certificados.length >= 6) {
      onFeedback?.('Puedes subir hasta 6 certificados o diplomas.')
      return
    }
    setSubiendoCert(true)
    try {
      const url = esDemo
        ? await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(String(fr.result)); fr.readAsDataURL(file) })
        : await subirImagenMedia(file, { folder: 'inkognito-gym-certificados', maxDimension: 1400 })
      if (!url) throw new Error('No pudimos subir el diploma.')
      const nuevo = {
        id: String(Date.now()),
        titulo: certForm.titulo.trim() || 'Certificado como Entrenador Deportivo',
        institucion: certForm.institucion.trim(),
        imagen_url: url,
      }
      const next = [...certificados, nuevo]
      setCertForm({ titulo: '', institucion: '' })
      await persistirCertificados(next, '✓ Certificado agregado y visible en tu ficha pública.')
    } catch (err) {
      onFeedback?.(err?.message || 'Error al subir el certificado.')
    } finally {
      setSubiendoCert(false)
    }
  }

  const eliminarCertificado = async (id) => {
    const next = certificados.filter((c) => c.id !== id)
    await persistirCertificados(next, 'Certificado eliminado.')
  }

  const handleGenerarAutomatica = () => {
    if (!catalogo.length) {
      onFeedback?.('Espera un segundo mientras termina de cargar el catálogo de ejercicios.')
      return
    }
    const generados = generarRutinaAutomatica({
      enfoque,
      nivel,
      dias: Number(diasSemana) || 4,
      lugar,
      objetivo: objetivoRut,
      catalogo,
    })
    const enfObj = ENFOQUES_RUTINA.find((e) => e.id === enfoque)
    const nivObj = NIVELES_RUTINA.find((n) => n.id === nivel)
    const lugObj = LUGARES_ENTRENO.find((l) => l.id === lugar)
    const objInfo = OBJETIVOS_RUTINA.find((o) => o.id === objetivoRut)
    setEditPlantillaId(null)
    setRutNombre(`${enfObj?.label || 'Rutina'} · ${objInfo?.label || nivObj?.label || ''}${lugar !== 'gimnasio' ? ' (Casa)' : ''}`.trim())
    setNotasCoach(`${objInfo?.nota || ''} Plan ${nivObj?.label?.toLowerCase() || 'intermedio'} de ${diasSemana} días · ${lugObj?.label || 'Gimnasio'}.`.trim())
    setEjercicios(generados)
    setDiaActivo(1)
    onFeedback?.(`Rutina automática generada para "${objInfo?.label || objetivoRut}" (${generados.length} ejercicios con GIF en ${diasSemana} días).`)
  }

  const resultadosBusqueda = useMemo(() => {
    const q = normTxt(busqEj).trim()
    return catalogo
      .filter((ej) => {
        if (!ejercicioAptoParaLugar(ej, lugar)) return false
        if (grupoEj !== 'todos' && ej.musculo_primario !== grupoEj) return false
        if (!q) return true
        return normTxt(ej.nombre).includes(q) || normTxt(ej.equipo).includes(q)
      })
      .slice(0, 24)
  }, [catalogo, busqEj, grupoEj, lugar])

  const agregarEjercicioManual = (ej) => {
    const cfg = NIVELES_RUTINA.find((n) => n.id === nivel) || NIVELES_RUTINA[1]
    const existentesDia = ejercicios.filter((x) => Number(x.dia_numero) === Number(diaActivo))
    const tituloDia = existentesDia[0]?.dia_titulo || `Día ${diaActivo}`
    setEjercicios((prev) => [
      ...prev,
      {
        dia_numero: Number(diaActivo),
        dia_titulo: tituloDia,
        ejercicio_key: ej.key,
        nombre: ej.nombre,
        musculo_primario: ej.musculo_primario,
        musculos_secundarios: ej.musculos_secundarios || [],
        gif_url: ej.gif_url,
        series: cfg.series,
        repeticiones: ej.patron === 'compuesto' ? cfg.repsComp : cfg.repsAisl,
        descanso_seg: cfg.descanso,
        notas: ej.instruccion || '',
        orden: existentesDia.length,
      },
    ])
  }

  const ejerciciosDelDia = useMemo(
    () => ejercicios.map((ej, idx) => ({ ...ej, _idx: idx })).filter((ej) => Number(ej.dia_numero) === Number(diaActivo)),
    [ejercicios, diaActivo]
  )

  const actualizarEjercicio = (idx, patch) => {
    setEjercicios((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)))
  }

  const eliminarEjercicio = (idx) => {
    setEjercicios((prev) => prev.filter((_, i) => i !== idx))
  }

  const guardarPlantilla = async () => {
    if (!ejercicios.length) {
      onFeedback?.('Agrega o genera al menos un ejercicio antes de guardar.')
      return
    }
    setGuardandoTpl(true)
    setEstadoAccion(null)
    try {
      if (esDemo) {
        const fake = { id: editPlantillaId || Date.now(), nombre: rutNombre, enfoque, nivel, dias_semana: Number(diasSemana) || 4, descripcion: notasCoach, ejercicios }
        setPlantillas((prev) => {
          const next = [fake, ...prev.filter((p) => p.id !== fake.id)]
          try { localStorage.setItem('kg_demo_plantillas_coach', JSON.stringify(next)) } catch {}
          return next
        })
        const okMsg = `✓ Plantilla "${rutNombre}" guardada en "Mis plantillas guardadas" (justo abajo).`
        setEstadoAccion({ tipo: 'ok', texto: okMsg })
        onFeedback?.(okMsg)
        return
      }
      const res = await fetch(`${PANEL_URL}/api/gym-training-plantillas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          id: editPlantillaId,
          nombre: rutNombre,
          enfoque,
          nivel,
          dias_semana: Number(diasSemana) || 4,
          descripcion: notasCoach,
          ejercicios,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No se pudo guardar la plantilla.')
      setEditPlantillaId(data.id)
      cargarPlantillas()
      const okMsg = `✓ Plantilla "${rutNombre}" guardada en "Mis plantillas guardadas" (justo abajo).`
      setEstadoAccion({ tipo: 'ok', texto: okMsg })
      onFeedback?.(okMsg)
    } catch (e) {
      setEstadoAccion({ tipo: 'err', texto: e.message })
      onFeedback?.(e.message)
    } finally {
      setGuardandoTpl(false)
    }
  }

  const asignarAlAlumno = async (plantillaOverride = null) => {
    setEstadoAccion(null)
    if (!alumnoActual) {
      const m = 'Selecciona un alumno en la lista de la izquierda para asignarle esta rutina.'
      setEstadoAccion({ tipo: 'err', texto: m })
      onFeedback?.(m)
      return
    }
    const listaFinal = plantillaOverride ? plantillaOverride.ejercicios : ejercicios
    if (!listaFinal?.length) {
      const m = 'Genera o agrega ejercicios antes de asignar la rutina.'
      setEstadoAccion({ tipo: 'err', texto: m })
      onFeedback?.(m)
      return
    }
    setAsignando(true)
    try {
      const nombreFinal = plantillaOverride?.nombre || rutNombre
      if (esDemo) {
        try {
          const snapshot = {
            id: Date.now(),
            alumno_id: alumnoActual.id,
            nombre: nombreFinal,
            enfoque: plantillaOverride?.enfoque || enfoque,
            nivel: plantillaOverride?.nivel || nivel,
            entrenador_nombre: entrenador?.nombre || 'Coach INKognito',
            notas_entrenador: notasCoach || '',
            ejercicios_snapshot: listaFinal,
            updated_at: new Date().toISOString(),
          }
          localStorage.setItem(`kg_demo_rutina_alumno_${alumnoActual.id}`, JSON.stringify(snapshot))
          // También guardar como última rutina demo para cualquier carnet demo abierto
          localStorage.setItem('kg_demo_rutina_ultima', JSON.stringify(snapshot))
        } catch {}
        const okMsg = `✓ Rutina "${nombreFinal}" (${listaFinal.length} ejercicios) enviada al portal de ${alumnoActual.nombre}.`
        setEstadoAccion({ tipo: 'ok', texto: okMsg })
        setAsignadoReciente(true)
        setTimeout(() => setAsignadoReciente(false), 3500)
        onFeedback?.(okMsg)
        return
      }
      const res = await fetch(`${PANEL_URL}/api/gym-training-asignar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          alumno_id: alumnoActual.id,
          plantilla_id: plantillaOverride?.id || editPlantillaId || null,
          nombre: nombreFinal,
          enfoque: plantillaOverride?.enfoque || enfoque,
          nivel: plantillaOverride?.nivel || nivel,
          ejercicios: listaFinal,
          notas_entrenador: notasCoach,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No se pudo asignar la rutina.')
      const okMsg = `✓ Rutina "${nombreFinal}" (${listaFinal.length} ejercicios) enviada al portal de ${alumnoActual.nombre}.`
      setEstadoAccion({ tipo: 'ok', texto: okMsg })
      setAsignadoReciente(true)
      setTimeout(() => setAsignadoReciente(false), 3500)
      onFeedback?.(okMsg)
    } catch (e) {
      setEstadoAccion({ tipo: 'err', texto: e.message })
      onFeedback?.(e.message)
    } finally {
      setAsignando(false)
    }
  }

  const eliminarPlantilla = async (id) => {
    if (esDemo) {
      setPlantillas((prev) => {
        const next = prev.filter((p) => p.id !== id)
        try { localStorage.setItem('kg_demo_plantillas_coach', JSON.stringify(next)) } catch {}
        return next
      })
      return
    }
    await fetch(`${PANEL_URL}/api/gym-training-plantillas/${id}?token=${encodeURIComponent(token)}`, { method: 'DELETE' })
    cargarPlantillas()
  }

  const inputCls = 'w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900'
  const numDias = Math.max(1, Math.min(6, Number(diasSemana) || 4))

  return (
    <div className="space-y-4">
      {/* Banner compacto si Training Digital está apagado en Rutinas o Planes */}
      {!activo && seccion !== 'perfil' && (
        <div className="rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-white px-4 py-5 md:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-black text-zinc-900 flex items-center gap-1.5">
              <Sparkles size={14} /> Activa Training Digital para usar esta sección
            </p>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              Al activarlo podrás crear rutinas con GIFs animados, publicar tus planes online y conectar tu Mercado Pago.
            </p>
          </div>
          <button
            type="button"
            disabled={guardandoCfg}
            onClick={() => guardarConfigDigital(true)}
            className="px-4 py-2 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-bold cursor-pointer"
          >
            {guardandoCfg ? 'Activando...' : 'Activar Training Digital'}
          </button>
        </div>
      )}

      {/* SECCIÓN PERFIL: Interruptor + Perfil público + Foto/Logo */}
      {seccion === 'perfil' && (
        <div className="rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-white px-4 py-4 md:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black text-zinc-900 flex items-center gap-1.5">
                <Sparkles size={14} className="text-zinc-900" /> Mi Perfil · Training Digital
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Configura tu marca personal para alumnos online y tu visibilidad en el directorio de entrenadores.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {activo && entrenador?.slug && (
                <a
                  href={`/gym/coach/${encodeURIComponent(entrenador.slug)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-[11px] font-bold text-zinc-700"
                >
                  Ver ficha pública <ExternalLink size={11} />
                </a>
              )}
              <button
                type="button"
                disabled={guardandoCfg}
                onClick={() => guardarConfigDigital(!activo)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  activo
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-zinc-900 text-white hover:bg-black'
                }`}
              >
                {guardandoCfg ? 'Guardando...' : activo ? '✓ Training Digital activo' : 'Activar Training Digital'}
              </button>
            </div>
          </div>

          {activo && (
            <div className="pt-3 border-t border-zinc-100 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] font-bold text-zinc-500">Especialidad</label>
                <input
                  value={cfgForm.especialidad}
                  onChange={(e) => setCfgForm((f) => ({ ...f, especialidad: e.target.value }))}
                  placeholder="Ej. Hipertrofia y recomposición"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-zinc-500">Ciudad</label>
                <input
                  value={cfgForm.ciudad}
                  onChange={(e) => setCfgForm((f) => ({ ...f, ciudad: e.target.value }))}
                  placeholder="Ej. Apartadó / Online"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-zinc-500">Tarifa base referencia (COP)</label>
                <input
                  type="number"
                  value={cfgForm.tarifa_online_cop}
                  onChange={(e) => setCfgForm((f) => ({ ...f, tarifa_online_cop: e.target.value }))}
                  placeholder="Ej. 120000"
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-3 flex flex-wrap items-center gap-2">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    setSubiendoLogo(true)
                    try {
                      const url = esDemo
                        ? await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(String(fr.result)); fr.readAsDataURL(file) })
                        : await subirImagenMedia(file, { folder: 'inkognito-gym-coaches', maxDimension: 600 })
                      if (url) {
                        setCfgForm((f) => ({ ...f, foto_url: url }))
                        onFeedback?.('Foto / logo de marca personal cargado. Toca "Guardar perfil" para aplicarlo.')
                      }
                    } catch (err) {
                      onFeedback?.(err?.message || 'No pudimos subir la imagen.')
                    } finally {
                      setSubiendoLogo(false)
                    }
                  }}
                />
                <button
                  type="button"
                  disabled={subiendoLogo}
                  onClick={() => logoInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-xs font-bold text-zinc-700 cursor-pointer flex-shrink-0"
                >
                  <ImagePlus size={13} /> {subiendoLogo ? 'Subiendo...' : cfgForm.foto_url ? 'Cambiar foto/logo' : 'Subir foto o logo'}
                </button>
                <input
                  value={cfgForm.bio}
                  onChange={(e) => setCfgForm((f) => ({ ...f, bio: e.target.value }))}
                  placeholder="Presentación corta para alumnos que te busquen en INKognito Gym..."
                  className={`${inputCls} flex-1 min-w-[180px]`}
                />
                <button
                  type="button"
                  disabled={guardandoCfg}
                  onClick={() => guardarConfigDigital(true)}
                  className="px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  Guardar perfil
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TARJETA DEDICADA: Certificados y Diplomas del Entrenador */}
      {seccion === 'perfil' && activo && (
        <div className="rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-white px-4 py-4 md:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-black text-zinc-900 flex items-center gap-1.5">
                <Award size={14} className="text-emerald-700" /> Certificados y Diplomas ({certificados.length}/6)
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Sube tus diplomas que te acreditan como entrenador deportivo. Aparecerán en el buscador y en tu ficha de pago para dar máxima confianza.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              value={certForm.titulo}
              onChange={(e) => setCertForm((f) => ({ ...f, titulo: e.target.value }))}
              placeholder="Título del diploma (Ej. Entrenador Personal Certificado)"
              className={inputCls}
            />
            <input
              value={certForm.institucion}
              onChange={(e) => setCertForm((f) => ({ ...f, institucion: e.target.value }))}
              placeholder="Institución / Academia (Ej. SENA, NSCA, ACSM...)"
              className={inputCls}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={certInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file) subirCertificado(file)
              }}
            />
            <button
              type="button"
              disabled={subiendoCert || certificados.length >= 6}
              onClick={() => certInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <ImagePlus size={13} /> {subiendoCert ? 'Subiendo diploma...' : 'Subir foto de certificado / diploma'}
            </button>
          </div>

          {certificados.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 border-t border-zinc-100">
              {certificados.map((c) => (
                <div key={c.id} className="rounded-xl border border-zinc-200 overflow-hidden bg-zinc-50 flex flex-col">
                  <button
                    type="button"
                    onClick={() => setCertZoom(c)}
                    className="aspect-[4/3] w-full bg-zinc-100 overflow-hidden cursor-pointer"
                  >
                    <img src={c.imagen_url} alt={c.titulo} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                  </button>
                  <div className="p-2 flex items-start justify-between gap-1.5">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-zinc-900 truncate">{c.titulo}</p>
                      {c.institucion && <p className="text-[10px] text-zinc-500 truncate">{c.institucion}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => eliminarCertificado(c.id)}
                      title="Eliminar certificado"
                      className="p-1 text-zinc-400 hover:text-red-600 cursor-pointer flex-shrink-0"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {certZoom && (
        <div className="fixed inset-0 z-[97] bg-black/85 flex items-center justify-center p-4" onClick={() => setCertZoom(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-4 space-y-2.5 text-center" onClick={(e) => e.stopPropagation()}>
            <img src={certZoom.imagen_url} alt={certZoom.titulo} className="w-full max-h-[70vh] object-contain rounded-xl bg-zinc-50" />
            <p className="text-sm font-black text-zinc-900">{certZoom.titulo}</p>
            {certZoom.institucion && <p className="text-xs text-zinc-500">{certZoom.institucion}</p>}
            <button type="button" onClick={() => setCertZoom(null)} className="w-full py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold cursor-pointer">
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* SECCIÓN PLANES Y COBROS: Mercado Pago + Crear/Editar plan ARRIBA + Lista de planes DEBAJO */}
      {activo && seccion === 'planes' && (
        <div className="rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-white px-4 py-4 md:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black text-zinc-900 flex items-center gap-1.5">
                <CreditCard size={14} className="text-zinc-900" /> Cobros online (Mercado Pago) y Planes
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Conecta tu Mercado Pago para que tus alumnos paguen antes de quedar activos en tu lista.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {entrenador?.slug && (
                <a
                  href={`/gym/coach/${encodeURIComponent(entrenador.slug)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-[11px] font-bold text-zinc-700"
                >
                  Ver ficha pública <ExternalLink size={11} />
                </a>
              )}
              {entrenador?.mp_conectado ? (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                  <CheckCircle2 size={12} /> Mercado Pago conectado
                </span>
              ) : esDemo ? (
                <button
                  type="button"
                  onClick={() => {
                    onEntrenadorUpdated?.({ ...entrenador, mp_conectado: true })
                    onFeedback?.('✓ Mercado Pago conectado en modo demo.')
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold cursor-pointer"
                >
                  <CreditCard size={12} /> Conectar Mercado Pago
                </button>
              ) : (
                <a
                  href={`${PANEL_URL}/api/gym-training-mp-conectar?token=${encodeURIComponent(token)}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold"
                >
                  <CreditCard size={12} /> Conectar mi Mercado Pago
                </a>
              )}
            </div>
          </div>

          <div className="rounded-xl bg-zinc-50 border border-zinc-200 px-3 py-2 text-[11px] text-zinc-600 leading-relaxed">
            El valor de tus planes llega directo a tu cuenta de <strong>Mercado Pago</strong>. INKognito agrega una tarifa fija de <strong>$2.000 COP</strong> al alumno por transacción (Mercado Pago descuenta su comisión propia).
          </div>

          {/* Formulario ARRIBA para crear o editar un plan */}
          <form
            onSubmit={crearPlanCoach}
            className={`rounded-2xl border p-3.5 space-y-2.5 ${
              editPlanId ? 'border-zinc-900 bg-zinc-50' : 'border-zinc-200 bg-zinc-50/50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-black text-zinc-900">
                {editPlanId ? `Editando plan: ${planForm.nombre || 'Plan'}` : 'Crear nuevo plan'}
              </p>
              {editPlanId && (
                <button
                  type="button"
                  onClick={cancelarEdicionPlan}
                  className="text-[11px] font-bold text-zinc-500 hover:text-zinc-900 cursor-pointer"
                >
                  Cancelar edición
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                value={planForm.nombre}
                onChange={(e) => setPlanForm((f) => ({ ...f, nombre: e.target.value }))}
                placeholder="Ej. Plan Trimestral"
                className={inputCls}
              />
              <SelectLimpio
                value={planForm.duracion_preset}
                onChange={(v) => setPlanForm((f) => ({ ...f, duracion_preset: v }))}
                options={[
                  { value: '15', label: 'Quincenal (15 días)' },
                  { value: '30', label: 'Mensual (30 días)' },
                  { value: '60', label: 'Bimestral (60 días)' },
                  { value: '90', label: 'Trimestral (90 días)' },
                  { value: '180', label: 'Semestral (180 días)' },
                  { value: '365', label: 'Anual (365 días)' },
                  { value: 'custom', label: 'Personalizado (días)' },
                ]}
                className={inputCls}
              />
              <input
                type="number"
                min={5000}
                value={planForm.precio_cop}
                onChange={(e) => setPlanForm((f) => ({ ...f, precio_cop: e.target.value }))}
                placeholder="Precio COP (ej. 310000)"
                className={inputCls}
              />
            </div>
            {planForm.duracion_preset === 'custom' && (
              <input
                type="number"
                min={1}
                max={730}
                value={planForm.duracion_custom}
                onChange={(e) => setPlanForm((f) => ({ ...f, duracion_custom: e.target.value }))}
                placeholder="¿Cuántos días dura este plan? (ej. 45)"
                className={inputCls}
              />
            )}
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={planForm.descripcion}
                onChange={(e) => setPlanForm((f) => ({ ...f, descripcion: e.target.value }))}
                placeholder="Descripción breve (qué incluye este plan)..."
                className={`${inputCls} flex-1 min-w-[180px]`}
              />
              <button
                type="submit"
                disabled={creandoPlan}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {editPlanId ? <Save size={13} /> : <Plus size={13} />}
                {creandoPlan ? 'Guardando...' : editPlanId ? 'Guardar cambios' : 'Agregar plan'}
              </button>
            </div>
            {planMsg && (
              <p className={`text-[11px] font-semibold ${planMsg.tipo === 'ok' ? 'text-emerald-700' : 'text-red-600'}`}>
                {planMsg.texto}
              </p>
            )}
          </form>

          {/* Lista de planes activos DEBAJO con Editar y Eliminar */}
          <div className="space-y-2">
            <p className="text-[11px] font-black text-zinc-800 flex items-center gap-1.5">
              <Calendar size={12} /> Mis planes publicados ({planes.length})
            </p>
            {planes.length === 0 ? (
              <p className="text-[11px] text-zinc-500 rounded-xl border border-dashed border-zinc-200 p-4 text-center">
                Aún no has creado planes. Usa el formulario de arriba para publicar planes Mensual, Trimestral, Semestral o Anual.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {planes.map((p) => {
                  const editando = editPlanId === p.id
                  return (
                    <div
                      key={p.id}
                      className={`rounded-xl border p-3 flex items-start justify-between gap-2 transition-colors ${
                        editando ? 'border-zinc-900 bg-zinc-50' : 'border-zinc-200 bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-xs font-black text-zinc-900">{p.nombre}</p>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-200/80 text-zinc-700">
                            {p.duracion_dias} días
                          </span>
                        </div>
                        <p className="text-xs font-black text-emerald-700 mt-0.5">
                          ${Number(p.precio_cop).toLocaleString('es-CO')} COP
                        </p>
                        {p.descripcion && (
                          <p className="text-[10.5px] text-zinc-500 mt-0.5 line-clamp-2">{p.descripcion}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => iniciarEdicionPlan(p)}
                          title="Editar plan"
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (editPlanId === p.id) cancelarEdicionPlan()
                            eliminarPlanCoach(p.id)
                          }}
                          title="Eliminar plan"
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECCIÓN RUTINAS: Constructor + Plantillas + Buscador 1 a 1 */}
      {activo && seccion === 'rutinas' && (
        <>
          {/* 2. Generador Automático Inteligente */}
          <div className="rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-white px-4 py-4 md:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-black text-zinc-900">Constructor de Rutinas (Automático + Manual)</p>
                <p className="text-[11px] text-zinc-500">
                  {cargandoCat
                    ? 'Cargando catálogo de 1.323 ejercicios con GIFs en español…'
                    : catError || `Catálogo listo: ${catalogo.length.toLocaleString('es-CO')} ejercicios con GIF animado.`}
                </p>
              </div>
              {alumnoActual && (
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-700">
                  Alumno seleccionado: {alumnoActual.nombre}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
              <div className="sm:col-span-2">
                <label className="text-[10px] font-bold text-zinc-500 block mb-1">
                  Objetivo del alumno {alumnoActual?.objetivo ? '(tomado automáticamente de su ficha)' : ''}
                </label>
                <SelectLimpio
                  value={objetivoRut}
                  onChange={setObjetivoRut}
                  options={OBJETIVOS_RUTINA.map((o) => ({ value: o.id, label: o.label }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-zinc-500 block mb-1">Enfoque / División</label>
                <SelectLimpio
                  value={enfoque}
                  onChange={setEnfoque}
                  options={ENFOQUES_RUTINA.map((e) => ({ value: e.id, label: e.label }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-zinc-500 block mb-1">Lugar de entreno</label>
                <SelectLimpio
                  value={lugar}
                  onChange={setLugar}
                  options={LUGARES_ENTRENO.map((l) => ({ value: l.id, label: l.label }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-zinc-500 block mb-1">Nivel</label>
                <SelectLimpio
                  value={nivel}
                  onChange={setNivel}
                  options={NIVELES_RUTINA.map((n) => ({ value: n.id, label: n.label }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-zinc-500 block mb-1">Días por semana</label>
                <SelectLimpio
                  value={diasSemana}
                  onChange={(v) => {
                    setDiasSemana(v)
                    if (diaActivo > Number(v)) setDiaActivo(1)
                  }}
                  options={[1, 2, 3, 4, 5, 6].map((d) => ({ value: String(d), label: `${d} ${d === 1 ? 'día' : 'días'}` }))}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={cargandoCat || !catalogo.length}
                onClick={handleGenerarAutomatica}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {cargandoCat ? <LoaderCircle size={13} className="animate-spin" /> : <Sparkles size={13} />}
                Generar rutina automática
              </button>
              <input
                value={rutNombre}
                onChange={(e) => setRutNombre(e.target.value)}
                placeholder="Nombre de la rutina..."
                className={`${inputCls} flex-1 min-w-[180px]`}
              />
            </div>

            {/* Selector de días */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {Array.from({ length: numDias }, (_, i) => i + 1).map((d) => {
                const countDia = ejercicios.filter((x) => Number(x.dia_numero) === d).length
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDiaActivo(d)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      diaActivo === d
                        ? 'bg-zinc-900 text-white'
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                    }`}
                  >
                    Día {d} ({countDia})
                  </button>
                )
              })}
            </div>

            {/* Ejercicios del día activo */}
            <div className="space-y-2">
              {ejerciciosDelDia.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50 p-4 text-center text-xs text-zinc-500">
                  Sin ejercicios en el Día {diaActivo}. Usa <strong>Generar rutina automática</strong> o agrégalos uno por uno abajo.
                </div>
              ) : (
                ejerciciosDelDia.map((ej) => (
                  <div key={`${ej.ejercicio_key}-${ej._idx}`} className="flex flex-col sm:flex-row sm:items-center gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50/70 p-2.5">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      {ej.gif_url ? (
                        <img
                          src={ej.gif_url}
                          alt={ej.nombre}
                          loading="lazy"
                          onClick={() => setGifPreview(ej)}
                          className="w-14 h-14 rounded-lg object-cover bg-white border border-zinc-200 flex-shrink-0 cursor-pointer"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-lg bg-zinc-200 flex items-center justify-center flex-shrink-0">
                          <Dumbbell size={16} className="text-zinc-500" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-zinc-900 truncate">{ej.nombre}</p>
                        <p className="text-[10.5px] text-zinc-500">
                          {MUSCULO_LABELS[ej.musculo_primario] || ej.musculo_primario}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <div className="w-14">
                        <label className="text-[9px] font-bold text-zinc-400 block">Series</label>
                        <input
                          type="number"
                          min="1"
                          max="12"
                          value={ej.series}
                          onChange={(e) => actualizarEjercicio(ej._idx, { series: Number(e.target.value) || 1 })}
                          className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-bold text-center"
                        />
                      </div>
                      <div className="w-20">
                        <label className="text-[9px] font-bold text-zinc-400 block">Reps</label>
                        <input
                          type="text"
                          value={ej.repeticiones}
                          onChange={(e) => actualizarEjercicio(ej._idx, { repeticiones: e.target.value })}
                          className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-bold text-center"
                        />
                      </div>
                      <div className="w-16">
                        <label className="text-[9px] font-bold text-zinc-400 block">Desc (s)</label>
                        <input
                          type="number"
                          min="15"
                          max="300"
                          step="15"
                          value={ej.descanso_seg}
                          onChange={(e) => actualizarEjercicio(ej._idx, { descanso_seg: Number(e.target.value) || 60 })}
                          className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-bold text-center"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => eliminarEjercicio(ej._idx)}
                        aria-label="Quitar ejercicio"
                        className="mt-3 p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <input
              value={notasCoach}
              onChange={(e) => setNotasCoach(e.target.value)}
              placeholder="Indicaciones generales para el alumno (calentamiento, cadencia, cardio)..."
              className={inputCls}
            />

            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={guardandoTpl || !ejercicios.length}
                  onClick={guardarPlantilla}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-zinc-900 text-zinc-900 hover:bg-zinc-100 text-xs font-bold cursor-pointer disabled:opacity-40"
                >
                  <Save size={13} /> {guardandoTpl ? 'Guardando...' : 'Guardar plantilla'}
                </button>
                <button
                  type="button"
                  disabled={asignando || !ejercicios.length || !alumnoActual}
                  onClick={() => asignarAlAlumno(null)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-white text-xs font-bold cursor-pointer disabled:opacity-40 transition-colors ${
                    asignadoReciente ? 'bg-emerald-700' : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {asignadoReciente ? <CheckCircle2 size={13} /> : <Send size={13} />}
                  {asignando
                    ? 'Enviando...'
                    : asignadoReciente
                      ? `Enviada a ${alumnoActual?.nombre?.split(' ')[0] || 'alumno'}`
                      : alumnoActual
                        ? `Asignar a ${alumnoActual.nombre.split(' ')[0]}`
                        : 'Selecciona un alumno'}
                </button>
              </div>
              {estadoAccion && (
                <p className={`text-xs font-semibold rounded-xl px-3 py-2 border ${
                  estadoAccion.tipo === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                  {estadoAccion.texto}
                </p>
              )}
            </div>
          </div>

          {/* 3. Plantillas guardadas del entrenador (justo debajo del botón Guardar plantilla) */}
          {plantillas.length > 0 && (
            <div className="rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-white px-4 py-4 md:p-4 space-y-2.5">
              <p className="text-xs font-black text-zinc-900 flex items-center gap-1.5">
                <FolderOpen size={14} /> Mis plantillas guardadas ({plantillas.length})
              </p>
              <div className="space-y-2">
                {plantillas.map((tpl) => (
                  <div key={tpl.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-100 bg-zinc-50 p-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-zinc-900 truncate">{tpl.nombre}</p>
                      <p className="text-[10.5px] text-zinc-500">
                        {tpl.dias_semana} días · {(tpl.ejercicios || []).length} ejercicios · Nivel {tpl.nivel}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditPlantillaId(tpl.id)
                          setRutNombre(tpl.nombre)
                          setEnfoque(tpl.enfoque || 'full_body')
                          setNivel(tpl.nivel || 'intermedio')
                          setDiasSemana(String(tpl.dias_semana || 4))
                          setNotasCoach(tpl.descripcion || '')
                          setEjercicios(tpl.ejercicios || [])
                          setDiaActivo(1)
                        }}
                        className="px-2.5 py-1 rounded-full border border-zinc-300 bg-white text-[11px] font-bold text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                      >
                        Editar
                      </button>
                      {alumnoActual && (
                        <button
                          type="button"
                          disabled={asignando}
                          onClick={() => asignarAlAlumno(tpl)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700 cursor-pointer"
                        >
                          <CheckCircle2 size={11} /> Asignar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => eliminarPlantilla(tpl.id)}
                        className="p-1 text-zinc-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Buscador 1 a 1 sobre los 1.323 GIFs */}
          <div className="rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-white px-4 py-4 md:p-4 space-y-3">
            <p className="text-xs font-black text-zinc-900">Agregar ejercicios al Día {diaActivo} (Catálogo de 1.323 GIFs)</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="relative sm:col-span-2">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  value={busqEj}
                  onChange={(e) => setBusqEj(e.target.value)}
                  placeholder="Buscar por nombre o equipo (ej. press, sentadilla, polea)..."
                  className={`${inputCls} pl-8`}
                />
              </div>
              <SelectLimpio
                value={grupoEj}
                onChange={setGrupoEj}
                options={GRUPOS_FILTRO.map((g) => ({ value: g.id, label: g.label }))}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[320px] overflow-y-auto pr-1">
              {resultadosBusqueda.map((ej) => (
                <div key={ej.key} className="flex items-center justify-between gap-2 rounded-xl border border-zinc-100 bg-zinc-50 p-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={ej.gif_url}
                      alt={ej.nombre}
                      loading="lazy"
                      onClick={() => setGifPreview(ej)}
                      className="w-12 h-12 rounded-lg object-cover bg-white border border-zinc-200 flex-shrink-0 cursor-pointer"
                    />
                    <div className="min-w-0">
                      <p className="text-[11.5px] font-bold text-zinc-900 truncate">{ej.nombre}</p>
                      <p className="text-[10px] text-zinc-500 truncate">
                        {MUSCULO_LABELS[ej.musculo_primario] || ej.musculo_primario} · {ej.equipo}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => agregarEjercicioManual(ej)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-zinc-900 hover:bg-black text-white text-[10.5px] font-bold flex-shrink-0 cursor-pointer"
                  >
                    <Plus size={11} /> Sumar
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Modal vista previa grande del GIF */}
      {gifPreview && (
        <div className="fixed inset-0 z-[96] bg-black/80 flex items-center justify-center p-4" onClick={() => setGifPreview(null)}>
          <div className="bg-white rounded-2xl max-w-sm w-full p-4 space-y-2.5 text-center" onClick={(e) => e.stopPropagation()}>
            <img src={gifPreview.gif_url} alt={gifPreview.nombre} className="w-full max-h-72 object-contain rounded-xl bg-zinc-50" />
            <p className="text-sm font-black text-zinc-900">{gifPreview.nombre}</p>
            <p className="text-xs text-zinc-500">{MUSCULO_LABELS[gifPreview.musculo_primario] || gifPreview.musculo_primario}</p>
            {gifPreview.notas && <p className="text-[11px] text-zinc-600 leading-relaxed">{gifPreview.notas}</p>}
            <button type="button" onClick={() => setGifPreview(null)} className="w-full py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold cursor-pointer">
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
