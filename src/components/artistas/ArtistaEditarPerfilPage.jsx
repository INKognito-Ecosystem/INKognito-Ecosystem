import { useEffect, useRef, useState } from 'react'
import { Link, useLoaderData, useSearchParams, useNavigate } from 'react-router'
import { Camera, LoaderCircle, Navigation, Check, Mail, Plus, Trash2, Wallet, ExternalLink, Pencil, X, CheckCircle2, MapPin, Palette, Clock, CalendarDays, CalendarCheck, ChevronLeft, ChevronRight, Banknote, ChevronDown, Upload, UserCircle, UserPlus, SlidersHorizontal, Flame, MessageSquareText, FileText, QrCode, FileSignature, Sparkles, ShieldCheck, UserCheck } from 'lucide-react'
import { FaFacebook, FaInstagram, FaWhatsapp } from 'react-icons/fa'
import NavbarArtistas from './NavbarArtistas'
import AvatarLightbox from './AvatarLightbox'
import ComboboxBuscable from './ComboboxBuscable'
import EditarPerfilTabs, { BotonMenuSecciones } from './EditarPerfilTabs'
import MisRecursosPdfSection from './MisRecursosPdfSection'
import FidelidadSellosSection from './FidelidadSellosSection'
import ConsentimientosSection from './ConsentimientosSection'
import CuidadosPostTatuajeCard from './CuidadosPostTatuajeCard'
import { GremioAvalesSection, CuraduriaGremioSection } from './GremioCuraduriaSection'
import ProyectosConsultasSection from './ProyectosConsultasSection'
import GoogleModuleLoginBlock from '../common/GoogleModuleLoginBlock'
import SelectLimpio from '../common/SelectLimpio'
import { ESTILOS_TATUAJE_OPCIONES } from '../../data/estilosTatuaje'
import { subirImagenMedia } from '../../lib/mediaUpload'
import { MESES_CALENDARIO, celdasDelMes, fechaISO } from './calendarioUtil'
import { DEPARTAMENTOS, MUNICIPIOS_POR_DEPARTAMENTO } from '../../data/colombiaGeo'
import { OPCIONES_DISPONIBILIDAD, DISPONIBILIDAD_COLOR, DISPONIBILIDAD_TEXTO } from './disponibilidad'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
// Sesión persistida (2026-08-06, Jose: "no tener que estar generando link")
// — el token en sí ya dura mucho más (ver TOKEN_VIGENCIA_HORAS en el panel),
// esto es el complemento: una vez que el artista entra con un link válido,
// el token queda guardado en este navegador, así que volver a /mi-perfil
// sin el ?token en la URL (bookmark, o el link de "Editar mi perfil" del
// navbar) lo reconecta solo, sin pedirle el correo de nuevo.
const EDIT_TOKEN_KEY = 'artista_edit_token'
const ACCENT = '#B3202F'
// BTN (2026-08-06, Jose: "todo botón que esté en rojo cámbialo a gris")
// — ACCENT se queda para texto de error/estado, y para el borde de la
// miniatura del diseño que se está editando (no son botones).
const BTN = '#374151'
const MP_BLUE = '#3483FA'
const MP_LOGO_URL = 'https://http2.mlstatic.com/frontend-assets/mp-web-navigation/ui-navigation/5.21.0/mercadopago/logo__large@2x.png'

// Pestañas de "Editar mi perfil" (2026-08-19) — ver EditarPerfilTabs.jsx.
const TABS_ARTISTA = [
  { key: 'perfil', label: 'Mi perfil', icon: UserCircle },
  { key: 'ubicacion', label: 'Ubicación y negocio', icon: MapPin },
  { key: 'parametros', label: 'Parámetros de servicio', icon: SlidersHorizontal },
  { key: 'disenos', label: 'Mis diseños', icon: Palette },
  { key: 'agenda', label: 'Reservas y agenda', icon: CalendarCheck },
  { key: 'proyectos', label: 'Proyectos y consultas', icon: MessageSquareText },
  { key: 'sellos', label: 'Tarjeta de sellos', icon: QrCode },
  { key: 'consentimientos', label: 'Consentimientos y cuidados', icon: FileSignature },
  { key: 'recursos', label: 'Recursos PDF', icon: FileText },
  {
    key: 'invitar',
    label: 'Invitar artistas a sumarse',
    icon: UserPlus,
    share: {
      path: '/tattoo-artist-colombia/unete',
      title: 'Súmate a Tattoo Artist Colombia',
      text: 'Crea tu perfil profesional de artista en Tattoo Artist Colombia:',
    },
  },
]

const SLOTS = [
  { key: 'foto_url', label: 'Perfil' },
  { key: 'foto_url_2', label: 'Portada' },
  { key: 'foto_trabajo_1', label: 'Trabajo 1' },
  { key: 'foto_trabajo_2', label: 'Trabajo 2' },
  { key: 'foto_trabajo_3', label: 'Trabajo 3' },
]

// "Mi perfil" (2026-08-05) — sin login/contraseña: el artista pone su
// correo, le llega un link con token por email (mismo mecanismo que la
// confirmación de registro, ver ArtistaVerificarPage.jsx), y ese link es
// lo que autoriza la edición. Sin ?token en la URL se pide el correo;
// con token válido, se precarga el formulario con los datos actuales.
export async function loader({ request }) {
  const token = new URL(request.url).searchParams.get('token')
  if (!token) return { token: null }
  try {
    // artistas-bloqueos-por-token ya NO se precarga acá (2026-08-19) — el
    // calendario de bloqueos del artista ahora consulta su propio estado
    // por mes vía /api/artistas-calendario-por-token, no necesita la
    // lista plana completa de antemano.
    const [artistaRes, configRes, horarioRes, reservasRes] = await Promise.all([
      fetch(`${PANEL_URL}/api/artistas-por-token?token=${encodeURIComponent(token)}`),
      fetch(`${PANEL_URL}/api/upload-config`),
      fetch(`${PANEL_URL}/api/artistas-horario-por-token?token=${encodeURIComponent(token)}`),
      fetch(`${PANEL_URL}/api/artistas-reservas-por-token?token=${encodeURIComponent(token)}`),
    ])
    const artista = artistaRes.ok ? await artistaRes.json() : null
    const config = configRes.ok ? await configRes.json() : { cloud_name: null, upload_preset: null }
    const horario = horarioRes.ok ? await horarioRes.json() : []
    const reservas = reservasRes.ok ? await reservasRes.json() : []
    if (!artista) return { token, artista: null, error: 'Este link ya no es válido — pídelo de nuevo.' }
    return { token, artista, horario, reservas, ...config }
  } catch {
    return { token, artista: null, error: 'No pudimos cargar tu perfil — intenta de nuevo en un momento.' }
  }
}

export function meta() {
  return [{ title: 'Editar mi perfil | Tattoo Artist Colombia' }]
}

const inputClass = 'w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-500 transition-colors'
const labelClass = 'text-xs font-semibold text-gray-600 mb-1.5 block'
// Jerarquía en tarjetas (2026-09-19, Jose: el editar perfil no tiene el
// orden jerárquico del registro) — mismo estilo de burbuja que
// ArtistaRegistroPage.jsx, reemplaza los bloques grises con emoji.
const cardClass = '-mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5 md:p-6'
const cardTitleClass = 'text-sm font-black tracking-tight text-gray-900 mb-4 pb-3 border-b border-gray-100'

// Pantalla 1 — sin token: solo pide el correo y dispara el envío del link.
function PedirLinkForm() {
  const [email, setEmail] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  const enviar = async (e) => {
    e.preventDefault()
    setEnviando(true)
    try {
      await fetch(`${PANEL_URL}/api/artistas-solicitar-edicion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
    } catch {
      // Se muestra el mismo mensaje de éxito aunque falle la red — no
      // conviene revelar si un correo existe o no en la base.
    } finally {
      setEnviando(false)
      setEnviado(true)
    }
  }

  if (enviado) {
    return (
      <div className="text-center max-w-sm mx-auto">
        <Mail size={40} className="mx-auto mb-4 text-gray-400" />
        <h1 className="text-xl font-black mb-3">Revisa tu correo</h1>
        <p className="text-gray-500 text-sm leading-relaxed">
          Si <strong>{email}</strong> tiene un perfil activo, te mandamos un link para editarlo.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-sm mx-auto">
      <h1 className="text-xl font-black mb-2 text-center">Editar mi perfil</h1>
      <p className="text-gray-500 text-sm text-center mb-5">
        Entra en un toque con Google o pide un enlace a tu correo.
      </p>
      <GoogleModuleLoginBlock
        rolEsperado="artista"
        nombreRol="artista INK"
        registerUrl="/tattoo-artist-colombia/unete"
        registerLabel="Registrarme como artista"
      />
      <form onSubmit={enviar} className="space-y-3">
        <input
          required
          type="email"
          className={inputClass}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tucorreo@ejemplo.com"
        />
        <button
          type="submit"
          disabled={enviando}
          className="w-full py-3 text-white font-black rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-sm"
          style={{ backgroundColor: BTN }}
        >
          {enviando ? 'Enviando...' : 'Mandarme el link'}
        </button>
      </form>
    </div>
  )
}

// Microcopy (2026-09-13, Jose: reescritura de la tarjeta "Mis diseños" a
// un tono más profesional) — badgeCorto es lo que se ve en la miniatura
// (espacio mínimo, top-left), label/hint es lo que se ve en el selector
// del formulario. placeholderTitulo/placeholderDescripcion diferenciados
// por tipo (2026-09-13, Jose: "si cambio de obra exclusiva a obra
// digital, las descripciones deben ser diferenciales, no puede ser el
// mismo") — antes eran un solo texto genérico para ambos tipos.
const TIPOS_DISENO = [
  {
    value: 'tatuaje', label: 'Obra exclusiva', badgeCorto: 'Exclusivo',
    hint: 'Se retira del catálogo tras su venta',
    placeholderTitulo: 'Ej. Mandala geométrico',
    placeholderDescripcion: 'Detalla el concepto y la zona corporal recomendada para este diseño.',
  },
  {
    value: 'lamina', label: 'Obra digital / Print', badgeCorto: 'Print',
    hint: 'Venta continuada',
    placeholderTitulo: 'Ej. Composición geométrica I',
    placeholderDescripcion: 'Detalla el concepto y las dimensiones sugeridas para enmarcar esta pieza.',
  },
]

// "Mis diseños en venta" (2026-08-05) — primer paso de monetización del
// directorio: el artista sube diseños con precio, un comprador los paga
// por Mercado Pago y el reparto (comisión INKognito + resto al artista)
// es instantáneo. Autocontenido a propósito — cada diseño tiene su propio
// ciclo de vida (subir/editar/borrar) que no encaja en el <form> plano de
// "Guardar cambios" de arriba, así que vive FUERA de ese form con sus
// propios endpoints.
const NUEVO_VACIO = { tipo: 'tatuaje', titulo: '', descripcion: '', precio: '', imagen_url: '', imagen_url_2: '', imagen_url_3: '' }
const SLOTS_DISENO = [
  { key: 'imagen_url', label: 'Portada' },
  { key: 'imagen_url_2', label: 'Secundaria 1' },
  { key: 'imagen_url_3', label: 'Secundaria 2' },
]

function MisDisenosSection({ token, cloud_name, upload_preset }) {
  const [disenos, setDisenos] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [subiendo, setSubiendo] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [nuevo, setNuevo] = useState(NUEVO_VACIO)
  // null = formulario de "agregar nuevo"; con id = editando ese diseño ya
  // existente (2026-08-05, bug real reportado por Jose: antes solo se
  // podía subir uno nuevo, no había forma de editar ni de quitar una
  // foto puntual de un diseño ya creado — "tengo una de un buho que no
  // he podido borrar, solo se oculta").
  const [editando, setEditando] = useState(null)
  const [error, setError] = useState(null)
  const [guardadoOk, setGuardadoOk] = useState(false)
  const fileInputs = useRef({})

  useEffect(() => {
    fetch(`${PANEL_URL}/api/artistas-disenos-por-token?token=${encodeURIComponent(token)}`)
      .then((r) => r.ok ? r.json() : [])
      .then(setDisenos)
      .catch(() => setDisenos([]))
      .finally(() => setCargando(false))
  }, [token])

  const elegirFoto = (slot) => fileInputs.current[slot]?.click()

  const subirImagen = async (slot, file) => {
    if (!file) return
    setSubiendo(slot)
    setError(null)
    try {
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-disenos',
        cloud_name,
        upload_preset,
        maxDimension: 1600,
      })
      setNuevo((n) => ({ ...n, [slot]: url }))
    } catch {
      setError('No pudimos subir esa imagen — intenta de nuevo.')
    } finally {
      setSubiendo(null)
    }
  }

  const quitarFoto = (slot) => setNuevo((n) => ({ ...n, [slot]: '' }))

  // Reordenar fotos con drag & drop (2026-09-13, Jose) — arrastrar una foto
  // sobre otro slot intercambia las dos (la portada puede pasar a ser
  // secundaria y viceversa). Solo un slot con foto puede iniciar el
  // arrastre (dragKeyRef); soltar sobre cualquier slot (con o sin foto)
  // hace el swap. No reemplaza el flujo táctil de siempre (tocar para
  // reemplazar, ✕ para quitar) — es un atajo adicional, así que si el
  // navegador no dispara bien estos eventos en un celular puntual, nada se
  // rompe, solo no está ese atajo.
  const dragKeyRef = useRef(null)
  const iniciarArrastre = (slot) => (e) => {
    if (!nuevo[slot]) { e.preventDefault(); return }
    dragKeyRef.current = slot
    e.dataTransfer.effectAllowed = 'move'
  }
  const soltarEn = (slot) => (e) => {
    e.preventDefault()
    const origen = dragKeyRef.current
    dragKeyRef.current = null
    if (!origen || origen === slot) return
    setNuevo((n) => ({ ...n, [origen]: n[slot], [slot]: n[origen] }))
  }

  const iniciarEdicion = (d) => {
    setError(null)
    setEditando(d.id)
    setNuevo({
      tipo: d.tipo, titulo: d.titulo || '', descripcion: d.descripcion || '', precio: d.precio,
      imagen_url: d.imagen_url || '', imagen_url_2: d.imagen_url_2 || '', imagen_url_3: d.imagen_url_3 || '',
    })
  }

  const cancelarEdicion = () => {
    setEditando(null)
    setNuevo(NUEVO_VACIO)
    setError(null)
  }

  const agregarDiseno = async () => {
    if (!nuevo.imagen_url || !nuevo.precio) {
      setError('Sube al menos la primera foto y ponle un precio antes de agregarlo.')
      return
    }
    setError(null)
    setGuardando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-disenos-por-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, ...nuevo }),
      })
      const data = await res.json()
      // Mensaje real del backend (2026-08-06) — antes se descartaba y
      // siempre mostraba el genérico; hacía falta para el límite de 5
      // diseños por categoría, que sí tiene un mensaje específico.
      if (!res.ok) throw new Error(data.error || '')
      setDisenos((d) => [...(d || []), data])
      setNuevo(NUEVO_VACIO)
      setGuardadoOk(true)
    } catch (err) {
      setError(err.message || 'No pudimos agregar el diseño — intenta de nuevo.')
    } finally {
      setGuardando(false)
    }
  }

  const guardarEdicion = async () => {
    if (!nuevo.imagen_url || !nuevo.precio) {
      setError('El diseño necesita al menos la primera foto y un precio.')
      return
    }
    setError(null)
    setGuardando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-disenos-por-token/${editando}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, ...nuevo }),
      })
      if (!res.ok) throw new Error()
      const actualizado = await res.json()
      setDisenos((ds) => ds.map((x) => x.id === editando ? actualizado : x))
      cancelarEdicion()
      setGuardadoOk(true)
    } catch {
      setError('No pudimos guardar los cambios — intenta de nuevo.')
    } finally {
      setGuardando(false)
    }
  }

  const toggleActivo = async (d) => {
    const res = await fetch(`${PANEL_URL}/api/artistas-disenos-por-token/${d.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, activo: !d.activo }),
    })
    if (res.ok) setDisenos((ds) => ds.map((x) => x.id === d.id ? { ...x, activo: !x.activo } : x))
  }

  const borrarDiseno = async (d) => {
    const res = await fetch(`${PANEL_URL}/api/artistas-disenos-por-token/${d.id}?token=${encodeURIComponent(token)}`, { method: 'DELETE' })
    if (res.ok) {
      setDisenos((ds) => ds.filter((x) => x.id !== d.id))
      if (editando === d.id) cancelarEdicion()
    } else if (res.status === 409) {
      setError('Este diseño ya tiene ventas — desactívalo con el switch en vez de borrarlo.')
    }
  }

  return (
    // Sin card angosta (2026-08-06, Jose: "sácala de allí para que ocupe
    // todo el ancho de la pantalla en móvil, acentúa de alguna manera la
    // división con los otros campos") — -mx-4 cancela el padding lateral
    // del contenedor padre (max-w-lg mx-auto px-4) SOLO en móvil, dejando
    // la franja tocar el borde real de la pantalla; en desktop (md+)
    // vuelve a ser una card normal dentro de la columna. bg-gray-50 +
    // border-y (arriba Y abajo) es la "división acentuada" con el resto
    // del formulario, que sigue en blanco liso.
    <div className="mb-8 -mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5">
      {/* El estado de Mercado Pago se movió afuera, a su propia sección en
          "Mi perfil" (2026-09-23, Jose: "sácalo del botón mis diseños en
          venta... como ya pasa en los demás módulos") — es la conexión de
          TODA la cuenta (también cobra Agenda en línea), no algo específico
          de vender diseños, así que no tenía que vivir escondida detrás de
          esta pestaña. Ver el bloque "Mercado Pago" en la pestaña "Mi
          perfil", justo debajo de "Sobre mí". */}
      <p className={labelClass}>Mis diseños en venta</p>

      {cargando ? (
        <p className="text-gray-400 text-xs text-center py-4">Cargando...</p>
      ) : guardadoOk ? (
        <div className="text-center py-10">
          <CheckCircle2 size={40} className="mx-auto mb-3 text-green-600" />
          <p className="font-black text-sm mb-1">¡Diseño guardado!</p>
          <p className="text-gray-500 text-xs mb-5">Ya quedó visible en tu perfil público.</p>
          <button
            type="button"
            onClick={() => setGuardadoOk(false)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white font-black text-[11px] hover:opacity-90 transition-opacity"
            style={{ backgroundColor: BTN }}
          >
            ← Volver a mis diseños
          </button>
        </div>
      ) : (
        <>
          {/* Scroll lateral (2026-08-06, Jose: "cuando son más de dos, se
              apilan todos en filas de a dos... la idea es que hagan
              scroll lateral, para que no se alargue la card") — antes
              era un grid que envolvía a nuevas filas con cada diseño
              agregado, alargando la sección sin límite. */}
          {disenos && disenos.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-2 mb-4 snap-x snap-mandatory scrollbar-hide">
              {disenos.map((d) => (
                <div key={d.id} className={`relative w-[42%] sm:w-40 md:w-44 flex-shrink-0 snap-start aspect-square rounded-lg overflow-hidden border-2 ${editando === d.id ? '' : d.activo ? 'border-gray-200' : 'border-gray-200 opacity-50'}`} style={editando === d.id ? { borderColor: ACCENT } : {}}>
                  <img src={d.imagen_url} alt={d.titulo || 'Diseño'} className="w-full h-full object-cover" />
                  <div className="absolute top-1 left-1 bg-black/60 text-white text-[8px] font-bold uppercase px-1.5 py-0.5 rounded-full">
                    {TIPOS_DISENO.find((t) => t.value === d.tipo)?.badgeCorto || d.tipo}
                  </div>
                  <button
                    type="button"
                    onClick={() => iniciarEdicion(d)}
                    aria-label="Editar diseño"
                    className="absolute top-1 right-1 flex items-center justify-center w-6 h-6 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
                  >
                    <Pencil size={11} />
                  </button>
                  <div className="absolute bottom-0 inset-x-0 bg-black/70 text-white text-[10px] px-1.5 py-1 flex items-center justify-between">
                    <span className="font-bold">${Number(d.precio).toLocaleString('es-CO')}</span>
                    <div className="flex items-center gap-2.5">
                      {/* Switch de estado (2026-09-13, Jose) — un solo
                          botón de color sólido (verde=público,
                          gris=oculto), sin la perilla blanca que traía
                          antes (se leía como dos botones superpuestos). */}
                      <button
                        type="button"
                        onClick={() => toggleActivo(d)}
                        aria-pressed={d.activo}
                        aria-label={d.activo ? 'Publicado — tocar para ocultar' : 'Oculto — tocar para publicar'}
                        className={`flex-shrink-0 w-5 h-5 rounded-full transition-colors ${d.activo ? 'bg-green-500' : 'bg-gray-500'}`}
                      />
                      {/* Borrar (2026-09-13, Jose: "y la opción de
                          eliminar? agrégala al lado del botón") — vuelve a
                          vivir acá, pero esta vez SIEMPRE pide confirmar
                          antes de ejecutar el DELETE real; la vez anterior
                          no tenía ninguna confirmación y un toque de más
                          bastó para borrar un diseño de verdad. */}
                      <button
                        type="button"
                        onClick={() => { if (window.confirm('¿Borrar este diseño? No se puede deshacer.')) borrarDiseno(d) }}
                        aria-label="Borrar diseño"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Formulario — agrega uno nuevo, o edita el que se seleccionó
              con el lápiz de arriba (mismo formulario, distinto modo).
              Dos columnas en desktop (2026-09-13, Jose): fotos a la
              izquierda, campos a la derecha con el botón anclado al final
              — md:grid estira ambas columnas a la misma altura por
              defecto, así que flex-col + mt-auto en el botón lo deja
              siempre a la altura del borde inferior de las fotos, sin
              importar cuánto texto tenga el formulario ese día. */}
          <div className="border border-dashed border-gray-300 rounded-lg p-3 md:p-4">
            {editando && (
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-black" style={{ color: ACCENT }}>Editando diseño</p>
                <div className="flex items-center gap-3">
                  {/* Borrar diseño (2026-09-13, Jose) — movido acá desde la
                      miniatura (ver nota más arriba) y con confirmación:
                      es la única acción de esta sección que no se puede
                      deshacer, así que necesita más espacio y una pausa
                      antes de ejecutarse, a diferencia de ocultar/mostrar
                      que es instantáneo y reversible. Aplica igual a
                      diseños de tatuaje y láminas — no hay distinción por
                      tipo. */}
                  <button
                    type="button"
                    onClick={() => {
                      const d = (disenos || []).find((x) => x.id === editando)
                      if (d && window.confirm('¿Borrar este diseño? No se puede deshacer.')) borrarDiseno(d)
                    }}
                    className="text-[10px] font-bold uppercase underline"
                    style={{ color: ACCENT }}
                  >
                    Borrar diseño
                  </button>
                  <button type="button" onClick={cancelarEdicion} className="text-gray-400 text-[10px] font-bold uppercase underline">Cancelar</button>
                </div>
              </div>
            )}
            {SLOTS_DISENO.map(({ key }) => (
              <input
                key={key}
                type="file"
                accept="image/*"
                ref={(el) => { fileInputs.current[key] = el }}
                style={{ display: 'none' }}
                onChange={(e) => subirImagen(key, e.target.files?.[0])}
              />
            ))}

            <div className="md:grid md:grid-cols-2 md:gap-6">
              {/* Columna izquierda — material gráfico */}
              <div className="space-y-2.5">
                <div>
                  <p className={labelClass}>Material gráfico</p>
                  <p className="text-gray-400 text-[10px] leading-relaxed">Carga hasta 3 imágenes en alta resolución. La primera imagen se utilizará como portada principal.</p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {SLOTS_DISENO.map(({ key, label }, i) => (
                    <div
                      key={key}
                      className="relative aspect-square"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={soltarEn(key)}
                    >
                      <button
                        type="button"
                        draggable={!!nuevo[key]}
                        onDragStart={iniciarArrastre(key)}
                        onClick={() => elegirFoto(key)}
                        className={`w-full h-full rounded-lg bg-gray-50 border border-gray-200 text-gray-400 overflow-hidden ${nuevo[key] ? 'cursor-move' : ''}`}
                      >
                        {nuevo[key] ? (
                          <img src={nuevo[key]} alt="" className="absolute inset-0 w-full h-full object-cover pointer-events-none" />
                        ) : subiendo === key ? (
                          <div className="w-full h-full flex items-center justify-center"><LoaderCircle size={14} className="animate-spin" /></div>
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                            <Upload size={13} />
                            <span className="text-[8px] font-bold uppercase">{label}</span>
                          </div>
                        )}
                      </button>
                      {/* Solo las fotos 2 y 3 se pueden quitar del todo —
                          la primera es obligatoria, siempre tiene que
                          quedar al menos una. */}
                      {nuevo[key] && i > 0 && (
                        <button
                          type="button"
                          onClick={() => quitarFoto(key)}
                          aria-label={`Quitar ${label}`}
                          className="absolute -top-1.5 -right-1.5 flex items-center justify-center w-5 h-5 rounded-full bg-gray-700 text-white hover:bg-gray-900 transition-colors"
                        >
                          <X size={11} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <p className="text-gray-400 text-[10px]">Toca una foto para reemplazarla, o arrástrala sobre otro cuadro para intercambiarlas.</p>
              </div>

              {/* Columna derecha — tipo + campos + acción principal */}
              <div className="mt-4 md:mt-0 flex flex-col space-y-2.5">
                <div>
                  <p className={labelClass}>Tipo de publicación</p>
                  <div className="grid grid-cols-2 gap-2">
                    {TIPOS_DISENO.map((t) => {
                      const conteo = (disenos || []).filter((d) => d.tipo === t.value).length
                      return (
                        <button
                          key={t.value}
                          type="button"
                          onClick={() => setNuevo((n) => ({ ...n, tipo: t.value }))}
                          className={`px-2 py-2 rounded-lg border text-[10px] font-bold uppercase tracking-wide transition-colors ${nuevo.tipo === t.value ? 'text-white' : 'text-gray-500 border-gray-300'}`}
                          style={nuevo.tipo === t.value ? { backgroundColor: BTN, borderColor: BTN } : {}}
                        >
                          {t.label} ({conteo}/5)
                        </button>
                      )
                    })}
                  </div>
                  <p className="text-gray-400 text-[10px] mt-1">{TIPOS_DISENO.find((t) => t.value === nuevo.tipo)?.hint}</p>
                  {/* Límite de 5 por categoría (2026-08-06, Jose) — se
                      avisa antes de que intente subir fotos y le rebote
                      el error del backend; no aplica si está editando
                      uno que ya existe. */}
                  {!editando && (disenos || []).filter((d) => d.tipo === nuevo.tipo).length >= 5 && (
                    <p className="text-xs font-bold mt-1" style={{ color: ACCENT }}>
                      Ya tienes el máximo de 5 {nuevo.tipo === 'lamina' ? 'obras digitales' : 'diseños de tatuaje'} — borra uno para agregar otro.
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Nombre de la obra</label>
                  <input
                    className={inputClass}
                    placeholder={TIPOS_DISENO.find((t) => t.value === nuevo.tipo)?.placeholderTitulo}
                    value={nuevo.titulo}
                    onChange={(e) => setNuevo((n) => ({ ...n, titulo: e.target.value }))}
                  />
                </div>

                <div>
                  <label className={labelClass}>Descripción y concepto</label>
                  <textarea
                    rows={4}
                    className={inputClass}
                    placeholder={TIPOS_DISENO.find((t) => t.value === nuevo.tipo)?.placeholderDescripcion}
                    value={nuevo.descripcion}
                    onChange={(e) => setNuevo((n) => ({ ...n, descripcion: e.target.value }))}
                  />
                  <p className="text-gray-400 text-[10px] mt-1">Sé específico: esto es lo que se lee antes de comprar.</p>
                </div>

                <div>
                  <label className={labelClass}>Precio de venta (COP)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-bold pointer-events-none">$</span>
                    <input
                      className={inputClass.replace('px-4', 'pl-7 pr-4')}
                      type="number"
                      min="1"
                      placeholder="0"
                      value={nuevo.precio}
                      onChange={(e) => setNuevo((n) => ({ ...n, precio: e.target.value }))}
                    />
                  </div>
                </div>

                {error && <p className="text-sm" style={{ color: ACCENT }}>{error}</p>}

                <button
                  type="button"
                  onClick={editando ? guardarEdicion : agregarDiseno}
                  disabled={subiendo || guardando || (!editando && (disenos || []).filter((d) => d.tipo === nuevo.tipo).length >= 5)}
                  className="w-full mt-auto flex items-center justify-center gap-1.5 py-2.5 rounded-lg border-2 text-xs font-black disabled:opacity-60"
                  style={{ borderColor: BTN, color: BTN }}
                >
                  {guardando ? <LoaderCircle size={14} className="animate-spin" /> : editando ? <Check size={14} /> : <Plus size={14} />}
                  {editando ? 'Guardar cambios' : 'Publicar en catálogo'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// Pantalla 2 — con token válido: formulario precargado. Deliberadamente
// más simple que el de registro (ArtistaRegistroPage.jsx) — sin el panel
// de vista previa en vivo, para no duplicar toda esa complejidad en una
// pantalla de edición puntual.
const DIAS_SEMANA = [
  { db: 1, label: 'Lunes' },
  { db: 2, label: 'Martes' },
  { db: 3, label: 'Miércoles' },
  { db: 4, label: 'Jueves' },
  { db: 5, label: 'Viernes' },
  { db: 6, label: 'Sábado' },
  { db: 0, label: 'Domingo' },
]

// Opciones de hora en pasos de 30 min, de 6:00am a 11:30pm (2026-09-13,
// Jose: "sustituir los campos de texto sueltos por... select estilizados")
// — reemplaza el <input type="time"> nativo (se ve distinto en cada
// navegador/celular) por un <select> con el mismo estilo del resto del
// formulario.
const OPCIONES_HORA = Array.from({ length: 36 }, (_, i) => {
  const totalMin = 6 * 60 + i * 30
  const h = String(Math.floor(totalMin / 60)).padStart(2, '0')
  const m = String(totalMin % 60).padStart(2, '0')
  return `${h}:${m}`
})

// Anticipación mínima — mismo criterio que OPCIONES_HORA de arriba: el
// <select> nativo se reemplaza por ComboboxBuscable (2026-09-13, Jose:
// "ningún selector de algo debería verse feo"). ANTICIPACION_LABELS
// mapea el número guardado (días) al texto que se muestra, vía la prop
// labelFor de ComboboxBuscable — mismo mecanismo que ya usa MisProductosSupplySection.jsx
// para mostrar el nombre de una marca en vez de su slug guardado.
const ANTICIPACION_OPCIONES = [0, 1, 2, 3, 5, 8, 15]
const ANTICIPACION_LABELS = { 0: 'Mismo día', 1: '1 día', 2: '2 días', 3: '3 días', 5: '5 días', 8: '8 días', 15: '15 días' }

// Rango tarifario (2026-09-13, Jose) — mismo valor numérico guardado de
// siempre (1-4, ver precio_nivel), solo con un descriptor junto al
// símbolo en el selector de edición. El perfil público sigue mostrando
// solo los signos "$" (ver ArtistaLandingPage.jsx) — el nombre es una
// ayuda para el artista al elegir, no algo que el cliente final lee.
const PRECIO_LABELS = { 1: '$ Accesible', 2: '$$ Estándar', 3: '$$$ Premium', 4: '$$$$ Exclusivo' }

// Selector de hora compacto (2026-09-13, Jose: "en móvil me abre un modal
// grande y feo como por defecto... ningún selector de algo debería verse
// feo") — un <select> nativo dispara el picker nativo del sistema
// operativo (rueda de iOS, diálogo de Android), pesado y desconectado del
// resto del diseño para una lista de 36 horas. No reusa ComboboxBuscable
// tal cual (ese trae un input de texto + botón de limpiar pensado para
// listas largas como municipios) porque acá el espacio es angosto — una
// fila con toggle + día + 2 selectores de hora — así que es un dropdown
// más chico, mismo mecanismo (botón + panel absoluto que se cierra al
// hacer clic afuera) que ya usan los filtros de "ordenar"/"proveedor" en
// SupplyCategoryPage.jsx.
function HoraSelector({ value, onChange, disabled, options }) {
  const [abierto, setAbierto] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const onClickFuera = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setAbierto(false)
    }
    document.addEventListener('mousedown', onClickFuera)
    return () => document.removeEventListener('mousedown', onClickFuera)
  }, [])

  return (
    <div className="relative flex-1 min-w-0" ref={ref}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setAbierto((a) => !a)}
        className="w-full flex items-center justify-between gap-1 bg-white border border-gray-300 rounded-lg px-2 py-1.5 text-xs text-gray-900 disabled:opacity-40 disabled:bg-gray-100"
      >
        {value}
        <ChevronDown size={12} className="text-gray-400 flex-shrink-0" />
      </button>
      {abierto && !disabled && (
        <div className="absolute z-20 mt-1 left-0 w-20 max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg">
          {options.map((h) => (
            <button
              key={h}
              type="button"
              onMouseDown={(e) => { e.preventDefault(); onChange(h); setAbierto(false) }}
              className={`block w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 ${h === value ? 'font-bold text-gray-900' : 'text-gray-600'}`}
            >
              {h}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// Horario semanal recurrente (fase 1 de agenda, 2026-08-19) — fuera del
// <form> grande a propósito, mismo criterio que "Mis diseños en venta":
// las 7 filas se guardan juntas en su propio endpoint
// (POST /api/artistas-horario-por-token), sin depender del submit del
// resto del perfil. Sin ninguna fila activa, el modal de "Reservar" del
// perfil público sigue funcionando exactamente como antes (sin
// calendario, coordina la fecha por WhatsApp) — nada se rompe por dejar
// esto sin configurar.
function HorarioSemanalSection({ token, horarioInicial }) {
  const [filas, setFilas] = useState(() => DIAS_SEMANA.map(({ db }) => {
    const existente = (horarioInicial || []).find((h) => h.dia_semana === db)
    return {
      dia_semana: db,
      activo: existente?.activo ?? false,
      hora_inicio: existente?.hora_inicio?.slice(0, 5) || '09:00',
      hora_fin: existente?.hora_fin?.slice(0, 5) || '18:00',
    }
  }))
  const [guardando, setGuardando] = useState(false)
  const [guardado, setGuardado] = useState(false)
  const [error, setError] = useState(null)

  const actualizar = (dia_semana, campo, valor) => {
    setGuardado(false)
    setFilas((prev) => prev.map((f) => (f.dia_semana === dia_semana ? { ...f, [campo]: valor } : f)))
  }

  // "Copiar horario a toda la semana" (2026-09-13, Jose: "botón de acción
  // rápida... para optimizar la configuración") — toma Lunes como día de
  // referencia y aplica sus horas + activo a los 7 días, para no tener que
  // repetir la misma configuración uno por uno cuando el horario es igual
  // toda la semana.
  const copiarATodaLaSemana = () => {
    const lunes = filas.find((f) => f.dia_semana === 1)
    if (!lunes) return
    setGuardado(false)
    setFilas((prev) => prev.map((f) => ({ ...f, activo: true, hora_inicio: lunes.hora_inicio, hora_fin: lunes.hora_fin })))
  }

  const guardar = async () => {
    setError(null)
    setGuardando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-horario-por-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, horario: filas }),
      })
      if (!res.ok) throw new Error()
      setGuardado(true)
    } catch {
      setError('No pudimos guardar tu horario — intenta de nuevo.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="mb-6 -mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5">
      <p className={labelClass}><Clock size={12} className="inline -mt-0.5 mr-1" />Mi horario</p>
      <p className="text-gray-500 text-[11px] leading-relaxed mb-4">
        Los días y horas que actives acá son las franjas que un cliente puede reservar en tu calendario. Un día sin activar no aparece disponible.
      </p>
      <div className="space-y-2">
        {DIAS_SEMANA.map(({ db, label }) => {
          const fila = filas.find((f) => f.dia_semana === db)
          return (
            <div key={db} className="flex items-center gap-3">
              {/* Toggle "se monta encima del día" (2026-08-26, reportado en
                  móvil) — no es un bug de layout: gap-2/gap-3 y los anchos
                  fijos ya dejan espacio de sobra. Es el resaltado nativo del
                  navegador al tocar el botón (tap-highlight de Android +
                  anillo de foco por defecto), que no respeta el
                  rounded-full y se ve como un rectángulo que invade el
                  texto de al lado — solo aparece en los días que se
                  tocaron (quedan enfocados), nunca en "Domingo" si no se
                  tocó. Se apaga el resaltado nativo y se reemplaza por un
                  anillo propio, contenido dentro del botón (ring-inset). */}
              <button
                type="button"
                onClick={() => actualizar(db, 'activo', !fila.activo)}
                aria-pressed={fila.activo}
                style={{ WebkitTapHighlightColor: 'transparent' }}
                className={`flex-shrink-0 w-11 h-6 rounded-full transition-colors relative outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-500 ${fila.activo ? 'bg-green-600' : 'bg-gray-300'}`}
              >
                <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${fila.activo ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
              <span className={`w-20 pl-2 text-xs font-bold flex-shrink-0 ${fila.activo ? 'text-gray-900' : 'text-gray-400'}`}>{label}</span>
              <HoraSelector
                disabled={!fila.activo}
                value={fila.hora_inicio}
                onChange={(h) => actualizar(db, 'hora_inicio', h)}
                options={OPCIONES_HORA.includes(fila.hora_inicio) ? OPCIONES_HORA : [fila.hora_inicio, ...OPCIONES_HORA]}
              />
              <span className="text-gray-400 text-xs flex-shrink-0">a</span>
              <HoraSelector
                disabled={!fila.activo}
                value={fila.hora_fin}
                onChange={(h) => actualizar(db, 'hora_fin', h)}
                options={OPCIONES_HORA.includes(fila.hora_fin) ? OPCIONES_HORA : [fila.hora_fin, ...OPCIONES_HORA]}
              />
            </div>
          )
        })}
      </div>
      <button
        type="button"
        onClick={copiarATodaLaSemana}
        className="w-full mt-3 py-2 text-xs font-bold rounded-lg border border-gray-300 text-gray-600 hover:border-gray-400 hover:text-gray-900 transition-colors"
      >
        Copiar horario a toda la semana
      </button>
      {error && <p className="text-red-600 text-xs mt-3">{error}</p>}
      <button
        type="button"
        onClick={guardar}
        disabled={guardando}
        className="w-full mt-4 py-2.5 text-white text-xs font-black rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60"
        style={{ backgroundColor: BTN }}
      >
        {guardando ? 'Guardando...' : guardado ? '✓ Horario guardado' : 'Guardar horario'}
      </button>
    </div>
  )
}

// Bloqueos puntuales (vacaciones, día libre, almuerzo) — mismo criterio de
// endpoint aparte que el horario semanal.
// Calendario de bloqueos (2026-08-19, Jose: "debería aparecer el
// calendario, y seleccionar directamente el día... que este se bloquee,
// esto sería más intuitivo") — reemplaza el formulario de fecha+checkbox
// de antes. Mismo grid de mes que ArtistaLandingPage.jsx (celdasDelMes de
// calendarioUtil.js), pero acá el click alterna bloqueado/disponible en
// vez de avanzar al siguiente paso de una reserva.
function CalendarioBloqueosSection({ token }) {
  const hoyBase = new Date()
  const [mesVisible, setMesVisible] = useState({ year: hoyBase.getFullYear(), month: hoyBase.getMonth() })
  const [dias, setDias] = useState({})
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)
  // Modal de detalle (2026-08-19, Jose: "me gustaría ver los datos y la
  // idea de diseño de esa persona") — click en un día "reservado".
  const [detalle, setDetalle] = useState(null) // { iso, cargando, datos, error }
  // Modal de entrada manual (2026-08-19, Jose: "que abra un modal donde
  // escribe de manera manual qué ocurrirá ese día") — click en "disponible".
  const [manual, setManual] = useState(null) // { iso } cuando está abierto

  useEffect(() => {
    const { year, month } = mesVisible
    const desde = `${year}-${String(month + 1).padStart(2, '0')}-01`
    const hasta = new Date(year, month + 1, 0)
    const hastaStr = `${hasta.getFullYear()}-${String(hasta.getMonth() + 1).padStart(2, '0')}-${String(hasta.getDate()).padStart(2, '0')}`
    setCargando(true)
    fetch(`${PANEL_URL}/api/artistas-calendario-por-token?token=${encodeURIComponent(token)}&desde=${desde}&hasta=${hastaStr}`)
      .then((r) => (r.ok ? r.json() : {}))
      .then(setDias)
      .catch(() => setDias({}))
      .finally(() => setCargando(false))
  }, [token, mesVisible])

  const cambiarMes = (delta) => {
    setMesVisible(({ year, month }) => {
      const d = new Date(year, month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })
  }

  const verDetalle = async (iso) => {
    setDetalle({ iso, cargando: true, datos: null, error: null })
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-reserva-dia-por-token?token=${encodeURIComponent(token)}&fecha=${iso}`)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || '')
      setDetalle({ iso, cargando: false, datos: data, error: null })
    } catch (err) {
      setDetalle({ iso, cargando: false, datos: null, error: err.message || 'No pudimos cargar los datos de esa cita.' })
    }
  }

  const desbloquear = async (iso, info) => {
    setDias((prev) => ({ ...prev, [iso]: { estado: 'disponible' } }))
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-bloqueos-eliminar-por-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, id: info.bloqueo_id }),
      })
      if (!res.ok) throw new Error()
    } catch {
      setDias((prev) => ({ ...prev, [iso]: info }))
      setError('No pudimos desbloquear ese día — intenta de nuevo.')
    }
  }

  const clickDia = (iso) => {
    const info = dias[iso]
    if (!info || info.estado === 'cerrado') return
    setError(null)
    if (info.estado === 'reservado') verDetalle(iso)
    else if (info.estado === 'disponible') setManual({ iso })
    else if (info.estado === 'bloqueado') desbloquear(iso, info)
  }

  return (
    <div className="mb-6 -mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5">
      <p className={labelClass}><CalendarDays size={12} className="inline -mt-0.5 mr-1" />Mi agenda</p>
      <p className="text-gray-500 text-[11px] leading-relaxed mb-3">
        Tu agenda completa — anota también las citas que coordines por fuera de INKognito para que no se te crucen las fechas. Toca un día para gestionarlo.
      </p>

      {/* Leyenda de colores (2026-09-13, Jose) — mismos colores que usan
          las celdas del calendario más abajo, para que el significado de
          cada estado se lea de un vistazo antes de tocar nada. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mb-3 text-[10px] font-bold text-gray-500">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-green-600 flex-shrink-0" />Confirmada</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-white border border-gray-300 flex-shrink-0" />Disponible</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-50 border border-red-200 flex-shrink-0" />Bloqueada</span>
      </div>

      <div className="flex items-center justify-between mb-2">
        <button type="button" onClick={() => cambiarMes(-1)} className="p-1 text-gray-400 hover:text-gray-700">
          <ChevronLeft size={16} />
        </button>
        <span className="text-xs font-black">{MESES_CALENDARIO[mesVisible.month]} {mesVisible.year}</span>
        <button type="button" onClick={() => cambiarMes(1)} className="p-1 text-gray-400 hover:text-gray-700">
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-gray-400 mb-1">
        {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i}>{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {(() => {
          const hoyISO = fechaISO(new Date())
          return celdasDelMes(mesVisible.year, mesVisible.month).map((c, i) => {
            if (!c) return <span key={i} />
            const info = dias[c.iso]
            const estado = info?.estado
            const esPasado = c.iso < hoyISO
            const clickeable = esPasado
              ? estado === 'reservado'
              : (estado === 'disponible' || estado === 'bloqueado' || estado === 'reservado')
            const estilos = {
              disponible: 'bg-white border border-gray-300 text-gray-700 hover:border-gray-500',
              bloqueado: 'bg-red-50 border border-red-200 text-red-600',
              reservado: 'bg-green-600 text-white',
              cerrado: 'bg-transparent text-gray-300',
            }
            const clasePasado = estado === 'reservado'
              ? 'bg-green-600/35 text-white/90 hover:bg-green-600/45'
              : 'bg-gray-50 text-gray-300 opacity-50 cursor-not-allowed'
            return (
              <button
                key={i}
                type="button"
                disabled={!clickeable}
                onClick={() => clickeable && clickDia(c.iso)}
                className={`aspect-square rounded-lg text-[11px] font-bold flex flex-col items-center justify-center gap-0.5 transition-colors ${esPasado ? clasePasado : (estilos[estado] || 'text-gray-300')}`}
              >
                {c.dia}
                {!esPasado && estado === 'bloqueado' && <X size={9} />}
                {estado === 'reservado' && <Check size={9} />}
              </button>
            )
          })
        })()}
      </div>
      {cargando && <p className="text-center text-gray-400 text-[11px] mt-3">Cargando...</p>}
      {error && <p className="text-red-600 text-xs mt-3">{error}</p>}

      {detalle && (
        <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center px-4 py-8" onClick={() => setDetalle(null)}>
          <div className="bg-white rounded-2xl w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
            <p className="font-black text-sm mb-3">{detalle.iso}</p>
            {detalle.cargando ? (
              <p className="text-gray-400 text-xs">Cargando...</p>
            ) : detalle.error ? (
              <p className="text-red-600 text-xs">{detalle.error}</p>
            ) : (
              <div className="space-y-2 text-sm">
                <p><span className="text-gray-400 text-[11px] block">Cliente</span>{detalle.datos.cliente_nombre || '—'}</p>
                {detalle.datos.hora_inicio_slot && <p><span className="text-gray-400 text-[11px] block">Hora</span>{detalle.datos.hora_inicio_slot.slice(0, 5)}</p>}
                {detalle.datos.cliente_email && <p><span className="text-gray-400 text-[11px] block">Correo</span>{detalle.datos.cliente_email}</p>}
                {detalle.datos.cliente_telefono && (
                  <p>
                    <span className="text-gray-400 text-[11px] block">WhatsApp</span>
                    <a href={`https://wa.me/${detalle.datos.cliente_telefono}`} target="_blank" rel="noreferrer" className="text-green-700 font-bold">{detalle.datos.cliente_telefono}</a>
                  </p>
                )}
                {detalle.datos.mensaje && <p><span className="text-gray-400 text-[11px] block">Idea de diseño</span>{detalle.datos.mensaje}</p>}
                {detalle.datos.origen === 'online' && <p><span className="text-gray-400 text-[11px] block">Pagó</span>${Number(detalle.datos.monto_pagado).toLocaleString('es-CO')}</p>}
                {detalle.datos.origen === 'manual' && <p className="text-gray-400 text-[11px] italic">Anotada a mano, sin pago en línea.</p>}
                {detalle.datos.cliente_email && (
                  <div className="pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      disabled={detalle.enviandoCuidados || detalle.cuidadosEnviados}
                      onClick={async () => {
                        setDetalle((d) => ({ ...d, enviandoCuidados: true }))
                        try {
                          const r = await fetch(`${PANEL_URL}/api/cuidados-enviar`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              token,
                              cliente_email: detalle.datos.cliente_email,
                              cliente_nombre: detalle.datos.cliente_nombre || null,
                            }),
                          })
                          if (r.ok) setDetalle((d) => ({ ...d, enviandoCuidados: false, cuidadosEnviados: true }))
                          else setDetalle((d) => ({ ...d, enviandoCuidados: false }))
                        } catch {
                          setDetalle((d) => ({ ...d, enviandoCuidados: false }))
                        }
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <Sparkles size={13} />
                      {detalle.cuidadosEnviados
                        ? '✓ Cuidados enviados por correo'
                        : detalle.enviandoCuidados
                          ? 'Enviando...'
                          : 'Enviar cuidados post-tatuaje'}
                    </button>
                  </div>
                )}
              </div>
            )}
            <button type="button" onClick={() => setDetalle(null)} className="w-full mt-4 text-center text-gray-400 text-[11px] py-1">Cerrar</button>
          </div>
        </div>
      )}

      {manual && (
        <ModalDiaManual
          token={token}
          iso={manual.iso}
          onClose={() => setManual(null)}
          onGuardado={(iso, resultado) => {
            setDias((prev) => ({
              ...prev,
              [iso]: resultado.tipo === 'reserva' ? { estado: 'reservado' } : { estado: 'bloqueado', bloqueo_id: resultado.id },
            }))
            setManual(null)
          }}
        />
      )}
    </div>
  )
}

// Modal de entrada manual (2026-08-19) — motivo obligatorio, datos de
// cliente opcionales. Con datos de cliente se vuelve una cita real
// (aparece "reservado" y entra al recordatorio por correo); sin ellos,
// un bloqueo simple.
function ModalDiaManual({ token, iso, onClose, onGuardado }) {
  const [motivo, setMotivo] = useState('')
  const [clienteNombre, setClienteNombre] = useState('')
  const [clienteEmail, setClienteEmail] = useState('')
  const [clienteTelefono, setClienteTelefono] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(null)

  const guardar = async (e) => {
    e.preventDefault()
    setError(null)
    setGuardando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-dia-manual-por-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token, fecha: iso, motivo,
          cliente_nombre: clienteNombre || null,
          cliente_email: clienteEmail || null,
          cliente_telefono: clienteTelefono || null,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || '')
      onGuardado(iso, data)
    } catch (err) {
      setError(err.message || 'No pudimos guardar — intenta de nuevo.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center px-4 py-8" onClick={() => !guardando && onClose()}>
      <div className="bg-white rounded-2xl w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
        <p className="font-black text-sm mb-1">Registrar cita — {iso}</p>
        <p className="text-gray-500 text-xs mb-3">Deja constancia de la cita agendada por fuera de la plataforma. Los datos del cliente son opcionales, pero le permiten recibir un recordatorio por correo un día antes.</p>
        <form onSubmit={guardar} className="space-y-2.5">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1 block">Detalle de la cita</label>
            <textarea
              required
              rows={2}
              placeholder="Ej: Diseño de manga para Juan Pérez"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1 block">Datos del cliente (opcional)</label>
            <div className="space-y-2">
              <input type="text" placeholder="Nombre" value={clienteNombre} onChange={(e) => setClienteNombre(e.target.value)} className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-xs" />
              <input type="email" placeholder="Correo" value={clienteEmail} onChange={(e) => setClienteEmail(e.target.value)} className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-xs" />
              <input type="text" placeholder="WhatsApp (573XXXXXXXXX)" value={clienteTelefono} onChange={(e) => setClienteTelefono(e.target.value)} className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-xs" />
            </div>
          </div>
          {error && <p className="text-red-600 text-xs">{error}</p>}
          <button
            type="submit"
            disabled={guardando}
            className="w-full py-2.5 text-white text-xs font-black rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60"
            style={{ backgroundColor: BTN }}
          >
            {guardando ? 'Guardando...' : 'Guardar'}
          </button>
          <button type="button" onClick={onClose} className="w-full text-center text-gray-400 text-[11px] py-1">Cancelar</button>
        </form>
      </div>
    </div>
  )
}

// Solo lectura — próximas citas ya pagadas, para que el artista no
// dependa únicamente del correo de confirmación si lo pierde (Jose,
// 2026-08-19, agregado a esta misma fase en vez de esperar al dashboard
// completo de Fase 2).
function ProximasCitasSection({ reservasIniciales }) {
  const reservas = reservasIniciales || []
  if (reservas.length === 0) return null
  return (
    <div className="mb-6 -mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5">
      <p className={labelClass}><CalendarCheck size={12} className="inline -mt-0.5 mr-1" />Mis próximas citas</p>
      <div className="space-y-2 mt-3">
        {reservas.map((r) => (
          <div key={r.id} className="bg-white border border-gray-200 rounded-lg px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-gray-900">
                {r.fecha_slot ? `${r.fecha_slot.slice(0, 10)}${r.hora_inicio_slot ? ' · ' + r.hora_inicio_slot.slice(0, 5) : ''}` : 'Sin fecha agendada aún'}
              </span>
              <span className="text-[11px] font-bold text-green-600">${Number(r.monto_pagado).toLocaleString('es-CO')}</span>
            </div>
            <p className="text-gray-500 text-[11px] mt-1">{r.cliente_nombre || 'Cliente'} · {r.cliente_email}</p>
            {r.cliente_telefono && (
              <a href={`https://wa.me/${r.cliente_telefono}`} target="_blank" rel="noreferrer" className="text-[11px] font-bold text-green-700 mt-1 inline-block">
                Escribirle por WhatsApp →
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function FormularioEdicion({ token, artista, cloud_name, upload_preset, horarioInicial, reservasInicial }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const mp = searchParams.get('mp')
  // Pestaña activa en la URL (2026-08-19) — mismo patrón que ?mp=/
  // ?bienvenida= que ya usa esta página, da un link directo a una
  // pestaña específica sin inventar un mecanismo nuevo.
  const activeTab = searchParams.get('tab') || 'perfil'
  const cambiarTab = (key) => {
    const next = new URLSearchParams(searchParams)
    next.set('tab', key)
    setSearchParams(next, { replace: true })
  }
  const [form, setForm] = useState({
    nombre: artista.nombre || '', departamento: artista.departamento || '', municipio: artista.municipio || '',
    lat: artista.lat ?? null, lng: artista.lng ?? null, estilo: artista.estilo || '', bio: artista.bio || '',
    instagram: artista.instagram || '', facebook: artista.facebook || '', whatsapp: artista.whatsapp || '',
    no_tatua: artista.no_tatua || '',
    precio_nivel: artista.precio_nivel ?? '', disponibilidad: artista.disponibilidad || '',
    precio_agendar: artista.precio_agendar ?? '', precio_sesion_texto: artista.precio_sesion_texto || '',
    anticipacion_min_dias: artista.anticipacion_min_dias ?? 1,
    foto_url: artista.foto_url || '', foto_url_2: artista.foto_url_2 || '',
    foto_trabajo_1: artista.foto_trabajo_1 || '', foto_trabajo_2: artista.foto_trabajo_2 || '', foto_trabajo_3: artista.foto_trabajo_3 || '',
    google_maps_url: artista.google_maps_url || '',
    acepta_reserva_directa: artista.acepta_reserva_directa !== false,
    acepta_consulta_previa: Boolean(artista.acepta_consulta_previa),
    valoracion_tipo: artista.valoracion_tipo || 'gratuita',
    valoracion_precio: artista.valoracion_precio ?? '',
    valoracion_descontable: artista.valoracion_descontable !== false,
  })
  const [previewTab, setPreviewTab] = useState('agendar')
  const [proyectosSinLeer, setProyectosSinLeer] = useState(0)
  const [subiendo, setSubiendo] = useState(null)
  const [ubicando, setUbicando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [guardado, setGuardado] = useState(false)
  const [error, setError] = useState(null)
  const fileInputs = useRef({})
  // Edición in situ (2026-08-06, Jose: "yo podré cambiar mi nombre, mi
  // especialidad, sobre mí, las redes sociales y el wpp... desde allí
  // mismo") — un solo interruptor junto al nombre convierte SOLO esos
  // campos (texto libre, bajo riesgo) en inputs sobre el perfil real. El
  // resto (ubicación, no tatúa, precio, disponibilidad, agenda) sigue
  // en el formulario de abajo — son datos que necesitan más cuidado
  // (selects, validaciones), no reemplazo de texto suelto.
  const [editandoHero, setEditandoHero] = useState(false)
  const [avatarOpen, setAvatarOpen] = useState(false)
  // Tooltip de onboarding sobre el botón "Editar" (2026-08-19, Jose: "esta
  // demás [el texto de arriba] ahora que hay un botón, mejor educamos a
  // las personas con las cards que ya implementamos") — mismo patrón
  // exacto que el tooltip de "Para agendar" en ArtistaLandingPage.jsx.
  // Arranca en `false` a propósito — el servidor no tiene localStorage,
  // así que debe coincidir con el HTML inicial (evita mismatch de
  // hidratación).
  const [tooltipEditarVisible, setTooltipEditarVisible] = useState(false)
  useEffect(() => {
    try {
      if (!localStorage.getItem('kg_tooltip_editar_visto')) setTooltipEditarVisible(true)
    } catch {
      // localStorage puede fallar en navegación privada — sin tooltip, no rompe nada
    }
  }, [])
  const cerrarTooltipEditar = () => {
    try { localStorage.setItem('kg_tooltip_editar_visto', '1') } catch {}
    setTooltipEditarVisible(false)
  }

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))
  const setDepartamento = (nuevo) => setForm((f) => ({ ...f, departamento: nuevo, municipio: '' }))
  const setMunicipio = (nuevo) => setForm((f) => ({ ...f, municipio: nuevo }))
  const municipiosDisponibles = MUNICIPIOS_POR_DEPARTAMENTO[form.departamento] || []

  const elegirFoto = (slot) => fileInputs.current[slot]?.click()
  const subirFoto = async (slot, file) => {
    if (!file) return
    setSubiendo(slot)
    try {
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-artistas',
        cloud_name,
        upload_preset,
        maxDimension: slot === 'foto_url' ? 800 : 1600,
      })
      setForm((f) => ({ ...f, [slot]: url }))
    } catch {
      setError('No pudimos subir esa foto — intenta de nuevo.')
    } finally {
      setSubiendo(null)
    }
  }

  const usarMiUbicacion = () => {
    if (!navigator.geolocation) return
    setUbicando(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => { setForm((f) => ({ ...f, lat: pos.coords.latitude, lng: pos.coords.longitude })); setUbicando(false) },
      () => setUbicando(false),
      { timeout: 8000 }
    )
  }

  const guardar = async (e) => {
    e.preventDefault()
    setError(null)
    setGuardando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/artistas-editar-por-token`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, ...form }),
      })
      if (!res.ok) throw new Error()
      setGuardado(true)
      setTimeout(() => setGuardado(false), 2500)
    } catch {
      setError('No pudimos guardar los cambios — intenta de nuevo en un momento.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    // max-w-3xl solo hasta lg (2026-08-06, Jose: "deben ocupar el ancho
    // de la pantalla en PC") — en móvil sigue siendo la misma columna
    // angosta tipo perfil de siempre; en desktop se libera para que las
    // dos columnas de abajo (perfil editable / formulario) puedan usar
    // todo el ancho real de la pantalla, no quedar encogidas dentro de
    // un límite pensado para una sola columna.
    <div className="max-w-3xl lg:max-w-none mx-auto">
      {/* Sin h1 "Editar mi perfil" acá (2026-08-06, Jose: "quita el
          título editar debajo del navbar pues es redundante ya que está
          en el navbar") — el navbar ya dice "Editar mi perfil" (ver
          ArtistaEditarPerfilPage, prop titulo). La instrucción corta se
          queda, sí aporta algo que el navbar no dice. */}
      <div className="px-4 max-w-3xl mx-auto">
        {searchParams.get('bienvenida') === '1' && (
          <p className="text-sm text-center mb-4 py-2 rounded-lg bg-green-50 text-green-700 font-bold">✓ Tu correo quedó confirmado — ya puedes editar tu perfil</p>
        )}
        {mp === 'ok' && (
          <p className="text-sm text-center mb-4 py-2 rounded-lg bg-green-50 text-green-700 font-bold">✓ Mercado Pago conectado</p>
        )}
        {mp === 'error' && (
          <p className="text-sm text-center mb-4 py-2 rounded-lg bg-gray-50 text-gray-600 font-bold">No pudimos conectar Mercado Pago — intenta de nuevo.</p>
        )}
      </div>

      {/* Confirmación en línea (2026-08-19) — antes "guardado" reemplazaba
          TODA la página con una pantalla "¡Listo!"; con pestañas y dos
          botones "Guardar cambios" independientes (Mi perfil / Reservas y
          agenda) ya no tiene sentido tapar la navegación por guardar una
          sola pestaña. Cada botón ahora pasa a "✓ Guardado" un par de
          segundos (mismo criterio que HorarioSemanalSection). */}
      {SLOTS.map(({ key }) => (
        <input
          key={key}
          type="file"
          accept="image/*"
          ref={(el) => { fileInputs.current[key] = el }}
          style={{ display: 'none' }}
          onChange={(e) => subirFoto(key, e.target.files?.[0])}
        />
      ))}

      <EditarPerfilTabs
        tabs={[
          ...TABS_ARTISTA.slice(0, -1).map((t) =>
            t.key === 'proyectos' ? { ...t, badge: proyectosSinLeer } : t
          ),
          { key: 'gremio', label: 'Gremio Tattoo Artist Colombia', icon: ShieldCheck },
          ...(artista.es_curador ? [{ key: 'curaduria', label: 'Curaduría del gremio', icon: UserCheck }] : []),
          TABS_ARTISTA[TABS_ARTISTA.length - 1],
        ]}
        activeTab={activeTab}
        onChange={cambiarTab}
        cuentaHeader={{
          tipo: 'artista',
          nombre: form.nombre || artista.nombre || '',
          foto: form.foto_url || null,
          perfilPublicoPath: `/artista/${artista.id}`,
          mpConectado: !!artista.mp_conectado,
          gpsActivo: !!form.lat,
        }}
      >

      {artista.estado_revision === 'pendiente' && (
        <div className="mx-4 lg:mx-0 mb-5 max-w-3xl rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3.5 text-xs text-amber-900 leading-relaxed">
          <p className="font-black uppercase tracking-wider text-[10px] text-amber-700 mb-0.5">Perfil en revisión del gremio</p>
          <p>
            Tu perfil está en la cola de la <strong>Mesa de Curadores del Gremio INK</strong>. Aún no aparece en el buscador público; puedes seguir editando tus fotos y datos mientras recibe los <strong>2 votos de aprobación</strong>. Te avisaremos por WhatsApp y correo apenas quede publicado.
          </p>
        </div>
      )}

      {artista.estado_revision === 'rechazado' && (
        <div className="mx-4 lg:mx-0 mb-5 max-w-3xl rounded-2xl bg-red-50 border border-red-200 px-4 py-3.5 text-xs text-red-900 leading-relaxed">
          <p className="font-black uppercase tracking-wider text-[10px] text-red-700 mb-0.5">Solicitud no aprobada</p>
          <p>
            Motivo indicado por la Mesa del Gremio: <strong>{artista.motivo_rechazo || 'No cumple los requisitos mínimos'}</strong>. Puedes mejorar tus fotos o reforzar bases con los recursos gratuitos de Supply.
          </p>
        </div>
      )}

      {/* EDICIÓN IN SITU (2026-08-06, Jose: "esta previsualización...
          debería aparecer de primero en el hero, y no debería estar
          dentro de una card... yo podré cambiar mi nombre, mi
          especialidad, sobre mí, las redes sociales y el wpp... desde
          allí mismo") — ya no es una vista previa aparte metida en una
          card angosta: son literalmente las mismas clases/tamaños que
          ArtistaLandingPage.jsx (el perfil público real), con un botón
          "Editar" junto al nombre que convierte esos campos puntuales en
          inputs sobre el sitio. Todo lo demás (municipio, no tatúa,
          precio, disponibilidad, agenda) se sigue viendo acá para dar
          contexto, pero solo se cambia más abajo en el formulario — son
          datos que necesitan más cuidado (selects, validaciones), no un
          texto suelto. */}

      {/* Dos columnas en PC (2026-08-06, Jose: "la vista tipo perfil
          editable estará a la izquierda... los demás datos a llenar
          ocuparán el lado derecho") — en móvil sigue apilado igual que
          antes (las clases lg: no hacen nada por debajo de ese
          breakpoint), en desktop se parte en dos bloques lado a lado. */}
      <div className={activeTab === 'perfil' ? 'block' : 'hidden'}>
      {/* lg:max-w-2xl (2026-08-26, Jose: "que deje un espacio a la derecha
          para publicidad, como Facebook") — sin mx-auto a propósito, para
          que el espacio libre quede pegado a la derecha (no repartido a
          los dos lados). Solo en PC: en móvil el viewport ya es más
          angosto que 2xl, así que esto no cambia nada ahí. Ojo: solo esta
          pestaña — "Mis diseños" y "Reservas y agenda" se quedan a lo
          ancho del contenedor como estaban. */}
      <div className="lg:max-w-3xl px-4">
        {/* Barra superior de acciones de edición (secciones + editar nombre/estilo/bio) */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <BotonMenuSecciones className="bg-zinc-100 text-zinc-700 hover:bg-zinc-200" />

          <div className="relative flex-shrink-0">
            <button
              type="button"
              onClick={() => setEditandoHero((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-200 bg-white hover:border-zinc-400 text-xs font-bold text-zinc-700 transition-colors"
            >
              <Pencil size={11} />
              {editandoHero ? 'Listo' : 'Editar datos'}
            </button>

            {tooltipEditarVisible && (
              <div className="absolute z-20 top-full right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] bg-gray-900 rounded-xl p-4 shadow-xl text-left">
                <span className="absolute -top-1.5 right-3 w-3 h-3 bg-gray-900 rotate-45" />
                <p className="text-xs leading-relaxed text-gray-200">
                  Toca "Editar datos" para cambiar tu nombre, especialidad, bio y redes — o cualquier foto, para reemplazarla.
                </p>
                <button
                  onClick={cerrarTooltipEditar}
                  className="mt-2.5 text-xs font-bold text-white hover:opacity-80 transition-opacity"
                >
                  Entendido
                </button>
              </div>
            )}
          </div>
        </div>

        {/* HERO EDITORIAL BENTO WYSIWYG — mismo diseño que ArtistaLandingPage.jsx */}
        <div className="grid grid-cols-12 gap-3 sm:gap-5 items-stretch">
          {/* COLUMNA IZQUIERDA: AVATAR CIRCULAR + TARJETA DE INFO */}
          <div className="col-span-6 sm:col-span-5 flex flex-col gap-3 min-w-0">
            <div className="flex justify-center pt-1">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => form.foto_url && setAvatarOpen(true)}
                  aria-label={form.foto_url ? `Ver foto de ${form.nombre}` : undefined}
                  className={`w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 rounded-full border-4 border-white bg-gray-100 shadow-md ring-1 ring-gray-200/80 overflow-hidden block ${form.foto_url ? 'cursor-pointer active:scale-95 transition-transform' : 'cursor-default'}`}
                >
                  {form.foto_url ? (
                    <img src={form.foto_url} alt={form.nombre} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl font-black">
                      {form.nombre?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => elegirFoto('foto_url')}
                  aria-label="Subir foto de perfil"
                  className="absolute bottom-1 right-1 flex items-center justify-center w-8 h-8 rounded-full text-white shadow-md bg-zinc-800 hover:bg-black transition-colors"
                >
                  {subiendo === 'foto_url' ? <LoaderCircle size={13} className="animate-spin" /> : <Camera size={13} />}
                </button>
              </div>
            </div>

            <div className="flex-1 bg-zinc-50 border border-zinc-200/90 rounded-2xl p-2.5 sm:p-4 flex flex-col justify-between gap-2.5 min-w-0 overflow-hidden">
              <div className="min-w-0">
                {editandoHero ? (
                  <input
                    value={form.nombre}
                    onChange={set('nombre')}
                    placeholder="Tu nombre"
                    className="w-full text-[13px] sm:text-lg font-black leading-tight bg-white border border-zinc-300 rounded-lg px-2 py-1 focus:outline-none focus:border-zinc-600"
                  />
                ) : (
                  <h1 className="text-[13px] sm:text-lg md:text-xl font-black leading-tight text-zinc-900 truncate">
                    {form.nombre || 'Tu nombre'}
                  </h1>
                )}

                <div className="mt-2 flex flex-col gap-1.5 text-[11px] sm:text-xs font-medium text-zinc-600">
                  <span className="inline-flex items-start gap-1.5 min-w-0">
                    <MapPin size={12} className="flex-shrink-0 mt-0.5 text-zinc-400" />
                    <span className="leading-snug break-words">
                      {form.municipio ? `${form.municipio}${form.departamento ? ', ' + form.departamento : ''}` : 'Municipio (más abajo)'}
                    </span>
                  </span>

                  {editandoHero ? (
                    <span className="inline-flex items-center gap-1.5 min-w-0 w-full">
                      <Palette size={12} className="flex-shrink-0 text-zinc-400" />
                      <div className="w-full min-w-0">
                        <SelectLimpio
                          value={form.estilo}
                          onChange={(v) => setForm((f) => ({ ...f, estilo: v }))}
                          options={ESTILOS_TATUAJE_OPCIONES}
                          placeholder="Selecciona tu estilo..."
                          className="w-full min-w-0 bg-white border border-zinc-300 rounded px-2 py-1 text-[11px] sm:text-xs font-medium text-zinc-700"
                        />
                      </div>
                    </span>
                  ) : (
                    form.estilo && (
                      <span className="inline-flex items-start gap-1.5 min-w-0">
                        <Palette size={12} className="flex-shrink-0 mt-0.5 text-zinc-400" />
                        <span className="leading-snug break-words">{form.estilo}</span>
                      </span>
                    )
                  )}
                </div>
              </div>

              {(artista.nivel_experiencia === 'aprendiz' || artista.bioseguridad_verificada) && (
                <div className="flex flex-wrap gap-1 pt-2 border-t border-zinc-200/80">
                  {artista.nivel_experiencia === 'aprendiz' && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[9.5px] font-bold">
                      Aprendiz
                    </span>
                  )}
                  {artista.bioseguridad_verificada && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[9.5px] font-bold">
                      Bioseguridad ✓
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* COLUMNA DERECHA: PORTADA VERTICAL A ALTURA COMPLETA */}
          <div className="col-span-6 sm:col-span-7 relative min-h-[250px] sm:min-h-[320px] rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200/90 shadow-xs">
            {form.foto_url_2 ? (
              <img src={form.foto_url_2} alt="" className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-zinc-400 text-xs font-semibold">
                Portada
              </div>
            )}
            <button
              type="button"
              onClick={() => elegirFoto('foto_url_2')}
              className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 bg-black/65 text-white text-[11px] font-bold px-3 py-1.5 rounded-full backdrop-blur-sm hover:bg-black/85 transition-colors"
            >
              {subiendo === 'foto_url_2' ? <LoaderCircle size={12} className="animate-spin" /> : <Camera size={12} />}
              Portada
            </button>
          </div>
        </div>

        <div>

        <div className="mt-6 space-y-2">
          {(form.bio || editandoHero) && (
            <div className="relative max-w-xl">
              {form.precio_nivel && (
                <span className="absolute -top-3.5 right-4 z-10 px-2 py-0.5 rounded-full bg-white border border-gray-300 shadow-sm text-[10px] font-black tracking-widest text-gray-700">
                  {'$'.repeat(Number(form.precio_nivel))}
                </span>
              )}
              <div className="bg-gray-100 border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3.5">
                {editandoHero ? (
                  <textarea
                    rows={3}
                    value={form.bio}
                    onChange={set('bio')}
                    placeholder="Cuenta algo sobre ti..."
                    className="w-full bg-transparent text-gray-700 text-sm leading-relaxed focus:outline-none resize-none"
                  />
                ) : (
                  <p className="text-gray-700 text-sm leading-relaxed">{form.bio}</p>
                )}
              </div>
              <span className="absolute -top-3 left-4 px-2.5 py-1 rounded-full bg-white border border-gray-300 shadow-sm text-[10px] font-black uppercase tracking-widest text-gray-500">
                Sobre mí
              </span>
              {form.disponibilidad && (
                <span
                  className="absolute -top-4 right-4 px-2 py-1 rounded-full whitespace-nowrap text-[8.5px] font-bold uppercase tracking-wide text-white shadow-md"
                  style={{ backgroundColor: DISPONIBILIDAD_COLOR[form.disponibilidad] || ACCENT }}
                >
                  {DISPONIBILIDAD_TEXTO[form.disponibilidad] || form.disponibilidad}
                </span>
              )}
            </div>
          )}

          {/* Mercado Pago (2026-09-23, Jose: "sácalo del botón mis diseños
              en venta... como ya pasa en los demás módulos") — antes vivía
              escondido dentro de la pestaña "Mis diseños", como si fuera
              algo propio de vender diseños; en realidad es la conexión de
              TODA la cuenta (también cobra Agenda en línea), así que ahora
              es su propia sección acá, visible sin tener que entrar a
              ninguna otra pestaña — mismo criterio visual que usan
              Store/Suple/Supply (label + insignia conectado / botón azul
              de conectar). */}
          <div className="relative max-w-xl">
            <div className="bg-gray-100 border border-gray-200 rounded-2xl px-4 py-3.5">
              <div className="flex items-center justify-between gap-3 mb-1.5">
                <label className={labelClass + ' mb-0'}>Mercado Pago</label>
                {artista.mp_conectado && (
                  <a
                    href={`${PANEL_URL}/api/artistas-mp-conectar?token=${encodeURIComponent(token)}`}
                    className="text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    Reconectar
                  </a>
                )}
              </div>
              {artista.mp_conectado ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border" style={{ borderColor: MP_BLUE }}>
                  <img src={MP_LOGO_URL} alt="Mercado Pago" className="h-4" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                  <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: MP_BLUE }}>Conectado</span>
                </span>
              ) : (
                <a
                  href={`${PANEL_URL}/api/artistas-mp-conectar?token=${encodeURIComponent(token)}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-white text-[11px] font-black shadow-md hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: MP_BLUE }}
                >
                  Conecta Mercado Pago <ExternalLink size={12} />
                </a>
              )}
              {!artista.mp_conectado && (
                <p className="text-gray-400 text-[10px] mt-1.5">Sin esto conectado, nadie puede pagarte por tus diseños ni por Agenda en línea — la plata te llega directo a tu cuenta, sin pasar por INKognito.</p>
              )}
              <p className="text-zinc-500 text-[10px] mt-1.5 leading-relaxed">
                <strong>Transparencia de pasarela:</strong> Mercado Pago descuenta automáticamente su comisión estándar de procesamiento (~3.29% + $800 COP + IVA según método de pago). Tenlo en cuenta al definir tus precios o abonos.
              </p>
            </div>
          </div>

          {/* Portafolio de 3 trabajos — arriba de la tarjeta de reserva,
              igual que en el perfil público (ArtistaLandingPage.jsx). */}
          <div className="pt-1">
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2 w-full">
              {SLOTS.slice(2).map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => elegirFoto(key)}
                  className="relative aspect-[4/5] rounded-xl bg-gray-100 border border-gray-200/80 overflow-hidden group cursor-pointer"
                >
                  {form[key] ? (
                    <img src={form[key]} alt={label} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-gray-400 group-hover:text-gray-600 transition-colors">
                      {subiendo === key ? <LoaderCircle size={16} className="animate-spin" /> : <Camera size={16} />}
                      <span className="text-[9px] font-bold uppercase tracking-wide">{label}</span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Agenda en línea — SIEMPRE visible en la vista previa, aunque
              el artista no haya llenado nada aún (2026-08-06, Jose: "el
              texto de cómo se vería completo debe estar presente"). Los
              precios muestran "$X" de ejemplo hasta que se llenan — así
              entiende de una vez cómo se ve completa la card, sin tener
              que adivinar ni llenar los campos primero. Misma estructura
              de dos capas y mismo padding (pt-2.5/px-4/pb-7) que el
              perfil público real — versión anterior comprimida hacía que
              el botón "Agendar" se viera a punto de salirse de la card. */}
          {/* Sin max-w-xl acá (2026-08-06, Jose: "no estás cogiendo todo
              el ancho de la pantalla en el hero") — a diferencia del
              perfil público (donde la card angosta es una elección de
              diseño), en edición esta card es la pieza que más queremos
              que el artista note, así que ocupa todo el ancho de la
              columna, igual que la portada. */}
          <div className="relative -mx-3 sm:mx-0">
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-950 border border-white/15 shadow-2xl shadow-zinc-950/40 text-white">
              {/* Brillo diagonal sutil estilo tarjeta metálica Black Card */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-30"
                style={{
                  background:
                    'linear-gradient(125deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 34%, transparent 55%, rgba(255,255,255,0.08) 100%)',
                }}
              />

              {/* Cabecera tipo tarjeta bancaria: Chip EMV + título + Mercado Pago / Conectar */}
              <div className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 bg-black/45 border-b border-white/10">
                <div className="flex items-center gap-2.5 min-w-0">
                  <svg
                    width="28"
                    height="20"
                    viewBox="0 0 28 20"
                    fill="none"
                    aria-hidden="true"
                    className="flex-shrink-0 rounded-[4px] shadow-xs"
                  >
                    <rect width="28" height="20" rx="3.5" fill="url(#emvGoldEdit)" />
                    <path d="M0 7h9M0 13h9M19 7h9M19 13h9M9 0v20M19 0v20" stroke="#78602B" strokeWidth="0.9" strokeOpacity="0.65" />
                    <rect x="9.5" y="6.5" width="9" height="7" rx="1.2" stroke="#78602B" strokeWidth="0.9" strokeOpacity="0.65" />
                    <defs>
                      <linearGradient id="emvGoldEdit" x1="0" y1="0" x2="28" y2="20" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#E6D29C" />
                        <stop offset="0.5" stopColor="#C9A84C" />
                        <stop offset="1" stopColor="#A68532" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="min-w-0">
                    <p className="text-[11px] font-black tracking-[0.18em] text-white leading-none">
                      {form.acepta_consulta_previa && (!form.acepta_reserva_directa || previewTab === 'consulta') ? 'Consulta de autor' : 'Agenda en línea'}
                    </p>
                    <p className="text-[9.5px] font-semibold mt-1 flex items-center gap-1.5 text-zinc-300">
                      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                        form.acepta_consulta_previa && (!form.acepta_reserva_directa || previewTab === 'consulta')
                          ? 'bg-amber-300'
                          : (horarioInicial || []).some((h) => h.activo) ? 'bg-emerald-400' : 'bg-zinc-400'
                      }`} />
                      <span className="truncate">
                        {form.acepta_consulta_previa && (!form.acepta_reserva_directa || previewTab === 'consulta')
                          ? 'Primero conversamos, sin pago inicial'
                          : (horarioInicial || []).some((h) => h.activo) ? 'Elige día y hora en vivo' : 'Fecha a coordinar tras abono'}
                      </span>
                    </p>
                  </div>
                </div>

                {artista.mp_conectado ? (
                  <span className="flex-shrink-0 flex items-center px-2.5 py-1 rounded-full bg-white shadow-xs">
                    <img
                      src={MP_LOGO_URL}
                      alt="Mercado Pago"
                      className="h-4"
                      onError={(e) => { e.currentTarget.style.display = 'none' }}
                    />
                  </span>
                ) : (
                  <a
                    href={`${PANEL_URL}/api/artistas-mp-conectar?token=${encodeURIComponent(token)}`}
                    className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-full text-white text-[9px] font-black uppercase tracking-widest hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: MP_BLUE }}
                  >
                    Conectar <ExternalLink size={10} />
                  </a>
                )}
              </div>

              {form.acepta_reserva_directa && form.acepta_consulta_previa && (
                <div className="relative z-10 px-4 pt-3">
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/45 border border-white/10">
                    <button
                      type="button"
                      onClick={() => setPreviewTab('agendar')}
                      className={`py-1.5 px-2.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                        previewTab === 'agendar' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      Agendar sesión
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewTab('consulta')}
                      className={`py-1.5 px-2.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                        previewTab === 'consulta' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      Contar mi idea
                    </button>
                  </div>
                </div>
              )}

              {/* Cuerpo de precios, botón y pie de titular */}
              <div className="relative z-10 px-4 pt-4 pb-3.5">
                {form.acepta_consulta_previa && (!form.acepta_reserva_directa || previewTab === 'consulta') ? (
                  <>
                    <div className="space-y-2.5">
                      <p className="text-xs text-zinc-200 leading-relaxed">
                        Cuéntale tu historia, referencias y zona del cuerpo en un chat privado. {form.nombre || artista.nombre || 'El artista'} te escucha primero y juntos deciden el siguiente paso.
                      </p>
                      <div className="flex items-center justify-between gap-3 pt-1">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-300">
                            Sesión de valoración
                          </p>
                          <p className="text-[10px] text-zinc-400 leading-tight mt-0.5">
                            {form.valoracion_tipo === 'paga' && form.valoracion_precio
                              ? (form.valoracion_descontable ? 'Se descuenta del tatuaje si avanzan' : 'Opcional si el artista la propone')
                              : 'Si el artista la propone para revisar tu pieza'}
                          </p>
                        </div>
                        <p className="text-sm font-black text-white whitespace-nowrap [font-variant-numeric:tabular-nums]">
                          {form.valoracion_tipo === 'paga' && form.valoracion_precio
                            ? `$${Number(form.valoracion_precio).toLocaleString('es-CO')}`
                            : 'Gratuita'}
                        </p>
                      </div>
                    </div>
                    <span className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-zinc-950 font-black text-[11px] shadow-sm">
                      <MessageSquareText size={14} />
                      Contar mi idea
                    </span>
                  </>
                ) : (
                  <>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                          Valor base por sesión
                        </p>
                        <p className="text-base font-black text-white whitespace-nowrap [font-variant-numeric:tabular-nums]">
                          {form.precio_sesion_texto ? `$${Number(form.precio_sesion_texto).toLocaleString('es-CO')}` : '$X'}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-300">
                            Anticipo de reserva
                          </p>
                          <p className="text-[10px] text-zinc-400 leading-tight mt-0.5">
                            Se descuenta del valor total en el estudio
                          </p>
                        </div>
                        <p className="text-lg font-black text-white whitespace-nowrap [font-variant-numeric:tabular-nums]">
                          {form.precio_agendar ? `$${Number(form.precio_agendar).toLocaleString('es-CO')}` : '$X'}
                        </p>
                      </div>
                    </div>

                    <span className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-zinc-950 font-black text-[11px] shadow-sm">
                      <CalendarCheck size={14} />
                      Agendar sesión
                    </span>
                  </>
                )}

                <div className="mt-3.5 pt-2.5 border-t border-white/10 flex items-center justify-between gap-3">
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-zinc-400 truncate">
                    {form.nombre || artista.nombre || 'Tu nombre'}{form.municipio ? ` · ${form.municipio}` : ''}
                  </p>
                  <span className="text-[10px] font-semibold text-zinc-400 whitespace-nowrap flex-shrink-0">
                    Vista previa
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {form.no_tatua && !editandoHero && (
        <div className="max-w-3xl mx-auto px-4 mt-4">
          <p className="text-gray-400 text-[11px] mb-1">No tatúa</p>
          <p className="text-gray-700 text-sm leading-relaxed">{form.no_tatua}</p>
        </div>
      )}

      {/* Redes sociales + WhatsApp — al final, igual que en el perfil
          público real (2026-08-06). Editables in situ junto con
          nombre/estilo/bio, MISMO interruptor (editandoHero) que el de
          arriba junto al nombre — pero como quedan lejos de ahí, Jose no
          se dio cuenta de que estaban conectados ("así como están ahora
          no me da para editarlos"). Se repite acá un "Editar"/"Listo"
          propio, visible justo donde está la acción. */}
      <div className="mt-5 max-w-3xl mx-auto lg:mx-0">
        <div className="px-4 flex justify-end mb-1.5">
          <button
            type="button"
            onClick={() => setEditandoHero((v) => !v)}
            className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-gray-700 transition-colors"
          >
            <Pencil size={10} />
            {editandoHero ? 'Listo' : 'Editar'}
          </button>
        </div>
        {editandoHero ? (
          <>
            <div className="grid grid-cols-2 border-t border-gray-200">
              <div className="border-r border-gray-200 p-3">
                <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1 mb-1"><FaFacebook size={10} /> Facebook</label>
                <input value={form.facebook} onChange={set('facebook')} placeholder="https://facebook.com/..." className="w-full text-xs bg-transparent border-b border-gray-300 focus:outline-none" />
              </div>
              <div className="p-3">
                <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1 mb-1"><FaInstagram size={10} /> Instagram</label>
                <input value={form.instagram} onChange={set('instagram')} placeholder="https://instagram.com/..." className="w-full text-xs bg-transparent border-b border-gray-300 focus:outline-none" />
              </div>
            </div>
            <div className="border-t border-b border-gray-200 p-3">
              <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1 mb-1"><FaWhatsapp size={10} /> WhatsApp *</label>
              <input required value={form.whatsapp} onChange={set('whatsapp')} placeholder="573..." className="w-full text-xs bg-transparent border-b border-gray-300 focus:outline-none" />
            </div>
          </>
        ) : (
          // Iconos circulares en una sola fila pegados a la izquierda
          // (2026-09-13, Jose: "deberán verse como se ve las redes de
          // estudios") — mismo patrón exacto que EstudioLandingPage.jsx,
          // reemplaza la grilla de 2 columnas con texto + la barra verde
          // de WhatsApp a todo el ancho que traía antes. Colores de marca
          // (2026-09-13, Jose: "dale sus colores característicos a los
          // demás como se lo diste a WhatsApp") — azul de Facebook,
          // degradado de Instagram, en vez del gris BTN parejo.
          <div className="flex items-center gap-3 px-4 py-3 border-t border-b border-gray-200">
            {form.whatsapp && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-white text-xs font-bold" style={{ backgroundColor: '#25D366' }}>
                <FaWhatsapp size={13} /> WhatsApp
              </span>
            )}
            <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-white ${form.facebook ? '' : 'opacity-30'}`} style={{ backgroundColor: '#1877F2' }}>
              <FaFacebook size={14} />
            </span>
            <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-white bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 ${form.instagram ? '' : 'opacity-30'}`}>
              <FaInstagram size={14} />
            </span>
          </div>
        )}
      </div>

      {/* Botón compacto para guardar ediciones in situ del perfil + acceso
          directo a Comunidad INK (las cards de Ubicación y Parámetros ahora
          viven dentro del menú ☰ de la portada para dejar esta zona libre). */}
      <div className="px-4 lg:px-0 mt-5 max-w-3xl mx-auto lg:mx-0 space-y-3">
        {editandoHero && (
          <form onSubmit={guardar}>
            {error && <p className="text-sm mb-2" style={{ color: ACCENT }}>{error}</p>}
            <button
              type="submit"
              disabled={guardando}
              className="w-full py-3 text-white font-black rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-xs"
              style={{ backgroundColor: BTN }}
            >
              {guardando ? 'Guardando...' : guardado ? '✓ Guardado' : 'Guardar cambios del perfil'}
            </button>
          </form>
        )}

        <div className="grid sm:grid-cols-2 gap-2.5">
          <Link
            to="/tattoo-artist-colombia/novedades?como=artista"
            className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100/80 px-4 py-3.5 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-stone-800 text-white flex items-center justify-center flex-shrink-0">
                <Flame size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-gray-900 leading-tight">Participa en Comunidad INK</p>
                <p className="text-[11px] text-gray-500 mt-0.5 truncate">Comparte novedades, da like y comenta</p>
              </div>
            </div>
            <ChevronRight size={16} className="text-gray-400 flex-shrink-0" />
          </Link>

          <Link
            to={`/tattoo-artist-colombia/actividad/artista/${artista.id}?nombre=${encodeURIComponent(form.nombre || artista.nombre || '')}`}
            className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 px-4 py-3.5 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-gray-100 text-stone-700 border border-gray-200 flex items-center justify-center flex-shrink-0">
                <MessageSquareText size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-gray-900 leading-tight">Mis publicaciones</p>
                <p className="text-[11px] text-gray-500 mt-0.5 truncate">Lo que has compartido en Comunidad</p>
              </div>
            </div>
            <ChevronRight size={16} className="text-gray-400 flex-shrink-0" />
          </Link>
        </div>
      </div>
      </div>
      </div>

      {/* Pestaña "Ubicación y negocio" — movida desde el fondo de "Mi perfil"
          al menú ☰ de la portada para mantener el perfil limpio y ligero. */}
      <div className={activeTab === 'ubicacion' ? 'block' : 'hidden'}>
      <div className="px-4 lg:px-0 lg:max-w-3xl">
        <div className="lg:hidden pt-3 mb-3 flex items-center gap-2.5">
          <BotonMenuSecciones className="bg-gray-100 text-gray-700 hover:bg-gray-200" />
          <p className="text-xs font-bold text-gray-800">Ubicación y negocio</p>
        </div>
        <form onSubmit={guardar} className="space-y-4">
          <div className={`${cardClass} space-y-4`}>
            <h2 className={cardTitleClass}>Ubicación y negocio</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Departamento *</label>
                <ComboboxBuscable value={form.departamento} onChange={setDepartamento} options={DEPARTAMENTOS} placeholder="Escribe para buscar..." inputClassName={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Municipio *</label>
                <ComboboxBuscable value={form.municipio} onChange={setMunicipio} options={municipiosDisponibles} disabled={!form.departamento} placeholder="Escribe para buscar..." inputClassName={inputClass} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className={labelClass}>Posicionamiento por cercanía</label>
                {form.lat && <span className="text-[10px] font-bold text-green-600">🟢 Activado</span>}
              </div>
              <button
                type="button"
                onClick={usarMiUbicacion}
                disabled={ubicando}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-bold transition-all duration-200 disabled:opacity-60 bg-white"
                style={form.lat ? { borderColor: '#16a34a', color: '#16a34a' } : { borderColor: '#4B5563', color: '#4B5563' }}
              >
                {ubicando ? <LoaderCircle size={14} className="animate-spin" /> : form.lat ? <Check size={14} /> : <Navigation size={14} />}
                {ubicando ? 'Ubicando...' : form.lat ? 'Actualizar ubicación' : 'Activar mi ubicación'}
              </button>
              <p className="text-gray-400 text-[10px] mt-1.5 text-center">Actívala estando físicamente en el punto exacto que quieres mostrar — prioriza tu perfil en búsquedas locales.</p>
            </div>

            <div>
              <label className={labelClass}>Enlace a Google Maps</label>
              <input className={inputClass} value={form.google_maps_url} onChange={set('google_maps_url')} placeholder="https://maps.app.goo.gl/..." />
              <p className="text-gray-400 text-[10px] mt-1">Redirige al cliente a la ficha oficial de tu estudio.</p>
            </div>
          </div>

          {error && <p className="text-sm" style={{ color: ACCENT }}>{error}</p>}
          <button
            type="submit"
            disabled={guardando}
            className="w-full py-3.5 text-white font-black rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-sm"
            style={{ backgroundColor: BTN }}
          >
            {guardando ? 'Guardando...' : guardado ? '✓ Guardado' : 'Guardar cambios'}
          </button>
        </form>
      </div>
      </div>

      {/* Pestaña "Parámetros de servicio" — movida desde el fondo de "Mi perfil"
          al menú ☰ de la portada. */}
      <div className={activeTab === 'parametros' ? 'block' : 'hidden'}>
      <div className="px-4 lg:px-0 lg:max-w-3xl">
        <div className="lg:hidden pt-3 mb-3 flex items-center gap-2.5">
          <BotonMenuSecciones className="bg-gray-100 text-gray-700 hover:bg-gray-200" />
          <p className="text-xs font-bold text-gray-800">Parámetros de servicio</p>
        </div>
        <form onSubmit={guardar} className="space-y-4">
          <div className={`${cardClass} space-y-4`}>
            <h2 className={cardTitleClass}>Parámetros de servicio</h2>
            <div>
              <label className={labelClass}>Restricciones de servicio</label>
              <input className={inputClass} value={form.no_tatua} onChange={set('no_tatua')} placeholder="Zonas o tipos de trabajo no realizados." />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Rango tarifario</label>
                <ComboboxBuscable
                  value={form.precio_nivel}
                  onChange={(v) => setForm((f) => ({ ...f, precio_nivel: v }))}
                  options={['', 1, 2, 3, 4]}
                  labelFor={(v) => (v === '' ? 'Sin elegir' : PRECIO_LABELS[v])}
                  placeholder="Sin elegir"
                  inputClassName={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Estado de agenda</label>
                <ComboboxBuscable
                  value={form.disponibilidad}
                  onChange={(v) => setForm((f) => ({ ...f, disponibilidad: v }))}
                  options={OPCIONES_DISPONIBILIDAD}
                  placeholder="Elige..."
                  inputClassName={inputClass}
                />
              </div>
            </div>
          </div>

          <div className={`${cardClass} space-y-4`}>
            <h2 className={cardTitleClass}>Modalidades de atención</h2>
            <p className="text-xs text-gray-500 -mt-2 leading-relaxed">
              Elige cómo prefieres recibir clientes en tu perfil público. Puedes activar ambas opciones a la vez.
            </p>

            <label className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-white border border-gray-200 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-gray-900">Reserva directa en línea</p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  El cliente paga el anticipo directamente y aparta fecha en tu agenda.
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.acepta_reserva_directa}
                onChange={(e) => setForm((f) => ({ ...f, acepta_reserva_directa: e.target.checked }))}
                className="w-4 h-4 mt-0.5 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
              />
            </label>

            <label className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-white border border-gray-200 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-gray-900">Consulta previa («Contar mi idea»)</p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  El cliente te cuenta primero su historia en un chat privado dentro de INKognito antes de pagar cualquier valor.
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.acepta_consulta_previa}
                onChange={(e) => setForm((f) => ({ ...f, acepta_consulta_previa: e.target.checked }))}
                className="w-4 h-4 mt-0.5 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
              />
            </label>

            {form.acepta_consulta_previa && (
              <div className="p-3.5 rounded-xl bg-white border border-gray-200 space-y-3">
                <p className="text-xs font-bold text-gray-900">Sesión de valoración (opcional)</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, valoracion_tipo: 'gratuita', valoracion_precio: '' }))}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      form.valoracion_tipo === 'gratuita'
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'
                    }`}
                  >
                    Gratuita
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, valoracion_tipo: 'paga' }))}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      form.valoracion_tipo === 'paga'
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'
                    }`}
                  >
                    Con valor
                  </button>
                </div>

                {form.valoracion_tipo === 'paga' && (
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className={labelClass}>Valor de la sesión de valoración (COP)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-bold pointer-events-none">$</span>
                        <input
                          type="number"
                          min="0"
                          value={form.valoracion_precio}
                          onChange={(e) => setForm((f) => ({ ...f, valoracion_precio: e.target.value }))}
                          placeholder="Ej: 40000"
                          className={inputClass.replace('px-4', 'pl-7 pr-4')}
                        />
                      </div>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.valoracion_descontable}
                        onChange={(e) => setForm((f) => ({ ...f, valoracion_descontable: e.target.checked }))}
                        className="w-4 h-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
                      />
                      <span className="text-xs text-gray-700">
                        Se descuenta del valor total del tatuaje si deciden avanzar
                      </span>
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>

          {error && <p className="text-sm" style={{ color: ACCENT }}>{error}</p>}
          <button
            type="submit"
            disabled={guardando}
            className="w-full py-3.5 text-white font-black rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-sm"
            style={{ backgroundColor: BTN }}
          >
            {guardando ? 'Guardando...' : guardado ? '✓ Guardado' : 'Guardar cambios'}
          </button>
        </form>
      </div>
      </div>

      {/* Pestaña "Mis diseños" (2026-08-19) — antes vivía al lado del
          hero en una grilla de 2 columnas; ahora es su propia pestaña,
          sin compartir ancho con nada. */}
      <div className={activeTab === 'disenos' ? 'block' : 'hidden'}>
      {/* lg:max-w-3xl (2026-08-26) — mismo espacio para publicidad que en
          "Mi perfil" (ver comentario ahí). Solo PC, sin mx-auto: se pega
          a la izquierda, el hueco queda a la derecha. */}
      <div className="px-4 lg:px-0 lg:max-w-3xl">

      {/* Esta pestaña no tiene portada donde incrustar el botón (ver "Mi
          perfil" más arriba) — mismo botón suelto, para no perder la
          forma de volver a cambiar de sección en móvil. */}
      <div className="lg:hidden pt-3 mb-3 flex items-center gap-2.5">
        <BotonMenuSecciones className="bg-gray-100 text-gray-700 hover:bg-gray-200" />
        <p className="text-xs font-bold text-gray-800">Mis diseños</p>
      </div>

      <MisDisenosSection token={token} cloud_name={cloud_name} upload_preset={upload_preset} />

      </div>
      </div>

      {/* Pestaña "Reservas y agenda" (2026-08-19) — antes era "el resto
          del formulario" a todo el ancho; ahora agrupa también el
          horario semanal, bloqueos y próximas citas que estaban debajo,
          todo en un solo lugar. */}
      <div className={activeTab === 'agenda' ? 'block' : 'hidden'}>
      {/* lg:max-w-3xl envolviendo el form Y la grilla de horario/bloqueos/
          citas de más abajo — mismo espacio para publicidad que en "Mi
          perfil"/"Mis diseños". Solo PC, sin mx-auto. */}
      <div className="lg:max-w-3xl">
      <div className="px-4 lg:px-0">
      {/* Mismo botón suelto que "Mis diseños" — esta pestaña tampoco
          tiene portada. */}
      <div className="lg:hidden pt-3 mb-3 flex items-center gap-2.5">
        <BotonMenuSecciones className="bg-gray-100 text-gray-700 hover:bg-gray-200" />
        <p className="text-xs font-bold text-gray-800">Reservas y agenda</p>
      </div>
      <form onSubmit={guardar} className="space-y-4">
        {/* Reservas con anticipo (fase 2, 2026-08-06) — un solo campo
            obligatorio para activar el botón "Reservar" en el perfil: el
            monto real que se cobra por Mercado Pago. No es un anticipo
            parcial de un total mayor, es el monto completo de la reserva.
            El valor de sesión de abajo es puramente informativo, nunca se
            cobra — muchos artistas no quieren publicar el precio real del
            tatuaje, pero sí dar contexto antes de que alguien pague.
            precio_sesion_texto pasó de textarea a número (2026-08-06, Jose:
            "ahí no tienen por qué escribir una frase, es el valor de la
            sesión, así que debe ser números") — se muestra junto a "Para
            agendar" en una grilla simétrica en el perfil, dos precios
            reales se ven mejor que un precio al lado de una oración. */}
        {/* Tarjeta "Parámetros de reserva y pagos" (2026-09-13, Jose: pasar
            a estructura de tarjetas, igual que Mi horario/Mi agenda más
            abajo, con copy corto y directo en vez de la explicación de
            beneficio de la versión anterior). */}
        <div className="mb-6 -mx-4 md:mx-0 bg-gray-50 border-y md:border border-gray-200 md:rounded-2xl px-4 py-5">
          <p className={labelClass}><Banknote size={12} className="inline -mt-0.5 mr-1" />Depósito de reserva</p>
          <p className="text-gray-500 text-[11px] leading-relaxed mb-4">
            Pago inicial para confirmar una cita en línea — se descuenta del valor total de la sesión.
          </p>
          <div>
            <label className={labelClass}>Monto del anticipo</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-bold pointer-events-none">$</span>
              <input
                type="number" min="0" className={inputClass.replace('px-4', 'pl-7 pr-4')} value={form.precio_agendar}
                onChange={(e) => setForm((f) => ({ ...f, precio_agendar: e.target.value }))}
                placeholder="Ej: 50000"
              />
            </div>
            <p className="text-gray-400 text-[11px] mt-1">Se cobra por Mercado Pago al confirmar la cita, y se descuenta del valor total de la sesión.</p>
          </div>
          <div className="mt-3">
            <label className={labelClass}>Valor base por sesión (opcional)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-bold pointer-events-none">$</span>
              <input
                type="number" min="0" className={inputClass.replace('px-4', 'pl-7 pr-4')} value={form.precio_sesion_texto}
                onChange={(e) => setForm((f) => ({ ...f, precio_sesion_texto: e.target.value }))}
                placeholder="Ej: 150000"
              />
            </div>
            <p className="text-gray-400 text-[11px] mt-1">Precio de referencia que ve el cliente en tu perfil — nunca se cobra.</p>
          </div>
          <div className="mt-3">
            <label className={labelClass}>Anticipación mínima</label>
            <ComboboxBuscable
              value={form.anticipacion_min_dias}
              onChange={(v) => setForm((f) => ({ ...f, anticipacion_min_dias: v }))}
              options={ANTICIPACION_OPCIONES}
              labelFor={(v) => ANTICIPACION_LABELS[v] ?? `${v} días`}
              placeholder="Elige..."
              inputClassName={inputClass}
            />
            <p className="text-gray-400 text-[11px] mt-1">Días mínimos de anticipación para agendar una cita.</p>
          </div>

          {error && <p className="text-sm mt-3" style={{ color: ACCENT }}>{error}</p>}

          <button
            type="submit"
            disabled={guardando}
            className="w-full mt-4 py-3.5 text-white font-black rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-sm"
            style={{ backgroundColor: BTN }}
          >
            {guardando ? 'Guardando...' : guardado ? '✓ Guardado' : 'Guardar cambios'}
          </button>
        </div>
      </form>
      </div>

      {/* Dos columnas en PC (2026-08-19, Jose: "ocupan mucho a lo largo,
          dividamos el espacio como hicimos arriba") — mismo patrón que el
          split de perfil editable / diseños más arriba (lg:grid-cols-2).
          En móvil sigue apilado igual que antes. */}
      <div className="px-4 lg:px-0 mt-6 lg:grid lg:grid-cols-2 lg:gap-4 lg:items-start">
        <div>
          <HorarioSemanalSection token={token} horarioInicial={horarioInicial} />
        </div>
        <div>
          <ProximasCitasSection reservasIniciales={reservasInicial} />
          <CalendarioBloqueosSection token={token} />
        </div>
      </div>
      </div>
      </div>

      {/* Pestaña Proyectos y consultas (consulta previa y chat de autor) */}
      <div className={activeTab === 'proyectos' ? 'block' : 'hidden'}>
        <div className="px-4 lg:px-0 w-full max-w-4xl">
          <div className="lg:hidden pt-3 mb-3 flex items-center gap-2.5">
            <BotonMenuSecciones className="bg-gray-100 text-gray-700 hover:bg-gray-200" />
            <p className="text-xs font-bold text-gray-800">Proyectos y consultas</p>
          </div>
          <ProyectosConsultasSection
            token={token}
            artista={{ ...artista, ...form }}
            cloudName={cloud_name}
            uploadPreset={upload_preset}
            onUnreadChange={setProyectosSinLeer}
          />
        </div>
      </div>

      {/* Pestaña Tarjeta de sellos (fidelización QR) */}
      <div className={activeTab === 'sellos' ? 'block' : 'hidden'}>
        <div className="px-4 lg:px-0 max-w-3xl mx-auto lg:mx-0">
          <div className="lg:hidden pt-3 mb-3 flex items-center gap-2.5">
            <BotonMenuSecciones className="bg-gray-100 text-gray-700 hover:bg-gray-200" />
            <p className="text-xs font-bold text-gray-800">Tarjeta de sellos</p>
          </div>
          <FidelidadSellosSection token={token} />
        </div>
      </div>

      {/* Pestaña Consentimientos digitales (marca blanca) y Cuidados post-tatuaje */}
      <div className={activeTab === 'consentimientos' ? 'block' : 'hidden'}>
        <div className="px-4 lg:px-0 max-w-3xl mx-auto lg:mx-0">
          <div className="lg:hidden pt-3 mb-3 flex items-center gap-2.5">
            <BotonMenuSecciones className="bg-gray-100 text-gray-700 hover:bg-gray-200" />
            <p className="text-xs font-bold text-gray-800">Consentimientos y cuidados</p>
          </div>
          <ConsentimientosSection token={token} tipo="artista" autorId={artista.id}>
            <CuidadosPostTatuajeCard token={token} tipo="artista" autorId={artista.id} />
          </ConsentimientosSection>
        </div>
      </div>

      {/* Pestaña Recursos PDF gratuitos para Supply */}
      <div className={activeTab === 'recursos' ? 'block' : 'hidden'}>
        <div className="px-4 lg:px-0 max-w-3xl mx-auto lg:mx-0">
          <div className="lg:hidden pt-3 mb-3 flex items-center gap-2.5">
            <BotonMenuSecciones className="bg-gray-100 text-gray-700 hover:bg-gray-200" />
            <p className="text-xs font-bold text-gray-800">Recursos PDF</p>
          </div>
          <MisRecursosPdfSection token={token} cloud_name={cloud_name} upload_preset={upload_preset} />
        </div>
      </div>

      {/* Pestaña Mi estatus INK (respaldo, avales y ascenso a profesional) — ancho completo */}
      <div className={activeTab === 'gremio' ? 'block' : 'hidden'}>
        <div className="px-4 lg:px-0 w-full">
          <div className="lg:hidden pt-3 mb-3 flex items-center gap-2.5">
            <BotonMenuSecciones className="bg-gray-100 text-gray-700 hover:bg-gray-200" />
            <p className="text-xs font-bold text-gray-800">Gremio Tattoo Artist Colombia</p>
          </div>
          <GremioAvalesSection token={token} />
        </div>
      </div>

      {/* Pestaña Curaduría del Gremio (solo visible para Curadores habilitados) — ancho completo */}
      {artista.es_curador && (
        <div className={activeTab === 'curaduria' ? 'block' : 'hidden'}>
          <div className="px-4 lg:px-0 w-full">
            <div className="lg:hidden pt-3 mb-3 flex items-center gap-2.5">
              <BotonMenuSecciones className="bg-gray-100 text-gray-700 hover:bg-gray-200" />
              <p className="text-xs font-bold text-gray-800">Curaduría del gremio</p>
            </div>
            <CuraduriaGremioSection token={token} />
          </div>
        </div>
      )}

      </EditarPerfilTabs>
      <AvatarLightbox src={avatarOpen ? form.foto_url : null} alt={form.nombre} onClose={() => setAvatarOpen(false)} />
    </div>
  )
}

export default function ArtistaEditarPerfilPage() {
  const { token, artista, error, cloud_name, upload_preset, horario, reservas } = useLoaderData()
  const navigate = useNavigate()

  // Evita el parpadeo de "pide tu correo" (2026-09-22, Jose: "si ya accedí,
  // no debería mostrarme eso, debería cargar de una vez el perfil, eso solo
  // aparece cuando la persona no ha registrado o cargado su perfil antes")
  // — al entrar sin `?token=` en la URL (ej. desde "Mi cuenta → Artista" del
  // navbar), el primer render de SIEMPRE (servidor y cliente, antes de que
  // el efecto de abajo alcance a leer localStorage) no sabe todavía si hay
  // una sesión guardada, así que `PedirLinkForm` se alcanzaba a pintar un
  // instante antes de que el redirect con el token guardado lo reemplazara
  // por el perfil real. `revisando` arranca en `true` solo en ese caso
  // (con token en la URL no hace falta revisar nada) y se apaga recién
  // cuando ya se sabe la respuesta real: hay token en la URL, o localStorage
  // no tenía nada guardado.
  const [revisando, setRevisando] = useState(!token)

  // Guardar el token válido para la próxima visita, y limpiar uno guardado
  // que ya no sirve (evita reintentar en bucle un token vencido guardado
  // de una sesión vieja).
  useEffect(() => {
    if (token && artista) localStorage.setItem(EDIT_TOKEN_KEY, token)
    else if (token && error) localStorage.removeItem(EDIT_TOKEN_KEY)
  }, [token, artista, error])

  // Sin token en la URL — antes de mostrar "pide tu correo", intenta con
  // el que quedó guardado de una visita anterior.
  useEffect(() => {
    if (token) { setRevisando(false); return }
    const guardado = localStorage.getItem(EDIT_TOKEN_KEY)
    if (guardado) navigate(`?token=${encodeURIComponent(guardado)}`, { replace: true })
    else setRevisando(false)
  }, [token, navigate])

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <NavbarArtistas titulo="Editar mi perfil" />
      {/* Sin px-4 acá (2026-08-06) — antes lo aplicaba a TODO, así que
          ninguna sección de FormularioEdicion podía ser realmente edge-
          to-edge en móvil (ni portada, ni trabajos, ni "Mis diseños en
          venta", aunque su propio código no tuviera padding — el padre
          se lo imponía). Mismo patrón que ArtistaLandingPage.jsx: el
          padding va sección por sección, no en el contenedor general. */}
      <div className="flex-1 pt-20 md:pt-24 pb-8 md:pb-10 w-full">
        {revisando ? (
          <div className="flex justify-center py-24">
            <LoaderCircle size={22} className="animate-spin text-gray-300" />
          </div>
        ) : !token || !artista ? (
          // Bug real (2026-08-26, Jose: "no me deja poner el correo... o no
          // carga, o me devuelve al perfil") — antes, si el token guardado
          // en el navegador venció, esta rama SOLO mostraba el error, sin
          // ningún formulario para pedir un link nuevo — pantalla sin
          // salida. Ahora el error (si lo hay) se ve arriba del formulario,
          // nunca en su lugar.
          <div className="px-4">
            {error && <p className="text-gray-500 text-sm leading-relaxed text-center max-w-sm mx-auto mb-6">{error}</p>}
            <PedirLinkForm />
          </div>
        ) : (
          <FormularioEdicion token={token} artista={artista} cloud_name={cloud_name} upload_preset={upload_preset} horarioInicial={horario} reservasInicial={reservas} />
        )}
      </div>
      <footer className="border-t border-gray-200 py-3.5 px-4">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-gray-400 text-[12px] gap-3">
          <p className="text-[9.5px] sm:text-[12px] whitespace-nowrap">© {new Date().getFullYear()} Tattoo Artist Colombia — Todos los derechos reservados.</p>
          <div className="flex items-center gap-4">
            <Link to="/tattoo-artist-colombia/terminos" className="text-gray-400 hover:text-gray-700 transition-colors">Términos</Link>
            <Link to="/tattoo-artist-colombia/privacidad" className="text-gray-400 hover:text-gray-700 transition-colors">Privacidad</Link>
            <span className="text-gray-300">Desarrollado por INKognito</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
