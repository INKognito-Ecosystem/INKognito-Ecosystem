import { useEffect, useMemo, useRef, useState } from 'react'
import { ecosystemConfirm } from '../../common/EcosystemConfirmHost'
import { Link, useSearchParams } from 'react-router'
import {
  Dumbbell, QrCode, Users, Activity, Wallet, Settings, LayoutDashboard,
  CheckCircle2, AlertTriangle, XCircle, Plus, Search, ExternalLink,
  Trash2, ImagePlus, CreditCard, TrendingDown, TrendingUp, Printer, BellRing, MessageCircle, Pencil, Camera, Eye, Store, Download, Crown, Lock, FlaskConical,
} from 'lucide-react'
import QrLocalImg from '../../artistas/QrLocalImg'
import CamaraProgresoModal from './CamaraProgresoModal'
import CalculadoraComposicionCard from './CalculadoraComposicionCard'
import EstudioSupleOwnerPanel from '../../suplementos/EstudioSupleOwnerPanel'
import SelectLimpio from '../../common/SelectLimpio'
import { SelectorPinMapa } from '../../common/MapaUbicacion'
import { DEMO_GYM_DATA } from '../../../data/demoGymSystem'
import { guardarSesionGym, leerTokenGym, OBJETIVOS_GYM, METODOS_PAGO_GYM } from '../../../lib/gymSystem'
import { subirImagenMedia } from '../../../lib/mediaUpload'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export function meta() {
  return [{ title: 'Panel Administrativo del Gimnasio | INKognito Gym System' }]
}

function exportarCSV(nombreArchivo, headers, filas) {
  const esc = (v) => {
    const s = String(v ?? '').replace(/"/g, '""')
    return /[",\n;]/.test(s) ? `"${s}"` : s
  }
  const contenido = '\uFEFF' + [headers.map(esc).join(';'), ...filas.map((f) => f.map(esc).join(';'))].join('\n')
  const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nombreArchivo
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function addDaysISO(baseStr, days) {
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  const base = baseStr ? new Date(`${String(baseStr).slice(0, 10)}T00:00:00`) : hoy
  const start = base > hoy ? base : hoy
  start.setDate(start.getDate() + Math.max(1, Number(days) || 30))
  return start.toISOString().slice(0, 10)
}

function estadoAlumnoBadge(a) {
  const sinEntradas = a.entradas_restantes != null && a.entradas_restantes <= 0
  if (a.dias_restantes < 0 || sinEntradas) {
    return { label: sinEntradas ? 'Sin entradas' : `Vencido (${Math.abs(a.dias_restantes)}d)`, cls: 'bg-red-100 text-red-700', tipo: 'vencido' }
  }
  if (a.dias_restantes <= 5) {
    return { label: `Vence en ${a.dias_restantes}d`, cls: 'bg-amber-100 text-amber-800', tipo: 'por_vencer' }
  }
  return { label: `Activo · ${a.dias_restantes}d`, cls: 'bg-emerald-100 text-emerald-800', tipo: 'activo' }
}

const hoyColombiaISO = () => new Date(Date.now() - 5 * 3600 * 1000).toISOString().slice(0, 10)
const mesColombiaISO = (iso) => {
  if (!iso) return ''
  const ts = new Date(iso).getTime()
  if (Number.isNaN(ts)) return String(iso).slice(0, 7)
  return new Date(ts - 5 * 3600 * 1000).toISOString().slice(0, 7)
}

export default function GymAdminPanelPage() {
  const [searchParams] = useSearchParams()
  const esDemo = import.meta.env.DEV && searchParams.get('demo') === '1'
  const tokenParam = searchParams.get('token') || ''
  const [token, setToken] = useState(() => (esDemo ? 'demo-gym-token' : tokenParam || ''))

  const [tab, setTab] = useState('resumen')
  const [cargando, setCargando] = useState(!esDemo)
  const [errorAcceso, setErrorAcceso] = useState(null)
  const [msg, setMsg] = useState(null)

  const [gym, setGym] = useState(esDemo ? DEMO_GYM_DATA.gym : null)
  const [planes, setPlanes] = useState(esDemo ? DEMO_GYM_DATA.planes : [])
  const [entrenadores, setEntrenadores] = useState(esDemo ? (DEMO_GYM_DATA.entrenadores || []) : [])
  const [nuevoEntrenador, setNuevoEntrenador] = useState({ nombre: '', especialidad: '', tarifa_mensual_cop: '', whatsapp: '', foto_url: '' })
  const entFotoRef = useRef(null)
  const [alumnos, setAlumnos] = useState(esDemo ? DEMO_GYM_DATA.alumnos : [])
  const [asistenciasHoy, setAsistenciasHoy] = useState(esDemo ? DEMO_GYM_DATA.asistencias_hoy : [])
  const [pagos, setPagos] = useState(esDemo ? DEMO_GYM_DATA.pagos : [])

  // Control de acceso + alerta global de vencidos
  const [accesoQuery, setAccesoQuery] = useState('')
  const [accesoResultado, setAccesoResultado] = useState(null)
  const [validandoAcceso, setValidandoAcceso] = useState(false)
  const [alertaVencido, setAlertaVencido] = useState(null)
  const [pagandoSuscripcion, setPagandoSuscripcion] = useState(false)
  const [suscripcionModalPlan, setSuscripcionModalPlan] = useState(null)
  const [planCardSel, setPlanCardSel] = useState(null)
  const [errorSuscripcion, setErrorSuscripcion] = useState(null)
  const [alertasDescartadas, setAlertasDescartadas] = useState([])

  // Alumnos
  const [busqAlumno, setBusqAlumno] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [mostrarFormAlumno, setMostrarFormAlumno] = useState(false)
  const [nuevoAlumno, setNuevoAlumno] = useState({
    nombre: '', documento: '', telefono: '', email: '', objetivo: 'salud',
    plan_id: '', fecha_vencimiento: '', registrar_pago_inicial: true, metodo_pago: 'efectivo', notas: '',
  })

  // Antropometría
  const [antroAlumnoId, setAntroAlumnoId] = useState(esDemo ? 101 : '')
  const [antroHistorial, setAntroHistorial] = useState(esDemo ? DEMO_GYM_DATA.antropometria_por_alumno[101] : [])
  const [demoAntroMap, setDemoAntroMap] = useState(esDemo ? DEMO_GYM_DATA.antropometria_por_alumno : {})
  const [camaraAbierta, setCamaraAbierta] = useState(false)
  const [subiendoAntroFoto, setSubiendoAntroFoto] = useState(false)
  const [fotoAmpliada, setFotoAmpliada] = useState(null)
  const antroGaleriaRef = useRef(null)
  const [nuevaAntro, setNuevaAntro] = useState({
    fecha: hoyColombiaISO(),
    peso_kg: '', estatura_cm: '', grasa_pct: '', musculo_pct: '',
    pecho_cm: '', cintura_cm: '', abdomen_cm: '', cadera_cm: '',
    brazo_izq_cm: '', brazo_der_cm: '', muslo_izq_cm: '', muslo_der_cm: '',
    pantorrilla_cm: '', fotos: [], autoriza_fotos: false, notas: '',
  })

  // Pagos en mostrador
  const [nuevoPago, setNuevoPago] = useState({ alumno_id: '', plan_id: '', monto_cop: '', metodo: 'efectivo', notas: '' })

  // Planes y Config + Tienda en Suple
  const [nuevoPlan, setNuevoPlan] = useState({ nombre: '', precio: '', duracion_dias: 30, limite_entradas: '', descripcion: '' })
  const [editPlanId, setEditPlanId] = useState(null)
  const [editPlanForm, setEditPlanForm] = useState(null)
  const [perfilForm, setPerfilForm] = useState(esDemo ? DEMO_GYM_DATA.gym : null)
  const [guardandoPerfil, setGuardandoPerfil] = useState(false)
  const [perfilOkMsg, setPerfilOkMsg] = useState(null)
  const [supleAbierto, setSupleAbierto] = useState(false)
  const [supleActivando, setSupleActivando] = useState(false)
  const [supleForm, setSupleForm] = useState({
    usarMismoNombre: true,
    nombre: esDemo ? DEMO_GYM_DATA.gym.nombre : '',
    direccion: esDemo ? DEMO_GYM_DATA.gym.direccion : '',
    whatsapp: esDemo ? DEMO_GYM_DATA.gym.whatsapp : '',
    bio: esDemo ? DEMO_GYM_DATA.gym.descripcion : '',
  })
  const logoRef = useRef(null)
  const portadaRef = useRef(null)
  const galeriaRef = useRef(null)

  const cargarResumen = async (tok) => {
    if (!tok || esDemo) return
    setCargando(true)
    setErrorAcceso(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/gym-panel-resumen?token=${encodeURIComponent(tok)}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No pudimos cargar tu gimnasio.')
      guardarSesionGym(tok)
      setGym(data.gym)
      setPerfilForm(data.gym)
      setPlanes(data.planes || [])
      setEntrenadores(data.entrenadores || [])
      setAlumnos(data.alumnos || [])
      setAsistenciasHoy(data.asistencias_hoy || [])
      setPagos(data.pagos || [])
      if (data.alumnos?.[0] && !antroAlumnoId) setAntroAlumnoId(data.alumnos[0].id)
    } catch (e) {
      setErrorAcceso(e.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    const mpStatus = searchParams.get('mp')
    const subStatus = searchParams.get('suscripcion')
    if (mpStatus === 'ok') {
      setMsg('¡Cuenta de Mercado Pago conectada! Ya puedes recibir pagos de mensualidades en línea.')
      setTab('config')
    } else if (mpStatus === 'error') {
      setMsg('No pudimos completar la conexión con Mercado Pago. Intenta nuevamente.')
      setTab('config')
    } else if (subStatus === 'ok') {
      setMsg('¡Suscripción activada con éxito! Tu plan ya está activo en INKognito Gym System.')
      setTab('config')
    } else if (subStatus === 'pendiente') {
      setMsg('Tu pago de suscripción está en confirmación por Mercado Pago. Se activará automáticamente al aprobarse.')
      setTab('config')
    } else if (subStatus === 'error') {
      setMsg('El pago de suscripción no se completó. Puedes intentarlo de nuevo cuando desees.')
      setTab('config')
    }
    if (esDemo) return
    const tok = tokenParam || leerTokenGym() || ''
    if (tok) {
      setToken(tok)
      cargarResumen(tok)
    } else {
      setCargando(false)
      setErrorAcceso('Ingresa desde el enlace enviado a tu correo en Mi Gimnasio.')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokenParam, esDemo])

  useEffect(() => {
    if (!antroAlumnoId) { setAntroHistorial([]); return }
    if (esDemo) {
      setAntroHistorial(demoAntroMap[Number(antroAlumnoId)] || [])
      return
    }
    if (!token) return
    fetch(`${PANEL_URL}/api/gym-antropometria?token=${encodeURIComponent(token)}&alumno_id=${antroAlumnoId}`)
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setAntroHistorial(d.items || []))
      .catch(() => {})
  }, [antroAlumnoId, esDemo, token, demoAntroMap])

  // Monitor en vivo cada 5 segundos para ver entradas y disparar alerta roja de vencidos
  useEffect(() => {
    if (esDemo || !token || !gym) return
    const id = setInterval(() => {
      fetch(`${PANEL_URL}/api/gym-asistencias-live?token=${encodeURIComponent(token)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!d?.items) return
          setAsistenciasHoy(d.items)
          const bloqueado = d.items.find((x) => !x.permitido && !alertasDescartadas.includes(x.id))
          if (bloqueado) setAlertaVencido(bloqueado)
        })
        .catch(() => {})
    }, 5000)
    return () => clearInterval(id)
  }, [esDemo, token, gym, alertasDescartadas])

  const urlEntradaQr = typeof window !== 'undefined' && gym?.slug
    ? `${window.location.origin}/gym/entrada/${gym.slug}`
    : `https://inkognito-ecosystem.com/gym/entrada/${gym?.slug || 'mi-gimnasio'}`

  const imprimirPosterQr = () => {
    const esc = (s) =>
      String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
    const imgEl = document.querySelector('#gym-poster-qr-wrap img')
    const rawQrSrc = imgEl?.src || ''
    const safeQrSrc = /^(data:image\/(png|jpeg|webp);base64,|https?:\/\/)/i.test(rawQrSrc) ? esc(rawQrSrc) : ''
    const safeGymName = esc(gym?.nombre || 'Mi Gimnasio')
    const w = window.open('', '_blank', 'width=680,height=860')
    if (!w) return
    w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Póster QR · ${safeGymName}</title>
      <style>
        body{font-family:system-ui,-apple-system,sans-serif;margin:0;padding:36px;text-align:center;color:#111;background:#fff}
        .card{max-width:460px;margin:0 auto;border:3px solid #111;border-radius:28px;padding:36px 28px}
        .tag{font-size:12px;font-weight:800;letter-spacing:.2em;color:#666}
        h1{font-size:30px;margin:10px 0 6px;font-weight:900}
        p{font-size:15px;color:#444;line-height:1.5;margin:0 0 22px}
        img{width:280px;height:280px;border:1px solid #ddd;border-radius:18px;padding:12px}
        .steps{margin-top:22px;text-align:left;background:#f4f4f5;border-radius:16px;padding:16px 20px;font-size:13px;line-height:1.7}
        .foot{margin-top:18px;font-size:11px;color:#888}
      </style></head><body>
      <div class="card">
        <div class="tag">Control de entrada · QR oficial</div>
        <h1>${safeGymName}</h1>
        <p>Escanea este código con la cámara de tu celular al llegar para registrar tu entrada y consultar tus días vigentes.</p>
        ${safeQrSrc ? `<img src="${safeQrSrc}" alt="QR entrada" />` : ''}
        <div class="steps">
          <strong>¿Cómo funciona?</strong><br/>
          1. Abre la cámara de tu celular y apunta al QR.<br/>
          2. La primera vez escribe tu cédula (tu celular la recuerda).<br/>
          3. Muestra tu pase verde en pantalla al pasar por recepción.
        </div>
        <div class="foot">Powered by INKognito Gym System</div>
      </div>
      <script>window.onload=function(){setTimeout(function(){window.print()},250)}</script>
      </body></html>`)
    w.document.close()
  }

  const kpis = useMemo(() => {
    const activos = alumnos.filter((a) => estadoAlumnoBadge(a).tipo === 'activo').length
    const porVencer = alumnos.filter((a) => estadoAlumnoBadge(a).tipo === 'por_vencer').length
    const vencidos = alumnos.filter((a) => estadoAlumnoBadge(a).tipo === 'vencido').length
    const mesActual = hoyColombiaISO().slice(0, 7)
    const ingresosMes = pagos
      .filter((p) => mesColombiaISO(p.created_at) === mesActual)
      .reduce((acc, p) => acc + (Number(p.monto_cop) || 0), 0)
    return {
      total: alumnos.length,
      activos: activos + porVencer,
      porVencer,
      vencidos,
      entradasHoy: asistenciasHoy.filter((x) => x.permitido).length,
      ingresosMes,
    }
  }, [alumnos, asistenciasHoy, pagos])

  const alumnosFiltrados = useMemo(() => {
    const q = busqAlumno.trim().toLowerCase()
    return alumnos.filter((a) => {
      if (filtroEstado !== 'todos' && estadoAlumnoBadge(a).tipo !== filtroEstado) return false
      if (!q) return true
      return (
        (a.nombre || '').toLowerCase().includes(q) ||
        (a.documento || '').toLowerCase().includes(q) ||
        (a.codigo_qr || '').toLowerCase().includes(q)
      )
    })
  }, [alumnos, busqAlumno, filtroEstado])

  const imcCalculado = useMemo(() => {
    const p = Number(nuevaAntro.peso_kg)
    const e = Number(nuevaAntro.estatura_cm)
    if (p > 20 && e > 80) return (p / Math.pow(e / 100, 2)).toFixed(1)
    return null
  }, [nuevaAntro.peso_kg, nuevaAntro.estatura_cm])

  // ─── ACCIONES ──────────────────────────────────────────────────────
  const validarAcceso = async (e, overrideQuery) => {
    e?.preventDefault()
    const q = String(overrideQuery ?? accesoQuery).trim()
    if (!q) return
    setValidandoAcceso(true)
    setMsg(null)
    try {
      if (esDemo) {
        const ql = q.toLowerCase()
        const al = alumnos.find((a) =>
          (a.codigo_qr || '').toLowerCase() === ql ||
          (a.documento || '') === q ||
          (a.nombre || '').toLowerCase().includes(ql)
        )
        if (!al) {
          setAccesoResultado({ permitido: false, semaforo: 'rojo', mensaje: 'Alumno no encontrado en este gimnasio.' })
          return
        }
        const sinEnt = al.entradas_restantes != null && al.entradas_restantes <= 0
        const permitido = al.dias_restantes >= 0 && !sinEnt
        const semaforo = !permitido ? 'rojo' : al.dias_restantes <= 5 ? 'amarillo' : 'verde'
        const mensaje = !permitido
          ? (sinEnt ? 'Tiquetera agotada (0 entradas)' : `Mensualidad vencida hace ${Math.abs(al.dias_restantes)} día(s)`)
          : (al.dias_restantes <= 5 ? `Acceso permitido · vence en ${al.dias_restantes} día(s)` : `Acceso permitido · ${al.dias_restantes} días vigentes`)
        if (permitido && al.entradas_restantes != null) {
          setAlumnos((prev) => prev.map((x) => x.id === al.id ? { ...x, entradas_restantes: Math.max(0, x.entradas_restantes - 1) } : x))
        }
        const reg = {
          id: Date.now(), alumno_id: al.id, alumno_nombre: al.nombre, alumno_documento: al.documento,
          plan_nombre: al.plan_nombre, plan_id: al.plan_id, metodo: q.toUpperCase().startsWith('GYM-') ? 'qr_entrada' : 'cedula',
          permitido, motivo: mensaje, created_at: new Date().toISOString(),
        }
        setAsistenciasHoy((prev) => [reg, ...prev])
        if (!permitido) setAlertaVencido(reg)
        setAccesoResultado({ permitido, semaforo, mensaje, alumno: al })
        setAccesoQuery('')
        return
      }
      const res = await fetch(`${PANEL_URL}/api/gym-acceso-validar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, query: q, metodo: q.toUpperCase().startsWith('GYM-') ? 'qr' : 'cedula' }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok && !data.semaforo) {
        setAccesoResultado({ permitido: false, semaforo: 'rojo', mensaje: data.error || 'No se pudo validar el acceso.' })
      } else {
        setAccesoResultado(data)
      }
      setAccesoQuery('')
      if (res.ok) cargarResumen(token)
    } finally {
      setValidandoAcceso(false)
    }
  }

  const crearAlumno = async (e) => {
    e.preventDefault()
    if (!nuevoAlumno.nombre.trim()) return
    setMsg(null)
    const planObj = planes.find((p) => String(p.id) === String(nuevoAlumno.plan_id)) || planes[0]
    if (esDemo) {
      const fv = nuevoAlumno.fecha_vencimiento || addDaysISO(null, planObj?.duracion_dias || 30)
      const diasCalc = nuevoAlumno.fecha_vencimiento
        ? Math.round((new Date(`${fv}T00:00:00Z`).getTime() - new Date(`${hoyColombiaISO()}T00:00:00Z`).getTime()) / 86400000)
        : (planObj?.duracion_dias || 30)
      const created = {
        id: Date.now(),
        codigo_qr: `GYM-${Math.floor(100000 + Math.random() * 899999)}`,
        nombre: nuevoAlumno.nombre.trim(),
        documento: nuevoAlumno.documento.trim(),
        telefono: nuevoAlumno.telefono.trim(),
        email: nuevoAlumno.email.trim(),
        objetivo: nuevoAlumno.objetivo,
        plan_id: planObj?.id || null,
        plan_nombre: planObj?.nombre || 'Mensualidad',
        fecha_vencimiento: fv,
        dias_restantes: diasCalc,
        entradas_restantes: planObj?.limite_entradas ?? null,
        valoraciones_count: 0,
        notas: nuevoAlumno.notas,
      }
      setAlumnos((prev) => [created, ...prev])
      if (nuevoAlumno.registrar_pago_inicial && planObj?.precio) {
        setPagos((prev) => [{
          id: Date.now() + 1, alumno_id: created.id, alumno_nombre: created.nombre,
          alumno_documento: created.documento, plan_nombre: planObj.nombre, monto_cop: planObj.precio,
          comision_inkognito: 0, metodo: nuevoAlumno.metodo_pago, estado: 'aprobado',
          dias_agregados: planObj.duracion_dias, nueva_fecha_vencimiento: fv, created_at: new Date().toISOString(),
        }, ...prev])
      }
      setNuevoAlumno({ nombre: '', documento: '', telefono: '', email: '', objetivo: 'salud', plan_id: '', fecha_vencimiento: '', registrar_pago_inicial: true, metodo_pago: 'efectivo', notas: '' })
      setMostrarFormAlumno(false)
      setMsg(`Alumno ${created.nombre} registrado con carnet QR ${created.codigo_qr}.`)
      return
    }
    const res = await fetch(`${PANEL_URL}/api/gym-alumnos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...nuevoAlumno, plan_id: planObj?.id, fecha_vencimiento: nuevoAlumno.fecha_vencimiento || undefined, token }),
    })
    const data = await res.json()
    if (res.ok) {
      setMostrarFormAlumno(false)
      setNuevoAlumno({ nombre: '', documento: '', telefono: '', email: '', objetivo: 'salud', plan_id: '', fecha_vencimiento: '', registrar_pago_inicial: true, metodo_pago: 'efectivo', notas: '' })
      setMsg(`Alumno registrado con carnet ${data.item?.codigo_qr}.`)
      cargarResumen(token)
    } else {
      setMsg(data.error || 'Error registrando alumno.')
    }
  }

  const registrarPago = async (e) => {
    e.preventDefault()
    if (!nuevoPago.alumno_id) return
    const al = alumnos.find((a) => String(a.id) === String(nuevoPago.alumno_id))
    const pl = planes.find((p) => String(p.id) === String(nuevoPago.plan_id)) || planes.find((p) => p.id === al?.plan_id) || planes[0]
    const monto = Number(nuevoPago.monto_cop) || pl?.precio || 0
    if (monto < 1000) return

    if (esDemo) {
      const nuevaFecha = addDaysISO(al?.fecha_vencimiento, pl?.duracion_dias || 30)
      const nuevosDias = Math.max(1, (al?.dias_restantes > 0 ? al.dias_restantes : 0) + (pl?.duracion_dias || 30))
      setAlumnos((prev) => prev.map((x) => x.id === al.id ? {
        ...x, plan_id: pl?.id, plan_nombre: pl?.nombre, fecha_vencimiento: nuevaFecha,
        dias_restantes: nuevosDias, entradas_restantes: pl?.limite_entradas ?? null,
      } : x))
      setPagos((prev) => [{
        id: Date.now(), alumno_id: al.id, alumno_nombre: al.nombre, alumno_documento: al.documento,
        plan_nombre: pl?.nombre || 'Mensualidad', monto_cop: monto, comision_inkognito: 0,
        metodo: nuevoPago.metodo, estado: 'aprobado', dias_agregados: pl?.duracion_dias || 30,
        nueva_fecha_vencimiento: nuevaFecha, created_at: new Date().toISOString(),
      }, ...prev])
      setNuevoPago({ alumno_id: '', plan_id: '', monto_cop: '', metodo: 'efectivo', notas: '' })
      setMsg(`Pago de $${monto.toLocaleString('es-CO')} registrado para ${al.nombre}. Vigente hasta ${nuevaFecha}.`)
      return
    }
    const res = await fetch(`${PANEL_URL}/api/gym-pagos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...nuevoPago, plan_id: pl?.id, monto_cop: monto, token }),
    })
    const data = await res.json()
    if (res.ok) {
      setNuevoPago({ alumno_id: '', plan_id: '', monto_cop: '', metodo: 'efectivo', notas: '' })
      setMsg(`Pago registrado. Vigente hasta ${data.nueva_fecha_vencimiento}.`)
      cargarResumen(token)
    } else {
      setMsg(data.error || 'Error registrando pago.')
    }
  }

  const subirFotoAntropometria = async (file) => {
    if (!file) return
    setSubiendoAntroFoto(true)
    try {
      if (esDemo) {
        const localUrl = URL.createObjectURL(file)
        setNuevaAntro((f) => ({ ...f, fotos: [...(f.fotos || []), localUrl].slice(0, 3) }))
        return
      }
      const cfg = await fetch(`${PANEL_URL}/api/upload-config`).then((r) => r.ok ? r.json() : {}).catch(() => ({}))
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-gym-progreso',
        cloud_name: cfg.cloud_name,
        upload_preset: cfg.upload_preset,
        maxDimension: 1400,
      })
      if (url) {
        setNuevaAntro((f) => ({ ...f, fotos: [...(f.fotos || []), url].slice(0, 3) }))
      }
    } catch (err) {
      setMsg(err?.message || 'No pudimos subir la foto de progreso. Intenta de nuevo.')
    } finally {
      setSubiendoAntroFoto(false)
    }
  }

  const guardarAntropometria = async (e) => {
    e.preventDefault()
    if (!antroAlumnoId) return
    if ((nuevaAntro.fotos || []).length > 0 && !nuevaAntro.autoriza_fotos) {
      setMsg('Marca la casilla de autorización del alumno para guardar fotos de progreso en su ficha privada.')
      return
    }
    const item = {
      ...nuevaAntro,
      id: Date.now(),
      alumno_id: Number(antroAlumnoId),
      peso_kg: nuevaAntro.peso_kg ? Number(nuevaAntro.peso_kg) : null,
      estatura_cm: nuevaAntro.estatura_cm ? Number(nuevaAntro.estatura_cm) : null,
      imc: imcCalculado ? Number(imcCalculado) : null,
      grasa_pct: nuevaAntro.grasa_pct ? Number(nuevaAntro.grasa_pct) : null,
      musculo_pct: nuevaAntro.musculo_pct ? Number(nuevaAntro.musculo_pct) : null,
      pecho_cm: nuevaAntro.pecho_cm ? Number(nuevaAntro.pecho_cm) : null,
      cintura_cm: nuevaAntro.cintura_cm ? Number(nuevaAntro.cintura_cm) : null,
      abdomen_cm: nuevaAntro.abdomen_cm ? Number(nuevaAntro.abdomen_cm) : null,
      cadera_cm: nuevaAntro.cadera_cm ? Number(nuevaAntro.cadera_cm) : null,
      brazo_izq_cm: nuevaAntro.brazo_izq_cm ? Number(nuevaAntro.brazo_izq_cm) : null,
      brazo_der_cm: nuevaAntro.brazo_der_cm ? Number(nuevaAntro.brazo_der_cm) : null,
      muslo_izq_cm: nuevaAntro.muslo_izq_cm ? Number(nuevaAntro.muslo_izq_cm) : null,
      muslo_der_cm: nuevaAntro.muslo_der_cm ? Number(nuevaAntro.muslo_der_cm) : null,
      pantorrilla_cm: nuevaAntro.pantorrilla_cm ? Number(nuevaAntro.pantorrilla_cm) : null,
      fotos: Array.isArray(nuevaAntro.fotos) ? nuevaAntro.fotos : [],
      autoriza_fotos: !!nuevaAntro.autoriza_fotos,
    }
    if (esDemo) {
      setDemoAntroMap((prev) => ({ ...prev, [Number(antroAlumnoId)]: [item, ...(prev[Number(antroAlumnoId)] || [])] }))
      setNuevaAntro((f) => ({ ...f, peso_kg: '', grasa_pct: '', musculo_pct: '', pecho_cm: '', cintura_cm: '', abdomen_cm: '', cadera_cm: '', brazo_izq_cm: '', brazo_der_cm: '', muslo_izq_cm: '', muslo_der_cm: '', pantorrilla_cm: '', fotos: [], autoriza_fotos: false, notas: '' }))
      setMsg('Valoración antropométrica guardada.')
      return
    }
    const res = await fetch(`${PANEL_URL}/api/gym-antropometria`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...nuevaAntro, alumno_id: antroAlumnoId, token }),
    })
    const data = await res.json()
    if (res.ok) {
      setAntroHistorial((prev) => [data.item, ...prev])
      setNuevaAntro((f) => ({ ...f, peso_kg: '', grasa_pct: '', musculo_pct: '', pecho_cm: '', cintura_cm: '', abdomen_cm: '', cadera_cm: '', brazo_izq_cm: '', brazo_der_cm: '', muslo_izq_cm: '', muslo_der_cm: '', pantorrilla_cm: '', fotos: [], autoriza_fotos: false, notas: '' }))
      setMsg('Valoración antropométrica guardada.')
    } else {
      setMsg(data.error || 'Error guardando valoración.')
    }
  }

  const crearPlan = async (e) => {
    e.preventDefault()
    if (!nuevoPlan.nombre.trim() || !nuevoPlan.precio) return
    if (esDemo) {
      setPlanes((prev) => [...prev, {
        id: Date.now(), nombre: nuevoPlan.nombre.trim(), precio: Number(nuevoPlan.precio),
        duracion_dias: Number(nuevoPlan.duracion_dias) || 30,
        limite_entradas: nuevoPlan.limite_entradas ? Number(nuevoPlan.limite_entradas) : null,
        descripcion: nuevoPlan.descripcion,
      }])
      setNuevoPlan({ nombre: '', precio: '', duracion_dias: 30, limite_entradas: '', descripcion: '' })
      setMsg('Plan creado correctamente.')
      return
    }
    const res = await fetch(`${PANEL_URL}/api/gym-planes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...nuevoPlan, token }),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok) {
      setNuevoPlan({ nombre: '', precio: '', duracion_dias: 30, limite_entradas: '', descripcion: '' })
      setMsg('Plan creado.')
      cargarResumen(token)
    } else {
      setMsg(data.error || 'No se pudo crear el plan.')
    }
  }

  const abrirEdicionPlan = (p) => {
    if (editPlanId === p.id) {
      setEditPlanId(null)
      setEditPlanForm(null)
      return
    }
    setEditPlanId(p.id)
    setEditPlanForm({
      nombre: p.nombre || '',
      precio: p.precio || '',
      duracion_dias: p.duracion_dias || 30,
      limite_entradas: p.limite_entradas ?? '',
      descripcion: p.descripcion || '',
    })
  }

  const guardarEdicionPlan = async (e) => {
    e.preventDefault()
    if (!editPlanId || !editPlanForm) return
    const payload = {
      id: editPlanId,
      nombre: editPlanForm.nombre.trim(),
      precio: Number(editPlanForm.precio) || 1000,
      duracion_dias: Number(editPlanForm.duracion_dias) || 30,
      limite_entradas: editPlanForm.limite_entradas !== '' ? Number(editPlanForm.limite_entradas) : null,
      descripcion: editPlanForm.descripcion.trim(),
    }
    if (esDemo) {
      setPlanes((prev) => prev.map((p) => (p.id === editPlanId ? { ...p, ...payload } : p)))
      setEditPlanId(null)
      setEditPlanForm(null)
      setMsg('Plan actualizado correctamente.')
      return
    }
    const res = await fetch(`${PANEL_URL}/api/gym-planes`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, token }),
    })
    const data = await res.json()
    if (res.ok) {
      setPlanes((prev) => prev.map((p) => (p.id === editPlanId ? data.item : p)))
      setEditPlanId(null)
      setEditPlanForm(null)
      setMsg('Plan actualizado correctamente.')
    } else {
      setMsg(data.error || 'No se pudo actualizar el plan.')
    }
  }

  const eliminarPlan = async (id) => {
    if (!(await ecosystemConfirm('¿Ocultar este plan?', { title: 'Ocultar plan', confirmText: 'Ocultar', danger: true }))) return
    if (!esDemo) {
      const res = await fetch(`${PANEL_URL}/api/gym-planes?token=${encodeURIComponent(token)}&id=${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        setMsg(d.error || 'No se pudo ocultar el plan.')
        return
      }
    }
    setPlanes((prev) => prev.filter((p) => p.id !== id))
    if (editPlanId === id) { setEditPlanId(null); setEditPlanForm(null) }
    setMsg('Plan ocultado.')
  }

  const crearEntrenador = async (e) => {
    e.preventDefault()
    if (!nuevoEntrenador.nombre.trim()) return
    if (esDemo) {
      const nuevo = {
        id: Date.now(),
        nombre: nuevoEntrenador.nombre.trim(),
        especialidad: nuevoEntrenador.especialidad.trim() || 'Entrenamiento personalizado',
        tarifa_mensual_cop: Math.max(0, Number(nuevoEntrenador.tarifa_mensual_cop) || 0),
        whatsapp: nuevoEntrenador.whatsapp.trim(),
        foto_url: nuevoEntrenador.foto_url || '',
        token_acceso: `demo-coach-${Date.now()}`,
        alumnos_count: 0,
        pendiente_liquidar: 0,
        pagos_pendientes_count: 0,
        total_liquidado: 0,
      }
      setEntrenadores((prev) => [...prev, nuevo])
      setNuevoEntrenador({ nombre: '', especialidad: '', tarifa_mensual_cop: '', whatsapp: '', foto_url: '' })
      setMsg(`Entrenador ${nuevo.nombre} agregado. Ya puedes compartirle su enlace privado.`)
      return
    }
    const res = await fetch(`${PANEL_URL}/api/gym-entrenadores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...nuevoEntrenador, token }),
    })
    const data = await res.json()
    if (res.ok && data.item) {
      setEntrenadores((prev) => [...prev, data.item])
      setNuevoEntrenador({ nombre: '', especialidad: '', tarifa_mensual_cop: '', whatsapp: '', foto_url: '' })
      setMsg(`Entrenador ${data.item.nombre} agregado. Ya puedes compartirle su enlace privado.`)
    } else {
      setMsg(data.error || 'No se pudo agregar el entrenador.')
    }
  }

  const eliminarEntrenador = async (id) => {
    if (!(await ecosystemConfirm('¿Desactivar este entrenador? Su enlace de acceso dejará de funcionar.', { title: 'Desactivar entrenador', confirmText: 'Desactivar', danger: true }))) return
    if (!esDemo) {
      const res = await fetch(`${PANEL_URL}/api/gym-entrenadores?token=${encodeURIComponent(token)}&id=${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        setMsg(d.error || 'No se pudo desactivar el entrenador.')
        return
      }
    }
    setEntrenadores((prev) => prev.filter((e) => e.id !== id))
    setMsg('Entrenador desactivado.')
  }

  const liquidarEntrenador = async (ent) => {
    if (!ent.pendiente_liquidar) return
    if (!(await ecosystemConfirm(`¿Confirmas que ya entregaste $${Number(ent.pendiente_liquidar).toLocaleString('es-CO')} COP a ${ent.nombre}?`, { title: 'Confirmar liquidación', confirmText: 'Confirmar pago' }))) return
    if (esDemo) {
      setEntrenadores((prev) => prev.map((e) => (
        e.id === ent.id
          ? { ...e, total_liquidado: (Number(e.total_liquidado) || 0) + (Number(e.pendiente_liquidar) || 0), pendiente_liquidar: 0, pagos_pendientes_count: 0 }
          : e
      )))
      setPagos((prev) => prev.map((p) => (p.entrenador_id === ent.id ? { ...p, entrenador_liquidado: true } : p)))
      setMsg(`Liquidación registrada para ${ent.nombre}.`)
      return
    }
    const res = await fetch(`${PANEL_URL}/api/gym-entrenador-liquidar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, entrenador_id: ent.id }),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok) {
      setMsg(`Liquidación registrada para ${ent.nombre}.`)
      cargarResumen(token)
    } else {
      setMsg(data.error || 'No se pudo registrar la liquidación.')
    }
  }

  const linkEntrenador = (tok) => (typeof window !== 'undefined' ? `${window.location.origin}/gym/entrenador?token=${encodeURIComponent(tok)}` : `/gym/entrenador?token=${encodeURIComponent(tok)}`)

  const asignarEntrenadorAlumno = async (alumnoObj, nuevoEntIdStr) => {
    const nuevoEntId = nuevoEntIdStr ? Number(nuevoEntIdStr) : null
    const entObj = entrenadores.find((e) => e.id === nuevoEntId) || null
    setAlumnos((prev) => prev.map((a) => (
      a.id === alumnoObj.id ? { ...a, entrenador_id: nuevoEntId, entrenador_nombre: entObj?.nombre || null } : a
    )))
    if (esDemo) {
      setMsg(entObj ? `${alumnoObj.nombre} asignado a ${entObj.nombre}.` : `${alumnoObj.nombre} quedó en entrenamiento libre.`)
      return
    }
    const res = await fetch(`${PANEL_URL}/api/gym-alumnos`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, id: alumnoObj.id, entrenador_id: nuevoEntId }),
    })
    if (res.ok) {
      setMsg(entObj ? `${alumnoObj.nombre} asignado a ${entObj.nombre}.` : `${alumnoObj.nombre} quedó en entrenamiento libre.`)
    } else {
      setMsg('No se pudo actualizar el entrenador asignado.')
      cargarResumen(token)
    }
  }

  const esPro = gym?.plan_saas === 'pro'
  const planTarjeta = planCardSel || (esPro ? 'pro' : 'inicial')
  const tarjetaEsPro = planTarjeta === 'pro'

  const seleccionarPlanTarjeta = (planObjetivo) => {
    const p = planObjetivo === 'pro' ? 'pro' : 'inicial'
    setPlanCardSel(p)
    if (esDemo) {
      setGym((g) => ({
        ...g,
        plan_saas: p,
        es_pro: p === 'pro',
        limite_alumnos: p === 'pro' ? 999999 : 80,
        mensualidad_saas_cop: p === 'pro' ? 99000 : 59000,
      }))
    }
  }

  const irASuscripcion = () => {
    setTab('config')
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const abrirModalSuscripcion = (planObjetivo) => {
    setErrorSuscripcion(null)
    setSuscripcionModalPlan(planObjetivo === 'pro' ? 'pro' : 'inicial')
  }

  const confirmarPagoSuscripcion = async () => {
    const planElegido = suscripcionModalPlan === 'pro' ? 'pro' : 'inicial'
    setErrorSuscripcion(null)
    if (esDemo) {
      setGym((g) => ({
        ...g,
        plan_saas: planElegido,
        es_pro: planElegido === 'pro',
        estado_suscripcion: 'activa',
        suscripcion_dias_restantes: 30,
        suscripcion_vencida: false,
        limite_alumnos: planElegido === 'pro' ? 999999 : 80,
        mensualidad_saas_cop: planElegido === 'pro' ? 99000 : 59000,
      }))
      setSuscripcionModalPlan(null)
      setMsg(`Pago confirmado · ${planElegido === 'pro' ? 'Plan Pro ($99.000/mes)' : 'Plan Inicial ($59.000/mes)'} activo por 30 días.`)
      return
    }
    setPagandoSuscripcion(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/gym-suscripcion-checkout-mp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, plan_saas: planElegido }),
      })
      const data = await res.json()
      if (!res.ok || !data.init_point) throw new Error(data.error || 'No pudimos iniciar el pago de la suscripción.')
      window.location.href = data.init_point
    } catch (err) {
      setErrorSuscripcion(err.message)
      setPagandoSuscripcion(false)
    }
  }

  const exportarAlumnosCSV = () => {
    exportarCSV(
      `alumnos-${gym?.slug || 'gimnasio'}.csv`,
      ['Nombre', 'Documento', 'Teléfono', 'Correo', 'Plan', 'Vence', 'Días restantes', 'Estado'],
      alumnos.map((a) => [
        a.nombre, a.documento || '', a.telefono || '', a.email || '',
        a.plan_nombre || '', String(a.fecha_vencimiento || '').slice(0, 10),
        a.dias_restantes, estadoAlumnoBadge(a).label,
      ])
    )
  }

  const exportarCajaCSV = () => {
    exportarCSV(
      `caja-${gym?.slug || 'gimnasio'}.csv`,
      ['Fecha', 'Alumno', 'Plan', 'Método', 'Monto (COP)', 'Vigente hasta'],
      pagos.map((p) => [
        String(p.created_at || '').slice(0, 10),
        p.alumno_nombre || '',
        p.plan_nombre || '',
        p.metodo === 'mercadopago' ? 'Mercado Pago (online)' : (p.metodo || 'efectivo'),
        p.monto_cop || 0,
        String(p.nueva_fecha_vencimiento || '').slice(0, 10),
      ])
    )
  }

  const resumenMetodos = useMemo(() => {
    const mesActual = hoyColombiaISO().slice(0, 7)
    const acc = { efectivo: 0, nequi: 0, transferencia: 0, mercadopago: 0 }
    for (const p of pagos) {
      if (mesColombiaISO(p.created_at) !== mesActual) continue
      const m = String(p.metodo || 'efectivo').toLowerCase()
      if (m in acc) acc[m] += Number(p.monto_cop) || 0
      else acc.efectivo += Number(p.monto_cop) || 0
    }
    return acc
  }, [pagos])

  const alumnosRecuperacion = useMemo(() => {
    return alumnos.filter((a) => {
      const b = estadoAlumnoBadge(a)
      const inactivo = a.dias_restantes >= 0 && (Number(a.dias_sin_asistir) || 0) >= 7
      return b.tipo !== 'activo' || inactivo
    })
  }, [alumnos])

  const linkRecordatorioWa = (a) => {
    const tel = String(a.telefono || '').replace(/\D/g, '')
    const num = tel.startsWith('57') ? tel : (tel.length === 10 ? `57${tel}` : tel)
    const portal = typeof window !== 'undefined' ? `${window.location.origin}/gym/carnet/${a.codigo_qr}` : ''
    const b = estadoAlumnoBadge(a)
    let texto = `Hola ${a.nombre}, te escribimos desde ${gym?.nombre || 'el gimnasio'}. `
    if (b.tipo === 'vencido') {
      texto += `Notamos que tu mensualidad venció. Puedes renovarla al instante desde tu portal: ${portal}`
    } else if (b.tipo === 'por_vencer') {
      texto += `Tu mensualidad vence en ${a.dias_restantes} día(s). Renuévala fácil desde tu portal: ${portal}`
    } else {
      texto += `Hace varios días no te vemos entrenando ¡te extrañamos! Revisa tu progreso aquí: ${portal}`
    }
    return num ? `https://wa.me/${num}?text=${encodeURIComponent(texto)}` : null
  }

  const abrirFormSuple = () => {
    setSupleForm({
      usarMismoNombre: true,
      nombre: gym?.nombre || '',
      direccion: gym?.direccion || '',
      whatsapp: gym?.whatsapp || '',
      bio: gym?.descripcion || `Suplementos deportivos y accesorios de ${gym?.nombre || 'nuestro gimnasio'}.`,
    })
    setSupleAbierto(true)
  }

  const activarTiendaSuple = async (e) => {
    e.preventDefault()
    setSupleActivando(true)
    setMsg(null)
    const nombreFinal = supleForm.usarMismoNombre ? (gym?.nombre || '') : (supleForm.nombre.trim() || gym?.nombre || '')
    try {
      if (esDemo) {
        const slugFake = nombreFinal.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mi-tienda-suple'
        setGym((g) => ({
          ...g,
          suple_tienda: { id: 9901, slug: slugFake, nombre: nombreFinal, nombre_suple: nombreFinal, token_acceso: 'demo-suple-token' },
        }))
        setSupleAbierto(false)
        setMsg(`¡Tienda "${nombreFinal}" activada en INKognito Suple!`)
        return
      }
      const res = await fetch(`${PANEL_URL}/api/gym-activar-suple`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          nombre: nombreFinal,
          direccion: supleForm.direccion,
          whatsapp: supleForm.whatsapp,
          bio: supleForm.bio,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No pudimos activar la tienda en Suple.')
      setGym((g) => ({ ...g, suple_tienda: data.suple_tienda }))
      setSupleAbierto(false)
      setMsg(data.vinculada
        ? 'Tu tienda existente en INKognito Suple quedó vinculada a este gimnasio.'
        : `¡Tu tienda "${data.suple_tienda?.nombre}" ya está activa en INKognito Suple!`)
    } catch (err) {
      setMsg(err.message)
    } finally {
      setSupleActivando(false)
    }
  }

  const guardarPerfil = async (e, overrideFields = null) => {
    e?.preventDefault?.()
    const payload = overrideFields ? { ...perfilForm, ...overrideFields } : perfilForm
    if (!payload) return
    if (esDemo) {
      setGym((g) => ({ ...g, ...payload }))
      setPerfilOkMsg('✓ Configuración guardada.')
      setMsg('Configuración del gimnasio actualizada.')
      return
    }
    setGuardandoPerfil(true)
    setPerfilOkMsg(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/gym-perfil`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, token }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        const saved = data.gym ? { ...payload, ...data.gym } : payload
        setGym((g) => ({ ...g, ...saved }))
        setPerfilForm((p) => ({ ...p, ...saved }))
        setPerfilOkMsg('✓ Cambios guardados correctamente.')
        setMsg('Configuración del gimnasio actualizada.')
      } else {
        setPerfilOkMsg(data.error || 'No se pudo guardar la configuración.')
        setMsg(data.error || 'No se pudo guardar la configuración.')
      }
    } catch {
      setPerfilOkMsg('Error de conexión al guardar. Intenta de nuevo.')
      setMsg('Error de conexión al guardar. Intenta de nuevo.')
    } finally {
      setGuardandoPerfil(false)
    }
  }

  const subirImagenPerfil = async (file, onUrl) => {
    if (!file) return
    if (esDemo) {
      onUrl(URL.createObjectURL(file))
      return
    }
    try {
      const cfg = await fetch(`${PANEL_URL}/api/upload-config`).then((r) => r.ok ? r.json() : {}).catch(() => ({}))
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-gym',
        cloud_name: cfg.cloud_name,
        upload_preset: cfg.upload_preset,
        maxDimension: 1600,
      })
      if (url) onUrl(url)
    } catch (err) {
      setMsg(err?.message || 'No pudimos subir la imagen. Verifica el formato e intenta de nuevo.')
    }
  }

  const inputCls = 'w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs sm:text-sm text-zinc-900 focus:outline-none focus:border-zinc-900'

  if (cargando) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6 text-sm text-zinc-500">
        Cargando panel administrativo del gimnasio...
      </div>
    )
  }

  if (errorAcceso || !gym) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <Dumbbell size={40} className="text-zinc-400 mb-3" />
        <h1 className="text-xl font-black text-zinc-900 mb-2">Acceso al Panel del Gimnasio</h1>
        <p className="text-sm text-zinc-500 max-w-sm mb-5">{errorAcceso || 'Necesitas iniciar sesión con el correo de tu gimnasio.'}</p>
        <div className="flex gap-3">
          <Link to="/gym/mi-gimnasio" className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-bold">
            Entrar a Mi Gimnasio
          </Link>
          <Link to="/gym/registrar" className="px-5 py-2.5 rounded-full border border-zinc-300 text-zinc-700 text-xs font-bold">
            Registrar mi gimnasio
          </Link>
        </div>
      </div>
    )
  }

  const ultimaVal = antroHistorial[0] || null
  const primeraVal = antroHistorial.length > 1 ? antroHistorial[antroHistorial.length - 1] : null

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
      {/* HEADER ADMINISTRATIVO */}
      <header className="sticky top-0 z-40 bg-white border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {gym.logo_url ? (
              <img src={gym.logo_url} alt={gym.nombre} className="w-10 h-10 rounded-xl object-cover border border-zinc-200 flex-shrink-0" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center flex-shrink-0">
                <Dumbbell size={18} />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                Panel administrativo
              </p>
              <h1 className="text-sm sm:text-base font-black text-zinc-900 truncate">{gym.nombre}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => setTab('acceso')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-zinc-900 hover:bg-black text-white text-[11px] font-bold cursor-pointer"
            >
              <QrCode size={14} /> <span className="hidden sm:inline">Control de acceso</span><span className="sm:hidden">Acceso</span>
            </button>
            <Link to="/gym" className="px-3 py-2 rounded-full border border-zinc-200 text-[11px] font-bold text-zinc-600 hover:text-zinc-900">
              Salir
            </Link>
          </div>
        </div>

        {/* TABS */}
        <div className="max-w-6xl mx-auto px-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex border-t border-zinc-100 text-xs font-bold">
            {[
              ['resumen', 'Resumen', LayoutDashboard],
              ['acceso', 'Control de Acceso', QrCode],
              ['alumnos', `Alumnos (${alumnos.length})`, Users],
              ['antropometria', 'Antropometría', Activity],
              ['pagos', 'Pagos y Caja', Wallet],
              ['suple', 'Mi Tienda Suple', FlaskConical],
              ['config', 'Planes y Config', Settings],
            ].map(([k, lbl, Icon]) => (
              <button
                key={k}
                type="button"
                onClick={() => { setTab(k); setMsg(null) }}
                className={`flex items-center gap-1.5 px-3.5 py-3 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                  tab === k ? 'border-zinc-900 text-zinc-900' : 'border-transparent text-zinc-500 hover:text-zinc-800'
                }`}
              >
                <Icon size={14} />
                <span>{lbl}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-0 sm:px-4 py-3 sm:py-5 space-y-4 sm:space-y-5">
        {/* PANTALLA DE RENOVACIÓN SI LA SUSCRIPCIÓN / PRUEBA ESTÁ VENCIDA (SOLO PRODUCCIÓN) */}
        {gym.suscripcion_vencida && !esDemo ? (
          <div className="max-w-xl mx-auto rounded-none sm:rounded-3xl border-y sm:border border-zinc-200 bg-white px-4 py-6 sm:p-8 text-center space-y-4 my-0 sm:my-6">
            <div className="w-12 h-12 rounded-2xl bg-zinc-900 text-white flex items-center justify-center mx-auto">
              <Crown size={22} />
            </div>
            <h2 className="text-xl font-black text-zinc-900">Tu período de suscripción venció</h2>
            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
              Tus datos, alumnos y valoraciones están seguros. Renueva tu mensualidad por Mercado Pago para reactivar el panel al instante.
            </p>
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                disabled={pagandoSuscripcion}
                onClick={() => abrirModalSuscripcion('inicial')}
                className="p-4 rounded-2xl border border-zinc-200 hover:border-zinc-900 text-left cursor-pointer disabled:opacity-50"
              >
                <p className="text-xs font-black text-zinc-900">Plan Inicial</p>
                <p className="text-lg font-black text-zinc-900 mt-0.5">$59.000 <span className="text-[11px] font-medium text-zinc-500">/ mes</span></p>
                <p className="text-[11px] text-zinc-500 mt-1">Hasta 80 alumnos activos</p>
              </button>
              <button
                type="button"
                disabled={pagandoSuscripcion}
                onClick={() => abrirModalSuscripcion('pro')}
                className="p-4 rounded-2xl border-2 border-zinc-900 bg-zinc-900 text-white text-left cursor-pointer disabled:opacity-50"
              >
                <p className="text-xs font-black">Plan Pro · Recomendado</p>
                <p className="text-lg font-black mt-0.5">$99.000 <span className="text-[11px] font-medium text-zinc-300">/ mes</span></p>
                <p className="text-[11px] text-zinc-300 mt-1">Ilimitado · Fotos · Recuperación · Excel</p>
              </button>
            </div>
          </div>
        ) : (
        <>
        {/* AVISO DE PRUEBA / DÍAS DE GRACIA / RENOVACIÓN */}
        {(gym.suscripcion_en_gracia || gym.estado_suscripcion === 'prueba' || (gym.suscripcion_dias_restantes != null && gym.suscripcion_dias_restantes <= 5)) && (
          <div className={`rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
            gym.suscripcion_en_gracia ? 'bg-red-600 text-white shadow-sm' : 'bg-zinc-900 text-white'
          }`}>
            <p className="text-xs font-semibold flex items-center gap-2">
              {gym.suscripcion_en_gracia
                ? <AlertTriangle size={15} className="text-amber-200 flex-shrink-0" />
                : <Crown size={15} className="text-amber-400 flex-shrink-0" />}
              <span>
                <strong>{esPro ? 'Plan Pro' : 'Plan Inicial'}</strong> ·{' '}
                {gym.suscripcion_en_gracia
                  ? `Tu suscripción venció — te ${gym.suscripcion_dias_gracia_restantes === 1 ? 'queda 1 día de gracia' : `quedan ${gym.suscripcion_dias_gracia_restantes || 2} días de gracia`} antes de pausar el panel, entrenadores y QR de entrada.`
                  : gym.estado_suscripcion === 'prueba'
                    ? `Te quedan ${Math.max(0, gym.suscripcion_dias_restantes ?? 14)} días de prueba gratis.`
                    : `Tu mensualidad vence en ${Math.max(0, gym.suscripcion_dias_restantes ?? 0)} días.`}
              </span>
            </p>
            <button
              type="button"
              onClick={irASuscripcion}
              className="px-4 py-1.5 rounded-full bg-white hover:bg-zinc-100 text-zinc-900 text-[11px] font-black cursor-pointer flex-shrink-0"
            >
              {gym.suscripcion_en_gracia ? 'Renovar ahora' : 'Activar / Renovar plan'}
            </button>
          </div>
        )}

        {/* AVISO OBLIGATORIO DE MERCADO PAGO si el gimnasio aún no lo conecta */}
        {!gym.mp_conectado && (
          <div className="rounded-2xl bg-blue-50 border border-blue-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold text-blue-950 flex items-center gap-2">
              <CreditCard size={15} className="text-[#3483FA] flex-shrink-0" />
              <span><strong>Conecta tu cuenta de Mercado Pago (obligatorio)</strong> para recibir inscripciones y renovaciones en línea.</span>
            </p>
            <button
              type="button"
              onClick={() => setTab('config')}
              className="px-4 py-1.5 rounded-full bg-[#3483FA] hover:bg-[#2968C8] text-white text-[11px] font-bold cursor-pointer flex-shrink-0"
            >
              Conectar ahora
            </button>
          </div>
        )}

        {/* ALERTA ROJA GLOBAL EN VIVO — aparece en cualquier pestaña si un alumno vencido intenta entrar */}
        {alertaVencido && (
          <div className="rounded-2xl bg-red-600 text-white p-4 shadow-lg border-2 border-red-700 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
                <BellRing size={20} className="animate-bounce" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-widest text-red-100">
                  Alerta de entrada · Mensualidad vencida
                </p>
                <p className="text-sm sm:text-base font-black">
                  {alertaVencido.alumno_nombre} — {alertaVencido.motivo}
                </p>
                <p className="text-[11px] text-red-100">
                  Intento registrado a las {new Date(alertaVencido.created_at).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })} · Decide en recepción si deseas renovar o autorizar el ingreso.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  setNuevoPago((p) => ({ ...p, alumno_id: String(alertaVencido.alumno_id), plan_id: String(alertaVencido.plan_id || '') }))
                  setAlertasDescartadas((prev) => [...prev, alertaVencido.id])
                  setAlertaVencido(null)
                  setTab('pagos')
                }}
                className="px-4 py-2 rounded-full bg-white text-red-700 text-xs font-black cursor-pointer hover:bg-red-50"
              >
                Renovar ahora
              </button>
              <button
                type="button"
                onClick={() => {
                  setAlertasDescartadas((prev) => [...prev, alertaVencido.id])
                  setAlertaVencido(null)
                }}
                className="px-3 py-2 rounded-full bg-red-800/70 hover:bg-red-800 text-white text-xs font-bold cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        )}

        {msg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold px-4 py-3 flex items-center justify-between gap-2">
            <span>{msg}</span>
            <button type="button" onClick={() => setMsg(null)} className="text-emerald-700 font-bold cursor-pointer">✕</button>
          </div>
        )}

        {/* ─── TAB 1: RESUMEN ─────────────────────────────────────────── */}
        {tab === 'resumen' && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Alumnos activos', value: kpis.activos, sub: `${kpis.total} registrados`, cls: 'text-emerald-700' },
                { label: 'Entradas hoy', value: kpis.entradasHoy, sub: 'Registradas en recepción', cls: 'text-zinc-900' },
                { label: 'Por vencer / Vencidos', value: `${kpis.porVencer} / ${kpis.vencidos}`, sub: 'Seguimiento de renovación', cls: 'text-amber-700' },
                { label: 'Caja del mes', value: `$${kpis.ingresosMes.toLocaleString('es-CO')}`, sub: 'Efectivo + Nequi + Online', cls: 'text-zinc-900' },
              ].map((c) => (
                <div key={c.label} className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">{c.label}</p>
                  <p className={`text-2xl font-black mt-1 [font-variant-numeric:tabular-nums] ${c.cls}`}>{c.value}</p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">{c.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Recuperación de alumnos (Plan Pro) */}
              <div className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-black text-zinc-900 flex items-center gap-1.5">
                    <span>Recuperación de alumnos</span>
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-zinc-900 text-white">Pro</span>
                  </h2>
                  <button type="button" onClick={() => { setFiltroEstado('vencido'); setTab('alumnos') }} className="text-[11px] font-bold text-zinc-600 hover:text-zinc-900 cursor-pointer">
                    Ver todos →
                  </button>
                </div>
                {!esPro ? (
                  <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-4 text-center space-y-2">
                    <Lock size={18} className="mx-auto text-zinc-400" />
                    <p className="text-xs font-bold text-zinc-800">
                      Tienes {alumnosRecuperacion.length} alumno(s) por vencer, vencidos o inactivos (+7 días)
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Sube al Plan Pro para ver alertas automáticas y enviar recordatorios por WhatsApp en 1 clic.
                    </p>
                    <button
                      type="button"
                      onClick={irASuscripcion}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-zinc-900 text-white text-[11px] font-bold cursor-pointer"
                    >
                      <Crown size={12} /> Subir a Plan Pro
                    </button>
                  </div>
                ) : alumnosRecuperacion.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-4 text-center">Todos tus alumnos están al día y entrenando.</p>
                ) : alumnosRecuperacion.slice(0, 6).map((a) => {
                  const b = estadoAlumnoBadge(a)
                  const inactivo = b.tipo === 'activo' && (Number(a.dias_sin_asistir) || 0) >= 7
                  const waHref = linkRecordatorioWa(a)
                  return (
                    <div key={a.id} className="flex items-center justify-between gap-2 py-2 border-t border-zinc-100 first:border-t-0">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-zinc-900 truncate">{a.nombre}</p>
                        <p className="text-[11px] text-zinc-500">
                          {inactivo ? `Inactivo · ${a.dias_sin_asistir}d sin asistir` : `${a.plan_nombre || 'Sin plan'} · Vence ${String(a.fecha_vencimiento || '').slice(0, 10)}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${inactivo ? 'bg-purple-100 text-purple-800' : b.cls}`}>
                          {inactivo ? 'Inactivo' : b.label}
                        </span>
                        {waHref && (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Enviar recordatorio por WhatsApp"
                            className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            <MessageCircle size={12} /> Recordar
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => { setNuevoPago((p) => ({ ...p, alumno_id: String(a.id), plan_id: String(a.plan_id || '') })); setTab('pagos') }}
                          className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-zinc-900 text-white cursor-pointer"
                        >
                          Renovar
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Últimas entradas de hoy */}
              <div className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-black text-zinc-900">Entradas de hoy ({asistenciasHoy.length})</h2>
                  <button type="button" onClick={() => setTab('acceso')} className="text-[11px] font-bold text-zinc-600 hover:text-zinc-900 cursor-pointer">
                    Ir a recepción →
                  </button>
                </div>
                {asistenciasHoy.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-4 text-center">Aún no se registran entradas hoy.</p>
                ) : asistenciasHoy.slice(0, 6).map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 py-2 border-t border-zinc-100 first:border-t-0">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-zinc-900 truncate">{s.alumno_nombre}</p>
                      <p className="text-[11px] text-zinc-500">{s.motivo}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${s.permitido ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                      {new Date(s.created_at).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ─── TAB 2: CONTROL DE ACCESO (QR IMPRIMIBLE DEL GIMNASIO + MONITOR EN VIVO) */}
        {tab === 'acceso' && (
          <div className="grid md:grid-cols-5 gap-4">
            <div className="md:col-span-3 space-y-4">
              {/* QR OFICIAL DEL GIMNASIO PARA MOSTRADOR / ENTRADA */}
              <div className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white px-4 py-5 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">QR oficial del gimnasio</p>
                    <h2 className="text-lg font-black text-zinc-900">QR de entrada para mostrador</h2>
                    <p className="text-xs text-zinc-500 mt-0.5 max-w-md">
                      Imprime este QR y ponlo en la entrada o en una tablet. Los alumnos lo escanean con su propio celular al llegar y su ingreso aparece aquí al instante.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-5 rounded-2xl bg-zinc-50 border border-zinc-200 p-4">
                  <div id="gym-poster-qr-wrap" className="p-2.5 bg-white rounded-2xl border border-zinc-200 flex-shrink-0">
                    <QrLocalImg value={urlEntradaQr} size={150} />
                  </div>
                  <div className="space-y-2.5 text-center sm:text-left flex-1 min-w-0">
                    <p className="text-xs font-bold text-zinc-800">
                      El alumno escanea → escribe su cédula solo la primera vez → ve su pase verde y días vigentes en vivo.
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Si un alumno tiene la mensualidad vencida, saltará automáticamente una <strong>alerta roja</strong> arriba en tu panel.
                    </p>
                    <div className="flex flex-wrap justify-center sm:justify-start gap-2 pt-1">
                      <button
                        type="button"
                        onClick={imprimirPosterQr}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-bold cursor-pointer"
                      >
                        <Printer size={14} /> Imprimir póster QR
                      </button>
                      <Link
                        to={`/gym/pantalla-qr/${encodeURIComponent(gym.slug)}`}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-xs font-bold"
                      >
                        <QrCode size={14} /> Abrir pantalla QR <ExternalLink size={12} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* RESPALDO MANUAL POR CÉDULA (por si un alumno llega sin celular) */}
              <div className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white px-4 py-5 sm:p-5 space-y-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Respaldo en recepción</p>
                  <h3 className="text-sm font-black text-zinc-900">Ingreso manual por cédula o nombre</h3>
                  <p className="text-[11px] text-zinc-500">
                    Úsalo únicamente si algún alumno olvidó su celular o llegó sin datos.
                  </p>
                </div>

                <form onSubmit={validarAcceso} className="flex gap-2">
                  <input
                    value={accesoQuery}
                    onChange={(e) => setAccesoQuery(e.target.value)}
                    placeholder="Cédula o nombre del alumno..."
                    className={`${inputCls} text-sm py-2.5`}
                  />
                  <button
                    type="submit"
                    disabled={validandoAcceso}
                    className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-black tracking-wider cursor-pointer flex-shrink-0"
                  >
                    Validar
                  </button>
                </form>

                {accesoResultado && (
                  <div className={`rounded-2xl p-4 border-2 ${
                    accesoResultado.semaforo === 'verde'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : accesoResultado.semaforo === 'amarillo'
                        ? 'bg-amber-50 border-amber-500 text-amber-950'
                        : 'bg-red-50 border-red-500 text-red-950'
                  }`}>
                    <div className="flex items-start gap-3">
                      {accesoResultado.semaforo === 'verde' && <CheckCircle2 size={28} className="text-emerald-600 flex-shrink-0" />}
                      {accesoResultado.semaforo === 'amarillo' && <AlertTriangle size={28} className="text-amber-600 flex-shrink-0" />}
                      {accesoResultado.semaforo === 'rojo' && <XCircle size={28} className="text-red-600 flex-shrink-0" />}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-black tracking-wider">
                          {accesoResultado.permitido ? 'Acceso permitido' : 'Acceso restringido'}
                        </p>
                        <h3 className="text-base font-black mt-0.5">{accesoResultado.alumno?.nombre || 'No encontrado'}</h3>
                        <p className="text-xs font-semibold mt-0.5">{accesoResultado.mensaje}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Monitor en vivo de entradas del día */}
            <div className="md:col-span-2 rounded-2xl border border-zinc-200 bg-white p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-zinc-900">Monitor en vivo hoy ({asistenciasHoy.length})</h3>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> En vivo
                </span>
              </div>
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {asistenciasHoy.map((s) => (
                  <div
                    key={s.id}
                    className={`rounded-xl border p-2.5 flex items-center justify-between gap-2 ${
                      s.permitido ? 'border-zinc-100 bg-zinc-50' : 'border-red-300 bg-red-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className={`text-xs font-bold truncate ${s.permitido ? 'text-zinc-900' : 'text-red-800'}`}>
                        {!s.permitido && '🔴 '}{s.alumno_nombre}
                      </p>
                      <p className={`text-[10.5px] ${s.permitido ? 'text-zinc-500' : 'text-red-700 font-semibold'}`}>{s.motivo}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${s.permitido ? 'bg-emerald-100 text-emerald-800' : 'bg-red-600 text-white'}`}>
                      {new Date(s.created_at).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB 3: ALUMNOS ─────────────────────────────────────────── */}
        {tab === 'alumnos' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                <div className="relative flex-1 max-w-sm">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <input value={busqAlumno} onChange={(e) => setBusqAlumno(e.target.value)} placeholder="Buscar alumno, cédula o QR..." className={`${inputCls} pl-9`} />
                </div>
                <div className="w-32 flex-shrink-0">
                  <SelectLimpio
                    value={filtroEstado}
                    onChange={setFiltroEstado}
                    options={[
                      { value: 'todos', label: 'Todos' },
                      { value: 'activo', label: 'Activos' },
                      { value: 'por_vencer', label: 'Por vencer' },
                      { value: 'vencido', label: 'Vencidos' },
                    ]}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!esPro && (
                  <span className="text-[11px] font-bold px-2.5 py-1.5 rounded-full bg-zinc-100 text-zinc-600">
                    {kpis.activos} / {gym.limite_alumnos || 80} activos
                  </span>
                )}
                {esPro ? (
                  <button
                    type="button"
                    onClick={exportarAlumnosCSV}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-bold cursor-pointer"
                  >
                    <Download size={13} /> Exportar Excel
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={irASuscripcion}
                    title="Disponible en Plan Pro"
                    className="inline-flex items-center gap-1 px-3 py-2.5 rounded-full border border-zinc-200 bg-zinc-50 text-zinc-500 text-xs font-bold cursor-pointer"
                  >
                    <Lock size={12} /> Excel (Pro)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMostrarFormAlumno((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-bold cursor-pointer"
                >
                  <Plus size={14} /> Nuevo alumno
                </button>
              </div>
            </div>

            {mostrarFormAlumno && (
              <form onSubmit={crearAlumno} className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white p-4 space-y-3">
                <p className="text-xs font-black text-zinc-900">Registrar nuevo alumno</p>
                <div className="grid sm:grid-cols-3 gap-2.5">
                  <input required placeholder="Nombre completo *" value={nuevoAlumno.nombre} onChange={(e) => setNuevoAlumno((f) => ({ ...f, nombre: e.target.value }))} className={inputCls} />
                  <input placeholder="Cédula / Documento" value={nuevoAlumno.documento} onChange={(e) => setNuevoAlumno((f) => ({ ...f, documento: e.target.value }))} className={inputCls} />
                  <input placeholder="WhatsApp / Teléfono" value={nuevoAlumno.telefono} onChange={(e) => setNuevoAlumno((f) => ({ ...f, telefono: e.target.value }))} className={inputCls} />
                </div>
                <div className="grid sm:grid-cols-3 gap-2.5">
                  <SelectLimpio
                    value={nuevoAlumno.plan_id}
                    onChange={(v) => setNuevoAlumno((f) => ({ ...f, plan_id: v }))}
                    options={[
                      { value: '', label: 'Plan inicial (por defecto primero)' },
                      ...planes.map((p) => ({ value: p.id, label: `${p.nombre} — $${Number(p.precio).toLocaleString('es-CO')}` })),
                    ]}
                    className={inputCls}
                  />
                  <SelectLimpio
                    value={nuevoAlumno.objetivo}
                    onChange={(v) => setNuevoAlumno((f) => ({ ...f, objetivo: v }))}
                    options={OBJETIVOS_GYM}
                    className={inputCls}
                  />
                  <SelectLimpio
                    value={nuevoAlumno.metodo_pago}
                    onChange={(v) => setNuevoAlumno((f) => ({ ...f, metodo_pago: v }))}
                    options={METODOS_PAGO_GYM}
                    className={inputCls}
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5 items-center">
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-600 mb-1">
                      Fecha de vencimiento exacta (opcional — solo si el alumno ya trae días corridos)
                    </label>
                    <input
                      type="date"
                      value={nuevoAlumno.fecha_vencimiento}
                      onChange={(e) => {
                        const val = e.target.value
                        setNuevoAlumno((f) => ({
                          ...f,
                          fecha_vencimiento: val,
                          // Si el dueño está migrando un alumno con fecha manual, desmarca pago inicial para no duplicar caja
                          registrar_pago_inicial: val ? false : f.registrar_pago_inicial,
                        }))
                      }}
                      className={inputCls}
                    />
                  </div>
                  <p className="text-[11px] text-zinc-500 leading-snug">
                    Déjalo vacío para alumnos nuevos (suma los días del plan desde hoy). Si migras un alumno que ya lleva 15 días, elige el día en que vence y desmarca <strong>Registrar pago inicial</strong>.
                  </p>
                </div>
                {entrenadores.length > 0 && (
                  <SelectLimpio
                    value={nuevoAlumno.entrenador_id || ''}
                    onChange={(v) => setNuevoAlumno((f) => ({ ...f, entrenador_id: v }))}
                    options={[
                      { value: '', label: 'Entrenador: Ninguno (entrenamiento libre)' },
                      ...entrenadores.map((ent) => ({
                        value: ent.id,
                        label: `Entrenador: ${ent.nombre}${Number(ent.tarifa_mensual_cop) > 0 ? ` (+$${Number(ent.tarifa_mensual_cop).toLocaleString('es-CO')}/mes)` : ''}`,
                      })),
                    ]}
                    className={inputCls}
                  />
                )}
                <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                  <input type="checkbox" checked={nuevoAlumno.registrar_pago_inicial} onChange={(e) => setNuevoAlumno((f) => ({ ...f, registrar_pago_inicial: e.target.checked }))} className="accent-zinc-900" />
                  Registrar pago inicial en caja automáticamente
                </label>
                <div className="flex gap-2">
                  <button type="submit" className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-bold cursor-pointer">Guardar alumno</button>
                  <button type="button" onClick={() => setMostrarFormAlumno(false)} className="px-4 py-2.5 rounded-full border border-zinc-300 text-xs font-bold text-zinc-600 cursor-pointer">Cancelar</button>
                </div>
              </form>
            )}

            <div className="grid sm:grid-cols-2 gap-3">
              {alumnosFiltrados.map((a) => {
                const badge = estadoAlumnoBadge(a)
                return (
                  <div key={a.id} className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-black text-zinc-900 truncate">{a.nombre}</p>
                        <p className="text-[11px] text-zinc-500">
                          CC: {a.documento || '—'} · QR: <strong className="text-zinc-700">{a.codigo_qr}</strong>
                        </p>
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full flex-shrink-0 ${badge.cls}`}>{badge.label}</span>
                    </div>
                    <p className="text-xs text-zinc-600">
                      Plan: <strong>{a.plan_nombre || 'Sin plan'}</strong> · Vence: <strong>{String(a.fecha_vencimiento || '').slice(0, 10)}</strong>
                      {a.entradas_restantes != null && ` · Quedan ${a.entradas_restantes} entradas`}
                    </p>
                    {entrenadores.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-zinc-500 flex-shrink-0">Entrenador:</span>
                        <div className="flex-1 min-w-0">
                          <SelectLimpio
                            value={a.entrenador_id || ''}
                            onChange={(v) => asignarEntrenadorAlumno(a, v)}
                            options={[
                              { value: '', label: 'Ninguno (entrenamiento libre)' },
                              ...entrenadores.map((ent) => ({
                                value: ent.id,
                                label: `${ent.nombre}${Number(ent.tarifa_mensual_cop) > 0 ? ` (+$${Number(ent.tarifa_mensual_cop).toLocaleString('es-CO')}/mes)` : ''}`,
                              })),
                            ]}
                            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-semibold text-zinc-800 focus:outline-none focus:border-zinc-900"
                          />
                        </div>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-zinc-100">
                      <Link
                        to={`/gym/carnet/${encodeURIComponent(a.codigo_qr)}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 text-[11px] font-bold text-zinc-700 hover:bg-zinc-50"
                      >
                        Portal del alumno <ExternalLink size={11} />
                      </Link>
                      {a.telefono && (
                        <a
                          href={`https://wa.me/${(() => { const d = String(a.telefono).replace(/\D/g, ''); return d.startsWith('57') ? d : (d.length === 10 ? `57${d}` : d) })()}?text=${encodeURIComponent(`Hola ${a.nombre}, aquí tienes el enlace de tu portal en ${gym.nombre} para ver tus días vigentes, tu progreso físico y renovar en línea: ${(typeof window !== 'undefined' ? window.location.origin : 'https://inkognito-ecosystem.com')}/gym/carnet/${a.codigo_qr}`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Envía al alumno el enlace de su portal personal (días vigentes, progreso y renovación)"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
                        >
                          <MessageCircle size={12} /> Enviar portal por WhatsApp
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => { setAntroAlumnoId(a.id); setTab('antropometria') }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 text-[11px] font-bold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                      >
                        <Activity size={12} /> Antropometría
                      </button>
                      <button
                        type="button"
                        onClick={() => { setNuevoPago((p) => ({ ...p, alumno_id: String(a.id), plan_id: String(a.plan_id || '') })); setTab('pagos') }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 text-white text-[11px] font-bold cursor-pointer"
                      >
                        <Wallet size={12} /> Renovar pago
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ─── TAB 4: CONTROL ANTROPOMÉTRICO ──────────────────────────── */}
        {tab === 'antropometria' && (
          <div className="space-y-4">
            <div className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Seguimiento físico</p>
                <h2 className="text-base font-black text-zinc-900">Control antropométrico del alumno</h2>
              </div>
              <div className="w-full sm:w-64">
                <SelectLimpio
                  value={antroAlumnoId}
                  onChange={setAntroAlumnoId}
                  options={alumnos.map((a) => ({ value: a.id, label: `${a.nombre} (${a.documento || a.codigo_qr})` }))}
                  placeholder="Selecciona un alumno..."
                  className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs font-bold text-zinc-900"
                />
              </div>
            </div>

            {antroAlumnoId && (
              <>
                {/* Comparativa Inicial vs Actual */}
                {ultimaVal && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { lbl: 'Peso', val: ultimaVal.peso_kg ? `${ultimaVal.peso_kg} kg` : '—', diff: primeraVal?.peso_kg && ultimaVal.peso_kg ? (ultimaVal.peso_kg - primeraVal.peso_kg).toFixed(1) : null, unit: 'kg' },
                      { lbl: 'IMC', val: ultimaVal.imc || '—', diff: primeraVal?.imc && ultimaVal.imc ? (ultimaVal.imc - primeraVal.imc).toFixed(1) : null, unit: '' },
                      { lbl: '% Grasa', val: ultimaVal.grasa_pct ? `${ultimaVal.grasa_pct}%` : '—', diff: primeraVal?.grasa_pct && ultimaVal.grasa_pct ? (ultimaVal.grasa_pct - primeraVal.grasa_pct).toFixed(1) : null, unit: '%' },
                      { lbl: 'Cintura', val: ultimaVal.cintura_cm ? `${ultimaVal.cintura_cm} cm` : '—', diff: primeraVal?.cintura_cm && ultimaVal.cintura_cm ? (ultimaVal.cintura_cm - primeraVal.cintura_cm).toFixed(1) : null, unit: 'cm' },
                    ].map((m) => (
                      <div key={m.lbl} className="rounded-2xl border border-zinc-200 bg-white p-3.5">
                        <p className="text-[10px] font-bold uppercase text-zinc-400">{m.lbl}</p>
                        <p className="text-xl font-black text-zinc-900 mt-0.5">{m.val}</p>
                        {m.diff != null && (
                          <p className="text-[11px] font-bold text-zinc-600 inline-flex items-center gap-1 mt-0.5">
                            {Number(m.diff) > 0 ? <TrendingUp size={12} className="text-emerald-600" /> : <TrendingDown size={12} className="text-blue-600" />}
                            {Number(m.diff) > 0 ? `+${m.diff}` : m.diff} {m.unit} vs inicial
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Formulario nueva valoración */}
                <form onSubmit={guardarAntropometria} className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-black text-zinc-900">Registrar nueva valoración física</p>
                    {imcCalculado && (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-zinc-900 text-white">
                        IMC automático: {imcCalculado}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10.5px] font-black uppercase tracking-wider text-zinc-500">
                      1. Datos base y composición corporal
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                      <div><label className="text-[10px] font-bold text-zinc-500">Fecha</label><input type="date" value={nuevaAntro.fecha} onChange={(e) => setNuevaAntro((f) => ({ ...f, fecha: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">Peso (kg)</label><input type="number" step="0.1" placeholder="75.5" value={nuevaAntro.peso_kg} onChange={(e) => setNuevaAntro((f) => ({ ...f, peso_kg: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">Estatura (cm)</label><input type="number" step="0.5" placeholder="175" value={nuevaAntro.estatura_cm} onChange={(e) => setNuevaAntro((f) => ({ ...f, estatura_cm: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">% Grasa</label><input type="number" step="0.1" placeholder="15.0" value={nuevaAntro.grasa_pct} onChange={(e) => setNuevaAntro((f) => ({ ...f, grasa_pct: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">% Músculo</label><input type="number" step="0.1" placeholder="44.0" value={nuevaAntro.musculo_pct} onChange={(e) => setNuevaAntro((f) => ({ ...f, musculo_pct: e.target.value }))} className={inputCls} /></div>
                    </div>
                  </div>
                  <CalculadoraComposicionCard
                    pesoKg={nuevaAntro.peso_kg}
                    estaturaCm={nuevaAntro.estatura_cm}
                    cinturaCm={nuevaAntro.cintura_cm}
                    caderaCm={nuevaAntro.cadera_cm}
                    onAplicar={({ grasa_pct, musculo_pct, cintura_cm, cadera_cm }) =>
                      setNuevaAntro((f) => ({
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
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                      <div><label className="text-[10px] font-bold text-zinc-500">Pecho (cm)</label><input type="number" step="0.5" value={nuevaAntro.pecho_cm} onChange={(e) => setNuevaAntro((f) => ({ ...f, pecho_cm: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">Cintura (cm)</label><input type="number" step="0.5" value={nuevaAntro.cintura_cm} onChange={(e) => setNuevaAntro((f) => ({ ...f, cintura_cm: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">Abdomen (cm)</label><input type="number" step="0.5" value={nuevaAntro.abdomen_cm} onChange={(e) => setNuevaAntro((f) => ({ ...f, abdomen_cm: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">Brazo Der (cm)</label><input type="number" step="0.5" value={nuevaAntro.brazo_der_cm} onChange={(e) => setNuevaAntro((f) => ({ ...f, brazo_der_cm: e.target.value }))} className={inputCls} /></div>
                      <div><label className="text-[10px] font-bold text-zinc-500">Muslo Der (cm)</label><input type="number" step="0.5" value={nuevaAntro.muslo_der_cm} onChange={(e) => setNuevaAntro((f) => ({ ...f, muslo_der_cm: e.target.value }))} className={inputCls} /></div>
                    </div>
                  </div>
                  <input placeholder="Observaciones del entrenador (postura, metas, recomendaciones)..." value={nuevaAntro.notas} onChange={(e) => setNuevaAntro((f) => ({ ...f, notas: e.target.value }))} className={inputCls} />

                  {/* Evidencia fotográfica directa con cámara web (exclusivo Plan Pro) */}
                  {esPro ? (
                  <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-zinc-900">Evidencia fotográfica ({(nuevaAntro.fotos || []).length}/3)</p>
                        <p className="text-[10.5px] text-zinc-500">
                          Toma la foto directo desde la cámara web — se sube a la ficha sin guardarse en tu celular.
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={subiendoAntroFoto || (nuevaAntro.fotos || []).length >= 3}
                          onClick={() => setCamaraAbierta(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-zinc-900 hover:bg-black text-white text-[11px] font-bold cursor-pointer disabled:opacity-40"
                        >
                          <Camera size={13} /> Abrir cámara
                        </button>
                        <input
                          ref={antroGaleriaRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => subirFotoAntropometria(e.target.files?.[0])}
                        />
                        <button
                          type="button"
                          disabled={subiendoAntroFoto || (nuevaAntro.fotos || []).length >= 3}
                          onClick={() => antroGaleriaRef.current?.click()}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-700 text-[11px] font-bold cursor-pointer disabled:opacity-40"
                        >
                          <ImagePlus size={13} /> Galería
                        </button>
                      </div>
                    </div>

                    {(nuevaAntro.fotos || []).length > 0 && (
                      <>
                        <div className="flex gap-2.5 flex-wrap pt-1">
                          {nuevaAntro.fotos.map((u, idx) => (
                            <div key={idx} className="relative">
                              <img src={u} alt={`Evidencia ${idx + 1}`} onClick={() => setFotoAmpliada(u)} className="w-20 h-24 rounded-xl object-cover border border-zinc-200 cursor-pointer" />
                              <button
                                type="button"
                                onClick={() => setNuevaAntro((f) => ({ ...f, fotos: f.fotos.filter((_, i) => i !== idx) }))}
                                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[10px] cursor-pointer"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                        <label className="flex items-start gap-2 text-[11px] text-zinc-700 cursor-pointer pt-1">
                          <input
                            type="checkbox"
                            checked={nuevaAntro.autoriza_fotos}
                            onChange={(e) => setNuevaAntro((f) => ({ ...f, autoriza_fotos: e.target.checked }))}
                            className="mt-0.5 accent-zinc-900"
                          />
                          <span>El alumno autoriza guardar estas fotos de progreso en su ficha privada (solo visibles para el gimnasio y el alumno).</span>
                        </label>
                      </>
                    )}
                  </div>
                  ) : (
                  <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-zinc-600">
                      <Lock size={14} className="text-zinc-400 flex-shrink-0" />
                      <span>Las <strong>fotos de progreso y comparador Inicial vs. Actual</strong> están disponibles en el <strong>Plan Pro</strong>.</span>
                    </div>
                    <button
                      type="button"
                      onClick={irASuscripcion}
                      className="px-3 py-1.5 rounded-full bg-zinc-900 text-white text-[11px] font-bold cursor-pointer flex-shrink-0"
                    >
                      Subir a Pro
                    </button>
                  </div>
                  )}

                  <button type="submit" className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-bold cursor-pointer">
                    Guardar valoración
                  </button>
                </form>

                {/* Comparativa visual Antes vs. Actual (cuando hay 2+ valoraciones con foto) */}
                {(() => {
                  const conFotos = antroHistorial.filter((v) => Array.isArray(v.fotos) && v.fotos.length > 0)
                  if (conFotos.length < 2) return null
                  const rec = conFotos[0]
                  const ini = conFotos[conFotos.length - 1]
                  return (
                    <div className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white p-4 space-y-3">
                      <p className="text-xs font-black text-zinc-900 flex items-center gap-1.5">
                        <Eye size={14} /> Comparativa visual · Inicial vs. Actual
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Inicial · {String(ini.fecha).slice(0, 10)}</span>
                          <img src={ini.fotos[0]} alt="Inicial" onClick={() => setFotoAmpliada(ini.fotos[0])} className="w-full aspect-[3/4] object-cover rounded-xl border border-zinc-200 cursor-pointer" />
                          <p className="text-[11px] font-semibold text-zinc-600">Peso: {ini.peso_kg || '—'} kg · Cintura: {ini.cintura_cm || '—'} cm</p>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Actual · {String(rec.fecha).slice(0, 10)}</span>
                          <img src={rec.fotos[0]} alt="Actual" onClick={() => setFotoAmpliada(rec.fotos[0])} className="w-full aspect-[3/4] object-cover rounded-xl border-2 border-emerald-500 cursor-pointer" />
                          <p className="text-[11px] font-semibold text-zinc-800">Peso: {rec.peso_kg || '—'} kg · Cintura: {rec.cintura_cm || '—'} cm</p>
                        </div>
                      </div>
                    </div>
                  )
                })()}

                {/* Historial de valoraciones */}
                <div className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white p-4 space-y-2">
                  <p className="text-xs font-black text-zinc-900">Historial de valoraciones ({antroHistorial.length})</p>
                  {antroHistorial.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-3">Este alumno aún no tiene valoraciones registradas.</p>
                  ) : antroHistorial.map((v) => (
                    <div key={v.id} className="rounded-xl border border-zinc-100 bg-zinc-50 p-3 text-xs space-y-1.5">
                      <div className="flex items-center justify-between font-bold text-zinc-900">
                        <span>{String(v.fecha).slice(0, 10)}</span>
                        <span>Peso: {v.peso_kg || '—'} kg · IMC: {v.imc || '—'}</span>
                      </div>
                      <p className="text-[11px] text-zinc-600">
                        Grasa: {v.grasa_pct ?? '—'}% · Músculo: {v.musculo_pct ?? '—'}% · Pecho: {v.pecho_cm ?? '—'} cm · Cintura: {v.cintura_cm ?? '—'} cm · Brazo: {v.brazo_der_cm ?? '—'} cm · Muslo: {v.muslo_der_cm ?? '—'} cm
                      </p>
                      {Array.isArray(v.fotos) && v.fotos.length > 0 && (
                        <div className="flex gap-2 pt-1 flex-wrap">
                          {v.fotos.map((u, idx) => (
                            <img key={idx} src={u} alt="" onClick={() => setFotoAmpliada(u)} className="w-14 h-16 rounded-lg object-cover border border-zinc-200 cursor-pointer hover:opacity-90" />
                          ))}
                        </div>
                      )}
                      {v.notas && <p className="text-[11px] text-zinc-500 italic">{v.notas}</p>}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* ─── TAB 5: PAGOS Y CAJA ────────────────────────────────────── */}
        {tab === 'pagos' && (
          <div className="grid md:grid-cols-5 gap-4">
            <form onSubmit={registrarPago} className="md:col-span-2 rounded-2xl border border-zinc-200 bg-white p-4 space-y-3 h-fit">
              <p className="text-sm font-black text-zinc-900">Registrar pago en recepción</p>
              <p className="text-[11px] text-zinc-500">Al registrar el pago, el sistema suma automáticamente los días del plan y actualiza el acceso QR del alumno.</p>
              <div>
                <label className="text-[10px] font-bold text-zinc-500 block mb-1">1. Alumno *</label>
                <SelectLimpio
                  value={nuevoPago.alumno_id}
                  onChange={(v) => setNuevoPago((p) => ({ ...p, alumno_id: v }))}
                  options={alumnos.map((a) => ({ value: a.id, label: `${a.nombre} (${estadoAlumnoBadge(a).label})` }))}
                  placeholder="Selecciona un alumno..."
                  className={inputCls}
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-zinc-500 block mb-1">2. Plan a renovar *</label>
                <SelectLimpio
                  value={nuevoPago.plan_id}
                  onChange={(v) => {
                    const pl = planes.find((x) => String(x.id) === String(v))
                    setNuevoPago((p) => ({ ...p, plan_id: v, monto_cop: pl ? String(pl.precio) : p.monto_cop }))
                  }}
                  options={planes.map((pl) => ({ value: pl.id, label: `${pl.nombre} — $${Number(pl.precio).toLocaleString('es-CO')} (${pl.duracion_dias}d)` }))}
                  placeholder="Selecciona el plan..."
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 block mb-1">3. Valor (COP)</label>
                  <input type="number" min={1000} step={1000} placeholder="75000" value={nuevoPago.monto_cop} onChange={(e) => setNuevoPago((p) => ({ ...p, monto_cop: e.target.value }))} className={inputCls} />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 block mb-1">4. Medio de pago</label>
                  <SelectLimpio
                    value={nuevoPago.metodo}
                    onChange={(v) => setNuevoPago((p) => ({ ...p, metodo: v }))}
                    options={METODOS_PAGO_GYM}
                    className={inputCls}
                  />
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 rounded-full bg-zinc-900 text-white text-xs font-black tracking-wider cursor-pointer">
                Registrar pago y renovar
              </button>
            </form>

            <div className="md:col-span-3 rounded-2xl border border-zinc-200 bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-black text-zinc-900">Historial de pagos y caja ({pagos.length})</h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-emerald-700">Mes: ${kpis.ingresosMes.toLocaleString('es-CO')}</span>
                  {esPro ? (
                    <button
                      type="button"
                      onClick={exportarCajaCSV}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-[11px] font-bold cursor-pointer"
                    >
                      <Download size={12} /> Exportar Excel
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={irASuscripcion}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-zinc-200 bg-zinc-50 text-zinc-500 text-[10px] font-bold cursor-pointer"
                    >
                      <Lock size={11} /> Excel (Pro)
                    </button>
                  )}
                </div>
              </div>

              {esPro && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    ['Efectivo', resumenMetodos.efectivo],
                    ['Nequi', resumenMetodos.nequi],
                    ['Transferencia', resumenMetodos.transferencia],
                    ['Online (MP)', resumenMetodos.mercadopago],
                  ].map(([lbl, val]) => (
                    <div key={lbl} className="rounded-xl bg-zinc-50 border border-zinc-100 p-2.5">
                      <p className="text-[10px] font-bold text-zinc-400">{lbl}</p>
                      <p className="text-xs font-black text-zinc-900 mt-0.5">${Number(val).toLocaleString('es-CO')}</p>
                    </div>
                  ))}
                </div>
              )}
              {entrenadores.length > 0 && (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500">
                    Liquidación a entrenadores (tarifas de personalizado)
                  </p>
                  {entrenadores.map((ent) => {
                    const pend = Number(ent.pendiente_liquidar) || 0
                    return (
                      <div key={ent.id} className="rounded-xl bg-white border border-zinc-200 p-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-black text-zinc-900 truncate">{ent.nombre}</p>
                          <p className="text-[11px] text-zinc-500">
                            Tarifa: ${Number(ent.tarifa_mensual_cop || 0).toLocaleString('es-CO')}/mes · Ya entregado: ${Number(ent.total_liquidado || 0).toLocaleString('es-CO')}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={`text-xs font-black ${pend > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                            {pend > 0 ? `Por entregar: $${pend.toLocaleString('es-CO')}` : 'Al día'}
                          </span>
                          {pend > 0 && (
                            <button
                              type="button"
                              onClick={() => liquidarEntrenador(ent)}
                              className="px-3 py-1.5 rounded-full bg-zinc-900 hover:bg-black text-white text-[10.5px] font-bold cursor-pointer"
                            >
                              Marcar entregado
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              <div className="space-y-2">
                {pagos.map((p) => (
                  <div key={p.id} className="rounded-xl border border-zinc-100 bg-zinc-50 p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-zinc-900 truncate">{p.alumno_nombre} · {p.plan_nombre}</p>
                      <p className="text-[11px] text-zinc-500">
                        {String(p.created_at).slice(0, 10)} · {p.metodo === 'mercadopago' ? 'Mercado Pago (online)' : p.metodo} · Vigente hasta {String(p.nueva_fecha_vencimiento || '').slice(0, 10)}
                      </p>
                      {Number(p.monto_entrenador) > 0 && (
                        <p className="text-[10.5px] font-semibold text-amber-800 mt-0.5">
                          Entrenador {p.entrenador_nombre || ''}: +${Number(p.monto_entrenador).toLocaleString('es-CO')} ({p.entrenador_liquidado ? 'Entregado' : 'Pendiente por entregar'})
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-black text-emerald-700 flex-shrink-0">
                      +${(Number(p.monto_cop) + (Number(p.monto_entrenador) || 0)).toLocaleString('es-CO')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB 6: PLANES Y CONFIGURACIÓN ──────────────────────────── */}
        {tab === 'config' && (
          <div className="grid lg:grid-cols-2 gap-5 items-start">
            <div className="space-y-4">
            {/* SUSCRIPCIÓN DEL SOFTWARE (INICIAL / PRO) */}
            <div className="rounded-2xl border border-zinc-900 bg-zinc-950 text-white p-4 sm:p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
                    <Crown size={13} className="text-amber-400" />
                    Suscripción INKognito Gym System
                  </p>
                  <h3 className="text-base font-black mt-0.5">
                    {tarjetaEsPro ? 'Plan Pro · $99.000 / mes' : 'Plan Inicial · $59.000 / mes'}
                  </h3>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-zinc-200">
                  {gym.estado_suscripcion === 'prueba'
                    ? `Prueba · ${Math.max(0, gym.suscripcion_dias_restantes ?? 14)}d`
                    : `Vigente · ${Math.max(0, gym.suscripcion_dias_restantes ?? 0)}d`}
                </span>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {tarjetaEsPro
                  ? 'Alumnos ilimitados, fotos de progreso en antropometría, recuperación por WhatsApp en 1 clic y exportación a Excel.'
                  : 'Hasta 80 alumnos activos, control QR en vivo, pagos online, tienda en Suple y antropometría numérica.'}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={pagandoSuscripcion}
                  onClick={() => abrirModalSuscripcion(planTarjeta)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-black cursor-pointer disabled:opacity-50"
                >
                  <CreditCard size={13} />
                  {`Pagar / Renovar ${tarjetaEsPro ? 'Pro ($99.000)' : 'Inicial ($59.000)'}`}
                </button>
                {!tarjetaEsPro ? (
                  <button
                    type="button"
                    disabled={pagandoSuscripcion}
                    onClick={() => seleccionarPlanTarjeta('pro')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-black cursor-pointer disabled:opacity-50"
                  >
                    <Crown size={13} /> Subir a Plan Pro ($99.000/mes)
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={pagandoSuscripcion}
                    onClick={() => seleccionarPlanTarjeta('inicial')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-white/25 hover:border-white/50 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    Cambiar a Plan Inicial ($59.000/mes)
                  </button>
                )}
              </div>
            </div>

            {perfilForm && (
              <form onSubmit={guardarPerfil} className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white p-4 sm:p-5 space-y-3">
                <p className="text-sm font-black text-zinc-900">Identidad y cobros online</p>
                <div className={`rounded-2xl border p-3.5 space-y-2.5 ${gym.mp_conectado ? 'border-emerald-200 bg-emerald-50/60' : 'border-blue-200 bg-blue-50/70'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] font-black uppercase tracking-wider text-zinc-800 flex items-center gap-1.5">
                      <CreditCard size={13} className={gym.mp_conectado ? 'text-emerald-700' : 'text-[#3483FA]'} />
                      Cuenta de cobros · Mercado Pago
                    </p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${gym.mp_conectado ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {gym.mp_conectado ? 'Conectada' : 'Pendiente'}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-600 leading-relaxed">
                    {gym.mp_conectado
                      ? `Tu cuenta de Mercado Pago está vinculada. Cuando un alumno paga su mensualidad en línea, el valor completo de tu plan se acredita directo a tu cuenta. Al alumno se le suma aparte una tarifa fija de servicio digital de $${Number(gym.tarifa_transaccion_cop || 2000).toLocaleString('es-CO')} COP para INKognito (no se descuenta del valor de tu plan).`
                      : `Vincula tu cuenta de Mercado Pago con un clic para que tus alumnos se inscriban y renueven en línea. El valor de tu plan llega directo a tu cuenta; al alumno se le suma aparte una tarifa fija de servicio digital de $${Number(gym.tarifa_transaccion_cop || 2000).toLocaleString('es-CO')} COP para INKognito.`}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    Plan SaaS actual: <strong>{gym.plan_saas === 'pro' ? 'Pro ($99.000/mes)' : 'Inicial ($59.000/mes)'}</strong>
                  </p>
                  <p className="text-[10.5px] text-zinc-500 leading-relaxed">
                    <strong>Comisión de pasarela:</strong> Mercado Pago descuenta aparte su tarifa estándar de procesamiento (~3.29% + $800 COP + IVA según método de pago). Tenlo en cuenta al fijar tus planes.
                  </p>
                  <a
                    href={esDemo ? '#gym-mp-conectar' : `${PANEL_URL}/api/gym-mp-conectar?token=${encodeURIComponent(token)}`}
                    onClick={esDemo ? (e) => { e.preventDefault(); setMsg('Vista previa local: aquí se abre la autorización oficial de Mercado Pago para vincular el gimnasio.') } : undefined}
                    className={`inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-full text-xs font-bold transition-colors ${
                      gym.mp_conectado
                        ? 'bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100/60'
                        : 'bg-[#3483FA] hover:bg-[#2968C8] text-white'
                    }`}
                  >
                    <CreditCard size={14} />
                    {gym.mp_conectado ? 'Cambiar o reconectar cuenta de Mercado Pago' : 'Conectar mi cuenta de Mercado Pago'}
                  </a>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    ref={logoRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      e.target.value = ''
                      subirImagenPerfil(file, (url) => {
                        setPerfilForm((p) => ({ ...p, logo_url: url }))
                        setGym((g) => ({ ...g, logo_url: url }))
                        guardarPerfil(null, { logo_url: url })
                      })
                    }}
                  />
                  {perfilForm.logo_url ? (
                    <img src={perfilForm.logo_url} alt="Logo" className="w-12 h-12 rounded-xl object-cover border border-zinc-200" />
                  ) : (
                    <button type="button" onClick={() => logoRef.current?.click()} className="w-12 h-12 rounded-xl border border-dashed border-zinc-300 flex items-center justify-center text-zinc-500 cursor-pointer">
                      <ImagePlus size={16} />
                    </button>
                  )}
                  <button type="button" onClick={() => logoRef.current?.click()} className="text-xs font-bold text-zinc-900 hover:underline cursor-pointer">
                    {perfilForm.logo_url ? 'Cambiar logo del gimnasio' : 'Subir logo del gimnasio'}
                  </button>
                </div>

                {/* Foto principal (fachada) */}
                <div className="space-y-1.5">
                  <input ref={portadaRef} type="file" accept="image/*" className="hidden" onChange={(e) => subirImagenPerfil(e.target.files?.[0], (url) => setPerfilForm((p) => ({ ...p, foto_portada: url })))} />
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-zinc-500">Foto principal (fachada)</span>
                    <button type="button" onClick={() => portadaRef.current?.click()} className="text-[11px] font-bold text-zinc-900 hover:underline cursor-pointer">
                      {perfilForm.foto_portada ? 'Cambiar foto' : 'Subir fachada'}
                    </button>
                  </div>
                  {perfilForm.foto_portada && (
                    <img src={perfilForm.foto_portada} alt="Fachada" className="w-full h-24 rounded-xl object-cover border border-zinc-200" />
                  )}
                </div>

                {/* Fotos internas / máquinas (hasta 3) */}
                <div className="space-y-1.5 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-3">
                  <input
                    ref={galeriaRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => subirImagenPerfil(e.target.files?.[0], (url) => setPerfilForm((p) => ({ ...p, fotos_galeria: [...(Array.isArray(p.fotos_galeria) ? p.fotos_galeria : []), url].slice(0, 3) })))}
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-zinc-500">
                      Fotos internas / máquinas ({(Array.isArray(perfilForm.fotos_galeria) ? perfilForm.fotos_galeria : []).length}/3)
                    </span>
                    <button
                      type="button"
                      disabled={(Array.isArray(perfilForm.fotos_galeria) ? perfilForm.fotos_galeria : []).length >= 3}
                      onClick={() => galeriaRef.current?.click()}
                      className="text-[11px] font-bold text-zinc-900 hover:underline cursor-pointer disabled:opacity-40"
                    >
                      + Agregar foto
                    </button>
                  </div>
                  {Array.isArray(perfilForm.fotos_galeria) && perfilForm.fotos_galeria.length > 0 && (
                    <div className="flex gap-2 flex-wrap pt-1">
                      {perfilForm.fotos_galeria.map((u, idx) => (
                        <div key={idx} className="relative">
                          <img src={u} alt="" className="w-16 h-12 rounded-lg object-cover border border-zinc-200" />
                          <button
                            type="button"
                            onClick={() => setPerfilForm((p) => ({ ...p, fotos_galeria: p.fotos_galeria.filter((_, i) => i !== idx) }))}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[10px] cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <input value={perfilForm.nombre || ''} onChange={(e) => setPerfilForm((f) => ({ ...f, nombre: e.target.value }))} placeholder="Nombre del gimnasio" className={inputCls} />
                <input value={perfilForm.direccion || ''} onChange={(e) => setPerfilForm((f) => ({ ...f, direccion: e.target.value }))} placeholder="Dirección" className={inputCls} />
                <div>
                  <p className="text-[11px] font-bold text-zinc-500 mb-1.5">Ubicación exacta en el mapa</p>
                  <SelectorPinMapa
                    lat={perfilForm.lat ?? null}
                    lng={perfilForm.lng ?? null}
                    departamento={perfilForm.departamento || ''}
                    municipio={perfilForm.ciudad || ''}
                    accentColor="#18181b"
                    onChange={({ lat, lng }) => setPerfilForm((f) => ({ ...f, lat, lng }))}
                  />
                </div>
                <input value={perfilForm.horario || ''} onChange={(e) => setPerfilForm((f) => ({ ...f, horario: e.target.value }))} placeholder="Horario" className={inputCls} />
                <input value={perfilForm.whatsapp || ''} onChange={(e) => setPerfilForm((f) => ({ ...f, whatsapp: e.target.value }))} placeholder="WhatsApp" className={inputCls} />
                {perfilOkMsg && (
                  <p className={`text-xs font-bold px-3 py-2 rounded-xl border ${perfilOkMsg.startsWith('✓') ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-700'}`}>
                    {perfilOkMsg}
                  </p>
                )}
                <button type="submit" disabled={guardandoPerfil} className="w-full py-2.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-black tracking-wider cursor-pointer disabled:opacity-50">
                  {guardandoPerfil ? 'Guardando cambios...' : 'Guardar cambios'}
                </button>
              </form>
            )}
            </div>

            <div className="space-y-4">
            {/* CONEXIÓN CON INKOGNITO SUPLE (TIENDA DE SUPLEMENTOS DEL GIMNASIO) */}
            <div className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${gym.suple_tienda ? 'border-emerald-200 bg-emerald-50/50' : 'border-zinc-200 bg-white'}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-1.5">
                    <Store size={13} className="text-zinc-800" />
                    INKognito Suple · Tienda de suplementos
                  </p>
                  <h3 className="text-sm font-black text-zinc-900 mt-0.5">
                    {gym.suple_tienda ? `Tienda activa: ${gym.suple_tienda.nombre_suple || gym.suple_tienda.nombre}` : '¿Vendes suplementos en tu gimnasio?'}
                  </h3>
                </div>
                {gym.suple_tienda && (
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex-shrink-0">
                    ✓ Activa
                  </span>
                )}
              </div>

              {gym.suple_tienda ? (
                <div className="space-y-2.5">
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    Tu gimnasio ya tiene catálogo habilitado en <strong>INKognito Suple</strong>. Sube proteínas, creatinas, pre-entrenos o shakers y vende directo a tus alumnos y clientes de la región.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`/suplementos/${encodeURIComponent(gym.suple_tienda.slug)}?token=${encodeURIComponent(gym.suple_tienda.token_acceso || '')}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-bold"
                    >
                      Administrar mi catálogo en Suple <ExternalLink size={12} />
                    </Link>
                    <Link
                      to={`/suplementos/${encodeURIComponent(gym.suple_tienda.slug)}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-bold"
                    >
                      Ver tienda pública
                    </Link>
                  </div>
                </div>
              ) : !supleAbierto ? (
                <div className="space-y-3">
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    Activa tu propia tienda dentro de <strong>INKognito Suple</strong> usando los datos de tu gimnasio (y tu conexión de Mercado Pago) sin registrarte desde cero. Puedes conservar el nombre de tu gimnasio o ponerle un nombre propio a tu tienda.
                  </p>
                  <button
                    type="button"
                    onClick={abrirFormSuple}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black tracking-wider cursor-pointer"
                  >
                    <Store size={14} /> Activar mi tienda en Suple
                  </button>
                </div>
              ) : (
                <form onSubmit={activarTiendaSuple} className="space-y-3 bg-zinc-50 border border-zinc-200 rounded-xl p-3.5">
                  <p className="text-xs font-black text-zinc-900">Configura los datos de tu tienda en Suple</p>
                  <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={supleForm.usarMismoNombre}
                      onChange={(e) => setSupleForm((f) => ({ ...f, usarMismoNombre: e.target.checked, nombre: e.target.checked ? (gym?.nombre || '') : f.nombre }))}
                      className="accent-zinc-900"
                    />
                    Usar el mismo nombre del gimnasio ({gym.nombre})
                  </label>

                  {!supleForm.usarMismoNombre && (
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 block mb-1">Nombre de tu tienda en Suple *</label>
                      <input
                        required
                        value={supleForm.nombre}
                        onChange={(e) => setSupleForm((f) => ({ ...f, nombre: e.target.value }))}
                        placeholder="Ej. Iron Nutrition Urabá"
                        className={inputCls}
                      />
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 block mb-1">Dirección de despacho</label>
                      <input value={supleForm.direccion} onChange={(e) => setSupleForm((f) => ({ ...f, direccion: e.target.value }))} className={inputCls} />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 block mb-1">WhatsApp de pedidos</label>
                      <input value={supleForm.whatsapp} onChange={(e) => setSupleForm((f) => ({ ...f, whatsapp: e.target.value }))} className={inputCls} />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 block mb-1">Descripción de tu tienda</label>
                    <textarea rows={2} value={supleForm.bio} onChange={(e) => setSupleForm((f) => ({ ...f, bio: e.target.value }))} className={`${inputCls} resize-none`} />
                  </div>

                  <div className="flex gap-2">
                    <button type="button" onClick={() => setSupleAbierto(false)} className="flex-1 py-2.5 rounded-full border border-zinc-300 bg-white text-zinc-700 text-xs font-bold cursor-pointer">
                      Cancelar
                    </button>
                    <button type="submit" disabled={supleActivando} className="flex-1 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-black tracking-wider cursor-pointer disabled:opacity-50">
                      {supleActivando ? 'Activando...' : 'Crear mi tienda en Suple'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* EQUIPO Y ENTRENADORES (ACCESO PRIVADO SOLO A ANTROPOMETRÍA + TARIFA PERSONALIZADA) */}
            <div className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white p-4 sm:p-5 space-y-3">
              <div>
                <p className="text-sm font-black text-zinc-900">Equipo y entrenadores ({entrenadores.length})</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Cada entrenador tiene su tarifa opcional (visible para que los alumnos lo elijan) y su propio enlace privado solo para valorar alumnos, sin acceso a Caja ni Configuración.
                </p>
              </div>
              <form onSubmit={crearEntrenador} className="space-y-2 rounded-xl bg-zinc-50 border border-zinc-100 p-3">
                <div className="flex items-center gap-3">
                  <input
                    ref={entFotoRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => subirImagenPerfil(e.target.files?.[0], (url) => setNuevoEntrenador((f) => ({ ...f, foto_url: url })))}
                  />
                  <button
                    type="button"
                    onClick={() => entFotoRef.current?.click()}
                    className="w-12 h-12 rounded-xl border border-dashed border-zinc-300 bg-white flex items-center justify-center overflow-hidden flex-shrink-0 cursor-pointer hover:border-zinc-900"
                    title="Subir foto del entrenador"
                  >
                    {nuevoEntrenador.foto_url ? (
                      <img src={nuevoEntrenador.foto_url} alt="Foto" className="w-full h-full object-cover" />
                    ) : (
                      <ImagePlus size={18} className="text-zinc-400" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-zinc-800">Foto del entrenador (opcional)</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <button type="button" onClick={() => entFotoRef.current?.click()} className="text-[11px] font-bold text-zinc-900 hover:underline cursor-pointer">
                        {nuevoEntrenador.foto_url ? 'Cambiar foto' : 'Subir foto'}
                      </button>
                      {nuevoEntrenador.foto_url && (
                        <button type="button" onClick={() => setNuevoEntrenador((f) => ({ ...f, foto_url: '' }))} className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer">
                          Quitar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input required placeholder="Nombre del entrenador *" value={nuevoEntrenador.nombre} onChange={(e) => setNuevoEntrenador((f) => ({ ...f, nombre: e.target.value }))} className={inputCls} />
                  <input placeholder="Especialidad (ej. Hipertrofia)" value={nuevoEntrenador.especialidad} onChange={(e) => setNuevoEntrenador((f) => ({ ...f, especialidad: e.target.value }))} className={inputCls} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" min={0} step={5000} placeholder="Tarifa mensual COP (0 si no cobra extra)" value={nuevoEntrenador.tarifa_mensual_cop} onChange={(e) => setNuevoEntrenador((f) => ({ ...f, tarifa_mensual_cop: e.target.value }))} className={inputCls} />
                  <input placeholder="WhatsApp (opcional)" value={nuevoEntrenador.whatsapp} onChange={(e) => setNuevoEntrenador((f) => ({ ...f, whatsapp: e.target.value }))} className={inputCls} />
                </div>
                <button type="submit" className="w-full py-2 rounded-full bg-zinc-900 text-white text-xs font-bold cursor-pointer">
                  + Agregar entrenador
                </button>
              </form>

              {entrenadores.length > 0 && (
                <div className="space-y-2">
                  {entrenadores.map((ent) => (
                    <div key={ent.id} className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-zinc-900 text-white flex items-center justify-center overflow-hidden flex-shrink-0 text-xs font-black">
                            {ent.foto_url ? (
                              <img src={ent.foto_url} alt={ent.nombre} className="w-full h-full object-cover" />
                            ) : (
                              (ent.nombre || 'E').slice(0, 1).toUpperCase()
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-black text-zinc-900 truncate">{ent.nombre}</p>
                            <p className="text-[11px] text-zinc-500">
                              {ent.especialidad || 'Entrenamiento personalizado'} ·{' '}
                              <strong>{Number(ent.tarifa_mensual_cop) > 0 ? `+$${Number(ent.tarifa_mensual_cop).toLocaleString('es-CO')}/mes` : 'Sin tarifa extra'}</strong>
                            </p>
                          </div>
                        </div>
                        <button type="button" onClick={() => eliminarEntrenador(ent.id)} className="text-zinc-400 hover:text-red-600 cursor-pointer p-1" title="Desactivar entrenador">
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                          to={`/gym/entrenador?token=${encodeURIComponent(ent.token_acceso)}${esDemo ? '&demo=1' : ''}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-zinc-900 text-white text-[10.5px] font-bold"
                        >
                          Abrir vista del entrenador <ExternalLink size={11} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(linkEntrenador(ent.token_acceso))
                            setMsg(`Enlace privado de ${ent.nombre} copiado al portapapeles.`)
                          }}
                          className="px-3 py-1.5 rounded-full border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-700 text-[10.5px] font-bold cursor-pointer"
                        >
                          Copiar enlace
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white p-4 sm:p-5 space-y-4">
              <p className="text-sm font-black text-zinc-900">Planes de mensualidad del gimnasio</p>
              <form onSubmit={crearPlan} className="space-y-2.5 bg-zinc-50 p-3.5 rounded-xl border border-zinc-200">
                <input required placeholder="Nombre del plan (Ej. Mensualidad Estudiante)" value={nuevoPlan.nombre} onChange={(e) => setNuevoPlan((f) => ({ ...f, nombre: e.target.value }))} className={inputCls} />
                <div className="grid grid-cols-3 gap-2">
                  <input required type="number" min={1000} step={1000} placeholder="Precio COP" value={nuevoPlan.precio} onChange={(e) => setNuevoPlan((f) => ({ ...f, precio: e.target.value }))} className={inputCls} />
                  <input type="number" min={1} max={365} placeholder="Días (30)" value={nuevoPlan.duracion_dias} onChange={(e) => setNuevoPlan((f) => ({ ...f, duracion_dias: e.target.value }))} className={inputCls} />
                  <input type="number" min={1} placeholder="Entradas (opc.)" value={nuevoPlan.limite_entradas} onChange={(e) => setNuevoPlan((f) => ({ ...f, limite_entradas: e.target.value }))} className={inputCls} />
                </div>
                <button type="submit" className="w-full py-2 rounded-full bg-zinc-900 text-white text-xs font-bold cursor-pointer">
                  + Agregar plan
                </button>
              </form>
              <div className="space-y-2">
                {planes.map((p) => {
                  const editando = editPlanId === p.id
                  return (
                    <div key={p.id} className="rounded-xl border border-zinc-200 overflow-hidden">
                      <div className="p-3 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-zinc-900 truncate">{p.nombre}</p>
                          <p className="text-[11px] text-zinc-500">
                            ${Number(p.precio).toLocaleString('es-CO')} · {p.duracion_dias} días {p.limite_entradas ? `· ${p.limite_entradas} entradas` : '· Acceso ilimitado'}
                          </p>
                          {p.descripcion && <p className="text-[10.5px] text-zinc-400 truncate mt-0.5">{p.descripcion}</p>}
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => abrirEdicionPlan(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 text-[11px] font-bold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                          >
                            <Pencil size={12} /> {editando ? 'Cerrar' : 'Editar'}
                          </button>
                          <button type="button" onClick={() => eliminarPlan(p.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer" title="Eliminar plan">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {editando && editPlanForm && (
                        <form onSubmit={guardarEdicionPlan} className="p-3 border-t border-zinc-200 bg-zinc-50 space-y-2">
                          <div>
                            <label className="text-[10px] font-bold text-zinc-500 block mb-1">Nombre del plan</label>
                            <input required value={editPlanForm.nombre} onChange={(e) => setEditPlanForm((f) => ({ ...f, nombre: e.target.value }))} className={inputCls} />
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="text-[10px] font-bold text-zinc-500 block mb-1">Precio COP</label>
                              <input required type="number" min={1000} step={1000} value={editPlanForm.precio} onChange={(e) => setEditPlanForm((f) => ({ ...f, precio: e.target.value }))} className={inputCls} />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-zinc-500 block mb-1">Días</label>
                              <input type="number" min={1} max={365} value={editPlanForm.duracion_dias} onChange={(e) => setEditPlanForm((f) => ({ ...f, duracion_dias: e.target.value }))} className={inputCls} />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-zinc-500 block mb-1">Entradas (opc.)</label>
                              <input type="number" min={1} placeholder="Ilimitado" value={editPlanForm.limite_entradas} onChange={(e) => setEditPlanForm((f) => ({ ...f, limite_entradas: e.target.value }))} className={inputCls} />
                            </div>
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-zinc-500 block mb-1">Descripción (opcional)</label>
                            <input value={editPlanForm.descripcion} onChange={(e) => setEditPlanForm((f) => ({ ...f, descripcion: e.target.value }))} placeholder="Ej. Acceso libre + valoración inicial" className={inputCls} />
                          </div>
                          <div className="flex gap-2 pt-1">
                            <button type="button" onClick={() => { setEditPlanId(null); setEditPlanForm(null) }} className="flex-1 py-2 rounded-full border border-zinc-300 bg-white text-zinc-700 text-xs font-bold cursor-pointer">
                              Cancelar
                            </button>
                            <button type="submit" className="flex-1 py-2 rounded-full bg-zinc-900 text-white text-xs font-bold cursor-pointer">
                              Guardar cambios
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
            </div>
          </div>
        )}

        {/* ══ TAB: MI TIENDA SUPLE EMBEBIDA ══ */}
        {tab === 'suple' && (
          <div className="max-w-4xl mx-auto">
            {gym.suple_tienda ? (
              <EstudioSupleOwnerPanel
                embedded
                estudio={gym.suple_tienda}
                token={gym.suple_tienda.token_acceso}
                cloud_name={uploadCfg.cloud_name}
                upload_preset={uploadCfg.upload_preset}
                onEstudioUpdate={(nuevo) =>
                  setGym((g) => ({ ...g, suple_tienda: { ...g.suple_tienda, ...nuevo } }))
                }
              />
            ) : (
              <form
                onSubmit={activarTiendaSuple}
                className="rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white p-5 sm:p-6 space-y-4 max-w-xl mx-auto"
              >
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-zinc-900 text-white flex items-center justify-center flex-shrink-0">
                    <FlaskConical size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">INKognito Suple · Tienda integrada</p>
                    <h2 className="text-base font-black text-zinc-900 mt-0.5">Activa tu tienda de suplementos</h2>
                    <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                      Vende proteínas, creatina y accesorios directo desde tu perfil del gimnasio y adminístralo todo aquí mismo (productos, stock, ventas y envíos), heredando tu correo y Mercado Pago.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={supleForm.usarMismoNombre}
                      onChange={(e) => setSupleForm((f) => ({ ...f, usarMismoNombre: e.target.checked }))}
                      className="rounded accent-zinc-900"
                    />
                    <span>Usar el mismo nombre del gimnasio (<strong>{gym.nombre}</strong>)</span>
                  </label>

                  {!supleForm.usarMismoNombre && (
                    <input
                      required
                      value={supleForm.nombre}
                      onChange={(e) => setSupleForm((f) => ({ ...f, nombre: e.target.value }))}
                      placeholder="Nombre comercial de tu tienda Suple"
                      className={inputCls}
                    />
                  )}
                </div>

                <button
                  type="submit"
                  disabled={supleActivando}
                  className="w-full py-3 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-50"
                >
                  {supleActivando ? 'Activando tienda...' : 'Activar mi tienda en INKognito Suple'}
                </button>
              </form>
            )}
          </div>
        )}
        </>
        )}
      </main>

      {suscripcionModalPlan && (
        <div
          className="fixed inset-0 z-[95] bg-black/65 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => !pagandoSuscripcion && setSuscripcionModalPlan(null)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                  INKognito Gym System · Suscripción
                </p>
                <h3 className="text-lg font-black text-zinc-900 mt-0.5">
                  {suscripcionModalPlan === 'pro' ? 'Plan Pro · 30 días' : 'Plan Inicial · 30 días'}
                </h3>
              </div>
              <button
                type="button"
                disabled={pagandoSuscripcion}
                onClick={() => setSuscripcionModalPlan(null)}
                className="w-8 h-8 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="rounded-2xl bg-zinc-50 border border-zinc-200 p-4 text-xs space-y-1.5">
              <div className="flex justify-between text-zinc-600">
                <span>Gimnasio</span>
                <span className="font-bold text-zinc-900 truncate max-w-[60%]">{gym.nombre}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Correo de facturación</span>
                <span className="font-semibold text-zinc-800 truncate max-w-[60%]">{gym.email}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Vigencia</span>
                <span className="font-bold text-zinc-900">+30 días calendario</span>
              </div>
              <div className="flex justify-between text-sm font-black text-zinc-900 pt-2 border-t border-zinc-200">
                <span>Total a pagar</span>
                <span>{suscripcionModalPlan === 'pro' ? '$99.000 COP' : '$59.000 COP'}</span>
              </div>
            </div>

            <ul className="space-y-1.5 text-xs text-zinc-600">
              {suscripcionModalPlan === 'pro' ? (
                <>
                  <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-600 flex-shrink-0" /> Alumnos activos ilimitados</li>
                  <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-600 flex-shrink-0" /> Cámara web, fotos de progreso y comparador Inicial vs. Actual</li>
                  <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-600 flex-shrink-0" /> Recuperación por WhatsApp en 1 clic + exportación a Excel</li>
                </>
              ) : (
                <>
                  <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-600 flex-shrink-0" /> Hasta 80 alumnos activos</li>
                  <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-600 flex-shrink-0" /> Control QR en vivo, caja diaria, pagos online y tienda Suple</li>
                  <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-600 flex-shrink-0" /> Antropometría numérica completa</li>
                </>
              )}
            </ul>

            {errorSuscripcion && (
              <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {errorSuscripcion}
              </p>
            )}

            <button
              type="button"
              disabled={pagandoSuscripcion}
              onClick={confirmarPagoSuscripcion}
              className="w-full py-3.5 rounded-full bg-[#3483FA] hover:bg-[#2968C8] text-white text-xs font-black tracking-wide flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <CreditCard size={15} />
              {pagandoSuscripcion ? 'Abriendo Mercado Pago…' : 'Pagar con Mercado Pago'}
            </button>
            <p className="text-[10.5px] text-zinc-400 text-center">
              Acepta PSE, Nequi, tarjetas débito y crédito. Activación automática al confirmarse el pago.
            </p>
          </div>
        </div>
      )}

      <CamaraProgresoModal
        open={camaraAbierta}
        onClose={() => setCamaraAbierta(false)}
        onConfirmFile={subirFotoAntropometria}
        subiendo={subiendoAntroFoto}
      />

      {fotoAmpliada && (
        <div className="fixed inset-0 z-[96] bg-black/90 flex items-center justify-center p-4" onClick={() => setFotoAmpliada(null)}>
          <img src={fotoAmpliada} alt="Evidencia ampliada" className="max-h-[85vh] max-w-full rounded-2xl object-contain" />
        </div>
      )}
    </div>
  )
}
