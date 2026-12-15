import { useRef, useState } from 'react'
import { Camera, LoaderCircle, MapPin, Navigation, Check } from 'lucide-react'
import { FaFacebook, FaInstagram, FaWhatsapp } from 'react-icons/fa'
import ComboboxBuscable from '../artistas/ComboboxBuscable'
import MetaAdsTiendaCard from '../common/MetaAdsTiendaCard'
import { DEPARTAMENTOS, MUNICIPIOS_POR_DEPARTAMENTO } from '../../data/colombiaGeo'
import { subirImagenMedia } from '../../lib/mediaUpload'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const BTN = '#374151'
const inputClass = 'w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-500 transition-colors'
const labelClass = 'text-xs font-bold text-gray-500 mb-1.5 block'
// Jerarquía en tarjetas (2026-09-19) — mismos títulos y orden que
// EstudioProveedorSupplyRegistroPage.jsx.
const cardClass = '-mx-4 sm:mx-0 bg-gray-50 border-y sm:border border-gray-200 sm:rounded-2xl px-4 py-5 sm:p-6'
const cardTitleClass = 'text-sm font-black text-gray-900 mb-4 pb-3 border-b border-gray-100'

// Formulario de perfil, autocontenido (2026-09-12) — mismo criterio que
// EditarPerfilTiendaSection.jsx en Store: se monta dentro del panel del
// dueño (EstudioSupplyOwnerPanel.jsx), los campos van directo sin toggle
// "editar". Cobertura nacional (no limitada a Urabá como la de tienda) —
// Supply ya vende a nivel nacional. Con nombre_supply (a diferencia de
// Store, acá SÍ puede haber dos identidades distintas: un estudio de
// tatuaje que también vende Supply usa un nombre para su perfil de
// tatuajes y otro para su catálogo). Sin foto de portada ni bio-que-no-
// se-usa-en-ningún-lado (Jose, 2026-09-12: comprobado que
// EstudioSupplyPage.jsx nunca muestra ninguna de las dos para un
// proveedor nativo).
export default function EditarPerfilSupplySection({ token, estudio, cloud_name, upload_preset, onSaved }) {
  const esEstudioTatuajes = estudio.tipo === 'estudio'
  const [form, setForm] = useState({
    nombre: estudio.nombre || '', nombre_supply: estudio.nombre_supply || '',
    departamento: estudio.departamento || '', municipio: estudio.municipio || '',
    lat: estudio.lat ?? null, lng: estudio.lng ?? null,
    instagram: estudio.instagram || '', facebook: estudio.facebook || '', whatsapp: estudio.whatsapp || '',
    logo_url: estudio.logo_url || '',
    foto_portada: estudio.foto_portada || '',
    logo_url_supply: estudio.logo_url_supply || '',
    foto_portada_supply: estudio.foto_portada_supply || '',
    google_maps_url: estudio.google_maps_url || '',
    meta_pixel_id: estudio.meta_pixel_id || '',
  })
  const [subiendo, setSubiendo] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [guardado, setGuardado] = useState(false)
  const [error, setError] = useState(null)
  const [ubicando, setUbicando] = useState(false)
  const fileInputs = useRef({})

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))
  const setDepartamento = (nuevo) => setForm((f) => ({ ...f, departamento: nuevo, municipio: '' }))
  const setMunicipio = (nuevo) => setForm((f) => ({ ...f, municipio: nuevo }))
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

  const campoLogo = esEstudioTatuajes ? 'logo_url_supply' : 'logo_url'
  const campoPortada = esEstudioTatuajes ? 'foto_portada_supply' : 'foto_portada'
  const logoActual = esEstudioTatuajes ? (form.logo_url_supply || form.logo_url) : form.logo_url
  const portadaActual = esEstudioTatuajes ? form.foto_portada_supply : form.foto_portada

  const elegirFoto = (campo) => fileInputs.current[campo]?.click()
  const subirFoto = async (campo, file) => {
    if (!file) return
    setSubiendo(campo)
    try {
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-supply-proveedores',
        maxDimension: campo.includes('portada') ? 1400 : 1000,
      })
      setForm((f) => ({ ...f, [campo]: url }))
    } catch {
      setError('No pudimos subir esa foto — intenta de nuevo.')
    } finally {
      setSubiendo(null)
    }
  }

  const guardar = async (e) => {
    e.preventDefault()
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
        ref={(el) => { fileInputs.current[campoLogo] = el }}
        style={{ display: 'none' }}
        onChange={(e) => subirFoto(campoLogo, e.target.files?.[0])}
      />
      <input
        type="file"
        accept="image/*"
        ref={(el) => { fileInputs.current[campoPortada] = el }}
        style={{ display: 'none' }}
        onChange={(e) => subirFoto(campoPortada, e.target.files?.[0])}
      />

      <div className="mb-6">
        <div className="flex items-center gap-3">
          <div className="relative w-20 h-20 flex-shrink-0">
            <div className="w-20 h-20 rounded-full border-4 border-white bg-gray-100 shadow-md overflow-hidden">
              {logoActual ? (
                <img src={logoActual} alt={form.nombre_supply || form.nombre} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300 text-3xl font-black">{(form.nombre_supply || form.nombre)?.[0]?.toUpperCase() || '?'}</div>
              )}
            </div>
            <button
              type="button"
              onClick={() => elegirFoto(campoLogo)}
              aria-label="Subir logo"
              className="absolute bottom-0 right-0 flex items-center justify-center w-7 h-7 rounded-full text-white shadow-md bg-gray-700 hover:bg-gray-900"
            >
              {subiendo === campoLogo ? <LoaderCircle size={12} className="animate-spin" /> : <Camera size={12} />}
            </button>
          </div>

          <button
            type="button"
            onClick={() => elegirFoto(campoPortada)}
            className="relative flex-1 h-20 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 flex flex-col items-center justify-center gap-0.5 overflow-hidden hover:border-gray-400 transition-colors"
          >
            {portadaActual ? (
              <img src={portadaActual} alt="" className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <>
                <Camera size={15} className="text-gray-400" />
                <span className="text-[11px] font-bold text-gray-600">Portada Supply</span>
                <span className="text-[10px] text-gray-400">Opcional</span>
              </>
            )}
            {subiendo === campoPortada && <LoaderCircle size={16} className="animate-spin absolute inset-0 m-auto text-gray-700" />}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 mt-2">
          <p className="text-gray-400 text-[10px]">Logo cuadrado y portada horizontal opcional</p>
          {esEstudioTatuajes && (form.logo_url || form.foto_portada) && (
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, logo_url_supply: f.logo_url || f.logo_url_supply, foto_portada_supply: f.foto_portada || f.foto_portada_supply }))}
              className="text-[10px] font-bold text-blue-600 hover:text-blue-700 underline underline-offset-2 flex-shrink-0"
            >
              Usar fotos de mi estudio
            </button>
          )}
        </div>
      </div>

      {/* CARD 1 — Datos de la tienda */}
      <div className={cardClass}>
        <h2 className={cardTitleClass}>Datos de la tienda</h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
      {estudio.tipo === 'estudio' ? (
        <div className="col-span-2">
          <label className={labelClass}>Nombre de tu tienda en Supply</label>
          <input value={form.nombre_supply} onChange={set('nombre_supply')} placeholder={form.nombre || 'Nombre de tu tienda'} className={inputClass} />
          <p className="text-gray-400 text-[10px] mt-1">
            Tu estudio en INK sigue llamándose <strong className="text-gray-600">{form.nombre}</strong>. Si lo dejas vacío, se usa ese mismo nombre.
          </p>
        </div>
      ) : (
        <div className="col-span-2">
          <label className={labelClass}>Nombre del negocio</label>
          <input value={form.nombre} onChange={set('nombre')} className={inputClass} />
        </div>
      )}

      <div>
        <label className={labelClass}>Departamento *</label>
        <ComboboxBuscable value={form.departamento} onChange={setDepartamento} options={DEPARTAMENTOS} placeholder="Escribe para buscar..." inputClassName={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Municipio *</label>
        <ComboboxBuscable value={form.municipio} onChange={setMunicipio} options={municipiosDisponibles} disabled={!form.departamento} placeholder="Escribe para buscar..." inputClassName={inputClass} />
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
        </div>
      </div>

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

      <div className="mt-5">
        <MetaAdsTiendaCard
          estudio={estudio}
          module="supply"
          metaPixelId={form.meta_pixel_id}
          onChangeMetaPixelId={(v) => setForm((f) => ({ ...f, meta_pixel_id: v }))}
        />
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
