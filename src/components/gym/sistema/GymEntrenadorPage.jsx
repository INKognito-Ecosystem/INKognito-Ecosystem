import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Dumbbell, Activity, Camera, ImagePlus, Eye, Search, UserCheck, Lock, Sparkles, CreditCard, Users, X, Phone, Mail, Target, Calendar, FlaskConical, Award, CheckCircle2 } from 'lucide-react'
import CamaraProgresoModal from './CamaraProgresoModal'
import CalculadoraComposicionCard from './CalculadoraComposicionCard'
import TrainingDigitalEntrenadorSection from './TrainingDigitalEntrenadorSection'
import EstudioSupleOwnerPanel from '../../suplementos/EstudioSupleOwnerPanel'
import { DEMO_GYM_DATA } from '../../../data/demoGymSystem'
import { subirImagenMedia } from '../../../lib/mediaUpload'
import { guardarSesionCoach, leerTokenCoach } from '../../../lib/gymSystem'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export function meta() {
  return [{ title: 'Espacio de Entrenador | INKognito Gym System' }]
}

export default function GymEntrenadorPage() {
  const [searchParams] = useSearchParams()
  const tokenUrl = searchParams.get('token') || ''
  const token = tokenUrl || (typeof window !== 'undefined' ? (leerTokenCoach() || '') : '')
  const mpStatus = searchParams.get('mp') || ''
  const bienvenidaUrl = searchParams.get('bienvenida') === '1'
  const esDemoOnline = import.meta.env.DEV && searchParams.get('demo') === 'online'
  const esDemo = import.meta.env.DEV && (searchParams.get('demo') === '1' || esDemoOnline || token.startsWith('demo-coach-'))

  const [bienvenidaAbierta, setBienvenidaAbierta] = useState(false)

  useEffect(() => {
    if (tokenUrl && !esDemo) {
      guardarSesionCoach(tokenUrl)
    }
  }, [tokenUrl, esDemo])

  const [cargando, setCargando] = useState(!esDemo)
  const [error, setError] = useState(null)
  const [msg, setMsg] = useState(
    mpStatus === 'ok'
      ? '✓ ¡Cuenta de Mercado Pago conectada! Ya puedes recibir inscripciones y pagos online en tu ficha pública.'
      : mpStatus === 'error'
        ? 'No pudimos completar la conexión con Mercado Pago. Intenta nuevamente.'
        : null
  )

  const demoCoach = useMemo(() => {
    if (esDemoOnline) {
      return {
        id: 901,
        nombre: 'Carlos Fit Coaching',
        slug: 'carlos-fit-coaching',
        especialidad: 'Hipertrofia y Recomposición Online',
        ciudad: 'Colombia · 100% Online',
        bio: 'Asesorías personalizadas a distancia con rutinas en GIF y control antropométrico.',
        tarifa_online_cop: 120000,
        es_independiente: true,
        training_digital_activo: true,
        mp_conectado: true,
      }
    }
    const list = DEMO_GYM_DATA.entrenadores || []
    const base = list.find((e) => e.token_acceso === token) || list[0]
    return base ? { ...base, slug: base.slug || 'prof-carlos-perez', mp_conectado: false } : null
  }, [token, esDemoOnline])

  const [entrenador, setEntrenador] = useState(esDemo ? demoCoach : null)
  const [gym, setGym] = useState(
    esDemo
      ? (esDemoOnline
          ? { nombre: 'Entrenador Independiente · Online', ciudad: 'Colombia', es_pro: true }
          : { nombre: DEMO_GYM_DATA.gym.nombre, ciudad: DEMO_GYM_DATA.gym.ciudad, es_pro: DEMO_GYM_DATA.gym.plan_saas === 'pro' })
      : null
  )
  const demoMisAlumnos = useMemo(() => {
    if (esDemoOnline) {
      return [
        { id: 9001, nombre: 'Andrés Morales (Bogotá)', documento: '1032445566', telefono: '573104445566', email: 'andres.morales@correo.com', objetivo: 'hipertrofia', plan_nombre: 'Plan Trimestral', fecha_vencimiento: '2027-03-16', modalidad: 'online', es_online: true, dias_restantes: 74, valoraciones_count: 2 },
        { id: 9002, nombre: 'Laura Gómez (Medellín)', documento: '1017889900', telefono: '573158889900', email: 'laura.gomez@correo.com', objetivo: 'recomposicion', plan_nombre: 'Plan Mensual', fecha_vencimiento: '2027-01-05', modalidad: 'online', es_online: true, dias_restantes: 4, valoraciones_count: 1 },
      ]
    }
    const delGym = DEMO_GYM_DATA.alumnos
      .filter((a) => a.entrenador_id === demoCoach?.id)
      .map((a) => ({ ...a, es_online: false, modalidad: 'presencial', dias_restantes: a.dias_restantes ?? 18 }))
    return [
      ...delGym,
      { id: 9099, nombre: 'Andrés Morales (Bogotá)', documento: '1032445566', telefono: '573104445566', email: 'andres.morales@correo.com', objetivo: 'hipertrofia', plan_nombre: 'Plan Trimestral', fecha_vencimiento: '2027-03-16', modalidad: 'online', es_online: true, dias_restantes: 74, valoraciones_count: 2 },
    ]
  }, [demoCoach, esDemoOnline])
  const [alumnos, setAlumnos] = useState(esDemo ? demoMisAlumnos : [])
  const [supleTienda, setSupleTienda] = useState(null)
  const [activandoSuple, setActivandoSuple] = useState(false)
  const [supleForm, setSupleForm] = useState({ nombre: '', usar_mismo_correo: true, email: '' })
  const [supleErr, setSupleErr] = useState(null)
  const [vistaCoach, setVistaCoach] = useState(mpStatus ? 'planes' : 'alumnos') // 'perfil' | 'alumnos' | 'planes' | 'suple'

  useEffect(() => {
    if (!entrenador?.id) return
    if (import.meta.env.DEV && bienvenidaUrl) {
      setBienvenidaAbierta(true)
      return
    }
    if (!entrenador.es_independiente && !bienvenidaUrl) return
    const key = `kg_coach_bienvenida_vista_${entrenador.id}`
    try {
      if (!localStorage.getItem(key)) {
        setBienvenidaAbierta(true)
      }
    } catch {}
  }, [entrenador?.id, entrenador?.es_independiente, bienvenidaUrl])

  const cerrarBienvenida = () => {
    if (entrenador?.id) {
      try { localStorage.setItem(`kg_coach_bienvenida_vista_${entrenador.id}`, '1') } catch {}
    }
    setBienvenidaAbierta(false)
    setVistaCoach('perfil')
  }
  const [subVistaAlumno, setSubVistaAlumno] = useState(esDemoOnline ? 'rutinas' : 'valoracion') // 'rutinas' | 'valoracion'
  const [alumnoModal, setAlumnoModal] = useState(null)
  const [filtroOrigen, setFiltroOrigen] = useState('todos') // 'todos' | 'gym' | 'online'
  const [busq, setBusq] = useState('')
  const [alumnoId, setAlumnoId] = useState(esDemo ? (demoMisAlumnos[0]?.id || '') : '')

  const [historial, setHistorial] = useState([])
  const [demoAntroMap, setDemoAntroMap] = useState(DEMO_GYM_DATA.antropometria_por_alumno)
  const [uploadCfg, setUploadCfg] = useState({ cloud_name: null, upload_preset: null })
  const [camaraAbierta, setCamaraAbierta] = useState(false)
  const [subiendoFoto, setSubiendoFoto] = useState(false)
  const [fotoAmpliada, setFotoAmpliada] = useState(null)
  const galeriaRef = useRef(null)

  const [form, setForm] = useState({
    fecha: '', peso_kg: '', estatura_cm: '', grasa_pct: '', musculo_pct: '',
    pecho_cm: '', cintura_cm: '', abdomen_cm: '', brazo_der_cm: '', muslo_der_cm: '',
    notas: '', fotos: [], autoriza_fotos: false,
  })

  useEffect(() => {
    fetch(`${PANEL_URL}/api/upload-config`)
      .then((r) => (r.ok ? r.json() : {}))
      .then((d) => setUploadCfg({ cloud_name: d.cloud_name || null, upload_preset: d.upload_preset || null }))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (esDemo) return
    if (!token) {
      setError('Enlace de entrenador no válido. Pide tu enlace privado al administrador del gimnasio.')
      setCargando(false)
      return
    }
    fetch(`${PANEL_URL}/api/gym-entrenador-panel?token=${encodeURIComponent(token)}`)
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok) throw new Error(d.error || 'Enlace inválido.')
        setEntrenador(d.entrenador)
        setGym(d.gym)
        setAlumnos(d.alumnos || [])
        setSupleTienda(d.suple_tienda || null)
        if (d.suple_tienda?.id && d.suple_tienda?.token_acceso) {
          try { localStorage.setItem(`suple_edit_token_${d.suple_tienda.id}`, d.suple_tienda.token_acceso) } catch {}
        }
        if (d.alumnos?.[0]) setAlumnoId(d.alumnos[0].id)
      })
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }, [token, esDemo])

  useEffect(() => {
    if (!alumnoId) { setHistorial([]); return }
    if (esDemo) {
      setHistorial(demoAntroMap[Number(alumnoId)] || [])
      return
    }
    if (!token) return
    fetch(`${PANEL_URL}/api/gym-entrenador-antropometria?token=${encodeURIComponent(token)}&alumno_id=${alumnoId}`)
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setHistorial(d.items || []))
      .catch(() => {})
  }, [alumnoId, esDemo, token, demoAntroMap])

  const imcAuto = useMemo(() => {
    const p = Number(form.peso_kg)
    const e = Number(form.estatura_cm)
    if (p > 0 && e > 50) return (p / Math.pow(e / 100, 2)).toFixed(1)
    return null
  }, [form.peso_kg, form.estatura_cm])

  const conteoOrigen = useMemo(() => {
    let gymCount = 0
    let onlineCount = 0
    for (const a of alumnos) {
      const esOnline = Boolean(a.es_online || a.modalidad === 'online' || !a.gimnasio_id)
      if (esOnline) onlineCount += 1
      else gymCount += 1
    }
    return { todos: alumnos.length, gym: gymCount, online: onlineCount }
  }, [alumnos])

  const alumnosVisibles = useMemo(() => {
    const q = busq.trim().toLowerCase()
    return alumnos.filter((a) => {
      const esOnline = Boolean(a.es_online || a.modalidad === 'online' || !a.gimnasio_id)
      if (filtroOrigen === 'online' && !esOnline) return false
      if (filtroOrigen === 'gym' && esOnline) return false
      if (!q) return true
      return (a.nombre || '').toLowerCase().includes(q) || (a.documento || '').toLowerCase().includes(q)
    })
  }, [alumnos, busq, filtroOrigen])

  const subirFoto = async (file) => {
    if (!file) return
    if (esDemo) {
      const reader = new FileReader()
      reader.onload = () => setForm((f) => ({ ...f, fotos: [...(f.fotos || []), String(reader.result)].slice(0, 3) }))
      reader.readAsDataURL(file)
      return
    }
    setSubiendoFoto(true)
    try {
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-gym-progreso',
        maxDimension: 1400,
      })
      if (url) setForm((f) => ({ ...f, fotos: [...(f.fotos || []), url].slice(0, 3) }))
    } catch (err) {
      setMsg(err?.message || 'No pudimos subir la foto. Intenta de nuevo.')
    } finally {
      setSubiendoFoto(false)
    }
  }

  const guardarValoracion = async (e) => {
    e.preventDefault()
    if (!alumnoId) return
    const fechaUso = form.fecha || new Date().toISOString().slice(0, 10)
    if (esDemo) {
      const nueva = {
        id: Date.now(),
        alumno_id: Number(alumnoId),
        fecha: fechaUso,
        peso_kg: form.peso_kg ? Number(form.peso_kg) : null,
        estatura_cm: form.estatura_cm ? Number(form.estatura_cm) : null,
        imc: imcAuto ? Number(imcAuto) : null,
        grasa_pct: form.grasa_pct ? Number(form.grasa_pct) : null,
        musculo_pct: form.musculo_pct ? Number(form.musculo_pct) : null,
        pecho_cm: form.pecho_cm ? Number(form.pecho_cm) : null,
        cintura_cm: form.cintura_cm ? Number(form.cintura_cm) : null,
        abdomen_cm: form.abdomen_cm ? Number(form.abdomen_cm) : null,
        brazo_der_cm: form.brazo_der_cm ? Number(form.brazo_der_cm) : null,
        muslo_der_cm: form.muslo_der_cm ? Number(form.muslo_der_cm) : null,
        fotos: gym?.es_pro ? (form.fotos || []) : [],
        autoriza_fotos: gym?.es_pro ? !!form.autoriza_fotos : false,
        entrenador_nombre: entrenador?.nombre || '',
        notas: form.notas,
      }
      setDemoAntroMap((prev) => ({ ...prev, [Number(alumnoId)]: [nueva, ...(prev[Number(alumnoId)] || [])] }))
      setForm({ fecha: '', peso_kg: '', estatura_cm: '', grasa_pct: '', musculo_pct: '', pecho_cm: '', cintura_cm: '', abdomen_cm: '', brazo_der_cm: '', muslo_der_cm: '', notas: '', fotos: [], autoriza_fotos: false })
      setMsg('Valoración antropométrica guardada.')
      return
    }
    const res = await fetch(`${PANEL_URL}/api/gym-entrenador-antropometria`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, fecha: fechaUso, token, alumno_id: alumnoId }),
    })
    const data = await res.json()
    if (res.ok && data.item) {
      setHistorial((prev) => [data.item, ...prev])
      setForm({ fecha: '', peso_kg: '', estatura_cm: '', grasa_pct: '', musculo_pct: '', pecho_cm: '', cintura_cm: '', abdomen_cm: '', brazo_der_cm: '', muslo_der_cm: '', notas: '', fotos: [], autoriza_fotos: false })
      setMsg('Valoración antropométrica guardada.')
    } else {
      setMsg(data.error || 'No se pudo guardar la valoración.')
    }
  }

  const inputCls = 'w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900'

  if (cargando) {
    return <div className="min-h-screen bg-zinc-50 flex items-center justify-center text-sm text-zinc-500">Cargando espacio de entrenador…</div>
  }

  if (error || !entrenador || !gym) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-6 text-center">
        <Dumbbell size={40} className="text-zinc-300 mb-3" />
        <h1 className="text-xl font-black text-zinc-900 mb-2">Acceso de Entrenador</h1>
        <p className="text-xs text-zinc-500 max-w-sm mb-5">{error || 'Enlace no válido.'}</p>
        <Link to="/gym" className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-bold">
          Ir a INKognito Gym System
        </Link>
      </div>
    )
  }

  const alumnoActual = alumnos.find((a) => String(a.id) === String(alumnoId)) || null
  const OBJETIVOS_LABEL = {
    hipertrofia: 'Ganar masa muscular',
    perdida_grasa: 'Bajar porcentaje de grasa',
    recomposicion: 'Recomposición corporal',
    salud: 'Salud y condición física',
  }
  const activarTiendaSuple = async (e) => {
    e.preventDefault()
    setSupleErr(null)
    setActivandoSuple(true)
    try {
      if (esDemo) {
        setSupleTienda({
          id: 9901,
          slug: 'iron-uraba-fitness',
          nombre: supleForm.nombre.trim() || `${entrenador?.nombre || 'Coach'} Suple`,
          nombre_suple: supleForm.nombre.trim() || `${entrenador?.nombre || 'Coach'} Suple`,
          municipio: entrenador?.ciudad || 'Colombia',
          email: entrenador?.email || 'coach@ejemplo.com',
          mp_conectado: Boolean(entrenador?.mp_conectado),
          en_cobertura_ruta: false,
          token_acceso: 'demo-suple-token',
        })
        setMsg('✓ Tienda en INKognito Suple activada en modo demo.')
        return
      }
      const res = await fetch(`${PANEL_URL}/api/gym-training-activar-suple`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          nombre: supleForm.nombre.trim() || `${entrenador?.nombre || 'Coach'} Suple`,
          usar_mismo_correo: supleForm.usar_mismo_correo,
          email: supleForm.usar_mismo_correo ? (entrenador?.email || '') : supleForm.email.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No se pudo activar tu tienda en Suple.')
      setSupleTienda(data.suple_tienda)
      if (data.suple_tienda?.id && data.suple_tienda?.token_acceso) {
        try { localStorage.setItem(`suple_edit_token_${data.suple_tienda.id}`, data.suple_tienda.token_acceso) } catch {}
      }
      setMsg(data.vinculada ? '✓ Tu tienda de INKognito Suple quedó vinculada a tu portal.' : '✓ ¡Tu tienda en INKognito Suple ya está activa!')
    } catch (err) {
      setSupleErr(err.message)
    } finally {
      setActivandoSuple(false)
    }
  }

  const TABS_COACH = [
    { id: 'perfil', label: 'Mi Perfil', icon: Sparkles },
    { id: 'alumnos', label: `Alumnos (${alumnos.length})`, icon: Users },
    { id: 'planes', label: 'Planes y Cobros', icon: CreditCard },
    { id: 'suple', label: 'Mi Tienda Suple', icon: FlaskConical },
  ]

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 pb-12">
      <header className="sticky top-0 z-30 bg-white border-b border-zinc-200">
        <div className="max-w-5xl mx-auto px-4 pt-3 pb-2.5 space-y-2.5">
          <div className="flex items-center gap-3 min-w-0">
            {entrenador.foto_url ? (
              <img src={entrenador.foto_url} alt={entrenador.nombre} className="w-10 h-10 rounded-xl object-cover border border-zinc-200 flex-shrink-0" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center flex-shrink-0">
                <UserCheck size={18} />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 truncate">
                {entrenador.es_independiente ? 'Coach Online' : `Coach · ${gym.nombre}`}
              </p>
              <h1 className="text-sm sm:text-base font-black text-zinc-900 truncate">
                {entrenador.nombre} {entrenador.especialidad ? `· ${entrenador.especialidad}` : ''}
              </h1>
            </div>
          </div>

          {/* Barra rápida de navegación: Mi Perfil primero */}
          <nav className="flex items-center gap-1.5 overflow-x-auto pb-0.5 -mx-1 px-1">
            {TABS_COACH.map((t) => {
              const Icon = t.icon
              const active = vistaCoach === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setVistaCoach(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11.5px] font-bold whitespace-nowrap transition-colors cursor-pointer flex-shrink-0 ${
                    active ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                  }`}
                >
                  <Icon size={12} /> {t.label}
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-0 md:px-4 pt-0 md:pt-5 space-y-3 md:space-y-4">
        {msg && (
          <div className="mx-3 md:mx-0 mt-3 md:mt-0 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold px-4 py-3 flex items-center justify-between">
            <span>{msg}</span>
            <button type="button" onClick={() => setMsg(null)} className="font-bold cursor-pointer">✕</button>
          </div>
        )}

        {vistaCoach === 'suple' ? (
          <div className="max-w-4xl mx-auto space-y-4">
            {supleTienda ? (
              <EstudioSupleOwnerPanel
                embedded
                estudio={supleTienda}
                token={supleTienda.token_acceso}
                cloud_name={uploadCfg.cloud_name}
                upload_preset={uploadCfg.upload_preset}
                mpStatus={mpStatus}
                onEstudioUpdate={(nuevo) => setSupleTienda((prev) => ({ ...prev, ...nuevo }))}
              />
            ) : (
              <form onSubmit={activarTiendaSuple} className="rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-white p-5 sm:p-6 space-y-4 max-w-xl mx-auto">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-zinc-900 text-white flex items-center justify-center flex-shrink-0">
                    <FlaskConical size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">INKognito Suple · Tienda integrada</p>
                    <h2 className="text-base font-black text-zinc-900 mt-0.5">¿Vendes suplementos deportivos?</h2>
                    <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                      Activa tu tienda oficial en <strong>INKognito Suple</strong> y adminístrala aquí mismo (productos, stock, ventas y envíos). Además aparecerá en tu ficha pública para que tus alumnos te compren directo.
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 block mb-1">Nombre de tu tienda de suplementos</label>
                    <input
                      value={supleForm.nombre}
                      onChange={(e) => setSupleForm((f) => ({ ...f, nombre: e.target.value }))}
                      placeholder={`Ej. ${entrenador?.nombre || 'Tu Marca'} Nutrition`}
                      className={inputCls}
                    />
                  </div>

                  {entrenador?.email && (
                    <label className="flex items-start gap-2 text-xs text-zinc-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={supleForm.usar_mismo_correo}
                        onChange={(e) => setSupleForm((f) => ({ ...f, usar_mismo_correo: e.target.checked }))}
                        className="mt-0.5 rounded accent-zinc-900"
                      />
                      <span>
                        Enlazar con mi mismo correo (<strong>{entrenador.email}</strong>) y heredar mi Mercado Pago automáticamente.
                      </span>
                    </label>
                  )}

                  {(!entrenador?.email || !supleForm.usar_mismo_correo) && (
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 block mb-1">Correo para tu tienda Suple *</label>
                      <input
                        required
                        type="email"
                        value={supleForm.email}
                        onChange={(e) => setSupleForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="correo@ejemplo.com"
                        className={inputCls}
                      />
                    </div>
                  )}
                </div>

                {supleErr && <p className="text-xs font-semibold text-red-600">{supleErr}</p>}

                <button
                  type="submit"
                  disabled={activandoSuple}
                  className="w-full py-3 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-50"
                >
                  {activandoSuple ? 'Activando tienda...' : 'Activar mi tienda en INKognito Suple'}
                </button>
              </form>
            )}
          </div>
        ) : vistaCoach === 'perfil' || vistaCoach === 'planes' ? (
          <div className="max-w-3xl mx-auto space-y-4">
            <TrainingDigitalEntrenadorSection
              seccion={vistaCoach}
              token={token}
              esDemo={esDemo}
              entrenador={entrenador}
              onEntrenadorUpdated={setEntrenador}
              alumnoActual={alumnoActual}
              onFeedback={setMsg}
            />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Tabla tipo Excel de alumnos */}
            <div className="rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-white overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-100 flex flex-wrap items-center justify-between gap-2.5">
                {!entrenador.es_independiente ? (
                  <div className="flex items-center gap-1 rounded-xl bg-zinc-100 p-1">
                    {[
                      { id: 'todos', label: `Todos (${conteoOrigen.todos})` },
                      { id: 'gym', label: `Gym (${conteoOrigen.gym})` },
                      { id: 'online', label: `Online (${conteoOrigen.online})` },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFiltroOrigen(f.id)}
                        className={`py-1 px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          filtroOrigen === f.id ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500 hover:text-zinc-800'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs font-black text-zinc-900">
                    Mis alumnos online ({alumnosVisibles.length})
                  </p>
                )}
                <div className="relative flex-1 min-w-[180px] max-w-xs">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <input value={busq} onChange={(e) => setBusq(e.target.value)} placeholder="Buscar alumno o documento..." className={`${inputCls} pl-8`} />
                </div>
              </div>

              <div className="overflow-x-auto max-h-[260px] overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10 bg-zinc-50 border-b border-zinc-200">
                    <tr className="text-[10px] font-black uppercase tracking-wider text-zinc-500">
                      <th className="py-2 px-3.5">Alumno</th>
                      {!entrenador.es_independiente && <th className="py-2 px-2.5">Origen</th>}
                      <th className="py-2 px-2.5">Plan</th>
                      <th className="py-2 px-2.5 text-right">Vigencia</th>
                      <th className="py-2 px-3 text-right">Ficha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 text-xs">
                    {alumnosVisibles.length === 0 ? (
                      <tr>
                        <td colSpan={entrenador.es_independiente ? 4 : 5} className="py-6 text-center text-xs text-zinc-500">
                          {entrenador.es_independiente
                            ? 'Aún no tienes alumnos inscritos. Comparte tu ficha pública para recibir tus primeros clientes.'
                            : 'No hay alumnos en este filtro.'}
                        </td>
                      </tr>
                    ) : alumnosVisibles.map((a) => {
                      const activo = String(a.id) === String(alumnoId)
                      const esOnline = Boolean(a.es_online || a.modalidad === 'online' || !a.gimnasio_id)
                      const dias = typeof a.dias_restantes === 'number' ? a.dias_restantes : null
                      const diasLabel = dias === null ? '—' : dias < 0 ? 'Vencido' : dias === 0 ? 'Hoy' : `${dias} d`
                      const diasColor = dias === null
                        ? (activo ? 'text-zinc-300' : 'text-zinc-400')
                        : dias < 0
                          ? (activo ? 'bg-red-500/25 text-red-200' : 'bg-red-50 text-red-700')
                          : dias <= 5
                            ? (activo ? 'bg-amber-500/25 text-amber-200' : 'bg-amber-50 text-amber-800')
                            : (activo ? 'bg-emerald-500/25 text-emerald-200' : 'bg-emerald-50 text-emerald-700')
                      return (
                        <tr
                          key={a.id}
                          onClick={() => setAlumnoId(a.id)}
                          className={`cursor-pointer transition-colors ${
                            activo ? 'bg-zinc-900 text-white' : 'bg-white hover:bg-zinc-50 text-zinc-900'
                          }`}
                        >
                          <td className="py-2.5 px-3.5 font-bold whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5">
                              {activo && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />}
                              <span>{a.nombre}</span>
                            </span>
                          </td>
                          {!entrenador.es_independiente && (
                            <td className="py-2.5 px-2.5 whitespace-nowrap">
                              <span
                                className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                                  esOnline
                                    ? (activo ? 'bg-emerald-500/25 text-emerald-200' : 'bg-emerald-100 text-emerald-800')
                                    : (activo ? 'bg-white/15 text-zinc-200' : 'bg-zinc-200/80 text-zinc-700')
                                }`}
                              >
                                {esOnline ? 'Online' : 'Gym'}
                              </span>
                            </td>
                          )}
                          <td className={`py-2.5 px-2.5 whitespace-nowrap text-[11px] ${activo ? 'text-zinc-200' : 'text-zinc-600'}`}>
                            {a.plan_nombre || 'Sin plan'}
                          </td>
                          <td className="py-2.5 px-2.5 whitespace-nowrap text-right">
                            <span className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full ${diasColor}`}>
                              {diasLabel}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setAlumnoId(a.id)
                                setAlumnoModal(a)
                              }}
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer ${
                                activo
                                  ? 'bg-white/15 text-white hover:bg-white/25'
                                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                              }`}
                            >
                              <Eye size={11} /> Ver
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Barra de Alumno Seleccionado + Sub-pestañas Rutinas / Valoración */}
            {alumnoActual ? (
              <>
                <div className="rounded-none md:rounded-2xl border-y md:border border-zinc-900 bg-zinc-900 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      Alumno seleccionado
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <p className="text-sm font-black text-white truncate">{alumnoActual.nombre}</p>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-zinc-100">
                        {Boolean(alumnoActual.es_online || alumnoActual.modalidad === 'online' || !alumnoActual.gimnasio_id) ? 'Online' : 'Gym'} · {alumnoActual.plan_nombre || 'Sin plan'}
                      </span>
                      {alumnoActual.objetivo && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200">
                          Meta: {OBJETIVOS_LABEL[alumnoActual.objetivo] || alumnoActual.objetivo}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setAlumnoModal(alumnoActual)}
                        className="text-[10.5px] font-bold underline text-zinc-300 hover:text-white cursor-pointer"
                      >
                        Ver ficha
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/10 p-1 rounded-full">
                    <button
                      type="button"
                      onClick={() => setSubVistaAlumno('rutinas')}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                        subVistaAlumno === 'rutinas' ? 'bg-white text-zinc-900' : 'text-zinc-200 hover:text-white'
                      }`}
                    >
                      <Dumbbell size={12} /> Rutinas
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubVistaAlumno('valoracion')}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                        subVistaAlumno === 'valoracion' ? 'bg-white text-zinc-900' : 'text-zinc-200 hover:text-white'
                      }`}
                    >
                      <Activity size={12} /> Valoración e historial
                    </button>
                  </div>
                </div>

                {subVistaAlumno === 'rutinas' ? (
                  <TrainingDigitalEntrenadorSection
                    seccion="rutinas"
                    token={token}
                    esDemo={esDemo}
                    entrenador={entrenador}
                    onEntrenadorUpdated={setEntrenador}
                    alumnoActual={alumnoActual}
                    onFeedback={setMsg}
                  />
                ) : (
              <>
                <form onSubmit={guardarValoracion} className="rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-white px-4 py-4 md:p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-black text-zinc-900 flex items-center gap-1.5">
                      <Activity size={15} /> Valoración de {alumnoActual.nombre}
                    </p>
                    {imcAuto && (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-zinc-900 text-white">
                        IMC: {imcAuto}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10.5px] font-black uppercase tracking-wider text-zinc-500">
                      1. Datos base y composición corporal
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      <div><label className="text-[10px] font-bold text-zinc-500">Fecha</label><input type="date" value={form.fecha} onChange={(e) => setForm((f) => ({ ...f, fecha: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">Peso (kg)</label><input type="number" step="0.1" value={form.peso_kg} onChange={(e) => setForm((f) => ({ ...f, peso_kg: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">Estatura (cm)</label><input type="number" step="0.5" value={form.estatura_cm} onChange={(e) => setForm((f) => ({ ...f, estatura_cm: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">% Grasa</label><input type="number" step="0.1" value={form.grasa_pct} onChange={(e) => setForm((f) => ({ ...f, grasa_pct: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">% Músculo</label><input type="number" step="0.1" value={form.musculo_pct} onChange={(e) => setForm((f) => ({ ...f, musculo_pct: e.target.value }))} className={inputCls} /></div>
                    </div>
                  </div>
                  <CalculadoraComposicionCard
                    pesoKg={form.peso_kg}
                    estaturaCm={form.estatura_cm}
                    cinturaCm={form.cintura_cm}
                    onAplicar={({ grasa_pct, musculo_pct, cintura_cm, cadera_cm }) =>
                      setForm((f) => ({
                        ...f,
                        grasa_pct,
                        musculo_pct,
                        ...(cintura_cm ? { cintura_cm } : {}),
                        ...(cadera_cm ? { cadera_cm } : {}),
                      }))
                    }
                  />
                  <div className="pt-2 border-t border-zinc-100 space-y-2">
                    <div>
                      <p className="text-[10.5px] font-black uppercase tracking-wider text-zinc-700">
                        2. Perímetros corporales (cm)
                      </p>
                      <p className="text-[10.5px] text-zinc-500 mt-0.5 leading-relaxed">
                        Registro antropométrico esencial para evaluar la evolución física real del alumno (recomposición corporal, reducción de perímetro abdominal y ganancia muscular por zona). La medida de cintura también alimenta el cálculo con cinta métrica.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      <div><label className="text-[10px] font-bold text-zinc-500">Pecho (cm)</label><input type="number" step="0.5" value={form.pecho_cm} onChange={(e) => setForm((f) => ({ ...f, pecho_cm: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">Cintura (cm)</label><input type="number" step="0.5" value={form.cintura_cm} onChange={(e) => setForm((f) => ({ ...f, cintura_cm: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">Abdomen (cm)</label><input type="number" step="0.5" value={form.abdomen_cm} onChange={(e) => setForm((f) => ({ ...f, abdomen_cm: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">Brazo (cm)</label><input type="number" step="0.5" value={form.brazo_der_cm} onChange={(e) => setForm((f) => ({ ...f, brazo_der_cm: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">Muslo (cm)</label><input type="number" step="0.5" value={form.muslo_der_cm} onChange={(e) => setForm((f) => ({ ...f, muslo_der_cm: e.target.value }))} className={inputCls} /></div>
                    </div>
                  </div>
                  <input placeholder="Observaciones del entrenador..." value={form.notas} onChange={(e) => setForm((f) => ({ ...f, notas: e.target.value }))} className={inputCls} />

                  {gym.es_pro ? (
                    <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-zinc-900">Fotos de progreso ({form.fotos.length}/3)</p>
                        <div className="flex items-center gap-1.5">
                          <button type="button" disabled={subiendoFoto || form.fotos.length >= 3} onClick={() => setCamaraAbierta(true)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-zinc-900 text-white text-[11px] font-bold cursor-pointer disabled:opacity-40">
                            <Camera size={12} /> Cámara
                          </button>
                          <input ref={galeriaRef} type="file" accept="image/*" className="hidden" onChange={(e) => subirFoto(e.target.files?.[0])} />
                          <button type="button" disabled={subiendoFoto || form.fotos.length >= 3} onClick={() => galeriaRef.current?.click()} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-zinc-300 bg-white text-zinc-700 text-[11px] font-bold cursor-pointer disabled:opacity-40">
                            <ImagePlus size={12} /> Galería
                          </button>
                        </div>
                      </div>
                      {form.fotos.length > 0 && (
                        <>
                          <div className="flex gap-2 flex-wrap">
                            {form.fotos.map((u, i) => (
                              <div key={i} className="relative">
                                <img src={u} alt="" onClick={() => setFotoAmpliada(u)} className="w-16 h-20 rounded-lg object-cover border border-zinc-200 cursor-pointer" />
                                <button
                                  type="button"
                                  onClick={() => setForm((f) => ({ ...f, fotos: f.fotos.filter((_, idx) => idx !== i) }))}
                                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-900 text-white text-[10px] flex items-center justify-center cursor-pointer"
                                >
                                  ✕
                                </button>
                              </div>
                            ))}
                          </div>
                          <label className="flex items-start gap-2 text-[11px] text-zinc-600 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={!!form.autoriza_fotos}
                              onChange={(e) => setForm((f) => ({ ...f, autoriza_fotos: e.target.checked }))}
                              className="mt-0.5 rounded accent-zinc-900"
                            />
                            <span>El alumno autoriza guardar estas fotos de progreso en su ficha privada.</span>
                          </label>
                        </>
                      )}
                    </div>
                  ) : (
                    <p className="text-[11px] text-zinc-500 flex items-center gap-1.5">
                      <Lock size={12} /> Las fotos de progreso están disponibles cuando el gimnasio activa el Plan Pro.
                    </p>
                  )}

                  <button type="submit" className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-bold cursor-pointer">
                    Guardar valoración
                  </button>
                </form>

                {/* Historial */}
                <div className="rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-white px-4 py-4 md:p-4 space-y-2">
                  <p className="text-xs font-black text-zinc-900 flex items-center gap-1.5">
                    <Eye size={14} /> Historial de {alumnoActual.nombre} ({historial.length})
                  </p>
                  {historial.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-3">Sin valoraciones registradas aún.</p>
                  ) : historial.map((v) => (
                    <div key={v.id} className="rounded-xl border border-zinc-100 bg-zinc-50 p-3 text-xs space-y-1">
                      <div className="flex justify-between font-bold text-zinc-900">
                        <span>{String(v.fecha).slice(0, 10)} {v.entrenador_nombre ? `· ${v.entrenador_nombre}` : ''}</span>
                        <span>Peso: {v.peso_kg || '—'} kg · IMC: {v.imc || '—'}</span>
                      </div>
                      <p className="text-[11px] text-zinc-600">
                        Grasa: {v.grasa_pct ?? '—'}% · Músculo: {v.musculo_pct ?? '—'}% · Pecho: {v.pecho_cm ?? '—'} cm · Cintura: {v.cintura_cm ?? '—'} cm
                      </p>
                      {v.notas && <p className="text-[11px] text-zinc-500 italic">{v.notas}</p>}
                    </div>
                  ))}
                </div>
              </>
                )}
              </>
            ) : (
              <div className="rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-white px-4 py-6 md:p-6 text-center text-xs text-zinc-500">
                Selecciona un alumno en la tabla de arriba para asignarle su rutina o ver su valoración.
              </div>
            )}
          </div>
        )}
      </main>

      <CamaraProgresoModal open={camaraAbierta} onClose={() => setCamaraAbierta(false)} onConfirmFile={subirFoto} subiendo={subiendoFoto} />
      {fotoAmpliada && (
        <div className="fixed inset-0 z-[96] bg-black/90 flex items-center justify-center p-4" onClick={() => setFotoAmpliada(null)}>
          <img src={fotoAmpliada} alt="Evidencia" className="max-h-[85vh] max-w-full rounded-2xl object-contain" />
        </div>
      )}

      {/* Modal único de bienvenida para entrenadores online (solo aparece la primera vez) */}
      {bienvenidaAbierta && (
        <div className="fixed inset-0 z-[98] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4" onClick={cerrarBienvenida}>
          <div
            className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-zinc-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-zinc-900 text-white px-6 py-5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">
                  <Sparkles size={11} /> INKognito Gym System · Training Digital
                </span>
                <button
                  type="button"
                  onClick={cerrarBienvenida}
                  className="text-zinc-400 hover:text-white p-1 rounded-full cursor-pointer"
                  aria-label="Cerrar bienvenida"
                >
                  <X size={16} />
                </button>
              </div>
              <h2 className="text-xl font-black leading-tight">
                ¡Bienvenido, {entrenador?.nombre?.split(' ')[0] || 'Coach'}!
              </h2>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Estás a punto de ofrecer una experiencia única, tanto para ti como para cada uno de tus alumnos en toda Colombia.
              </p>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-2.5 text-xs">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 size={15} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                  <p className="text-zinc-700 leading-snug">
                    <strong className="text-zinc-900">Rutinas con +1.300 GIFs en español:</strong> genera planes automáticos o 1 a 1 (para gimnasio o casa) que llegan al instante al celular de tu alumno.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 size={15} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                  <p className="text-zinc-700 leading-snug">
                    <strong className="text-zinc-900">Cobros directos a tu Mercado Pago:</strong> crea planes Mensual, Trimestral, Semestral o Anual y activa alumnos solo cuando el pago esté confirmado.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 size={15} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                  <p className="text-zinc-700 leading-snug">
                    <strong className="text-zinc-900">Tu marca personal + Diplomas:</strong> sube tu foto y tus certificados deportivos para destacar en el directorio y dar total confianza antes del pago.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 size={15} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                  <p className="text-zinc-700 leading-snug">
                    <strong className="text-zinc-900">Tu tienda en INKognito Suple integrada:</strong> si vendes suplementos, actívala desde tu panel y véndele directo a tus alumnos.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={cerrarBienvenida}
                className="w-full py-3 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider cursor-pointer transition-colors"
              >
                Empezar a configurar mi espacio →
              </button>
              <p className="text-[10.5px] text-zinc-400 text-center">
                Este mensaje solo aparece la primera vez que ingresas a tu panel.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Ficha básica del alumno */}
      {alumnoModal && (() => {
        const esOnline = Boolean(alumnoModal.es_online || alumnoModal.modalidad === 'online' || !alumnoModal.gimnasio_id)
        const telLimpio = String(alumnoModal.telefono || '').replace(/\D/g, '')
        const dias = typeof alumnoModal.dias_restantes === 'number' ? alumnoModal.dias_restantes : null
        return (
          <div className="fixed inset-0 z-[95] bg-black/70 flex items-center justify-center p-4" onClick={() => setAlumnoModal(null)}>
            <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className={`inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${esOnline ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-200 text-zinc-800'}`}>
                    {esOnline ? 'Cliente Online · Training Digital' : 'Alumno de Gimnasio'}
                  </span>
                  <h3 className="text-base font-black text-zinc-900 mt-1 truncate">{alumnoModal.nombre}</h3>
                  {alumnoModal.documento && (
                    <p className="text-[11px] text-zinc-500">Doc: {alumnoModal.documento}</p>
                  )}
                </div>
                <button type="button" onClick={() => setAlumnoModal(null)} className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-500 cursor-pointer">
                  <X size={16} />
                </button>
              </div>

              <div className="rounded-2xl bg-zinc-50 border border-zinc-200 p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-zinc-500 inline-flex items-center gap-1.5"><Calendar size={12} /> Plan activo</span>
                  <span className="font-bold text-zinc-900 text-right">{alumnoModal.plan_nombre || 'Sin plan'}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-zinc-500">Vigencia</span>
                  <span className={`font-black ${dias !== null && dias < 0 ? 'text-red-600' : dias !== null && dias <= 5 ? 'text-amber-600' : 'text-emerald-700'}`}>
                    {dias === null ? '—' : dias < 0 ? 'Vencido' : dias === 0 ? 'Vence hoy' : `${dias} días restantes`}
                  </span>
                </div>
                {alumnoModal.fecha_vencimiento && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-zinc-500">Vence el</span>
                    <span className="font-semibold text-zinc-800">{String(alumnoModal.fecha_vencimiento).slice(0, 10)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-zinc-500 inline-flex items-center gap-1.5"><Target size={12} /> Objetivo</span>
                  <span className="font-semibold text-zinc-800">{OBJETIVOS_LABEL[alumnoModal.objetivo] || alumnoModal.objetivo || 'No especificado'}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-zinc-500 inline-flex items-center gap-1.5"><Phone size={12} /> WhatsApp</span>
                  {telLimpio ? (
                    <a
                      href={`https://wa.me/${telLimpio}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-emerald-700 underline"
                    >
                      {alumnoModal.telefono}
                    </a>
                  ) : (
                    <span className="text-zinc-400">No registrado</span>
                  )}
                </div>
                {alumnoModal.email && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-zinc-500 inline-flex items-center gap-1.5"><Mail size={12} /> Correo</span>
                    <span className="font-semibold text-zinc-800 truncate max-w-[180px]">{alumnoModal.email}</span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-zinc-500">Valoraciones</span>
                  <span className="font-bold text-zinc-900">{alumnoModal.valoraciones_count || 0}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAlumnoId(alumnoModal.id)
                    setSubVistaAlumno('rutinas')
                    setAlumnoModal(null)
                  }}
                  className="py-2.5 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-bold cursor-pointer"
                >
                  Asignar rutina
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAlumnoId(alumnoModal.id)
                    setSubVistaAlumno('valoracion')
                    setAlumnoModal(null)
                  }}
                  className="py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-900 text-xs font-bold cursor-pointer"
                >
                  Ver valoración
                </button>
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
