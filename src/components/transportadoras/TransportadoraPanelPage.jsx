import { useState, useEffect } from 'react'
import { useLoaderData, useSearchParams, useNavigate, Link } from 'react-router'
import { Mail, Camera, LoaderCircle, Package, MapPin, Check, LogOut, DollarSign, Sparkles, Phone, MessageCircle, Navigation, RefreshCw, Clock, Truck, CheckCircle2, AlertCircle, Image as ImageIcon, ShieldCheck, Menu, X, Pencil, Share2 } from 'lucide-react'
import logoRutaDelGolfo from '../../assets/milogo/rutadelgolfologo.png'
import ZonasCoberturaCheckboxes from './ZonasCoberturaCheckboxes'
import SelectLimpio from '../common/SelectLimpio'
import GoogleModuleLoginBlock from '../common/GoogleModuleLoginBlock'
import { ZONAS_FLETE } from '../../data/colombiaGeo'
import { subirImagenMedia } from '../../lib/mediaUpload'

const RDG_TOKEN_KEY = 'rdg_transportadora_token'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#0057D9'
const inputClass = 'w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-500 transition-colors'
const labelClass = 'text-xs font-bold text-gray-600 mb-1.5 block'

// "Perfil completo" — Fase 2 del onboarding (2026-09-11, propuesta
// aprobada). Nada de esto es obligatorio: la transportadora ya quedó
// activa solo con lo de arriba (Fase 1), esto es para que su ficha
// pública se vea más completa cuando tenga tiempo de llenarlo.
const TIPOS_CARGA_OPCIONES = ['Documentos', 'Paquetes', 'Carga pesada']
const TIPOS_VEHICULO_OPCIONES = ['Moto', 'Camioneta', 'Camión']

// Panel de la transportadora — "Ruta del Golfo" (2026-08-30). A diferencia
// de EstudioTiendaPage.jsx (catálogo público + panel de dueño fusionados),
// una transportadora no tiene página pública que nadie navega — esta
// página ES directamente su panel privado, sin dualidad público/dueño ni
// slug. Estructura de loader (token en la URL -> perfil, o formulario
// para pedir el link) calcada de EstudioEditarPerfilPage.jsx.
export async function loader({ request }) {
  const token = new URL(request.url).searchParams.get('token')
  if (!token) return { token: null }
  try {
    const res = await fetch(`${PANEL_URL}/api/transportadoras-por-token?token=${encodeURIComponent(token)}`)
    if (!res.ok) return { token, transportadora: null, error: 'Este link ya no es válido — pídelo de nuevo.' }
    const transportadora = await res.json()
    const enviosRes = await fetch(`${PANEL_URL}/api/transportadoras-envios-por-token?token=${encodeURIComponent(token)}`)
    const envios = enviosRes.ok ? await enviosRes.json() : []
    return { token, transportadora, envios }
  } catch {
    return { token, transportadora: null, error: 'No pudimos cargar tu panel — intenta de nuevo en un momento.' }
  }
}

export function meta() {
  return [{ title: 'Mi panel | Ruta del Golfo' }]
}

function PedirLinkForm() {
  const [email, setEmail] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  const enviar = async (e) => {
    e.preventDefault()
    setEnviando(true)
    try {
      await fetch(`${PANEL_URL}/api/transportadoras-solicitar-edicion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
    } catch {
      // mismo mensaje de éxito aunque falle — no revela si un correo existe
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
          Si <strong>{email}</strong> tiene un registro con correo confirmado, te mandamos un enlace para entrar.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-sm mx-auto">
      <h1 className="text-xl font-black mb-2 text-center">Mi panel</h1>
      <p className="text-gray-500 text-sm text-center mb-5">
        Entra en un toque con Google o pide un enlace a tu correo.
      </p>
      <GoogleModuleLoginBlock
        rolEsperado="transportadora"
        nombreRol="transportadora"
        registerUrl="/transportadoras/unete"
        registerLabel="Registrar mi transportadora"
      />
      <form onSubmit={enviar} className="space-y-3">
        <input required type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tucorreo@ejemplo.com" />
        <button type="submit" disabled={enviando} className="w-full py-3 text-white font-bold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-sm cursor-pointer" style={{ backgroundColor: ACCENT }}>
          {enviando ? 'Enviando...' : 'Mandarme el enlace'}
        </button>
      </form>
    </div>
  )
}

function PerfilSection({ token, transportadora, onSaved }) {
  const [form, setForm] = useState({
    nombre: transportadora.nombre || '', whatsapp: transportadora.whatsapp || '',
    bio: transportadora.bio || '', logo_url: transportadora.logo_url || '',
    foto_portada: transportadora.foto_portada || '',
    facebook: transportadora.facebook || '',
    municipio: transportadora.municipio || '',
    zonas_cobertura: transportadora.zonas_cobertura || [],
    // Perfil completo (Fase 2) — todo opcional.
    nit: transportadora.nit || '',
    direccion: transportadora.direccion || '',
    tipos_carga: transportadora.tipos_carga || [],
    tipos_vehiculo: transportadora.tipos_vehiculo || [],
    horario_texto: transportadora.horario_texto || '',
    tiempo_entrega_estimado: transportadora.tiempo_entrega_estimado || '',
    acepta_contraentrega: transportadora.acepta_contraentrega !== false,
  })
  const [subiendo, setSubiendo] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [guardado, setGuardado] = useState(false)
  const [error, setError] = useState(null)

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))
  const toggleEnLista = (campo, valor) => setForm((f) => ({
    ...f,
    [campo]: f[campo].includes(valor) ? f[campo].filter((v) => v !== valor) : [...f[campo], valor],
  }))

  const subirFoto = async (file, campo = 'logo_url') => {
    if (!file) return
    setSubiendo(campo)
    setError(null)
    try {
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-transportadoras',
        maxDimension: campo === 'foto_portada' ? 1600 : 1000,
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
      const res = await fetch(`${PANEL_URL}/api/transportadoras-editar-por-token`, {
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
    <div className="space-y-4">
      {/* Portada + Foto de perfil (estilo tienda Supply) */}
      <div className="relative rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-100">
        <div className="relative h-32 sm:h-40 w-full bg-gradient-to-r from-[#003b99] via-[#0057D9] to-[#0ea5e9]">
          {form.foto_portada && (
            <img src={form.foto_portada} alt="Portada" className="w-full h-full object-cover" />
          )}
          <label className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/65 hover:bg-black/80 text-white text-[11px] font-bold cursor-pointer backdrop-blur-xs transition-colors">
            {subiendo === 'foto_portada' ? <LoaderCircle size={12} className="animate-spin" /> : <ImageIcon size={12} />}
            <span>{form.foto_portada ? 'Cambiar portada' : 'Subir portada'}</span>
            <input type="file" accept="image/*" onChange={(e) => subirFoto(e.target.files?.[0], 'foto_portada')} className="hidden" />
          </label>
        </div>
        <div className="px-4 pb-3 bg-white flex items-end justify-between gap-3">
          <div className="flex items-end gap-3 -mt-9 relative z-10">
            <div className="relative w-18 h-18 rounded-full bg-white border-4 border-white shadow-md overflow-hidden flex-shrink-0">
              {form.logo_url ? (
                <img src={form.logo_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-zinc-100 flex items-center justify-center text-zinc-400">
                  <Camera size={20} />
                </div>
              )}
              {subiendo === 'logo_url' && <LoaderCircle size={16} className="animate-spin absolute inset-0 m-auto text-blue-600" />}
              <input type="file" accept="image/*" onChange={(e) => subirFoto(e.target.files?.[0], 'logo_url')} className="absolute inset-0 opacity-0 cursor-pointer" title="Cambiar foto de perfil" />
            </div>
            <div className="pb-1">
              <p className="text-xs font-black text-zinc-900">Foto de perfil y portada</p>
              <p className="text-[10px] text-zinc-400">Toca el círculo para cambiar tu logo o arriba para tu portada.</p>
            </div>
          </div>
        </div>
      </div>

      <div>
        <label className={labelClass}>Nombre de la empresa</label>
        <input className={inputClass} value={form.nombre} onChange={set('nombre')} />
      </div>
      <div>
        <label className={labelClass}>WhatsApp</label>
        <input className={inputClass} value={form.whatsapp} onChange={set('whatsapp')} />
      </div>
      <div>
        <label className={labelClass}>Municipio de tu empresa</label>
        <SelectLimpio
          value={form.municipio}
          onChange={(v) => setForm((f) => ({ ...f, municipio: v }))}
          options={Object.entries(ZONAS_FLETE).map(([key, label]) => ({ value: key, label }))}
          placeholder="Selecciona..."
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>Zonas que cubres</label>
        <ZonasCoberturaCheckboxes value={form.zonas_cobertura} onChange={(zonas) => setForm((f) => ({ ...f, zonas_cobertura: zonas }))} />
      </div>
      <div>
        <label className={labelClass}>Facebook</label>
        <input className={inputClass} value={form.facebook} onChange={set('facebook')} placeholder="https://facebook.com/..." />
      </div>
      <div>
        <label className={labelClass}>Bio</label>
        <textarea rows={3} className={inputClass} value={form.bio} onChange={set('bio')} />
      </div>

      {/* Perfil completo — Fase 2, todo opcional (2026-09-11). Separado con un
          título propio para que quede claro que lo de arriba ya es
          suficiente y esto es un extra, no un segundo formulario obligatorio. */}
      <div className="pt-5 mt-2 border-t border-gray-200">
        <p className="text-sm font-black text-gray-900 mb-1">Perfil completo</p>
        <p className="text-gray-400 text-xs mb-4">Opcional — mientras más completes, más confianza le da tu ficha a quien te elige.</p>

        <div className="space-y-4">
          <div>
            <label className={labelClass}>Tipos de carga que aceptas</label>
            <div className="flex flex-wrap gap-2">
              {TIPOS_CARGA_OPCIONES.map((op) => (
                <label key={op} className="flex items-center gap-1.5 text-sm text-gray-700 bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 cursor-pointer">
                  <input type="checkbox" checked={form.tipos_carga.includes(op)} onChange={() => toggleEnLista('tipos_carga', op)} className="accent-gray-700" />
                  {op}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass}>Tipos de vehículo</label>
            <div className="flex flex-wrap gap-2">
              {TIPOS_VEHICULO_OPCIONES.map((op) => (
                <label key={op} className="flex items-center gap-1.5 text-sm text-gray-700 bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 cursor-pointer">
                  <input type="checkbox" checked={form.tipos_vehiculo.includes(op)} onChange={() => toggleEnLista('tipos_vehiculo', op)} className="accent-gray-700" />
                  {op}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass}>Horario habitual</label>
            <input className={inputClass} value={form.horario_texto} onChange={set('horario_texto')} placeholder="Ej: Lunes a sábado, 7am – 5pm" />
          </div>

          <div>
            <label className={labelClass}>Tiempo estimado de entrega</label>
            <input className={inputClass} value={form.tiempo_entrega_estimado} onChange={set('tiempo_entrega_estimado')} placeholder="Ej: 24 a 48 horas" />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.acepta_contraentrega}
              onChange={(e) => setForm((f) => ({ ...f, acepta_contraentrega: e.target.checked }))}
              className="w-4 h-4 accent-gray-700"
            />
            <span className="text-sm text-gray-700">Acepto pago contraentrega</span>
          </label>

          <div>
            <label className={labelClass}>Dirección de tu oficina (si tienes)</label>
            <input className={inputClass} value={form.direccion} onChange={set('direccion')} />
          </div>

          <div>
            <label className={labelClass}>NIT (opcional)</label>
            <input className={inputClass} value={form.nit} onChange={set('nit')} />
          </div>
        </div>
      </div>

      {!transportadora.activo && (
        <p className="text-amber-600 text-xs bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">Tu registro está pendiente de revisión — cuando lo activemos, empezarás a ver envíos asignados acá.</p>
      )}
      {error && <p className="text-red-600 text-sm text-center">{error}</p>}
      <button
        type="button"
        onClick={guardar}
        disabled={guardando}
        className="w-full py-3.5 text-white font-bold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-sm cursor-pointer"
        style={{ backgroundColor: ACCENT }}
      >
        {guardando ? 'Guardando...' : guardado ? '✓ Guardado' : 'Guardar cambios'}
      </button>
    </div>
  )
}

function PerfilResumenSection({ transportadora, onEditar }) {
  const zonas = Array.isArray(transportadora.zonas_cobertura) ? transportadora.zonas_cobertura : []
  const cargas = Array.isArray(transportadora.tipos_carga) ? transportadora.tipos_carga : []
  const vehiculos = Array.isArray(transportadora.tipos_vehiculo) ? transportadora.tipos_vehiculo : []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-black text-zinc-900">Información de la transportadora</h2>
        <button
          type="button"
          onClick={onEditar}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-bold text-zinc-800 cursor-pointer"
        >
          <Pencil size={12} style={{ color: ACCENT }} />
          <span>Editar datos</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3">
          <p className="text-[11px] font-bold text-zinc-400">WhatsApp de contacto</p>
          <p className="font-bold text-zinc-900 mt-0.5">{transportadora.whatsapp || 'Sin registrar'}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3">
          <p className="text-[11px] font-bold text-zinc-400">Correo electrónico</p>
          <p className="font-bold text-zinc-900 mt-0.5 truncate">{transportadora.email || 'Sin registrar'}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3">
          <p className="text-[11px] font-bold text-zinc-400">Horario habitual</p>
          <p className="font-bold text-zinc-900 mt-0.5">{transportadora.horario_texto || 'No especificado'}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3">
          <p className="text-[11px] font-bold text-zinc-400">Tiempo estimado de entrega</p>
          <p className="font-bold text-zinc-900 mt-0.5">{transportadora.tiempo_entrega_estimado || 'No especificado'}</p>
        </div>
        {transportadora.direccion && (
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 sm:col-span-2">
            <p className="text-[11px] font-bold text-zinc-400">Dirección de oficina</p>
            <p className="font-bold text-zinc-900 mt-0.5">{transportadora.direccion}</p>
          </div>
        )}
      </div>

      <div>
        <p className="text-xs font-bold text-zinc-500 mb-2">Zonas de cobertura</p>
        {zonas.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {zonas.map((z) => (
              <span key={z} className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-bold">
                {ZONAS_FLETE[z] || z}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-zinc-400">Aún no has seleccionado zonas.</p>
        )}
      </div>

      {(cargas.length > 0 || vehiculos.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-zinc-100">
          {cargas.length > 0 && (
            <div>
              <p className="text-xs font-bold text-zinc-500 mb-1.5">Tipos de carga</p>
              <div className="flex flex-wrap gap-1.5">
                {cargas.map((c) => (
                  <span key={c} className="px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-700 text-[11px] font-semibold">{c}</span>
                ))}
              </div>
            </div>
          )}
          {vehiculos.length > 0 && (
            <div>
              <p className="text-xs font-bold text-zinc-500 mb-1.5">Vehículos</p>
              <div className="flex flex-wrap gap-1.5">
                {vehiculos.map((v) => (
                  <span key={v} className="px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-700 text-[11px] font-semibold">{v}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-zinc-100 text-xs text-zinc-600">
        <span className={`inline-flex items-center gap-1 font-bold ${transportadora.acepta_contraentrega !== false ? 'text-emerald-700' : 'text-zinc-500'}`}>
          <CheckCircle2 size={13} />
          {transportadora.acepta_contraentrega !== false ? 'Acepta pago contraentrega' : 'No maneja contraentrega'}
        </span>
        {transportadora.nit && <span>· NIT: <strong>{transportadora.nit}</strong></span>}
      </div>
    </div>
  )
}

const SIGUIENTE_ESTADO = { asignado: 'recogido', recogido: 'entregado' }
const LABEL_ACCION = { asignado: '📦 Recogí el paquete', recogido: '✅ Entregado al cliente' }

function TarifasSection({ token, transportadora, onSaved }) {
  const zonasActivas = (Array.isArray(transportadora.zonas_cobertura) && transportadora.zonas_cobertura.length > 0
    ? transportadora.zonas_cobertura.filter((z) => ZONAS_FLETE[z])
    : Object.keys(ZONAS_FLETE))

  const [tabla, setTabla] = useState(() => {
    const raw = transportadora.flete_tabla
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  })
  const [origen, setOrigen] = useState(() => {
    if (transportadora.municipio && zonasActivas.includes(transportadora.municipio)) return transportadora.municipio
    return zonasActivas[0] || 'chigorodo'
  })
  const [idaYVuelta, setIdaYVuelta] = useState(true)
  const [cargandoRef, setCargandoRef] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [guardado, setGuardado] = useState(false)
  const [error, setError] = useState(null)

  const setPrecio = (dest, valorStr) => {
    const limpio = String(valorStr || '').replace(/\D/g, '')
    const num = limpio ? Number(limpio) : 0
    setTabla((prev) => {
      const next = { ...prev }
      const filaOrig = { ...(next[origen] || {}) }
      if (num > 0) filaOrig[dest] = num
      else delete filaOrig[dest]
      next[origen] = filaOrig

      if (idaYVuelta && dest !== origen) {
        const filaDest = { ...(next[dest] || {}) }
        if (num > 0) filaDest[origen] = num
        else delete filaDest[origen]
        next[dest] = filaDest
      }
      return next
    })
  }

  const cargarReferencia = async () => {
    setCargandoRef(true)
    setError(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/visual/flete`)
      const d = await res.json()
      const ref = JSON.parse(d.flete_tabla || '{}')
      const filtrada = {}
      for (const o of zonasActivas) {
        if (!ref[o]) continue
        filtrada[o] = {}
        for (const dst of zonasActivas) {
          if (Number(ref[o][dst]) > 0) filtrada[o][dst] = Number(ref[o][dst])
        }
      }
      setTabla(filtrada)
    } catch {
      setError('No pudimos cargar las tarifas de referencia.')
    } finally {
      setCargandoRef(false)
    }
  }

  const guardarTarifas = async () => {
    setError(null)
    setGuardando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/transportadoras-editar-por-token`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, flete_tabla: tabla }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setGuardado(true)
      setTimeout(() => setGuardado(false), 2500)
      onSaved?.(data)
    } catch {
      setError('No pudimos guardar tus tarifas — intenta de nuevo.')
    } finally {
      setGuardando(false)
    }
  }

  const rutasConfiguradas = Object.values(tabla).reduce(
    (acc, destObj) => acc + Object.values(destObj || {}).filter((v) => Number(v) > 0).length,
    0
  )

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 text-xs text-blue-900 leading-relaxed">
        <p className="font-bold flex items-center gap-1.5 mb-1">
          <DollarSign size={14} style={{ color: ACCENT }} />
          Define tus propios precios de flete
        </p>
        <p className="text-blue-800/80">
          Las tiendas y usuarios de Ruta del Golfo verán exactamente tus tarifas al elegirte. Si dejas alguna ruta vacía, se usará la tarifa de referencia base.
        </p>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-gray-500">
          {rutasConfiguradas} {rutasConfiguradas === 1 ? 'ruta configurada' : 'rutas configuradas'}
        </span>
        <button
          type="button"
          onClick={cargarReferencia}
          disabled={cargandoRef}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-300 bg-white hover:bg-gray-50 text-[11px] font-bold text-gray-700 cursor-pointer disabled:opacity-60"
        >
          {cargandoRef ? <LoaderCircle size={12} className="animate-spin" /> : <Sparkles size={12} style={{ color: ACCENT }} />}
          <span>Cargar tarifas base</span>
        </button>
      </div>

      <div>
        <label className={labelClass}>Saliendo desde (origen)</label>
        <SelectLimpio
          value={origen}
          onChange={setOrigen}
          options={zonasActivas.map((key) => ({ value: key, label: ZONAS_FLETE[key] || key }))}
          placeholder="Selecciona origen..."
          className={inputClass}
        />
      </div>

      <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
        <input
          type="checkbox"
          checked={idaYVuelta}
          onChange={(e) => setIdaYVuelta(e.target.checked)}
          className="w-4 h-4 accent-blue-600"
        />
        <span>Aplicar el mismo precio en ida y vuelta automáticamente</span>
      </label>

      <div className="border border-gray-200 rounded-xl divide-y divide-gray-100 overflow-hidden bg-white">
        {zonasActivas.map((dest) => {
          const val = tabla?.[origen]?.[dest] || ''
          return (
            <div key={dest} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
              <div className="min-w-0">
                <p className="text-xs font-bold text-gray-900 truncate">
                  {dest === origen ? `${ZONAS_FLETE[dest]} (mismo municipio)` : ZONAS_FLETE[dest]}
                </p>
                <p className="text-[10px] text-gray-400">
                  {ZONAS_FLETE[origen]} → {ZONAS_FLETE[dest]}
                </p>
              </div>
              <div className="relative w-32 flex-shrink-0">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">$</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={val ? Number(val).toLocaleString('es-CO') : ''}
                  onChange={(e) => setPrecio(dest, e.target.value)}
                  placeholder="Ej: 12.000"
                  className="w-full bg-gray-50 border border-gray-300 rounded-lg pl-7 pr-2.5 py-1.5 text-right text-xs font-bold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          )
        })}
      </div>

      {error && <p className="text-red-600 text-xs text-center">{error}</p>}
      <button
        type="button"
        onClick={guardarTarifas}
        disabled={guardando}
        className="w-full py-3.5 text-white font-bold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-sm cursor-pointer"
        style={{ backgroundColor: ACCENT }}
      >
        {guardando ? 'Guardando...' : guardado ? '✓ Tarifas guardadas' : 'Guardar mis tarifas'}
      </button>
    </div>
  )
}

const ORIGEN_BADGE = {
  store:   { label: 'Store',   cls: 'bg-amber-100 text-amber-800 border-amber-200' },
  suple:   { label: 'Suple',   cls: 'bg-zinc-200 text-zinc-800 border-zinc-300' },
  supply:  { label: 'Supply',  cls: 'bg-blue-100 text-blue-800 border-blue-200' },
  directo: { label: 'Directo', cls: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
}

const ESTADO_META = {
  asignado:  { label: 'Por recoger', cls: 'bg-amber-100 text-amber-800 border-amber-200' },
  recogido:  { label: 'En camino',   cls: 'bg-blue-100 text-blue-800 border-blue-200' },
  entregado: { label: 'Entregado',   cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
}

function fmtHoraCorta(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
  } catch {
    return ''
  }
}

function limpiarTelCO(raw) {
  const d = String(raw || '').replace(/\D/g, '')
  if (!d) return ''
  return d.length === 10 && d.startsWith('3') ? `57${d}` : d
}

function buildMapsUrl({ lat, lng, direccion, municipio }) {
  if (Number.isFinite(Number(lat)) && Number.isFinite(Number(lng)) && (Number(lat) !== 0 || Number(lng) !== 0)) {
    return `https://www.google.com/maps/dir/?api=1&destination=${Number(lat)},${Number(lng)}`
  }
  const q = [direccion, ZONAS_FLETE[municipio] || municipio, 'Urabá, Antioquia, Colombia'].filter(Boolean).join(', ')
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`
}

function EnviosSection({ token, envios, refrescando, onRefrescar, onEstadoActualizado }) {
  const [filtro, setFiltro] = useState('activos')
  const [actualizando, setActualizando] = useState(null)
  const [confirmandoEntrega, setConfirmandoEntrega] = useState(null)
  const [errMsg, setErrMsg] = useState(null)

  const porRecoger = envios.filter((e) => e.estado === 'asignado')
  const enCamino = envios.filter((e) => e.estado === 'recogido')
  const entregados = envios.filter((e) => e.estado === 'entregado')
  const activos = envios.filter((e) => e.estado !== 'entregado')
  const totalFletes = envios.reduce((acc, e) => acc + (Number(e.monto_flete) || 0), 0)

  const listaFiltrada =
    filtro === 'activos' ? activos
      : filtro === 'asignado' ? porRecoger
      : filtro === 'recogido' ? enCamino
      : filtro === 'entregado' ? entregados
      : envios

  const avanzar = async (envio) => {
    const nuevoEstado = SIGUIENTE_ESTADO[envio.estado]
    if (!nuevoEstado) return
    setErrMsg(null)
    setActualizando(envio.id)
    try {
      const res = await fetch(`${PANEL_URL}/api/transportadoras-envios-estado-por-token`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, envio_id: envio.id, estado: nuevoEstado }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'No pudimos actualizar el estado — revisa tu conexión.')
      setConfirmandoEntrega(null)
      onEstadoActualizado?.(envio.id, data)
    } catch (err) {
      setErrMsg(err.message || 'Sin conexión — intenta de nuevo en unos segundos.')
    } finally {
      setActualizando(null)
    }
  }

  return (
    <div className="space-y-4">
      {/* KPIs rápidos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
          <p className="text-[11px] font-bold text-amber-700">Por recoger</p>
          <p className="text-xl font-black text-amber-900 mt-0.5">{porRecoger.length}</p>
        </div>
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3">
          <p className="text-[11px] font-bold text-blue-700">En camino</p>
          <p className="text-xl font-black text-blue-900 mt-0.5">{enCamino.length}</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
          <p className="text-[11px] font-bold text-emerald-700">Entregados</p>
          <p className="text-xl font-black text-emerald-900 mt-0.5">{entregados.length}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
          <p className="text-[11px] font-bold text-zinc-500">Fletes</p>
          <p className="text-base sm:text-lg font-black text-zinc-900 mt-0.5 truncate">
            ${totalFletes.toLocaleString('es-CO')}
          </p>
        </div>
      </div>

      {/* Filtros por estado + botón refrescar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { key: 'activos',   label: `Activos (${activos.length})` },
            { key: 'asignado',  label: `Por recoger (${porRecoger.length})` },
            { key: 'recogido',  label: `En camino (${enCamino.length})` },
            { key: 'entregado', label: `Entregados (${entregados.length})` },
            { key: 'todos',     label: `Todos (${envios.length})` },
          ].map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFiltro(f.key)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                filtro === f.key
                  ? 'text-white shadow-xs'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
              style={filtro === f.key ? { backgroundColor: ACCENT } : {}}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onRefrescar}
          disabled={refrescando}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-200 bg-white hover:bg-zinc-50 text-[11px] font-bold text-zinc-700 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw size={12} className={refrescando ? 'animate-spin' : ''} />
          <span>{refrescando ? 'Actualizando...' : 'Actualizar'}</span>
        </button>
      </div>

      {errMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 font-semibold">
          <AlertCircle size={14} className="shrink-0" />
          <span>{errMsg}</span>
        </div>
      )}

      {!listaFiltrada.length ? (
        <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/70 px-5 py-10 text-center space-y-1.5">
          <Truck size={26} className="mx-auto text-zinc-300" />
          <p className="text-sm font-bold text-zinc-600">
            {filtro === 'activos' ? 'No tienes envíos activos en este momento.' : 'No hay envíos en esta categoría.'}
          </p>
          <p className="text-xs text-zinc-400">
            Cuando una tienda o cliente te asigne una recogida, te avisaremos por WhatsApp y aparecerá aquí automáticamente.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {listaFiltrada.map((e) => {
            const origenMeta = ORIGEN_BADGE[e.origen_modulo] || ORIGEN_BADGE.store
            const estadoMeta = ESTADO_META[e.estado] || ESTADO_META.asignado
            const telTienda = limpiarTelCO(e.tienda_whatsapp)
            const telCliente = limpiarTelCO(e.cliente_telefono)
            const mapsTienda = buildMapsUrl({ lat: e.tienda_lat, lng: e.tienda_lng, direccion: e.tienda_direccion, municipio: e.municipio_origen })
            const mapsCliente = buildMapsUrl({ lat: e.cliente_lat, lng: e.cliente_lng, direccion: e.cliente_direccion, municipio: e.municipio_destino })
            const fleteNum = Number(e.monto_flete) || 0
            const prodContra = e.cobra_producto_destinatario ? (Number(e.monto_producto) || 0) : 0
            const totalCobrarCliente = (e.cobrar_flete_cliente ? fleteNum : 0) + prodContra

            return (
              <div key={e.id} className="rounded-2xl border border-zinc-200 bg-white shadow-xs overflow-hidden">
                {/* Cabecera de tarjeta */}
                <div className="px-4 py-3 bg-zinc-50/90 border-b border-zinc-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-zinc-900">Envío #{e.id}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${origenMeta.cls}`}>
                      {origenMeta.label}
                    </span>
                    {e.created_at && (
                      <span className="text-[10px] text-zinc-400 inline-flex items-center gap-1">
                        <Clock size={10} /> {fmtHoraCorta(e.created_at)}
                      </span>
                    )}
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${estadoMeta.cls}`}>
                    {estadoMeta.label}
                  </span>
                </div>

                <div className="p-4 space-y-3.5">
                  {/* Timeline visual de 3 pasos */}
                  <div className="grid grid-cols-3 gap-1 text-center">
                    {[
                      { key: 'asignado',  label: 'Asignado',  hora: e.created_at,   done: true },
                      { key: 'recogido',  label: 'Recogido',  hora: e.recogido_at,  done: e.estado === 'recogido' || e.estado === 'entregado' },
                      { key: 'entregado', label: 'Entregado', hora: e.entregado_at, done: e.estado === 'entregado' },
                    ].map((paso) => (
                      <div key={paso.key} className="flex flex-col items-center">
                        <div className={`w-full h-1.5 rounded-full mb-1 ${paso.done ? 'bg-blue-600' : 'bg-zinc-200'}`} />
                        <span className={`text-[10px] font-bold ${paso.done ? 'text-zinc-900' : 'text-zinc-400'}`}>{paso.label}</span>
                        {paso.hora && <span className="text-[9px] text-zinc-400">{fmtHoraCorta(paso.hora)}</span>}
                      </div>
                    ))}
                  </div>

                  {/* Ruta unificada: Recoger en → Entregar a (1 solo envío con línea vertical conectora) */}
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 space-y-3">
                    {/* Origen */}
                    <div className="relative pl-6">
                      <span className="absolute left-0 top-0.5 w-4 h-4 rounded-full bg-amber-500 border-2 border-white shadow-xs" />
                      <span className="absolute left-[7px] top-5 bottom-[-16px] w-[2px] bg-zinc-300" />
                      <p className="text-[11px] font-bold text-amber-800">
                        Recoger en · {e.tienda_nombre_display}
                      </p>
                      <p className="text-xs font-bold text-zinc-900 leading-snug mt-0.5">
                        {e.tienda_direccion || 'Sin dirección exacta — coordina por WhatsApp'}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {ZONAS_FLETE[e.municipio_origen] || e.municipio_origen}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {telTienda && (
                          <>
                            <a
                              href={`https://wa.me/${telTienda}?text=${encodeURIComponent(`Hola ${e.tienda_nombre_display}, soy tu transportadora de Ruta del Golfo por el envío #${e.id}.`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold hover:bg-emerald-100"
                            >
                              <MessageCircle size={11} /> WhatsApp
                            </a>
                            <a
                              href={`tel:+${telTienda}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-zinc-200 text-zinc-700 text-[11px] font-bold hover:bg-zinc-100"
                            >
                              <Phone size={11} /> Llamar
                            </a>
                          </>
                        )}
                        <a
                          href={mapsTienda}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-zinc-200 text-zinc-800 text-[11px] font-bold hover:bg-zinc-100"
                        >
                          <Navigation size={11} style={{ color: ACCENT }} /> Ir con Maps
                        </a>
                      </div>
                    </div>

                    <div className="border-t border-dashed border-zinc-200 ml-6" />

                    {/* Destino */}
                    <div className="relative pl-6">
                      <span className="absolute left-0 top-0.5 w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-xs" />
                      <p className="text-[11px] font-bold text-blue-800">
                        Entregar a · {e.cliente_nombre || 'Cliente'}
                      </p>
                      <p className="text-xs font-bold text-zinc-900 leading-snug mt-0.5">
                        {e.cliente_direccion || 'Sin dirección exacta — coordina por WhatsApp'}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {ZONAS_FLETE[e.municipio_destino] || e.municipio_destino}
                        {e.cliente_telefono ? ` · ${e.cliente_telefono}` : ''}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {telCliente && (
                          <>
                            <a
                              href={`https://wa.me/${telCliente}?text=${encodeURIComponent(`Hola ${e.cliente_nombre || ''}, soy el mensajero de Ruta del Golfo con tu pedido #${e.id}.`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold hover:bg-emerald-100"
                            >
                              <MessageCircle size={11} /> WhatsApp
                            </a>
                            <a
                              href={`tel:+${telCliente}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-zinc-200 text-zinc-700 text-[11px] font-bold hover:bg-zinc-100"
                            >
                              <Phone size={11} /> Llamar
                            </a>
                          </>
                        )}
                        <a
                          href={mapsCliente}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-zinc-200 text-zinc-800 text-[11px] font-bold hover:bg-zinc-100"
                        >
                          <Navigation size={11} style={{ color: ACCENT }} /> Ir con Maps
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Descripción del paquete (si viene en envío directo) */}
                  {e.descripcion_paquete && (
                    <div className="rounded-xl bg-indigo-50/60 border border-indigo-100 px-3 py-2 text-xs text-indigo-900">
                      <span className="font-bold">Contenido:</span> {e.descripcion_paquete}
                    </div>
                  )}

                  {/* Resumen de cobro */}
                  <div className={`rounded-xl px-3.5 py-2.5 text-xs border ${
                    totalCobrarCliente > 0 ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}>
                    <div className="flex items-start gap-2">
                      <Package size={14} className="shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="font-black">
                          {e.cobrar_flete_cliente
                            ? `Cobra $${fleteNum.toLocaleString('es-CO')} de flete al cliente al entregar`
                            : `Flete pagado por la tienda ($${fleteNum.toLocaleString('es-CO')}) — cóbralo a ${e.tienda_nombre_display} al recoger`}
                        </p>
                        {prodContra > 0 && (
                          <p className="font-black text-amber-950">
                            + Recaudo del producto contraentrega: ${prodContra.toLocaleString('es-CO')} (Total a cobrar al cliente: ${totalCobrarCliente.toLocaleString('es-CO')})
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Acción de cambio de estado (con confirmación en entrega) */}
                  {e.estado === 'asignado' && (
                    <button
                      type="button"
                      onClick={() => avanzar(e)}
                      disabled={actualizando === e.id}
                      className="w-full py-3 text-white text-xs font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
                      style={{ backgroundColor: ACCENT }}
                    >
                      {actualizando === e.id ? 'Actualizando...' : LABEL_ACCION.asignado}
                    </button>
                  )}

                  {e.estado === 'recogido' && (
                    confirmandoEntrega === e.id ? (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-2">
                        <p className="text-xs font-bold text-emerald-900 text-center">
                          ¿Confirmas que ya entregaste este pedido? Se enviará aviso por WhatsApp al cliente.
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmandoEntrega(null)}
                            className="py-2 rounded-lg border border-zinc-300 bg-white text-zinc-700 text-xs font-bold cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => avanzar(e)}
                            disabled={actualizando === e.id}
                            className="py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer disabled:opacity-60"
                          >
                            {actualizando === e.id ? 'Confirmando...' : 'Sí, entregado'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmandoEntrega(e.id)}
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                      >
                        {LABEL_ACCION.recogido}
                      </button>
                    )
                  )}

                  {e.estado === 'entregado' && (
                    <p className="text-center text-emerald-700 text-xs font-bold flex items-center justify-center gap-1.5 py-1">
                      <CheckCircle2 size={14} /> Entregado{e.entregado_at ? ` · ${fmtHoraCorta(e.entregado_at)}` : ''}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function TransportadoraPanelPage() {
  const loaderData = useLoaderData()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [transportadora, setTransportadora] = useState(loaderData.transportadora)
  const [envios, setEnvios] = useState(loaderData.envios || [])
  const [refrescando, setRefrescando] = useState(false)
  const { token, error } = loaderData
  const [vista, setVista] = useState('perfil')
  const [editarAbierto, setEditarAbierto] = useState(false)
  const [shareCopiado, setShareCopiado] = useState(false)

  const compartirPerfilPublico = async () => {
    if (!transportadora?.id || typeof window === 'undefined') return
    const url = `${window.location.origin}/transportadoras/${transportadora.id}`
    if (navigator.share) {
      try {
        await navigator.share({ title: `${transportadora.nombre} · Ruta del Golfo`, url })
        return
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareCopiado(true)
      setTimeout(() => setShareCopiado(false), 2000)
    } catch {}
  }

  // Sincroniza estado si el loader cambia (ej. redirección automática con token guardado)
  useEffect(() => {
    setTransportadora(loaderData.transportadora)
    setEnvios(loaderData.envios || [])
  }, [loaderData.transportadora, loaderData.envios])

  const refrescarEnvios = async () => {
    if (!token) return
    setRefrescando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/transportadoras-envios-por-token?token=${encodeURIComponent(token)}`)
      if (res.ok) setEnvios(await res.json())
    } catch {} finally {
      setRefrescando(false)
    }
  }

  // Auto-refresco silencioso cada 45s cuando la pestaña está activa
  useEffect(() => {
    if (!token || !transportadora) return
    const id = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        refrescarEnvios()
      }
    }, 45000)
    return () => clearInterval(id)
  }, [token, transportadora])

  // Recordar sesión de la transportadora en este navegador (igual que Mi Supply / Mi Tienda / Mi Suple)
  useEffect(() => {
    try {
      if (token && loaderData.transportadora) {
        localStorage.setItem(RDG_TOKEN_KEY, token)
      } else if (token && error) {
        localStorage.removeItem(RDG_TOKEN_KEY)
      } else if (!token) {
        const guardado = localStorage.getItem(RDG_TOKEN_KEY)
        if (guardado) {
          navigate(`/transportadoras/mi-panel?token=${encodeURIComponent(guardado)}`, { replace: true })
        }
      }
    } catch {}
  }, [token, loaderData.transportadora, error, navigate])

  const cerrarSesion = () => {
    try { localStorage.removeItem(RDG_TOKEN_KEY) } catch {}
    navigate('/transportadoras/mi-panel', { replace: true })
  }

  const activosCount = envios.filter((e) => e.estado !== 'entregado').length

  return (
    <div className="min-h-screen bg-zinc-50 text-gray-900 flex flex-col">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-2xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          <a
            href="https://rutadelgolfo.inkognito-ecosystem.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 min-w-0 group"
          >
            <img src={logoRutaDelGolfo} alt="Ruta del Golfo" className="w-9 h-9 object-contain shrink-0" />
            <div className="min-w-0">
              <p className="font-black tracking-wide text-sm leading-tight group-hover:opacity-80 transition-opacity truncate" style={{ color: ACCENT }}>
                Ruta del Golfo
              </p>
              <p className="text-[11px] font-medium text-zinc-500 truncate">
                Red logística oficial · INKognito Ecosystem
              </p>
            </div>
          </a>

          {token && transportadora && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={compartirPerfilPublico}
                aria-label="Compartir mi perfil público"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-bold text-zinc-700 transition-colors cursor-pointer"
              >
                {shareCopiado ? <Check size={14} className="text-emerald-600" /> : <Share2 size={14} />}
                <span className="hidden sm:inline">{shareCopiado ? 'Copiado' : 'Compartir'}</span>
              </button>
              <button
                type="button"
                onClick={() => setEditarAbierto(true)}
                aria-label="Editar mi perfil"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-bold text-zinc-700 transition-colors cursor-pointer"
              >
                <Menu size={15} />
                <span className="hidden sm:inline">Editar</span>
              </button>
              <button
                type="button"
                onClick={cerrarSesion}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                <LogOut size={14} />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="flex-1 pt-4 max-w-2xl mx-auto px-4 pb-10 w-full">
        {!token || !transportadora ? (
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 max-w-md mx-auto mt-4 shadow-xs">
            {error && <p className="text-red-600 text-sm text-center mb-4">{error}</p>}
            <PedirLinkForm />
            <p className="text-center text-xs text-gray-500 mt-6">
              ¿Aún no estás registrado?{' '}
              <Link to="/transportadoras/unete" className="font-bold hover:underline" style={{ color: ACCENT }}>
                Registra tu transportadora →
              </Link>
            </p>
          </div>
        ) : (
          <>
            {searchParams.get('bienvenida') === '1' && !transportadora.activo && (
              <p className="text-green-700 text-xs font-semibold bg-green-50 border border-green-200 rounded-xl px-3.5 py-2.5 mb-4 text-center">
                ¡Correo confirmado! Tu registro está en revisión — ya puedes completar tu perfil y tarifas mientras te activamos.
              </p>
            )}

            {/* HERO DEL PERFIL DE LA TRANSPORTADORA (estilo tienda Supply) */}
            <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden shadow-xs mb-4">
              <div className="relative h-32 sm:h-40 w-full bg-gradient-to-r from-[#003b99] via-[#0057D9] to-[#0ea5e9]">
                {transportadora.foto_portada && (
                  <img src={transportadora.foto_portada} alt={transportadora.nombre} className="w-full h-full object-cover" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                <span className={`absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold backdrop-blur-xs ${
                  transportadora.activo
                    ? 'bg-emerald-500/90 text-white'
                    : 'bg-amber-400/95 text-amber-950'
                }`}>
                  <ShieldCheck size={12} />
                  {transportadora.activo ? 'Aliado oficial · Ruta del Golfo' : 'Registro en revisión'}
                </span>
              </div>

              <div className="px-4 sm:px-5 pb-4">
                <div className="flex items-end gap-3.5 -mt-10 relative z-10 mb-2.5">
                  <div className="w-20 h-20 rounded-full border-4 border-white bg-white shadow-md overflow-hidden shrink-0 flex items-center justify-center">
                    {transportadora.logo_url ? (
                      <img src={transportadora.logo_url} alt={transportadora.nombre} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white font-black text-2xl" style={{ backgroundColor: ACCENT }}>
                        {(transportadora.nombre || 'T')[0].toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 pb-0.5">
                    <h1 className="text-base sm:text-lg font-black text-zinc-900 leading-tight truncate">
                      {transportadora.nombre}
                    </h1>
                    <p className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5">
                      <MapPin size={12} style={{ color: ACCENT }} className="shrink-0" />
                      <span className="truncate">
                        Sede: {ZONAS_FLETE[transportadora.municipio] || transportadora.municipio || 'Urabá'}
                        {Array.isArray(transportadora.zonas_cobertura) && transportadora.zonas_cobertura.length > 0
                          ? ` · ${transportadora.zonas_cobertura.length} zonas cubiertas`
                          : ''}
                      </span>
                    </p>
                  </div>
                </div>
                {transportadora.bio && (
                  <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">{transportadora.bio}</p>
                )}
              </div>
            </div>

            {/* Pestañas: Mi perfil primero a la izquierda → Envíos → Mis tarifas */}
            <div className="bg-white rounded-2xl border border-zinc-200 p-1.5 grid grid-cols-3 gap-1 mb-5 shadow-xs">
              <button
                type="button"
                onClick={() => setVista('perfil')}
                className={`py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  vista === 'perfil' ? 'text-white shadow-xs' : 'text-zinc-500 hover:text-zinc-900'
                }`}
                style={vista === 'perfil' ? { backgroundColor: ACCENT } : {}}
              >
                Mi perfil
              </button>
              <button
                type="button"
                onClick={() => setVista('envios')}
                className={`py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  vista === 'envios' ? 'text-white shadow-xs' : 'text-zinc-500 hover:text-zinc-900'
                }`}
                style={vista === 'envios' ? { backgroundColor: ACCENT } : {}}
              >
                <span>Envíos</span>
                {activosCount > 0 && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none ${vista === 'envios' ? 'bg-white/25 text-white' : 'bg-amber-100 text-amber-800'}`}>
                    {activosCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setVista('tarifas')}
                className={`py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  vista === 'tarifas' ? 'text-white shadow-xs' : 'text-zinc-500 hover:text-zinc-900'
                }`}
                style={vista === 'tarifas' ? { backgroundColor: ACCENT } : {}}
              >
                Mis tarifas
              </button>
            </div>

            {vista === 'envios' ? (
              <EnviosSection
                token={token}
                envios={envios}
                refrescando={refrescando}
                onRefrescar={refrescarEnvios}
                onEstadoActualizado={(envioId, updated) => {
                  setEnvios((prev) =>
                    prev.map((item) =>
                      item.id === envioId
                        ? {
                            ...item,
                            estado: updated?.estado || SIGUIENTE_ESTADO[item.estado] || item.estado,
                            recogido_at: updated?.recogido_at || item.recogido_at,
                            entregado_at: updated?.entregado_at || item.entregado_at,
                          }
                        : item
                    )
                  )
                }}
              />
            ) : vista === 'tarifas' ? (
              <div className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-5 shadow-xs">
                <TarifasSection token={token} transportadora={transportadora} onSaved={(nuevo) => setTransportadora((t) => ({ ...t, ...nuevo }))} />
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-5 shadow-xs">
                <PerfilResumenSection transportadora={transportadora} onEditar={() => setEditarAbierto(true)} />
              </div>
            )}

            {/* Drawer lateral para editar perfil (abierto desde el botón hamburguesa o Editar datos) */}
            {editarAbierto && (
              <div className="fixed inset-0 z-[70] bg-black/60 flex items-stretch justify-end" onClick={() => setEditarAbierto(false)}>
                <div className="bg-white w-full sm:max-w-md h-full overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                  <div className="sticky top-0 z-10 bg-white border-b border-zinc-200 px-4 sm:px-5 py-3.5 flex items-center justify-between gap-2">
                    <p className="text-sm font-black text-zinc-900">Editar mi perfil</p>
                    <button type="button" onClick={() => setEditarAbierto(false)} aria-label="Cerrar" className="text-zinc-400 hover:text-zinc-700 cursor-pointer">
                      <X size={20} />
                    </button>
                  </div>
                  <div className="p-4 sm:p-5">
                    <PerfilSection
                      token={token}
                      transportadora={transportadora}
                      onSaved={(nuevo) => {
                        setTransportadora((t) => ({ ...t, ...nuevo }))
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <footer className="border-t border-zinc-200 bg-white py-5 px-4">
        <div className="max-w-2xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-gray-400 text-[12px] gap-2">
          <p className="text-[10px] sm:text-[12px] whitespace-nowrap">© {new Date().getFullYear()} Ruta del Golfo — Todos los derechos reservados.</p>
          <span className="text-gray-300">Desarrollado por INKognito</span>
        </div>
      </footer>
    </div>
  )
}
