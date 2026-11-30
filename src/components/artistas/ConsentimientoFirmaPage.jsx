import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Printer, RotateCcw, CheckCircle2, LoaderCircle, AlertCircle } from 'lucide-react'
import { cloudinaryFill } from '../../lib/cloudinary'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export function meta() {
  return [
    { title: 'Consentimiento Informado para Procedimiento de Tatuaje' },
    { name: 'robots', content: 'noindex, nofollow' },
  ]
}

const PREGUNTAS_TAMIZAJE = [
  { key: 'alergias', label: 'Alergias conocidas a pigmentos, metales, látex o antisépticos' },
  { key: 'diabetes', label: 'Diabetes o alteraciones en la cicatrización' },
  { key: 'coagulacion', label: 'Trastornos de coagulación o uso de anticoagulantes' },
  { key: 'piel', label: 'Dermatitis activa, psoriasis o tendencia a cicatriz queloide' },
  { key: 'infecciones', label: 'Enfermedades transmisibles por sangre o infección cutánea activa' },
  { key: 'embarazo', label: 'Estado de embarazo o periodo de lactancia' },
  { key: 'cardiaco', label: 'Afecciones cardíacas, epilepsia o desmayos frecuentes' },
  { key: 'sustancias', label: 'Consumo de alcohol o sustancias psicoactivas en las últimas 24 horas' },
]

const CLAUSULAS_FORMALES = [
  '1. NATURALEZA DEL PROCEDIMIENTO. Declaro haber sido informado(a) de manera clara sobre el procedimiento de tatuaje permanente, el cual implica la introducción de pigmentos en la dermis mediante agujas estériles de un solo uso. Entiendo que el resultado puede variar según el tipo de piel, la zona anatómica y el cumplimiento estricto de los cuidados posteriores.',
  '2. RIESGOS Y CONTRAINDICACIONES. Comprendo que, aun bajo normas sanitarias vigentes (Ley 9 de 1979 y Acuerdo 103 de 2003), pueden presentarse reacciones como enrojecimiento, inflamación temporal, sensibilidad local, alergias a pigmentos o infecciones derivadas de un cuidado inadecuado posterior a la sesión.',
  '3. VERACIDAD DE LA INFORMACIÓN CLÍNICA. Certifico que la información suministrada en el tamizaje de salud es veraz y completa, que soy mayor de edad y que actúo de forma libre y voluntaria, exonerando al profesional de responsabilidad por condiciones médicas omitidas o no declaradas.',
  '4. CUIDADOS POSTERIORES Y REVISIÓN DEL DISEÑO. Confirmo haber revisado y aprobado el diseño, ortografía, tamaño y ubicación antes de iniciar el procedimiento, y me comprometo a seguir las indicaciones de higiene y cicatrización entregadas al finalizar la sesión.',
  '5. TRATAMIENTO DE DATOS PERSONALES. En cumplimiento de la Ley 1581 de 2012, autorizo el archivo confidencial de este documento y de los datos suministrados exclusivamente como soporte sanitario, legal y de seguimiento del procedimiento realizado.',
]

function formatearFechaHora(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString('es-CO', {
      day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
    })
  } catch {
    return String(iso)
  }
}

function LienzoFirma({ onChange }) {
  const canvasRef = useRef(null)
  const dibujandoRef = useRef(false)
  const [tieneTrazos, setTieneTrazos] = useState(false)

  const obtenerPos = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    }
  }

  const iniciar = (e) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const { x, y } = obtenerPos(e)
    dibujandoRef.current = true
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineWidth = 2.4
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#111827'
  }

  const mover = (e) => {
    if (!dibujandoRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const { x, y } = obtenerPos(e)
    ctx.lineTo(x, y)
    ctx.stroke()
    if (!tieneTrazos) setTieneTrazos(true)
  }

  const terminar = () => {
    if (!dibujandoRef.current) return
    dibujandoRef.current = false
    const canvas = canvasRef.current
    if (canvas) onChange(canvas.toDataURL('image/png'))
  }

  const limpiar = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setTieneTrazos(false)
    onChange('')
  }

  return (
    <div>
      <div className="relative rounded-lg border border-gray-400 bg-white overflow-hidden">
        <canvas
          ref={canvasRef}
          width={640}
          height={200}
          onMouseDown={iniciar}
          onMouseMove={mover}
          onMouseUp={terminar}
          onMouseLeave={terminar}
          onTouchStart={(e) => { e.preventDefault(); iniciar(e) }}
          onTouchMove={(e) => { e.preventDefault(); mover(e) }}
          onTouchEnd={terminar}
          className="w-full h-36 sm:h-40 block touch-none cursor-crosshair"
        />
        {!tieneTrazos && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-gray-300 select-none">
            Firme dentro de este recuadro con su dedo o cursor
          </span>
        )}
      </div>
      <div className="flex justify-end mt-1.5">
        <button
          type="button"
          onClick={limpiar}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-gray-900 cursor-pointer"
        >
          <RotateCcw size={11} /> Limpiar firma
        </button>
      </div>
    </div>
  )
}

function DocumentoEjecutivo({ autor, documento }) {
  const tamizaje = documento.tamizaje || {}
  return (
    <div className="min-h-screen bg-zinc-100 print:bg-white py-6 sm:py-10 px-3 sm:px-6 text-gray-900">
      {/* Barra superior solo en pantalla (oculta al imprimir/guardar PDF) */}
      <div className="max-w-[780px] mx-auto mb-4 flex items-center justify-between gap-3 print:hidden">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
          <CheckCircle2 size={14} /> Documento firmado y archivado
        </span>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold cursor-pointer"
        >
          <Printer size={14} /> Imprimir / Guardar PDF
        </button>
      </div>

      {/* Hoja ejecutiva 100% marca blanca del artista/estudio */}
      <article className="max-w-[780px] mx-auto bg-white border border-gray-300 print:border-0 shadow-sm print:shadow-none px-6 sm:px-10 py-8 sm:py-10">
        {/* Membrete sobrio */}
        <header className="border-b-2 border-gray-900 pb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            {autor?.foto && (
              <img
                src={cloudinaryFill(autor.foto, 120, 120)}
                alt={autor.nombre}
                className="w-12 h-12 rounded-full object-cover border border-gray-300 flex-shrink-0"
              />
            )}
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-gray-900 leading-tight">
                {autor?.nombre || 'Estudio / Artista'}
              </h1>
              {(autor?.municipio || autor?.departamento) && (
                <p className="text-[11px] text-gray-500 mt-0.5">
                  {[autor.municipio, autor.departamento, 'Colombia'].filter(Boolean).join(', ')}
                </p>
              )}
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-500">
              Consentimiento Informado
            </p>
            <p className="text-[11px] font-mono text-gray-700 mt-0.5">
              Ref. {String(documento.codigo_publico || '').toUpperCase().slice(0, 10)}
            </p>
          </div>
        </header>

        {/* Título del documento */}
        <div className="mt-5 mb-5">
          <h2 className="text-sm font-bold uppercase tracking-wide text-gray-900">
            Autorización y Consentimiento para Procedimiento de Tatuaje
          </h2>
          <p className="text-[11px] text-gray-500 mt-0.5">
            Fecha y hora de suscripción: {formatearFechaHora(documento.firmado_en)}
          </p>
        </div>

        {/* Tabla de identificación */}
        <section className="mb-5">
          <h3 className="text-[10.5px] font-bold uppercase tracking-wider text-gray-700 border-b border-gray-200 pb-1 mb-2.5">
            I. Datos del titular y procedimiento
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
            <div><span className="text-gray-500">Nombre completo:</span> <strong className="text-gray-900">{documento.cliente_nombre}</strong></div>
            <div><span className="text-gray-500">Documento de identidad:</span> <strong className="text-gray-900">{documento.cliente_documento}</strong></div>
            {documento.cliente_nacimiento && (
              <div><span className="text-gray-500">Fecha de nacimiento:</span> <span className="text-gray-900">{String(documento.cliente_nacimiento).slice(0, 10)}</span></div>
            )}
            {documento.cliente_telefono && (
              <div><span className="text-gray-500">Teléfono / WhatsApp:</span> <span className="text-gray-900">{documento.cliente_telefono}</span></div>
            )}
            {documento.cliente_email && (
              <div><span className="text-gray-500">Correo electrónico:</span> <span className="text-gray-900">{documento.cliente_email}</span></div>
            )}
            {documento.zona_tatuaje && (
              <div><span className="text-gray-500">Zona anatómica:</span> <span className="text-gray-900">{documento.zona_tatuaje}</span></div>
            )}
            {documento.artista_nombre_sesion && (
              <div><span className="text-gray-500">Artista que realiza el procedimiento:</span> <strong className="text-gray-900">{documento.artista_nombre_sesion}</strong></div>
            )}
            {documento.estudio_nombre && (
              <div>
                <span className="text-gray-500">Establecimiento / Estudio:</span>{' '}
                <strong className="text-gray-900">{documento.estudio_nombre}</strong>
                {documento.origen_estudio === 'invitado' ? ' (Artista invitado)' : ''}
              </div>
            )}
            {documento.descripcion_procedimiento && (
              <div className="sm:col-span-2"><span className="text-gray-500">Descripción del diseño:</span> <span className="text-gray-900">{documento.descripcion_procedimiento}</span></div>
            )}
            {documento.lotes_insumos && (
              <div className="sm:col-span-2"><span className="text-gray-500">Lotes / Registro INVIMA de insumos:</span> <span className="text-gray-900">{documento.lotes_insumos}</span></div>
            )}
          </div>
        </section>

        {/* Tabla clínica de tamizaje */}
        <section className="mb-5">
          <h3 className="text-[10.5px] font-bold uppercase tracking-wider text-gray-700 border-b border-gray-200 pb-1 mb-2.5">
            II. Declaración de condiciones de salud
          </h3>
          <table className="w-full text-xs border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-50 text-left">
                <th className="border border-gray-300 px-3 py-1.5 font-semibold text-gray-700">Condición consultada</th>
                <th className="border border-gray-300 px-3 py-1.5 font-semibold text-gray-700 w-20 text-center">Respuesta</th>
              </tr>
            </thead>
            <tbody>
              {PREGUNTAS_TAMIZAJE.map((p) => {
                const resp = tamizaje[p.key] === 'si' ? 'SÍ' : 'NO'
                return (
                  <tr key={p.key}>
                    <td className="border border-gray-300 px-3 py-1.5 text-gray-800">{p.label}</td>
                    <td className={`border border-gray-300 px-3 py-1.5 text-center font-bold ${resp === 'SÍ' ? 'text-red-700' : 'text-gray-800'}`}>
                      {resp}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>

        {/* Cláusulas */}
        <section className="mb-6">
          <h3 className="text-[10.5px] font-bold uppercase tracking-wider text-gray-700 border-b border-gray-200 pb-1 mb-2.5">
            III. Cláusulas de autorización y responsabilidad
          </h3>
          <div className="space-y-2 text-[11px] leading-relaxed text-gray-700 text-justify">
            {CLAUSULAS_FORMALES.map((c, idx) => (
              <p key={idx}>{c}</p>
            ))}
          </div>
        </section>

        {/* Bloque de firmas */}
        <section className="pt-4 border-t border-gray-300 grid grid-cols-1 sm:grid-cols-2 gap-6 items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">Firma del titular / cliente</p>
            <div className="border-b border-gray-900 pb-1 mb-1.5 h-24 flex items-end">
              <img src={documento.firma_data_url} alt="Firma del titular" className="max-h-24 object-contain" />
            </div>
            <p className="text-xs font-bold text-gray-900">{documento.cliente_nombre}</p>
            <p className="text-[11px] text-gray-500">Doc. {documento.cliente_documento}</p>
          </div>
          <div className="text-[10.5px] text-gray-500 space-y-1 sm:text-right">
            <p><strong className="text-gray-700">Profesional / Estudio:</strong> {autor?.nombre}</p>
            <p><strong className="text-gray-700">Fecha de firma:</strong> {formatearFechaHora(documento.firmado_en)}</p>
            <p><strong className="text-gray-700">Código de verificación:</strong> {documento.codigo_publico}</p>
            {documento.ip_firma && <p><strong className="text-gray-700">Registro IP:</strong> {documento.ip_firma}</p>}
          </div>
        </section>
      </article>
    </div>
  )
}

export default function ConsentimientoFirmaPage() {
  const { tipo, id, codigoPublico } = useParams()
  const navigate = useNavigate()
  const esVistaDocumento = !!codigoPublico

  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [autor, setAutor] = useState(null)
  const [docCargado, setDocCargado] = useState(null)

  // Campos del formulario de firma
  const [nombre, setNombre] = useState('')
  const [documento, setDocumento] = useState('')
  const [nacimiento, setNacimiento] = useState('')
  const [telefono, setTelefono] = useState('')
  const [email, setEmail] = useState('')
  const [zona, setZona] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [lotes, setLotes] = useState('')
  const [artistaSesion, setArtistaSesion] = useState('')
  const [estudioInvitadoId, setEstudioInvitadoId] = useState('')
  const [tamizaje, setTamizaje] = useState(() => Object.fromEntries(PREGUNTAS_TAMIZAJE.map((p) => [p.key, 'no'])))
  const [aceptaClausulas, setAceptaClausulas] = useState(false)
  const [firmaDataUrl, setFirmaDataUrl] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    let cancelado = false
    setCargando(true)
    setError(null)
    if (esVistaDocumento) {
      fetch(`${PANEL_URL}/api/consentimientos-ver/${encodeURIComponent(codigoPublico)}`)
        .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
        .then(({ ok, d }) => {
          if (cancelado) return
          if (!ok) setError(d.error || 'Documento no encontrado.')
          else {
            setAutor(d.autor)
            setDocCargado(d.documento)
          }
        })
        .catch(() => { if (!cancelado) setError('No pudimos cargar el documento.') })
        .finally(() => { if (!cancelado) setCargando(false) })
    } else {
      fetch(`${PANEL_URL}/api/consentimientos-autor/${encodeURIComponent(tipo || 'artista')}/${encodeURIComponent(id || '')}`)
        .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
        .then(({ ok, d }) => {
          if (cancelado) return
          if (!ok) setError(d.error || 'Perfil no encontrado.')
          else setAutor(d)
        })
        .catch(() => { if (!cancelado) setError('No pudimos cargar el formulario.') })
        .finally(() => { if (!cancelado) setCargando(false) })
    }
    return () => { cancelado = true }
  }, [esVistaDocumento, codigoPublico, tipo, id])

  const enviarFirma = async (e) => {
    e.preventDefault()
    setError(null)
    if (!aceptaClausulas) {
      setError('Debes confirmar la lectura y aceptación de las cláusulas.')
      return
    }
    if (!firmaDataUrl) {
      setError('Por favor firma dentro del recuadro antes de continuar.')
      return
    }
    setEnviando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/consentimientos-firmar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          autor_tipo: autor.tipo,
          autor_id: autor.id,
          cliente_nombre: nombre.trim(),
          cliente_documento: documento.trim(),
          cliente_nacimiento: nacimiento || null,
          cliente_telefono: telefono.trim() || null,
          cliente_email: email.trim() || null,
          zona_tatuaje: zona.trim() || null,
          descripcion_procedimiento: descripcion.trim() || null,
          lotes_insumos: lotes.trim() || null,
          artista_nombre_sesion: autor.tipo === 'estudio' ? (artistaSesion.trim() || null) : null,
          estudio_invitado_id: autor.tipo === 'artista' && estudioInvitadoId ? Number(estudioInvitadoId) : null,
          tamizaje,
          firma_data_url: firmaDataUrl,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'No pudimos registrar la firma.')
      navigate(`/tattoo-artist-colombia/consentimiento/ver/${data.codigo_publico}`, { replace: true })
    } catch (err) {
      setError(err.message || 'Error guardando el consentimiento.')
    } finally {
      setEnviando(false)
    }
  }

  if (cargando) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center gap-2 text-xs text-gray-500">
        <LoaderCircle size={16} className="animate-spin" /> Cargando documento...
      </div>
    )
  }

  if (esVistaDocumento && docCargado) {
    return <DocumentoEjecutivo autor={autor} documento={docCargado} />
  }

  if (!autor) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center px-4">
        <div className="max-w-sm w-full bg-white border border-gray-200 rounded-2xl p-6 text-center">
          <AlertCircle size={26} className="mx-auto text-gray-400 mb-2" />
          <p className="text-sm font-bold text-gray-900">{error || 'Documento no disponible'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-100 py-6 sm:py-10 px-3 sm:px-6 text-gray-900">
      <div className="max-w-[740px] mx-auto bg-white border border-gray-300 shadow-sm px-5 sm:px-9 py-7 sm:py-9">
        {/* Membrete ejecutivo 100% marca blanca */}
        <header className="border-b-2 border-gray-900 pb-4 flex items-center gap-3.5">
          {autor.foto && (
            <img
              src={cloudinaryFill(autor.foto, 120, 120)}
              alt={autor.nombre}
              className="w-12 h-12 rounded-full object-cover border border-gray-300 flex-shrink-0"
            />
          )}
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-500">
              Consentimiento Informado · Tatuaje
            </p>
            <h1 className="text-base sm:text-lg font-bold text-gray-900 leading-tight mt-0.5">
              {autor.nombre}
            </h1>
            {(autor.municipio || autor.departamento) && (
              <p className="text-[11px] text-gray-500">
                {[autor.municipio, autor.departamento, 'Colombia'].filter(Boolean).join(', ')}
              </p>
            )}
          </div>
        </header>

        <form onSubmit={enviarFirma} className="mt-6 space-y-6">
          {/* I. Identificación */}
          <section>
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-gray-700 border-b border-gray-200 pb-1 mb-3">
              I. Identificación del titular
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-gray-600 mb-1 block">Nombre completo *</label>
                <input
                  required
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-gray-900"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-gray-600 mb-1 block">Número de documento (C.C. / C.E. / Pasaporte) *</label>
                <input
                  required
                  type="text"
                  value={documento}
                  onChange={(e) => setDocumento(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-gray-900"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-gray-600 mb-1 block">Fecha de nacimiento</label>
                <input
                  type="date"
                  value={nacimiento}
                  onChange={(e) => setNacimiento(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-gray-900"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-gray-600 mb-1 block">Teléfono / WhatsApp</label>
                <input
                  type="text"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="300 000 0000"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-gray-900"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-gray-600 mb-1 block">Correo electrónico (para recibir tu copia)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nombre@correo.com"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-gray-900"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-gray-600 mb-1 block">Zona del cuerpo a tatuar</label>
                <input
                  type="text"
                  value={zona}
                  onChange={(e) => setZona(e.target.value)}
                  placeholder="Ej. Antebrazo derecho"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-gray-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-[11px] font-semibold text-gray-600 mb-1 block">Descripción breve del procedimiento (opcional)</label>
                <input
                  type="text"
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Ej. Tatuaje en línea fina / sombreado"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-gray-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-[11px] font-semibold text-gray-600 mb-1 block">Lotes de pigmentos / agujas (diligenciado por el artista, opcional)</label>
                <input
                  type="text"
                  value={lotes}
                  onChange={(e) => setLotes(e.target.value)}
                  placeholder="Opcional: Lote tinta / cartucho"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-gray-900"
                />
              </div>

              {autor.tipo === 'estudio' && (
                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-gray-600 mb-1 block">
                    Artista que realiza el procedimiento (opcional)
                  </label>
                  {autor.artistas_equipo?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {autor.artistas_equipo.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setArtistaSesion(artistaSesion === a.nombre ? '' : a.nombre)}
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                            artistaSesion === a.nombre
                              ? 'bg-gray-900 text-white border-gray-900'
                              : 'bg-gray-50 text-gray-700 border-gray-300 hover:border-gray-500'
                          }`}
                        >
                          {a.nombre}
                        </button>
                      ))}
                    </div>
                  )}
                  <input
                    type="text"
                    value={artistaSesion}
                    onChange={(e) => setArtistaSesion(e.target.value)}
                    placeholder="Nombre del artista residente o invitado"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-gray-900"
                  />
                </div>
              )}

              {autor.tipo === 'artista' && (
                <div className="sm:col-span-2">
                  {autor.estudio_nombre && (
                    <p className="text-[11px] text-gray-500 mb-2">
                      Respaldo sanitario vinculado a tu estudio residente: <strong className="text-gray-800">{autor.estudio_nombre}</strong>.
                    </p>
                  )}
                  {autor.estudios_disponibles?.length > 0 && (
                    <>
                      <label className="text-[11px] font-semibold text-gray-600 mb-1 block">
                        ¿Sesión como invitado en un estudio con stand? (opcional)
                      </label>
                      <select
                        value={estudioInvitadoId}
                        onChange={(e) => setEstudioInvitadoId(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-gray-900"
                      >
                        <option value="">{autor.estudio_nombre ? `Usar mi estudio residente (${autor.estudio_nombre})` : 'Sin estudio anfitrión'}</option>
                        {autor.estudios_disponibles.map((est) => (
                          <option key={est.id} value={est.id}>
                            {est.nombre}{est.municipio ? ` — ${est.municipio}` : ''}
                          </option>
                        ))}
                      </select>
                      <p className="text-[10.5px] text-gray-400 mt-1">
                        Si arriendas stand en un estudio de INK, selecciónalo aquí para que el consentimiento quede en su archivo de control sanitario.
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* II. Tamizaje clínico */}
          <section>
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-gray-700 border-b border-gray-200 pb-1 mb-3">
              II. Declaración de condiciones de salud
            </h2>
            <div className="divide-y divide-gray-200 border border-gray-300 rounded-lg overflow-hidden">
              {PREGUNTAS_TAMIZAJE.map((p) => (
                <div key={p.key} className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-white">
                  <span className="text-xs text-gray-800 leading-snug">{p.label}</span>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {['no', 'si'].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setTamizaje((prev) => ({ ...prev, [p.key]: val }))}
                        className={`px-3 py-1 rounded text-[11px] font-bold uppercase border transition-colors cursor-pointer ${
                          tamizaje[p.key] === val
                            ? val === 'si'
                              ? 'bg-red-700 text-white border-red-700'
                              : 'bg-gray-900 text-white border-gray-900'
                            : 'bg-white text-gray-500 border-gray-300 hover:border-gray-500'
                        }`}
                      >
                        {val === 'si' ? 'Sí' : 'No'}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* III. Cláusulas */}
          <section>
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-gray-700 border-b border-gray-200 pb-1 mb-3">
              III. Cláusulas y autorización
            </h2>
            <div className="space-y-2 text-[11.5px] leading-relaxed text-gray-700 bg-gray-50 border border-gray-200 rounded-lg p-4">
              {CLAUSULAS_FORMALES.map((c, idx) => (
                <p key={idx}>{c}</p>
              ))}
            </div>

            <label className="mt-3 flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={aceptaClausulas}
                onChange={(e) => setAceptaClausulas(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-gray-900 flex-shrink-0"
              />
              <span className="text-xs text-gray-800 leading-snug">
                Confirmo que soy mayor de edad, he leído en su totalidad las cláusulas anteriores y autorizo de manera libre la realización del procedimiento.
              </span>
            </label>
          </section>

          {/* IV. Firma manuscrita */}
          <section>
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-gray-700 border-b border-gray-200 pb-1 mb-3">
              IV. Firma del titular *
            </h2>
            <LienzoFirma onChange={setFirmaDataUrl} />
          </section>

          {error && <p className="text-xs font-semibold text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={enviando}
            className="w-full py-3.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {enviando ? <LoaderCircle size={15} className="animate-spin" /> : null}
            {enviando ? 'Emitiendo documento...' : 'Firmar y emitir consentimiento'}
          </button>
        </form>
      </div>
    </div>
  )
}
