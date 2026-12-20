import { useRef, useState } from 'react'
import { Camera, LoaderCircle, MapPin, Navigation, Check } from 'lucide-react'
import PoliticaEnvioCard from '../pedido/PoliticaEnvioCard'
import { FaFacebook, FaInstagram, FaWhatsapp } from 'react-icons/fa'
import ComboboxBuscable from '../artistas/ComboboxBuscable'
import { DEPARTAMENTOS, MUNICIPIOS_POR_DEPARTAMENTO } from '../../data/colombiaGeo'
import { subirImagenMedia } from '../../lib/mediaUpload'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const BTN = '#374151'
const inputClass = 'w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-500 transition-colors'
const labelClass = 'text-xs font-bold text-gray-500 mb-1.5 block'
// Jerarquía en tarjetas (2026-09-19, Jose: "el formulario de editar perfil
// no tiene el orden jerárquico que usamos en los formularios de registro")
// — mismos títulos y mismo orden de campos que EstudioTiendaRegistroPage.jsx.
const cardClass = '-mx-4 sm:mx-0 bg-gray-50 border-y sm:border border-gray-200 sm:rounded-2xl px-4 py-5 sm:p-6'
const cardTitleClass = 'text-sm font-black text-gray-900 mb-4 pb-3 border-b border-gray-100'

// Formulario de perfil de tienda, autocontenido — portado 2026-08-30 de
// la pestaña "Mi perfil" de EstudioEditarPerfilPage.jsx al fusionar
// perfil+catálogo (una tienda ya no tiene ese dashboard aparte). A
// diferencia del original, acá no hay toggle "editar" — este componente
// solo se monta dentro del panel del dueño (ver EstudioTiendaOwnerPanel.jsx),
// que YA es el contexto de edición, así que los campos van directo. Sin
// `catalogo_url` (confirmado fuera de alcance para tiendas 2026-08-30 —
// quien usa Store es justo porque no tiene página propia). Sin foto de
// portada ni "nombre para mostrar en Store" (quitados 2026-08-30, Jose:
// esos dos son de Supply/estudio de tatuajes — EstudioTiendaPage.jsx
// nunca muestra ninguna portada, solo el logo/perfil, y "nombre para
// mostrar en Store" no tiene sentido cuando el perfil YA ES la tienda).
export default function EditarPerfilTiendaSection({ token, estudio, cloud_name, upload_preset, onSaved }) {
  const [form, setForm] = useState({
    nombre: estudio.nombre || '', nit: estudio.nit || '', departamento: estudio.departamento || '', municipio: estudio.municipio || '',
    lat: estudio.lat ?? null, lng: estudio.lng ?? null,
    bio: estudio.bio || '', instagram: estudio.instagram || '', facebook: estudio.facebook || '', whatsapp: estudio.whatsapp || '',
    logo_url: estudio.logo_url || '',
    google_maps_url: estudio.google_maps_url || '',
    direccion: estudio.direccion || '',
    politica_envio: estudio.politica_envio || 'cliente_paga',
    envio_gratis_monto: estudio.envio_gratis_monto ?? '',
  })
  const [subiendo, setSubiendo] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [guardado, setGuardado] = useState(false)
  const [error, setError] = useState(null)
  const [ubicando, setUbicando] = useState(false)
  const fileInputs = useRef({})

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))
  const setDepartamento = (nuevo) => setForm((f) => ({ ...f, departamento: nuevo, municipio: '' }))
  const setMunicipio = (nuevo) => setForm((f) => ({ ...f, municipio: nuevo }))
  // Store abierto a nivel nacional: el selector de transportadoras de Ruta del Golfo
  // se desbloquea únicamente para tiendas en Urabá y zonas cubiertas.
  const municipiosDisponibles = MUNICIPIOS_POR_DEPARTAMENTO[form.departamento] || []

  const usarMiUbicacion = () => {
    if (!navigator.geolocation) return
    setUbicando(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => { setForm((f) => ({ ...f, lat: pos.coords.latitude, lng: pos.coords.longitude })); setUbicando(false) },
      () => setUbicando(false),
      { timeout: 8000 }
    )
  }

  const elegirFoto = () => fileInputs.current.logo_url?.click()
  const subirFoto = async (file) => {
    if (!file) return
    setSubiendo(true)
    try {
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-tienda-estudios',
        maxDimension: 1000,
      })
      setForm((f) => ({ ...f, logo_url: url }))
    } catch {
      setError('No pudimos subir esa foto — intenta de nuevo.')
    } finally {
      setSubiendo(false)
    }
  }

  const guardar = async (e) => {
    e.preventDefault()
    // Dirección exacta requerida (2026-08-30, Jose: "déjala como
    // requisito en el formulario de registro y luego en editar perfil")
    // — sin esto, Ruta del Golfo no tiene cómo recoger un pedido.
    if (!form.direccion.trim()) {
      setError('La dirección exacta es obligatoria.')
      return
    }
    if (form.politica_envio === 'gratis_desde_monto' && !(Number(form.envio_gratis_monto) > 0)) {
      setError('Indica desde qué monto el envío queda gratis.')
      return
    }
    setError(null)
    setGuardando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/estudios-editar-por-token`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, ...form }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setGuardado(true)
      setTimeout(() => setGuardado(false), 2500)
      onSaved?.(data)
    } catch {
      setError('No pudimos guardar los cambios — intenta de nuevo en un momento.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        ref={(el) => { fileInputs.current.logo_url = el }}
        style={{ display: 'none' }}
        onChange={(e) => subirFoto(e.target.files?.[0])}
      />

      <div className="flex flex-col items-center mb-6">
        <div className="relative w-20 h-20">
          <div className="w-20 h-20 rounded-full border-4 border-white bg-gray-100 shadow-md overflow-hidden">
            {form.logo_url ? (
              <img src={form.logo_url} alt={form.nombre} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300 text-3xl font-black">{form.nombre?.[0]?.toUpperCase() || '?'}</div>
            )}
          </div>
          <button
            type="button"
            onClick={elegirFoto}
            aria-label="Subir logo"
            className="absolute bottom-0 right-0 flex items-center justify-center w-7 h-7 rounded-full text-white shadow-md bg-gray-600"
          >
            {subiendo ? <LoaderCircle size={12} className="animate-spin" /> : <Camera size={12} />}
          </button>
        </div>
        <p className="text-gray-400 text-[10px] mt-2">Cuadrado, mínimo 400×400px</p>
      </div>

      {/* CARD 1 — Datos de la tienda */}
      <div className={cardClass}>
        <h2 className={cardTitleClass}>Datos de la tienda</h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          <div className="col-span-2">
            <label className={labelClass}>Nombre de la tienda</label>
            <input value={form.nombre} onChange={set('nombre')} className={inputClass} />
          </div>

          <div className="col-span-2">
            <label className={labelClass}>NIT (opcional — desbloquea sello «NIT verificado»)</label>
            <input value={form.nit} onChange={set('nit')} placeholder="Ej: 900.123.456-7" className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Departamento *</label>
            <ComboboxBuscable value={form.departamento} onChange={setDepartamento} options={DEPARTAMENTOS} placeholder="Escribe para buscar..." inputClassName={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Municipio *</label>
            <ComboboxBuscable value={form.municipio} onChange={setMunicipio} options={municipiosDisponibles} disabled={!form.departamento} placeholder="Escribe para buscar..." inputClassName={inputClass} />
          </div>

          <div className="col-span-2">
            <label className={labelClass}>Dirección exacta *</label>
            <input required value={form.direccion} onChange={set('direccion')} placeholder="Calle, carrera, barrio..." className={inputClass} />
            <p className="text-gray-400 text-[10px] mt-1">Dirección de tu tienda o punto de despacho (si estás en cobertura de Ruta del Golfo, servirá para las recogidas) — nunca se muestra públicamente.</p>
          </div>

          <div className="col-span-2">
            <button
              type="button"
              onClick={usarMiUbicacion}
              disabled={ubicando}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-bold transition-all duration-200 disabled:opacity-60"
              style={form.lat ? { borderColor: '#16a34a', color: '#16a34a' } : { borderColor: '#4B5563', color: '#4B5563' }}
            >
              {ubicando ? <LoaderCircle size={14} className="animate-spin" /> : form.lat ? <Check size={14} /> : <Navigation size={14} />}
              {ubicando ? 'Ubicando...' : form.lat ? 'Ubicación agregada' : 'Ubicación exacta'}
            </button>
            <p className="text-gray-400 text-[10px] mt-1.5 text-center leading-relaxed">
              Actívala estando físicamente en el punto exacto que quieres mostrar.
            </p>
          </div>

          <div className="col-span-2">
            <label className={labelClass}>Bio</label>
            <textarea rows={3} value={form.bio} onChange={set('bio')} placeholder="Cuenta algo sobre la tienda..." className={inputClass} />
          </div>
        </div>
      </div>

      <PoliticaEnvioCard
        politicaEnvio={form.politica_envio}
        envioGratisMonto={form.envio_gratis_monto}
        onChange={(patch) => setForm((f) => ({ ...f, ...patch }))}
      />

      {/* CARD 2 — Redes de contacto */}
      <div className={`${cardClass} mt-5`}>
        <h2 className={cardTitleClass}>Redes de contacto</h2>
        <div className="flex flex-col gap-4">
          <div>
            <label className={labelClass}><FaWhatsapp className="inline -mt-0.5 mr-1" />WhatsApp</label>
            <input value={form.whatsapp} onChange={set('whatsapp')} placeholder="57300..." className={inputClass} />
          </div>
          <div>
            <label className={labelClass}><FaInstagram className="inline -mt-0.5 mr-1" />Instagram</label>
            <input value={form.instagram} onChange={set('instagram')} placeholder="https://instagram.com/..." className={inputClass} />
          </div>
          <div>
            <label className={labelClass}><FaFacebook className="inline -mt-0.5 mr-1" />Facebook</label>
            <input value={form.facebook} onChange={set('facebook')} placeholder="https://facebook.com/..." className={inputClass} />
          </div>
          <div>
            <label className={labelClass}><MapPin size={12} className="inline -mt-0.5 mr-1" />Link de Google Maps (opcional)</label>
            <input value={form.google_maps_url} onChange={set('google_maps_url')} placeholder="https://maps.app.goo.gl/..." className={inputClass} />
          </div>
        </div>
      </div>

      {error && <p className="text-red-600 text-sm text-center mt-5">{error}</p>}
      <button
        type="button"
        onClick={guardar}
        disabled={guardando}
        className="w-full mt-5 py-3.5 text-white font-black rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-sm"
        style={{ backgroundColor: BTN }}
      >
        {guardando ? 'Guardando...' : guardado ? '✓ Guardado' : 'Guardar cambios'}
      </button>
    </div>
  )
}
