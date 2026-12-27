import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router'
import {
  CheckCircle2, Clock, Lock, ShieldCheck, ArrowLeft,
  Store, Package, Truck, CreditCard, Check, Loader2,
} from 'lucide-react'
import { ZONAS_FLETE, DEPARTAMENTOS, MUNICIPIOS_POR_DEPARTAMENTO, normalize } from '../../data/colombiaGeo'
import ComboboxBuscable from '../artistas/ComboboxBuscable'
import SelectLimpio from '../common/SelectLimpio'
import { leerDireccionGuardada, guardarDireccion } from '../../utils/direccionGuardada'
import { trackMetaEvent, generarMetaEventId, leerMetaCookies } from '../../lib/metaTracking'
import EnvioGratisBadge from './EnvioGratisBadge'
import logoSupply from '../../assets/milogo/supply.webp'
import logoStore from '../../assets/milogo/store.webp'
import logoSuple from '../../assets/milogo/gym.webp'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

// Carga el SDK de Mercado Pago una sola vez para toda la sesión del
// navegador (checkout embebido Payment Brick).
let mpSdkPromise = null
function cargarSdkMercadoPago() {
  if (window.MercadoPago) return Promise.resolve(window.MercadoPago)
  if (mpSdkPromise) return mpSdkPromise
  mpSdkPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://sdk.mercadopago.com/js/v2'
    script.onload = () => resolve(window.MercadoPago)
    script.onerror = () => { mpSdkPromise = null; reject(new Error('No se pudo cargar Mercado Pago')) }
    document.head.appendChild(script)
  })
  return mpSdkPromise
}

const COMPRAR_ENDPOINT = {
  supply: 'estudios-supply-comprar',
  store: 'estudios-tienda-comprar',
  suplementos: 'estudios-suple-comprar',
}

const SHIPPING_MODULES = ['store', 'suplementos']
const ADDRESS_MODULES = ['store', 'suplementos', 'supply']

const MODULE_THEME = {
  supply: {
    label: 'INKognito Supply',
    logo: logoSupply,
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200/80',
    stepActive: 'bg-blue-600 text-white',
    linkColor: 'text-blue-600 hover:text-blue-700',
    focusRing: 'focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15',
  },
  store: {
    label: 'INKognito Store',
    logo: logoStore,
    badgeBg: 'bg-amber-50 text-[#8F6F22] border-[#C9A84C]/40',
    stepActive: 'bg-[#1A2024] text-[#E6C767]',
    linkColor: 'text-[#9A7B2C] hover:text-zinc-900',
    focusRing: 'focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/20',
  },
  suplementos: {
    label: 'INKognito Suple',
    logo: logoSuple,
    badgeBg: 'bg-zinc-100 text-zinc-800 border-zinc-200',
    stepActive: 'bg-zinc-900 text-white',
    linkColor: 'text-zinc-800 hover:text-black',
    focusRing: 'focus:border-zinc-700 focus:ring-2 focus:ring-zinc-900/10',
  },
}

// Checkout profesional embebido para Supply, Store y Suple con Mercado Pago Payment Brick.
export default function PedidoSupplyVendorCheckout({ cart, module = 'supply', fleteTabla, otrasTiendas = [], onPagoExitoso }) {
  const items = cart.selectedItems ?? cart.items ?? []
  const total = cart.selectedTotal ?? cart.total ?? 0
  const { vendorLock } = cart
  const theme = MODULE_THEME[module] || MODULE_THEME.supply

  const inputClass = `w-full bg-white border border-zinc-300 text-zinc-900 text-sm px-3.5 py-2.5 rounded-xl outline-none placeholder:text-zinc-400 transition-all ${theme.focusRing}`
  const labelClass = 'block text-xs font-semibold text-zinc-700 mb-1.5'

  const [form, setForm] = useState({
    nombre: '',
    telefono: '',
    email: '',
    municipio: '',
    departamento: '',
    direccion: '',
    mensaje: '',
  })
  const [errorMsg, setErrorMsg] = useState('')

  const normMunicipio = (s) => (s ? normalize(s).replace(/[^a-z]/g, '') : null)
  const origenNorm = normMunicipio(vendorLock.municipio)
  const destinoNorm = normMunicipio(form.municipio)
  const metaGratis = Number(vendorLock.envioGratisMonto) || 0
  const envioGratisPorProductos = items.length > 0 && items.every((it) => {
    if (it.envioGratisTipo === 'colombia') return true
    if (it.envioGratisTipo === 'ciudad' && origenNorm && destinoNorm && origenNorm === destinoNorm) return true
    return false
  })
  const envioGratis = envioGratisPorProductos
    || vendorLock.politicaEnvio === 'siempre_gratis'
    || (vendorLock.politicaEnvio === 'gratis_desde_monto' && metaGratis > 0 && total >= metaGratis)
  const fleteExacto = SHIPPING_MODULES.includes(module) && vendorLock.enCoberturaRuta && origenNorm && destinoNorm && fleteTabla
    ? (fleteTabla[origenNorm]?.[destinoNorm] ?? null)
    : null

  const update = (campo, valor) => setForm(f => ({ ...f, [campo]: valor }))
  const setDepartamento = (nuevo) => setForm(f => ({ ...f, departamento: nuevo, municipio: '' }))
  const setMunicipio = (nuevo) => setForm(f => ({ ...f, municipio: nuevo }))
  const municipiosDisponibles = MUNICIPIOS_POR_DEPARTAMENTO[form.departamento] || []

  const formCompleto = Boolean(
    form.telefono.trim() && form.email.trim() &&
    (!ADDRESS_MODULES.includes(module) || (
      module === 'store'
        ? (form.municipio && form.direccion.trim())
        : (form.departamento && form.municipio && form.direccion.trim())
    ))
  )

  // Lista clara de campos obligatorios pendientes para guiar al comprador sin fricción
  const camposFaltantes = []
  if (!form.telefono.trim()) camposFaltantes.push('WhatsApp o teléfono')
  if (!form.email.trim()) camposFaltantes.push('correo electrónico')
  if (ADDRESS_MODULES.includes(module)) {
    if (module !== 'store' && !form.departamento) camposFaltantes.push('departamento')
    if (!form.municipio) camposFaltantes.push('municipio')
    if (!form.direccion.trim()) camposFaltantes.push('dirección de entrega')
  }

  // Precarga desde "Mi dirección" guardada
  useEffect(() => {
    const guardada = leerDireccionGuardada()
    if (!guardada) return
    setForm(f => {
      const next = { ...f }
      if (guardada.nombre) next.nombre = guardada.nombre
      if (guardada.telefono) next.telefono = guardada.telefono
      if (guardada.email) next.email = guardada.email
      if (guardada.direccion) next.direccion = guardada.direccion
      if (module === 'store') {
        if (guardada.municipio) {
          const buscado = normMunicipio(guardada.municipio)
          const match = Object.entries(ZONAS_FLETE).find(([, label]) => normMunicipio(label) === buscado)
          if (match) next.municipio = match[0]
        }
      } else {
        if (guardada.departamento) next.departamento = guardada.departamento
        if (guardada.municipio) next.municipio = guardada.municipio
      }
      return next
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [module])

  // Checkout embebido con Payment Brick de Mercado Pago
  const [resultado, setResultado] = useState(null) // null | { status, statusDetail }
  const [brickReady, setBrickReady] = useState(false)
  const [brickError, setBrickError] = useState('')
  const brickContainerId = 'mp-payment-brick-container'
  const formRef = useRef(form)
  const formCompletoRef = useRef(formCompleto)
  const checkoutTrackedRef = useRef(false)
  useEffect(() => { formRef.current = form; formCompletoRef.current = formCompleto })

  useEffect(() => {
    if (checkoutTrackedRef.current || total <= 0 || !items.length) return
    checkoutTrackedRef.current = true
    const contentIds = items.filter(i => i.inventoryId != null).map(i => `${module}_${i.inventoryId}`)
    trackMetaEvent('InitiateCheckout', {
      currency: 'COP',
      value: Math.round(total),
      content_ids: contentIds.length ? contentIds : undefined,
      num_items: items.reduce((s, i) => s + (Number(i.qty) || 1), 0),
      content_type: 'product',
    }, { vendorPixelId: vendorLock?.metaPixelId })
  }, [items, module, total, vendorLock?.metaPixelId])

  const procesarPagoBrick = (mpFormData) => new Promise((resolve, reject) => {
    if (!formCompletoRef.current) {
      setErrorMsg('Completa tus datos de contacto y entrega antes de pagar.')
      reject()
      return
    }
    setErrorMsg('')
    const f = formRef.current
    const metaEventId = generarMetaEventId(module)
    const { fbp, fbc } = leerMetaCookies()
    const contentIds = items.filter(i => i.inventoryId != null).map(i => `${module}_${i.inventoryId}`)
    const numItems = items.reduce((s, i) => s + (Number(i.qty) || 1), 0)
    fetch(`${PANEL_URL}/api/${COMPRAR_ENDPOINT[module]}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        estudio_id: vendorLock.estudioId,
        items: items.filter(i => i.inventoryId != null).map(i => ({
          inventory_id: i.inventoryId,
          cantidad: i.qty,
          ...(i.nombrePersonalizado ? { nombre_personalizado: i.nombrePersonalizado } : {}),
        })),
        cliente_nombre: f.nombre || null,
        cliente_telefono: f.telefono,
        cliente_email: f.email,
        ...(ADDRESS_MODULES.includes(module) ? { cliente_municipio: f.municipio, cliente_direccion: f.direccion.trim() } : {}),
        mensaje: f.mensaje || null,
        mp: mpFormData,
        meta_event_id: metaEventId,
        meta_fbp: fbp,
        meta_fbc: fbc,
      }),
    })
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'No pudimos procesar el pago — intenta de nuevo.')
        if (data.accionUrl) { resolve(); window.location.href = data.accionUrl; return }
        if (data.status === 'rejected') {
          setErrorMsg('Tu banco no aprobó este pago — intenta con otra tarjeta o método aquí mismo.')
        } else {
          trackMetaEvent('Purchase', {
            currency: 'COP',
            value: Math.round(total),
            content_ids: contentIds.length ? contentIds : undefined,
            num_items: numItems,
            content_type: 'product',
          }, { eventId: metaEventId, vendorPixelId: vendorLock?.metaPixelId })
          // Guarda los datos del comprador para que si tiene otra tienda en el
          // carrito, el siguiente checkout arranque 100% precargado.
          guardarDireccion({
            nombre: f.nombre || '',
            telefono: f.telefono || '',
            email: f.email || '',
            departamento: f.departamento || '',
            municipio: f.municipio || '',
            direccion: f.direccion || '',
          })
          if (onPagoExitoso) {
            onPagoExitoso(data.status)
          } else {
            setResultado({ status: data.status, statusDetail: data.statusDetail })
          }
        }
        resolve()
      })
      .catch((err) => {
        setErrorMsg(err.message || 'No pudimos procesar el pago — intenta de nuevo.')
        reject()
      })
  })

  useEffect(() => {
    if (total <= 0) return
    if (!vendorLock.mpPublicKey) {
      setBrickError('El pago en línea no está disponible en este momento — intenta de nuevo en unos minutos o escríbele al vendedor.')
      return
    }
    if (!formCompleto) return
    let activo = true
    let controllerLocal = null
    setBrickReady(false)
    cargarSdkMercadoPago()
      .then((MercadoPago) => {
        if (!activo) return null
        const mp = new MercadoPago(vendorLock.mpPublicKey, { locale: 'es-CO' })
        return mp.bricks().create('payment', brickContainerId, {
          initialization: { amount: total, payer: { email: form.email || undefined } },
          customization: {
            paymentMethods: { creditCard: 'all', debitCard: 'all', bankTransfer: 'all', ticket: 'all' },
          },
          callbacks: {
            onReady: () => { if (activo) setBrickReady(true) },
            onSubmit: ({ formData }) => procesarPagoBrick(formData),
            onError: (error) => { console.error('[mercadopago brick]', error) },
          },
        })
      })
      .then((controller) => {
        if (!controller) return
        if (!activo) { controller.unmount?.(); return }
        controllerLocal = controller
      })
      .catch(() => {
        if (activo) setBrickError('No pudimos cargar el formulario de pago. Recarga la página o intenta de nuevo.')
      })
    return () => {
      activo = false
      controllerLocal?.unmount?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vendorLock.mpPublicKey, formCompleto])

  const totalUnidades = items.reduce((acc, it) => acc + (Number(it.qty) || 1), 0)

  return (
    <div className="min-h-[82vh] bg-zinc-50 text-zinc-900">
      {/* Barra superior minimalista de checkout seguro */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-zinc-200/90">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to={`/${module}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors"
            >
              <ArrowLeft size={15} />
              <span className="hidden sm:inline">Volver</span>
            </Link>
            <span className="h-4 w-px bg-zinc-200" aria-hidden="true" />
            <Link to={`/${module}`} className="flex items-center gap-2 min-w-0">
              <img src={theme.logo} alt={theme.label} className="w-7 h-7 object-contain flex-shrink-0" />
              <span className="text-sm font-black tracking-tight text-zinc-900 truncate">
                {theme.label}
              </span>
            </Link>
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11px] font-semibold flex-shrink-0">
            <Lock size={12} />
            <span>Pago seguro</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Encabezado limpio, alineado a la izquierda, sin mayúsculas forzadas ni cursivas */}
        <div className="mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold mb-2.5 bg-white border-zinc-200 text-zinc-700">
            <Store size={12} className="text-zinc-500" />
            <span>Pedido directo a {vendorLock.estudioNombre}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900">
            Finalizar compra
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Completa tus datos de entrega para habilitar el pago seguro con Mercado Pago.
          </p>
        </div>

        {/* Layout de 2 columnas en PC (Pasos izquierda + Resumen sticky derecha) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* COLUMNA DERECHA EN PC / ARRIBA EN MÓVIL: RESUMEN DEL PEDIDO */}
          <aside className="lg:col-span-5 lg:order-2 lg:sticky lg:top-20 space-y-4">
            <div className="-mx-4 sm:mx-0 bg-white border-y sm:border border-zinc-200/90 rounded-none sm:rounded-2xl sm:shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-zinc-900">Resumen del pedido</h2>
                <span className="text-xs font-medium text-zinc-500">
                  {totalUnidades} {totalUnidades === 1 ? 'producto' : 'productos'}
                </span>
              </div>

              <ul className="divide-y divide-zinc-100 max-h-72 overflow-y-auto px-5">
                {items.map(item => {
                  const unitPrice = parseInt(String(item.price).replace(/[^0-9]/g, ''), 10) || 0
                  return (
                    <li key={item.key} className="py-3 flex items-center gap-3">
                      <div className="relative w-12 h-12 rounded-xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <Package size={18} className="text-zinc-300" />
                        )}
                        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-zinc-900 text-white text-[10px] font-bold flex items-center justify-center">
                          {item.qty}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-zinc-900 leading-snug line-clamp-2">
                          {item.name}
                        </p>
                        {item.size && (
                          <p className="text-[11px] text-zinc-400 mt-0.5">Talla {item.size}</p>
                        )}
                        <EnvioGratisBadge tipo={item.envioGratisTipo} ciudad={item.estudioMunicipio || vendorLock.municipio} variant="cart" />
                      </div>
                      <span className="text-xs font-bold text-zinc-900 flex-shrink-0">
                        ${(unitPrice * item.qty).toLocaleString('es-CO')}
                      </span>
                    </li>
                  )
                })}
              </ul>

              <div className="px-5 py-4 bg-zinc-50/80 border-t border-zinc-100 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-zinc-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-zinc-900">${total.toLocaleString('es-CO')}</span>
                </div>

                {(SHIPPING_MODULES.includes(module) || envioGratis) && (
                  envioGratis ? (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-600 inline-flex items-center gap-1.5">
                        <Truck size={13} className="text-emerald-600" /> Envío
                      </span>
                      <span className="font-bold text-emerald-600">Gratis</span>
                    </div>
                  ) : form.municipio && vendorLock.enCoberturaRuta && fleteExacto > 0 ? (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-600">Envío (pagas al recibir)</span>
                      <span className="font-semibold text-zinc-700">${fleteExacto.toLocaleString('es-CO')}</span>
                    </div>
                  ) : form.municipio && !vendorLock.enCoberturaRuta ? (
                    <p className="text-[11px] leading-relaxed text-amber-700 bg-amber-50 border border-amber-200/80 rounded-lg px-3 py-2">
                      El envío se coordina directo con {vendorLock.estudioNombre} al despachar.
                    </p>
                  ) : null
                )}

                <div className="pt-2.5 border-t border-zinc-200/80 flex items-baseline justify-between">
                  <span className="text-sm font-bold text-zinc-900">Total a pagar</span>
                  <span className="text-xl font-black tracking-tight text-zinc-900">
                    ${total.toLocaleString('es-CO')}
                  </span>
                </div>
              </div>

              <div className="px-5 py-3 bg-white border-t border-zinc-100 flex items-center justify-between gap-2">
                <Link to={`/${module}`} className={`text-xs font-semibold transition-colors ${theme.linkColor}`}>
                  + Seguir agregando productos
                </Link>
              </div>
            </div>

            {/* Nota corta y clara de respaldo */}
            <div className="-mx-4 sm:mx-0 bg-white border-y sm:border border-zinc-200/80 rounded-none sm:rounded-2xl px-4 py-4 sm:p-4 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200/70 text-emerald-600 flex items-center justify-center flex-shrink-0">
                <ShieldCheck size={16} />
              </div>
              <p className="text-xs leading-relaxed text-zinc-600">
                Tu pago va directo a la cuenta de <span className="font-semibold text-zinc-900">{vendorLock.estudioNombre}</span> a través de Mercado Pago. Al aprobarse, la tienda recibe tu orden al instante y te escribe por WhatsApp para coordinar la entrega.
              </p>
            </div>

            {otrasTiendas.length > 0 && (
              <div className="-mx-4 sm:mx-0 bg-white border-y sm:border border-zinc-200/80 rounded-none sm:rounded-2xl px-4 py-4 sm:p-4">
                <p className="text-[11px] font-bold text-zinc-800 mb-1">
                  También tienes {otrasTiendas.length === 1 ? 'otra tienda' : `${otrasTiendas.length} tiendas más`} en tu carrito
                </p>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Al terminar este pago te mostraremos el acceso directo para continuar con{' '}
                  <span className="font-semibold text-zinc-700">{otrasTiendas.map((t) => t.estudioNombre).join(', ')}</span>{' '}
                  con tus datos ya guardados.
                </p>
              </div>
            )}
          </aside>

          {/* COLUMNA IZQUIERDA EN PC: PASOS 1 Y 2 */}
          <div className="lg:col-span-7 lg:order-1 space-y-5">
            {/* PASO 1: DATOS DE CONTACTO Y ENTREGA */}
            <section className="-mx-4 sm:mx-0 bg-white border-y sm:border border-zinc-200/90 rounded-none sm:rounded-2xl sm:shadow-xs px-4 py-5 sm:p-6">
              <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-zinc-100">
                <div className="flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 ${
                    formCompleto ? 'bg-emerald-600 text-white' : theme.stepActive
                  }`}>
                    {formCompleto ? <Check size={14} strokeWidth={3} /> : '1'}
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-zinc-900 leading-tight">
                      Datos de contacto y entrega
                    </h2>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Para enviarte tu comprobante y coordinar el despacho
                    </p>
                  </div>
                </div>
                {formCompleto && (
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                    Completo
                  </span>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <label className={labelClass}>Nombre completo</label>
                  <input
                    type="text"
                    value={form.nombre}
                    onChange={e => update('nombre', e.target.value)}
                    placeholder="Ej. Carlos Pérez"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>
                      WhatsApp o teléfono <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={form.telefono}
                      onChange={e => update('telefono', e.target.value)}
                      placeholder="300 000 0000"
                      required
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Correo electrónico <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => update('email', e.target.value)}
                      placeholder="tucorreo@ejemplo.com"
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                {module === 'store' && (
                  <>
                    <div>
                      <label className={labelClass}>
                        Municipio de entrega <span className="text-red-500">*</span>
                      </label>
                      <SelectLimpio
                        value={form.municipio}
                        onChange={(v) => update('municipio', v)}
                        options={Object.entries(ZONAS_FLETE).map(([key, label]) => ({ value: key, label }))}
                        placeholder="Selecciona tu municipio"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>
                        Dirección exacta <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.direccion}
                        onChange={e => update('direccion', e.target.value)}
                        placeholder="Calle, carrera, número y barrio"
                        required
                        className={inputClass}
                      />
                    </div>
                  </>
                )}

                {(module === 'suplementos' || module === 'supply') && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>
                          Departamento <span className="text-red-500">*</span>
                        </label>
                        <ComboboxBuscable
                          value={form.departamento}
                          onChange={setDepartamento}
                          options={DEPARTAMENTOS}
                          placeholder="Selecciona departamento"
                          inputClassName={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Municipio <span className="text-red-500">*</span>
                        </label>
                        <ComboboxBuscable
                          value={form.municipio}
                          onChange={setMunicipio}
                          options={municipiosDisponibles}
                          disabled={!form.departamento}
                          placeholder={form.departamento ? 'Selecciona municipio' : 'Primero elige departamento'}
                          inputClassName={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>
                        Dirección exacta <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.direccion}
                        onChange={e => update('direccion', e.target.value)}
                        placeholder="Calle, carrera, número, barrio o punto de referencia"
                        required
                        className={inputClass}
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className={labelClass}>Notas para el vendedor (opcional)</label>
                  <textarea
                    value={form.mensaje}
                    onChange={e => update('mensaje', e.target.value)}
                    placeholder="Horario de entrega, casa o local, indicaciones adicionales..."
                    rows={2}
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            {/* PASO 2: MEDIO DE PAGO (MERCADO PAGO EMBEDDED BRICK) */}
            <section className="-mx-4 sm:mx-0 bg-white border-y sm:border border-zinc-200/90 rounded-none sm:rounded-2xl sm:shadow-xs px-4 py-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-zinc-100">
                <div className="flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 ${
                    formCompleto ? theme.stepActive : 'bg-zinc-200 text-zinc-500'
                  }`}>
                    2
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-zinc-900 leading-tight">
                      Medio de pago
                    </h2>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Procesado de forma segura por Mercado Pago
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-zinc-500">
                  <span className="px-2 py-0.5 rounded-md bg-zinc-100 border border-zinc-200">Tarjetas</span>
                  <span className="px-2 py-0.5 rounded-md bg-zinc-100 border border-zinc-200">PSE</span>
                  <span className="px-2 py-0.5 rounded-md bg-zinc-100 border border-zinc-200">Efecty</span>
                </div>
              </div>

              {errorMsg && (
                <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
                  {errorMsg}
                </div>
              )}

              {resultado ? (
                <ResultadoPago
                  resultado={resultado}
                  vendorNombre={vendorLock.estudioNombre}
                  module={module}
                  total={total}
                  linkColor={theme.linkColor}
                />
              ) : (
                <>
                  {brickError && (
                    <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
                      {brickError}
                    </div>
                  )}

                  {!formCompleto && !brickError && (
                    <div className="rounded-xl bg-zinc-50 border border-dashed border-zinc-300 p-5 text-center">
                      <div className="w-10 h-10 rounded-full bg-white border border-zinc-200 flex items-center justify-center mx-auto mb-2.5 text-zinc-400">
                        <CreditCard size={18} />
                      </div>
                      <p className="text-sm font-semibold text-zinc-800">
                        Completa el paso 1 para ver los métodos de pago
                      </p>
                      <p className="text-xs text-zinc-500 mt-1 max-w-md mx-auto">
                        Falta completar: <span className="font-medium text-zinc-700">{camposFaltantes.join(', ')}</span>.
                      </p>
                    </div>
                  )}

                  {!brickReady && formCompleto && !brickError && (
                    <div className="py-8 flex flex-col items-center justify-center gap-2 text-zinc-500">
                      <Loader2 size={22} className="animate-spin text-zinc-400" />
                      <p className="text-xs font-medium">Cargando métodos de pago de Mercado Pago…</p>
                    </div>
                  )}

                  {/* El contenedor SIEMPRE permanece montado en el DOM para el Payment Brick */}
                  <div id={brickContainerId} className={formCompleto ? '' : 'hidden'} />
                </>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}

function ResultadoPago({ resultado, vendorNombre, module, total, linkColor }) {
  if (resultado.status === 'approved') {
    return (
      <div className="text-center py-6 px-2">
        <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-3.5 text-emerald-600">
          <CheckCircle2 size={30} />
        </div>
        <h3 className="text-xl font-black tracking-tight text-zinc-900 mb-2">
          ¡Pago aprobado!
        </h3>
        <p className="text-sm text-zinc-600 leading-relaxed max-w-md mx-auto mb-6">
          Pagaste <span className="font-bold text-zinc-900">${total.toLocaleString('es-CO')}</span> a {vendorNombre}. Ya le llegó tu pedido por correo para que lo despache, y te escribirá por WhatsApp para coordinar la entrega.
        </p>
        <Link to={`/${module}`} className={`inline-flex items-center gap-1.5 text-sm font-bold ${linkColor}`}>
          ← Volver a la tienda
        </Link>
      </div>
    )
  }
  return (
    <div className="text-center py-6 px-2">
      <div className="w-14 h-14 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto mb-3.5 text-amber-600">
        <Clock size={30} />
      </div>
      <h3 className="text-xl font-black tracking-tight text-zinc-900 mb-2">
        Pago en revisión
      </h3>
      <p className="text-sm text-zinc-600 leading-relaxed max-w-md mx-auto">
        Mercado Pago está verificando tu pago. Te llegará un correo apenas se confirme, sin que tengas que hacer nada más.
      </p>
    </div>
  )
}
