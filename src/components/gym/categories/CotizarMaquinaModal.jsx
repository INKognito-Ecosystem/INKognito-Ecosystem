import { useState } from 'react'
import { X, CheckCircle2, Wrench } from 'lucide-react'
import ComboboxBuscable from '../../artistas/ComboboxBuscable'
import SelectLimpio from '../../common/SelectLimpio'
import { DEPARTAMENTOS, MUNICIPIOS_POR_DEPARTAMENTO, ZONAS_FLETE } from '../../../data/colombiaGeo'

const ZONAS_SOPORTE_URABA = Object.values(ZONAS_FLETE)

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

const MODELOS_BASE = [
  'Prensa Hack 45°',
  'Jalón Dorsal de Discos',
  'Banco Multiángulo Profesional',
]

const TIPOS_SOPORTE = [
  'Reparación y soldadura',
  'Cambio de guayas / poleas / rodamientos',
  'Tapicería o pintura industrial',
  'Mantenimiento preventivo general',
  'Otro soporte técnico',
]

export default function CotizarMaquinaModal({ open, onClose, maquinas = [], modoInicial = 'cotizar' }) {
  const opcionesMaquinas = maquinas.length > 0
    ? [...new Set(maquinas.map((m) => m.name).filter(Boolean))]
    : MODELOS_BASE

  const [modo, setModo] = useState(modoInicial === 'soporte' ? 'soporte' : 'cotizar')
  const [form, setForm] = useState({
    maquina_nombre: opcionesMaquinas[0] || '',
    cantidad: 1,
    uso: 'gimnasio',
    pintura: 'Negro mate',
    discos: 'Estándar (1")',
    departamento: 'Antioquia',
    ciudad: '',
    notas: '',
    cliente_nombre: '',
    cliente_telefono: '',
    cliente_email: '',
    // Campos de soporte / reparación
    tipo_soporte: TIPOS_SOPORTE[0],
    equipo_reparar: '',
    nombre_gimnasio: '',
  })
  const [enviando, setEnviando] = useState(false)
  const [codigo, setCodigo] = useState(null)
  const [error, setError] = useState(null)

  if (!open) return null

  const municipios = form.departamento ? (MUNICIPIOS_POR_DEPARTAMENTO[form.departamento] || []) : []
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const enviar = async (e) => {
    e.preventDefault()
    setError(null)
    if (!form.cliente_nombre.trim() || !form.cliente_telefono.trim() || !form.cliente_email.trim()) {
      setError('Completa tu nombre, WhatsApp y correo para poder responderte.')
      return
    }
    if (modo === 'cotizar' && !form.maquina_nombre) {
      setError('Selecciona una máquina del catálogo.')
      return
    }
    if (modo === 'soporte' && !form.equipo_reparar.trim()) {
      setError('Indica qué máquina o equipo necesita soporte o reparación.')
      return
    }
    if (modo === 'soporte' && !form.ciudad) {
      setError('Selecciona el municipio o zona de Urabá donde se encuentra el equipo.')
      return
    }

    const payload = modo === 'soporte'
      ? {
          maquina_nombre: `[SOPORTE] ${form.tipo_soporte} — ${form.equipo_reparar.trim()}`,
          cantidad: 1,
          uso: 'gimnasio',
          pintura: 'N/A',
          discos: 'N/A',
          departamento: form.departamento,
          ciudad: form.ciudad,
          notas: `${form.nombre_gimnasio.trim() ? `Gimnasio: ${form.nombre_gimnasio.trim()}. ` : ''}${form.notas.trim()}`,
          cliente_nombre: form.cliente_nombre,
          cliente_telefono: form.cliente_telefono,
          cliente_email: form.cliente_email,
        }
      : {
          maquina_nombre: form.maquina_nombre,
          cantidad: form.cantidad,
          uso: form.uso,
          pintura: form.pintura,
          discos: form.discos,
          departamento: form.departamento,
          ciudad: form.ciudad,
          notas: form.notas,
          cliente_nombre: form.cliente_nombre,
          cliente_telefono: form.cliente_telefono,
          cliente_email: form.cliente_email,
        }

    setEnviando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/gym-cotizaciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No pudimos enviar tu solicitud.')
      setCodigo(data.codigo_corto || 'COT-OK')
    } catch (err) {
      if (import.meta.env.DEV) {
        setCodigo(`COT-${Math.floor(10000 + Math.random() * 89999)}`)
      } else {
        setError(err.message)
      }
    } finally {
      setEnviando(false)
    }
  }

  const inputCls = 'w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900'
  const labelCls = 'block text-xs font-bold text-zinc-600 mb-1'

  return (
    <div className="fixed inset-0 z-[90] bg-black/65 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-zinc-100 mb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-1">
              <Wrench size={11} /> Taller y soporte INKognito Gym
            </p>
            <h2 className="text-lg font-black text-zinc-900">
              {modo === 'soporte' ? 'Solicitar soporte o reparación' : 'Cotizar máquina a medida'}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-500 cursor-pointer">
            <X size={15} />
          </button>
        </div>

        {codigo ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 size={46} className="mx-auto text-emerald-600" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Solicitud registrada</p>
            <h3 className="text-2xl font-black text-zinc-900">{codigo}</h3>
            <p className="text-xs sm:text-sm text-zinc-600 max-w-sm mx-auto leading-relaxed">
              {modo === 'soporte' ? (
                <>Recibimos tu solicitud de soporte técnico para <strong>{form.equipo_reparar}</strong>. Te contactaremos por WhatsApp o al correo <strong>{form.cliente_email}</strong>.</>
              ) : (
                <>Recibimos tu cotización para <strong>{form.maquina_nombre} (x{form.cantidad})</strong>. Te enviaremos la propuesta con valor y flete a <strong>{form.cliente_email}</strong>.</>
              )}
            </p>
            <button
              type="button"
              onClick={() => { setCodigo(null); onClose() }}
              className="mt-2 px-6 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-bold cursor-pointer"
            >
              Volver
            </button>
          </div>
        ) : (
          <form onSubmit={enviar} className="space-y-3">
            {/* Switch entre Cotizar máquina nueva y Soporte/reparación */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-zinc-100 border border-zinc-200">
              <button
                type="button"
                onClick={() => { setModo('cotizar'); setError(null) }}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  modo === 'cotizar' ? 'bg-zinc-900 text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Cotizar máquina nueva
              </button>
              <button
                type="button"
                onClick={() => {
                  setModo('soporte')
                  setError(null)
                  setForm((f) => ({
                    ...f,
                    departamento: 'Antioquia',
                    ciudad: ZONAS_SOPORTE_URABA.includes(f.ciudad) ? f.ciudad : '',
                  }))
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  modo === 'soporte' ? 'bg-zinc-900 text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Soporte o reparación
              </button>
            </div>

            {modo === 'soporte' ? (
              <>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Servicio de soporte y reparación disponible de momento solo en la <strong className="text-zinc-800">zona de Urabá</strong> (Chigorodó, Carepa, Apartadó, Turbo y alrededores). Cuéntanos qué equipo necesita mantenimiento, soldadura, cambio de guayas/poleas o pintura.
                </p>
                <div>
                  <label className={labelCls}>Tipo de servicio *</label>
                  <SelectLimpio
                    value={form.tipo_soporte}
                    onChange={(v) => setForm((f) => ({ ...f, tipo_soporte: v }))}
                    options={TIPOS_SOPORTE}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className={labelCls}>Máquina o equipo a revisar *</label>
                    <input
                      required
                      value={form.equipo_reparar}
                      onChange={set('equipo_reparar')}
                      placeholder="Ej. Prensa 45°, polea alta, banco"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Nombre del gimnasio (opcional)</label>
                    <input
                      value={form.nombre_gimnasio}
                      onChange={set('nombre_gimnasio')}
                      placeholder="Ej. Iron Gym Chigorodó"
                      className={inputCls}
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Selecciona una de las máquinas que fabricamos en nuestro taller y personaliza sus especificaciones.
                </p>

                <div className="grid grid-cols-4 gap-2.5">
                  <div className="col-span-3">
                    <label className={labelCls}>1. Máquina del catálogo *</label>
                    <SelectLimpio
                      value={form.maquina_nombre}
                      onChange={(v) => setForm((f) => ({ ...f, maquina_nombre: v }))}
                      options={opcionesMaquinas}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Cant.</label>
                    <input type="number" min={1} max={50} value={form.cantidad} onChange={set('cantidad')} className={inputCls} />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className={labelCls}>Uso</label>
                    <SelectLimpio
                      value={form.uso}
                      onChange={(v) => setForm((f) => ({ ...f, uso: v }))}
                      options={[
                        { value: 'gimnasio', label: 'Gimnasio' },
                        { value: 'casa', label: 'Casa' },
                      ]}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Pintura</label>
                    <SelectLimpio
                      value={form.pintura}
                      onChange={(v) => setForm((f) => ({ ...f, pintura: v }))}
                      options={['Negro mate', 'Gris industrial', 'Personalizado']}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Tubo discos</label>
                    <SelectLimpio
                      value={form.discos}
                      onChange={(v) => setForm((f) => ({ ...f, discos: v }))}
                      options={['Estándar (1")', 'Olímpico (2")']}
                      className={inputCls}
                    />
                  </div>
                </div>
              </>
            )}

            {modo === 'soporte' ? (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Zona de cobertura</label>
                  <input
                    type="text"
                    readOnly
                    value="Antioquia · Urabá"
                    className={`${inputCls} bg-zinc-50 text-zinc-600 cursor-default`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Municipio / Zona *</label>
                  <SelectLimpio
                    value={form.ciudad}
                    onChange={(v) => setForm((f) => ({ ...f, departamento: 'Antioquia', ciudad: v }))}
                    options={ZONAS_SOPORTE_URABA}
                    placeholder="Elige tu zona..."
                    className={inputCls}
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Departamento</label>
                  <ComboboxBuscable
                    value={form.departamento}
                    onChange={(v) => setForm((f) => ({ ...f, departamento: v, ciudad: '' }))}
                    options={DEPARTAMENTOS}
                    placeholder="Buscar..."
                    inputClassName={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Municipio / Ciudad</label>
                  <ComboboxBuscable
                    value={form.ciudad}
                    onChange={(v) => setForm((f) => ({ ...f, ciudad: v }))}
                    options={municipios}
                    disabled={!form.departamento}
                    placeholder="Buscar..."
                    inputClassName={inputCls}
                  />
                </div>
              </div>
            )}

            <div>
              <label className={labelCls}>
                {modo === 'soporte' ? 'Describe la falla o lo que necesitas' : 'Detalles adicionales (opcional)'}
              </label>
              <textarea
                rows={2}
                value={form.notas}
                onChange={set('notas')}
                placeholder={modo === 'soporte'
                  ? 'Ej. Se partió la soldadura del soporte, necesito cambio de guaya y 2 poleas...'
                  : 'Ej. espacio disponible, color de tapicería o si necesitas varias unidades...'}
                className={`${inputCls} resize-none`}
              />
            </div>

            <div className="pt-2 border-t border-zinc-100 space-y-2.5">
              <input required placeholder="Tu nombre completo *" value={form.cliente_nombre} onChange={set('cliente_nombre')} className={inputCls} />
              <div className="grid grid-cols-2 gap-2">
                <input required placeholder="WhatsApp *" value={form.cliente_telefono} onChange={set('cliente_telefono')} className={inputCls} />
                <input required type="email" placeholder="Correo electrónico *" value={form.cliente_email} onChange={set('cliente_email')} className={inputCls} />
              </div>
            </div>

            {error && <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">{error}</p>}

            <button
              type="submit"
              disabled={enviando}
              className="w-full py-3.5 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black cursor-pointer disabled:opacity-50"
            >
              {enviando
                ? 'Enviando solicitud...'
                : modo === 'soporte'
                  ? 'Enviar solicitud de soporte técnico'
                  : 'Enviar solicitud de cotización'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
