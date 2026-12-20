import { useEffect, useState } from 'react'
import { Truck, CheckCircle2, AlertTriangle, PackageCheck, ExternalLink, FileDown, LoaderCircle, Sparkles } from 'lucide-react'
import { ZONAS_FLETE } from '../../data/colombiaGeo'
import SelectLimpio from '../common/SelectLimpio'

const TRANSPORTADORAS_NACIONALES = [
  'Interrapidísimo',
  'Envía',
  'Servientrega',
  'Coordinadora',
  'TCC',
  'Deprisa',
  'Otra',
].map((n) => ({ value: n, label: n }))

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
// Exportados (2026-09-22) — MisComprasPanel.jsx los reusa para el lado
// comprador, mismos colores/etiquetas que ya ve la tienda del lado vendedor.
export const ESTADO_LABEL = { asignado: 'Asignado', recogido: 'Recogido', entregado: 'Entregado' }
export const ESTADO_CLASE = { asignado: 'bg-amber-100 text-amber-700', recogido: 'bg-blue-100 text-blue-700', entregado: 'bg-green-100 text-green-700' }

// "Mis envíos" — generalizado (2026-09-20, Suple multitenant) de
// MisEnviosTiendaSection.jsx (Store) para servir también a Suple: mismo
// criterio que MisVentasVendorSection.jsx — el backend sigue siendo
// familia propia por módulo, esta pantalla no tiene ninguna rama de
// negocio distinta entre los dos. Un vendedor de Suple no está
// necesariamente en la zona de Ruta del Golfo — si su municipio no tiene
// transportadoras activas, el mensaje de "coordina directo" ya lo cubre
// sin necesitar ningún caso especial acá.
const ENVIOS_PENDIENTES_ENDPOINT = {
  store: 'estudios-envios-pendientes-por-token',
  suplementos: 'estudios-envios-pendientes-suple-por-token',
  supply: 'estudios-envios-pendientes-supply-por-token',
}
const ENVIOS_ASIGNAR_ENDPOINT = {
  store: 'estudios-envios-asignar-por-token',
  suplementos: 'estudios-envios-asignar-suple-por-token',
  supply: 'estudios-envios-asignar-supply-por-token',
}
// Reasignar (2026-09-22, Jose: "si una transportadora no recoje, la tienda
// debería poder reasignar a otra") — un solo endpoint para ambos módulos,
// a diferencia de pendientes/asignar de arriba: opera sobre un envío que YA
// existe (guarda su propio compra_tipo), no hace falta duplicarlo por
// módulo — ver POST /api/estudios-envios-reasignar-por-token en el panel.
const ENVIOS_REASIGNAR_ENDPOINT = 'estudios-envios-reasignar-por-token'

function formatFechaHora(iso) {
  if (!iso) return null
  return new Date(iso).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}

function normZonaRuta(nombre) {
  return String(nombre || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '')
}

function esZonaRuta(nombre) {
  const k = normZonaRuta(nombre)
  return Boolean(k && ZONAS_FLETE[k])
}

function calcularFleteVisual(transFleteTabla, fleteRef, origenRaw, destinoRaw) {
  const orig = normZonaRuta(origenRaw)
  const dest = normZonaRuta(destinoRaw)
  if (!orig || !dest) return 0
  const propio = Number(transFleteTabla?.[orig]?.[dest])
  if (Number.isFinite(propio) && propio > 0) return Math.round(propio)
  const fallback = Number(fleteRef?.[orig]?.[dest])
  return Number.isFinite(fallback) && fallback > 0 ? Math.round(fallback) : 0
}

export default function MisEnviosVendorSection({ token, module = 'store', enCoberturaRuta, onOpenMiPaquete }) {
  const [pendientes, setPendientes] = useState(null)
  const [enCamino, setEnCamino] = useState([])
  const [enviosNacionales, setEnviosNacionales] = useState([])
  const [mipaqueteConectado, setMipaqueteConectado] = useState(false)
  const [municipioTienda, setMunicipioTienda] = useState(null)
  const [zonaFiltro, setZonaFiltro] = useState('')
  const [transportadoras, setTransportadoras] = useState([])
  const [fleteRef, setFleteRef] = useState({})
  const [asignando, setAsignando] = useState(null)
  const [reasignarAbierto, setReasignarAbierto] = useState(null)
  const [reasignando, setReasignando] = useState(null)
  const [error, setError] = useState(null)

  // Nivel 1 (guía manual) y Nivel 2 (MiPaquete) por compra_id
  const [guiaForm, setGuiaForm] = useState({})
  const [guardandoGuia, setGuardandoGuia] = useState(null)
  const [mpPanelAbierto, setMpPanelAbierto] = useState(null)
  const [mpPeso, setMpPeso] = useState('1')
  const [mpModalidad, setMpModalidad] = useState('contraentrega')
  const [mpCotizando, setMpCotizando] = useState(false)
  const [mpCotizacion, setMpCotizacion] = useState(null)
  const [mpGenerando, setMpGenerando] = useState(null)
  const [marcandoEntregado, setMarcandoEntregado] = useState(null)

  const endpointPendientes = ENVIOS_PENDIENTES_ENDPOINT[module] || ENVIOS_PENDIENTES_ENDPOINT.store
  const endpointAsignar = ENVIOS_ASIGNAR_ENDPOINT[module] || ENVIOS_ASIGNAR_ENDPOINT.store

  const cargar = () => {
    fetch(`${PANEL_URL}/api/${endpointPendientes}?token=${encodeURIComponent(token)}`)
      .then((r) => r.ok ? r.json() : { pendientes: [], enCamino: [], municipioTienda: null })
      .then((data) => {
        setPendientes(data.pendientes || [])
        setEnCamino(data.enCamino || [])
        setMunicipioTienda(data.municipioTienda || null)
      })
      .catch(() => setPendientes([]))

    fetch(`${PANEL_URL}/api/envios-nacionales/por-token?token=${encodeURIComponent(token)}&modulo=${encodeURIComponent(module)}`)
      .then((r) => r.ok ? r.json() : { envios: [], mipaquete_conectado: false })
      .then((d) => {
        setEnviosNacionales(d.envios || [])
        setMipaqueteConectado(Boolean(d.mipaquete_conectado))
      })
      .catch(() => {})
  }

  const guardarGuiaManual = async (compraId) => {
    const f = guiaForm[compraId] || {}
    if (!f.transportadora || !f.numero_guia?.trim()) {
      setError('Selecciona la transportadora nacional y escribe el número de guía.')
      return
    }
    setError(null)
    setGuardandoGuia(compraId)
    try {
      const res = await fetch(`${PANEL_URL}/api/envios-nacionales/registrar-guia`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          modulo: module,
          compra_id: compraId,
          transportadora: f.transportadora,
          numero_guia: f.numero_guia.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No pudimos registrar la guía.')
      setGuiaForm((prev) => { const n = { ...prev }; delete n[compraId]; return n })
      cargar()
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardandoGuia(null)
    }
  }

  const cotizarMiPaquete = async (compraId) => {
    setError(null)
    setMpCotizando(true)
    setMpCotizacion(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/envios-nacionales/mipaquete-cotizar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          modulo: module,
          compra_id: compraId,
          peso_kg: Number(mpPeso) || 1,
          modalidad_pago: mpModalidad,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No pudimos cotizar con MiPaquete.')
      setMpCotizacion({ compraId, ...data })
    } catch (err) {
      setError(err.message)
    } finally {
      setMpCotizando(false)
    }
  }

  const marcarNacionalEntregado = async (envioId) => {
    setMarcandoEntregado(envioId)
    try {
      const res = await fetch(`${PANEL_URL}/api/envios-nacionales/marcar-entregado`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, envio_id: envioId }),
      })
      if (res.ok) setEnviosNacionales((prev) => prev.filter((en) => en.id !== envioId))
    } finally {
      setMarcandoEntregado(null)
    }
  }

  const generarGuiaMiPaquete = async (compraId, opcion) => {
    setError(null)
    setMpGenerando(opcion.deliveryCompanyId)
    try {
      const res = await fetch(`${PANEL_URL}/api/envios-nacionales/mipaquete-generar-guia`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          modulo: module,
          compra_id: compraId,
          delivery_company_id: opcion.deliveryCompanyId,
          delivery_company_name: opcion.nombre,
          origin_code: mpCotizacion.originCode,
          destiny_code: mpCotizacion.destinyCode,
          peso_kg: Number(mpPeso) || 1,
          modalidad_pago: mpModalidad,
          monto_flete: opcion.precio,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No pudimos generar la guía en MiPaquete.')
      setMpPanelAbierto(null)
      setMpCotizacion(null)
      cargar()
    } catch (err) {
      setError(err.message)
    } finally {
      setMpGenerando(null)
    }
  }

  useEffect(cargar, [token, module])

  useEffect(() => {
    fetch(`${PANEL_URL}/api/visual/flete`)
      .then((r) => r.ok ? r.json() : {})
      .then((d) => {
        try { setFleteRef(JSON.parse(d.flete_tabla || '{}')) } catch { setFleteRef({}) }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!municipioTienda || zonaFiltro) return
    const zona = municipioTienda.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '')
    if (ZONAS_FLETE[zona]) setZonaFiltro(zona)
  }, [municipioTienda, zonaFiltro])

  useEffect(() => {
    if (!zonaFiltro) { setTransportadoras([]); return }
    fetch(`${PANEL_URL}/api/transportadoras?municipio=${encodeURIComponent(zonaFiltro)}`)
      .then((r) => r.ok ? r.json() : [])
      .then(setTransportadoras)
      .catch(() => setTransportadoras([]))
  }, [zonaFiltro])

  const asignar = async (compraId, transportadoraId) => {
    setError(null)
    setAsignando(compraId)
    try {
      const res = await fetch(`${PANEL_URL}/api/${endpointAsignar}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, compra_id: compraId, transportadora_id: transportadoraId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || '')
      cargar()
    } catch (err) {
      setError(err.message || 'No pudimos asignar la transportadora — intenta de nuevo.')
    } finally {
      setAsignando(null)
    }
  }

  const reasignar = async (envioId, transportadoraId) => {
    setError(null)
    setReasignando(envioId)
    try {
      const res = await fetch(`${PANEL_URL}/api/${ENVIOS_REASIGNAR_ENDPOINT}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, envio_id: envioId, transportadora_id: transportadoraId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || '')
      setReasignarAbierto(null)
      cargar()
    } catch (err) {
      setError(err.message || 'No pudimos reasignar la transportadora — intenta de nuevo.')
    } finally {
      setReasignando(null)
    }
  }

  const tiendaEnRuta = enCoberturaRuta === true || (typeof enCoberturaRuta !== 'boolean' && esZonaRuta(municipioTienda))

  if (pendientes === null) return <p className="text-gray-400 text-xs text-center py-4">Cargando...</p>

  return (
    <div>
      <p className="text-gray-600 text-sm mb-4 leading-relaxed">
        {tiendaEnRuta
          ? 'Compras aprobadas listas para recoger — para pedidos dentro de la cobertura de Ruta del Golfo, elige tu transportadora.'
          : 'Compras aprobadas listas para despachar — coordina el envío directamente con cada comprador.'}
      </p>

      {/* Estado de cobertura permanente: solo las tiendas en Urabá y zonas
          cubiertas por Ruta del Golfo ven el selector de transportadoras. */}
      <div className={`mb-4 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs ${
        tiendaEnRuta ? 'bg-green-50 border-green-200 text-green-700' : 'bg-zinc-50 border-zinc-200 text-zinc-600'
      }`}>
        {tiendaEnRuta
          ? <CheckCircle2 size={14} className="flex-shrink-0 mt-0.5" />
          : <AlertTriangle size={14} className="flex-shrink-0 mt-0.5 text-amber-500" />}
        <p className="leading-relaxed">
          {tiendaEnRuta
            ? 'Tu zona está cubierta por Ruta del Golfo — puedes elegir transportadora para entregas dentro de Urabá y zonas de referencia.'
            : 'Tu tienda está fuera de la zona de cobertura de Ruta del Golfo (Urabá y zonas de referencia). Coordina el envío nacional directamente con tus clientes.'}
        </p>
      </div>

      {tiendaEnRuta && (
        <div className="mb-4">
          <label className="text-[9px] font-bold uppercase tracking-wide text-gray-400 mb-1.5 block">Buscar transportadora en</label>
          <SelectLimpio
            value={zonaFiltro}
            onChange={setZonaFiltro}
            options={Object.entries(ZONAS_FLETE).map(([key, label]) => ({ value: key, label }))}
            placeholder="Selecciona una zona..."
            className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-gray-500"
          />
        </div>
      )}

      {tiendaEnRuta && zonaFiltro && !transportadoras.length && (
        <p className="text-amber-600 text-xs bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-4">
          Todavía no hay transportadoras activas en esta zona — coordina la entrega directo con el cliente mientras tanto.
        </p>
      )}
      {error && <p className="text-red-600 text-xs mb-3">{error}</p>}

      {pendientes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/70 px-4 py-5 text-center space-y-1.5">
          <p className="text-zinc-600 text-xs font-bold">No tienes compras pendientes de envío.</p>
          <p className="text-zinc-400 text-[11px] leading-relaxed">
            {tiendaEnRuta
              ? 'Cuando te entre un pedido para Urabá podrás elegir transportadora de Ruta del Golfo aquí mismo. Si el comprador está en otra ciudad de Colombia, te saldrá automáticamente la opción para registrar la guía nacional (o generarla con MiPaquete) y avisarle por WhatsApp.'
              : 'Cuando te entre una compra aprobada, aquí mismo podrás registrar la transportadora y el número de guía nacional (o generar la guía PDF con MiPaquete) para que al comprador le llegue el rastreo automático por WhatsApp.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pendientes.map((c) => {
            const destinoEnRuta = esZonaRuta(c.cliente_municipio)
            const puedeElegirTransportadora = tiendaEnRuta && destinoEnRuta
            return (
            <div key={c.id} className="-mx-4 sm:mx-0 bg-gray-50 border-y sm:border border-gray-200 sm:rounded-xl px-4 py-4">
              <p className="font-black text-sm">{c.cliente_nombre || 'Cliente'}</p>
              <p className="text-gray-500 text-xs mt-0.5">{c.cliente_direccion || 'Sin dirección registrada'}, {ZONAS_FLETE[c.cliente_municipio] || c.cliente_municipio}</p>
              {/* Info completa del comprador (2026-09-23, Jose: "así no
                  dependerán solo del correo") — correo sumado al teléfono
                  que ya estaba, para no tener que ir a buscarlo aparte. */}
              <p className="text-gray-400 text-[10px] uppercase tracking-wide mb-3">
                {c.cliente_telefono}{c.cliente_email ? ` · ${c.cliente_email}` : ''} · ${Number(c.monto_total).toLocaleString('es-CO')}
              </p>
              {puedeElegirTransportadora ? (
                <>
                  <p className="text-[9px] font-bold uppercase tracking-wide text-gray-400 mb-1.5">Elige transportadora (Ruta del Golfo)</p>
                  <div className="flex flex-wrap gap-2">
                    {transportadoras.map((t) => {
                      const fleteEst = calcularFleteVisual(t.flete_tabla, fleteRef, municipioTienda, c.cliente_municipio)
                      return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => asignar(c.id, t.id)}
                        disabled={asignando === c.id}
                        className="flex items-center gap-1.5 pl-1.5 pr-3 py-1.5 rounded-full border border-gray-300 hover:border-gray-500 text-xs font-bold text-gray-700 transition-colors disabled:opacity-60"
                      >
                        {t.logo_url ? (
                          <img src={t.logo_url} alt="" className="w-5 h-5 rounded-full object-cover flex-shrink-0" />
                        ) : (
                          <Truck size={14} className="text-gray-400 flex-shrink-0" />
                        )}
                        {asignando === c.id ? '...' : (
                          <span>
                            {t.nombre}
                            {fleteEst > 0 && <span className="font-black text-emerald-700"> · ${fleteEst.toLocaleString('es-CO')}</span>}
                            {!fleteEst && t.municipio_base && <span className="font-normal text-gray-400"> · {ZONAS_FLETE[t.municipio_base] || t.municipio_base}</span>}
                          </span>
                        )}
                      </button>
                      )
                    })}
                  </div>
                </>
              ) : (
                <div className="space-y-2.5 bg-white border border-zinc-200 rounded-xl p-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500">
                    Envío nacional · Registrar número de guía
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <SelectLimpio
                      value={guiaForm[c.id]?.transportadora || ''}
                      onChange={(v) => setGuiaForm((prev) => ({ ...prev, [c.id]: { ...(prev[c.id] || {}), transportadora: v } }))}
                      options={TRANSPORTADORAS_NACIONALES}
                      placeholder="Transportadora..."
                      className="w-full bg-zinc-50 border border-zinc-300 rounded-lg px-3 py-2 text-xs text-zinc-900"
                    />
                    <input
                      type="text"
                      value={guiaForm[c.id]?.numero_guia || ''}
                      onChange={(e) => setGuiaForm((prev) => ({ ...prev, [c.id]: { ...(prev[c.id] || {}), numero_guia: e.target.value } }))}
                      placeholder="Número de guía..."
                      className="w-full bg-zinc-50 border border-zinc-300 rounded-lg px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-600"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => guardarGuiaManual(c.id)}
                    disabled={guardandoGuia === c.id}
                    className="w-full py-2 rounded-lg bg-zinc-900 hover:bg-black text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {guardandoGuia === c.id ? 'Guardando y avisando...' : 'Guardar guía y avisar por WhatsApp'}
                  </button>

                  {/* Nivel 2: Cotizar y generar guía PDF vía cuenta MiPaquete de la tienda */}
                  <div className="pt-2 border-t border-zinc-100">
                    {mipaqueteConectado ? (
                      mpPanelAbierto === c.id ? (
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 flex items-center gap-1">
                              <Sparkles size={11} /> Cotizar con tu cuenta MiPaquete
                            </p>
                            <button type="button" onClick={() => { setMpPanelAbierto(null); setMpCotizacion(null) }} className="text-[11px] text-zinc-400 hover:text-zinc-700">Cerrar</button>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] font-bold text-zinc-500 block mb-1">Peso aprox. (kg)</label>
                              <input type="number" min="1" max="50" value={mpPeso} onChange={(e) => setMpPeso(e.target.value)} className="w-full bg-zinc-50 border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs" />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-zinc-500 block mb-1">Pago del flete</label>
                              <SelectLimpio
                                value={mpModalidad}
                                onChange={setMpModalidad}
                                options={[
                                  { value: 'contraentrega', label: 'Contraentrega (paga cliente)' },
                                  { value: 'prepago', label: 'Prepago (tu saldo / envío gratis)' },
                                ]}
                                className="w-full bg-zinc-50 border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs"
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => cotizarMiPaquete(c.id)}
                            disabled={mpCotizando}
                            className="w-full py-2 rounded-lg border border-zinc-900 text-zinc-900 hover:bg-zinc-900 hover:text-white text-xs font-bold transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            {mpCotizando && <LoaderCircle size={12} className="animate-spin" />}
                            <span>{mpCotizando ? 'Cotizando transportadoras...' : 'Cotizar Servientrega / Envía / Coordinadora'}</span>
                          </button>

                          {mpCotizacion?.compraId === c.id && (
                            <div className="space-y-1.5 pt-1">
                              {mpCotizacion.opciones?.length ? mpCotizacion.opciones.slice(0, 5).map((op) => (
                                <div key={op.deliveryCompanyId} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-zinc-50 border border-zinc-200">
                                  <div className="min-w-0">
                                    <p className="text-xs font-black text-zinc-900 truncate">{op.nombre}</p>
                                    <p className="text-[10px] text-zinc-500">
                                      ${op.precio.toLocaleString('es-CO')} COP{op.dias ? ` · ${op.dias} días` : ''}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => generarGuiaMiPaquete(c.id, op)}
                                    disabled={mpGenerando === op.deliveryCompanyId}
                                    className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold whitespace-nowrap disabled:opacity-60 cursor-pointer"
                                  >
                                    {mpGenerando === op.deliveryCompanyId ? 'Generando...' : 'Generar guía'}
                                  </button>
                                </div>
                              )) : (
                                <p className="text-[11px] text-amber-700">No encontramos tarifas automáticas para esta ruta — usa el registro manual arriba.</p>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => { setMpPanelAbierto(c.id); setMpCotizacion(null) }}
                          className="w-full py-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <PackageCheck size={13} />
                          <span>Cotizar y generar guía PDF con MiPaquete →</span>
                        </button>
                      )
                    ) : (
                      <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-500">
                        <span>¿Quieres generar guías PDF automáticas?</span>
                        {onOpenMiPaquete && (
                          <button type="button" onClick={onOpenMiPaquete} className="font-bold text-zinc-900 underline whitespace-nowrap cursor-pointer">
                            Conectar MiPaquete
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            )
          })}
        </div>
      )}

      {enCamino.length > 0 && (
        <div className="mt-6 pt-5 border-t border-gray-200">
          <p className="text-[9px] font-bold uppercase tracking-wide text-gray-400 mb-2.5">En camino</p>
          <div className="space-y-3">
            {enCamino.map((e) => (
              <div key={e.envio_id} className="-mx-4 sm:mx-0 bg-gray-50 border-y sm:border border-gray-200 sm:rounded-xl px-4 py-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-black text-sm">{e.cliente_nombre || 'Cliente'}</p>
                  <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full flex-shrink-0 ${ESTADO_CLASE[e.estado]}`}>{ESTADO_LABEL[e.estado]}</span>
                </div>
                <p className="text-gray-500 text-xs">{e.cliente_direccion || 'Sin dirección'}, {ZONAS_FLETE[e.cliente_municipio] || e.cliente_municipio}</p>
                {/* Teléfono/correo (2026-09-23) — esta card "en camino"
                    nunca los mostraba, a diferencia de la de arriba
                    (pendientes) — mismo criterio de info completa. */}
                {(e.cliente_telefono || e.cliente_email) && (
                  <p className="text-gray-400 text-[10px] uppercase tracking-wide mt-0.5">
                    {e.cliente_telefono}{e.cliente_telefono && e.cliente_email ? ' · ' : ''}{e.cliente_email}
                  </p>
                )}
                {/* Timestamps de cada paso (2026-09-22, fortalecer el rastreo) */}
                {(e.recogido_at || e.entregado_at) && (
                  <p className="text-gray-400 text-[10px] mt-1">
                    {e.recogido_at && <>Recogido {formatFechaHora(e.recogido_at)}</>}
                    {e.recogido_at && e.entregado_at && ' · '}
                    {e.entregado_at && <>Entregado {formatFechaHora(e.entregado_at)}</>}
                  </p>
                )}
                <div className="flex items-center gap-1.5 mt-2.5 pt-2.5 border-t border-gray-100">
                  {e.transportadora_logo ? (
                    <img src={e.transportadora_logo} alt="" className="w-5 h-5 rounded-full object-cover flex-shrink-0" />
                  ) : (
                    <Truck size={14} className="text-gray-400 flex-shrink-0" />
                  )}
                  <span className="text-xs font-bold text-gray-700">
                    {e.transportadora_nombre}
                    {e.transportadora_municipio && <span className="font-normal text-gray-400"> · {ZONAS_FLETE[e.transportadora_municipio] || e.transportadora_municipio}</span>}
                  </span>
                </div>

                {/* Quién paga el flete (2026-09-23) — confirmación para que
                    veas que tu política se aplicó bien en este envío
                    puntual; la transportadora ve el mismo mensaje en su
                    panel. */}
                <p className="text-gray-400 text-[10px] mt-1.5">
                  {e.cobrar_flete_cliente
                    ? `El cliente paga $${Number(e.monto_flete).toLocaleString('es-CO')} de flete al recibir`
                    : `Tú le pagas $${Number(e.monto_flete).toLocaleString('es-CO')} a la transportadora al recoger — el cliente no paga flete`}
                </p>

                {/* Reasignar (2026-09-22) — solo tiene sentido mientras la
                    transportadora no ha actuado todavía. */}
                {e.estado === 'asignado' && (
                  <div className="mt-2.5 pt-2.5 border-t border-gray-100">
                    {reasignarAbierto === e.envio_id ? (
                      <>
                        <p className="text-[9px] font-bold uppercase tracking-wide text-gray-400 mb-1.5">Reasignar a</p>
                        <div className="flex flex-wrap gap-2">
                          {transportadoras.filter((t) => t.id !== e.transportadora_id).map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => reasignar(e.envio_id, t.id)}
                              disabled={reasignando === e.envio_id}
                              className="flex items-center gap-1.5 pl-1.5 pr-3 py-1.5 rounded-full border border-gray-300 hover:border-gray-500 text-xs font-bold text-gray-700 transition-colors disabled:opacity-60"
                            >
                              {t.logo_url ? (
                                <img src={t.logo_url} alt="" className="w-5 h-5 rounded-full object-cover flex-shrink-0" />
                              ) : (
                                <Truck size={14} className="text-gray-400 flex-shrink-0" />
                              )}
                              {reasignando === e.envio_id ? '...' : t.nombre}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setReasignarAbierto(null)}
                            className="text-xs font-bold text-gray-400 px-2 py-1.5"
                          >
                            Cancelar
                          </button>
                        </div>
                        {!transportadoras.length && (
                          <p className="text-gray-400 text-[11px]">Elige una zona arriba para ver otras transportadoras.</p>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setReasignarAbierto(e.envio_id)}
                        className="text-xs font-bold text-gray-500 hover:text-gray-800 transition-colors"
                      >
                        ¿No ha recogido? Reasignar transportadora →
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {enviosNacionales.length > 0 && (
        <div className="mt-6 pt-5 border-t border-gray-200">
          <p className="text-[9px] font-bold uppercase tracking-wide text-gray-400 mb-2.5">Envíos nacionales despachados</p>
          <div className="space-y-3">
            {enviosNacionales.map((en) => (
              <div key={en.id} className="-mx-4 sm:mx-0 bg-gray-50 border-y sm:border border-gray-200 sm:rounded-xl px-4 py-3.5 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-black text-sm text-gray-900">{en.cliente_nombre || 'Cliente'}</p>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                    {en.transportadora}
                  </span>
                </div>
                <p className="text-xs text-gray-500">{en.cliente_direccion || 'Sin dirección'}, {en.cliente_municipio}</p>
                <p className="text-xs font-mono font-bold text-gray-800">Guía: {en.numero_guia}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {en.url_rastreo && (
                    <a
                      href={en.url_rastreo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-gray-300 text-[11px] font-bold text-gray-800 hover:bg-gray-100"
                    >
                      <ExternalLink size={11} /> Rastrear
                    </a>
                  )}
                  {en.url_guia_pdf && (
                    <a
                      href={en.url_guia_pdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-zinc-900 text-white text-[11px] font-bold hover:bg-black"
                    >
                      <FileDown size={11} /> Descargar guía PDF
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => marcarNacionalEntregado(en.id)}
                    disabled={marcandoEntregado === en.id}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-[11px] font-bold disabled:opacity-60 cursor-pointer"
                  >
                    <CheckCircle2 size={11} /> {marcandoEntregado === en.id ? 'Guardando...' : 'Marcar entregado'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
