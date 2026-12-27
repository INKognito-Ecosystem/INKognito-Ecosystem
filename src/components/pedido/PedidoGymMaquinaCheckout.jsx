import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, CreditCard, ShieldCheck, Wrench, Clock, Truck } from 'lucide-react'
import ComboboxBuscable from '../artistas/ComboboxBuscable'
import SelectLimpio from '../common/SelectLimpio'
import NavbarGym from '../gym/NavbarGym'
import { DEPARTAMENTOS, MUNICIPIOS_POR_DEPARTAMENTO } from '../../data/colombiaGeo'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

const parsePrecioCOP = (v) => {
  if (typeof v === 'number' && Number.isFinite(v)) return v
  const limpio = String(v || '').replace(/[^\d]/g, '')
  return limpio ? Number(limpio) : 0
}

export default function PedidoGymMaquinaCheckout({ items = [], total = 0 }) {
  const [pintura, setPintura] = useState('Negro')
  const [discos, setDiscos] = useState('Estándar (1")')
  const [modalidad, setModalidad] = useState('abono_50')
  const [form, setForm] = useState({
    cliente_nombre: '',
    cliente_documento: '',
    cliente_telefono: '',
    cliente_email: '',
    departamento: 'Antioquia',
    ciudad: '',
    direccion: '',
    notas: '',
  })
  const [pagando, setPagando] = useState(false)
  const [error, setError] = useState(null)

  const totalNum = Number(total) > 0
    ? Number(total)
    : items.reduce((acc, it) => acc + parsePrecioCOP(it.price) * (Number(it.qty) || 1), 0)
  const montoHoy = modalidad === 'total_100' ? totalNum : Math.round(totalNum * 0.5)
  const saldoPendiente = Math.max(0, totalNum - montoHoy)
  const municipios = form.departamento ? (MUNICIPIOS_POR_DEPARTAMENTO[form.departamento] || []) : []
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const iniciarPago = async (e) => {
    e.preventDefault()
    setError(null)
    if (!form.cliente_nombre.trim() || !form.cliente_telefono.trim() || !form.cliente_email.trim() || !form.ciudad) {
      setError('Completa tu nombre, teléfono, correo y municipio de entrega.')
      return
    }
    setPagando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/gym-maquina-checkout-mp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({ id: i.inventoryId, name: i.name, variant: i.variant, price: parsePrecioCOP(i.price), qty: Number(i.qty) || 1 })),
          modalidad_pago: modalidad,
          pintura,
          discos,
          ...form,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.init_point) throw new Error(data.error || 'No pudimos abrir Mercado Pago.')
      window.location.href = data.init_point
    } catch (err) {
      setError(err.message)
      setPagando(false)
    }
  }

  const inputCls = 'w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900'
  const labelCls = 'block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1'

  return (
    <>
      <NavbarGym shareTitle="Finalizar pedido — INKognito Gym Equipment" />
      <section className="min-h-screen bg-white text-zinc-900 pt-20 md:pt-24 pb-20 px-4">
      <div className="max-w-2xl mx-auto space-y-5">
        <Link to="/gym/maquinas-pedido" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900">
          <ArrowLeft size={14} /> Volver a INKognito Gym Equipment
        </Link>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-400">INKognito Gym Equipment · Pago online seguro</p>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 mt-0.5">Finalizar pedido bajo pedido</h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Personaliza el acabado de tu máquina y realiza tu pago en línea de forma segura con Mercado Pago (PSE, Nequi o tarjeta).
          </p>
        </div>

        {/* Resumen de máquinas */}
        <div className="-mx-4 sm:mx-0 rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-zinc-50 px-4 py-4 sm:p-4 space-y-2.5">
          <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500">Tu pedido ({items.length})</p>
          {items.map((it) => (
            <div key={it.key || it.name} className="flex items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="font-bold text-zinc-900 truncate">{it.name} × {it.qty}</span>
              <span className="font-black text-zinc-900 whitespace-nowrap">${(parsePrecioCOP(it.price) * (Number(it.qty) || 1)).toLocaleString('es-CO')}</span>
            </div>
          ))}
          <div className="pt-2 border-t border-zinc-200 flex items-center justify-between text-sm font-black text-zinc-900">
            <span>Subtotal fabricación</span>
            <span>${totalNum.toLocaleString('es-CO')} COP</span>
          </div>
          <div className="flex flex-wrap gap-3 text-[11px] text-zinc-500 pt-1">
            <span className="inline-flex items-center gap-1"><Clock size={12} /> Fabricación ~30 días</span>
            <span className="inline-flex items-center gap-1"><Truck size={12} /> Flete nacional coordinado al despacho</span>
          </div>
        </div>

        <form onSubmit={iniciarPago} className="space-y-5">
          {/* Especificaciones de taller */}
          <div className="-mx-4 sm:mx-0 rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white px-4 py-4 sm:p-4 space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-zinc-900 flex items-center gap-1.5">
              <Wrench size={14} /> 1. Especificaciones de fabricación
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Color de pintura</label>
                <SelectLimpio
                  value={pintura}
                  onChange={setPintura}
                  options={[
                    { value: 'Negro', label: 'Negro mate' },
                    { value: 'Gris', label: 'Gris industrial' },
                  ]}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Tubo para discos</label>
                <SelectLimpio
                  value={discos}
                  onChange={setDiscos}
                  options={['Estándar (1")', 'Olímpico (2")']}
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Modalidad de pago online */}
          <div className="-mx-4 sm:mx-0 rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white px-4 py-4 sm:p-4 space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-zinc-900 flex items-center gap-1.5">
              <CreditCard size={14} /> 2. ¿Cuánto deseas pagar hoy en línea?
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setModalidad('abono_50')}
                className={`text-left rounded-xl border-2 p-3.5 transition-colors cursor-pointer ${
                  modalidad === 'abono_50' ? 'border-zinc-900 bg-zinc-50' : 'border-zinc-200 bg-white hover:border-zinc-400'
                }`}
              >
                <p className="text-xs font-black text-zinc-900">Abono inicial 50 % (Recomendado)</p>
                <p className="text-lg font-black text-zinc-900 mt-0.5">${Math.round(totalNum * 0.5).toLocaleString('es-CO')} COP</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">Inicia fabricación hoy · 50 % restante antes del despacho.</p>
              </button>
              <button
                type="button"
                onClick={() => setModalidad('total_100')}
                className={`text-left rounded-xl border-2 p-3.5 transition-colors cursor-pointer ${
                  modalidad === 'total_100' ? 'border-zinc-900 bg-zinc-50' : 'border-zinc-200 bg-white hover:border-zinc-400'
                }`}
              >
                <p className="text-xs font-black text-zinc-900">Pago total 100 %</p>
                <p className="text-lg font-black text-zinc-900 mt-0.5">${totalNum.toLocaleString('es-CO')} COP</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">Dejas tu equipo pago por completo desde hoy.</p>
              </button>
            </div>
          </div>

          {/* Datos de entrega */}
          <div className="-mx-4 sm:mx-0 rounded-none sm:rounded-2xl border-y sm:border border-zinc-200 bg-white px-4 py-4 sm:p-4 space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-zinc-900">3. Tus datos y destino de entrega</p>
            <div className="grid sm:grid-cols-2 gap-2.5">
              <input required placeholder="Nombre completo *" value={form.cliente_nombre} onChange={set('cliente_nombre')} className={inputCls} />
              <input placeholder="Cédula / NIT" value={form.cliente_documento} onChange={set('cliente_documento')} className={inputCls} />
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              <input required placeholder="WhatsApp / Teléfono *" value={form.cliente_telefono} onChange={set('cliente_telefono')} className={inputCls} />
              <input required type="email" placeholder="Correo electrónico *" value={form.cliente_email} onChange={set('cliente_email')} className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <ComboboxBuscable
                value={form.departamento}
                onChange={(v) => setForm((f) => ({ ...f, departamento: v, ciudad: '' }))}
                options={DEPARTAMENTOS}
                placeholder="Departamento *"
                inputClassName={inputCls}
              />
              <ComboboxBuscable
                value={form.ciudad}
                onChange={(v) => setForm((f) => ({ ...f, ciudad: v }))}
                options={municipios}
                disabled={!form.departamento}
                placeholder="Municipio *"
                inputClassName={inputCls}
              />
            </div>
            <input placeholder="Dirección de entrega" value={form.direccion} onChange={set('direccion')} className={inputCls} />
            <textarea rows={2} placeholder="Notas adicionales para el taller (opcional)" value={form.notas} onChange={set('notas')} className={`${inputCls} resize-none`} />
          </div>

          {error && <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</p>}

          <div className="rounded-2xl bg-zinc-900 text-white p-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-300">{modalidad === 'total_100' ? 'Pagas hoy (100%)' : 'Abono hoy en línea (50%)'}</span>
              <span className="text-xl font-black">${montoHoy.toLocaleString('es-CO')} COP</span>
            </div>
            {saldoPendiente > 0 && (
              <p className="text-[11px] text-zinc-400">
                Saldo pendiente antes del despacho: <strong>${saldoPendiente.toLocaleString('es-CO')} COP</strong> (+ flete si aplica fuera de Urabá).
              </p>
            )}
            <button
              type="submit"
              disabled={pagando}
              className="w-full py-3.5 rounded-full bg-[#3483FA] hover:bg-[#2968C8] text-white text-xs font-black uppercase tracking-widest cursor-pointer disabled:opacity-50 transition-colors"
            >
              {pagando ? 'Abriendo Mercado Pago...' : 'Pagar en línea'}
            </button>
            <p className="text-[10.5px] text-zinc-400 text-center flex items-center justify-center gap-1">
              <ShieldCheck size={12} /> Pago seguro con PSE, Nequi, tarjeta débito y crédito · Confirmación automática.
            </p>
          </div>
        </form>
      </div>
    </section>
    </>
  )
}
