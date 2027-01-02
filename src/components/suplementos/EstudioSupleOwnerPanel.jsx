import { useEffect, useState } from 'react'
import { X, ExternalLink, ChevronLeft, Pencil, ShoppingBag, Wallet, ChevronRight, Truck, Megaphone, PackageCheck } from 'lucide-react'
import EditarPerfilSupleSection from './EditarPerfilSupleSection'
import MisVentasVendorSection from '../pedido/MisVentasVendorSection'
import MisProductosSupleSection from './MisProductosSupleSection'
import MisEnviosVendorSection from '../pedido/MisEnviosVendorSection'
import MiPaqueteConectorCard from '../pedido/MiPaqueteConectorCard'
import MetaAdsTiendaCard from '../common/MetaAdsTiendaCard'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const SITE_URL = import.meta.env.VITE_SITE_URL
const MP_BLUE = '#3483FA'
const MP_LOGO_URL = 'https://http2.mlstatic.com/frontend-assets/mp-web-navigation/ui-navigation/5.21.0/mercadopago/logo__large@2x.png'
const labelClass = 'text-xs font-bold text-gray-500 mb-1.5 block'

const OPCIONES = [
  { key: 'perfil', label: 'Editar mi perfil', icon: Pencil },
  { key: 'productos', label: 'Mis productos en Suple', icon: ShoppingBag },
  { key: 'ventas', label: 'Mis ventas', icon: Wallet },
  { key: 'envios', label: 'Mis envíos', icon: Truck },
]

const TITULOS = { perfil: 'Editar mi perfil', productos: 'Mis productos en Suple', ventas: 'Mis ventas', envios: 'Mis envíos', mipaquete: 'Envíos nacionales (MiPaquete)', meta: 'Anuncios en Facebook e Instagram' }

export default function EstudioSupleOwnerPanel({ estudio, token, cloud_name, upload_preset, mpStatus, notif, onNotifVista, onClose, onEstudioUpdate, embedded = false }) {
  const [vista, setVista] = useState(() => {
    const hayVentas = (notif?.ventas_nuevas || 0) > 0
    const hayEnvios = (notif?.envios_actualizados || 0) > 0
    if (hayVentas && !hayEnvios) return 'ventas'
    if (hayEnvios && !hayVentas) return 'envios'
    return 'menu'
  })
  useEffect(() => {
    if (vista === 'ventas' || vista === 'envios') onNotifVista?.(vista)
  }, [vista])

  const anchoCompleto = vista === 'productos'

  const contenidoPanel = (
    <>
      <div className={`flex items-center gap-2 mb-5 ${embedded ? '' : 'sticky top-0 bg-white pt-1 pb-2 -mx-1 px-1 z-10'}`}>
        {vista !== 'menu' ? (
          <button type="button" onClick={() => setVista('menu')} aria-label="Volver" className="text-gray-400 hover:text-gray-700 flex-shrink-0 cursor-pointer">
            <ChevronLeft size={20} />
          </button>
        ) : (
          !embedded && <span className="w-5 flex-shrink-0" />
        )}
        <p className="flex-1 text-sm font-black text-gray-900">
          {vista === 'menu' ? (embedded ? `Mi Tienda Suple · ${estudio?.nombre_suple || estudio?.nombre || 'Suplementos'}` : 'Panel de tu catálogo') : TITULOS[vista]}
        </p>
        {embedded && estudio?.slug && (
          <a
            href={`/suplementos/${encodeURIComponent(estudio.slug)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-[11px] font-bold text-zinc-700 flex-shrink-0"
          >
            Ver tienda <ExternalLink size={11} />
          </a>
        )}
        {!embedded && (
          <button type="button" onClick={onClose} aria-label="Cerrar" className="text-gray-400 hover:text-gray-700 flex-shrink-0 cursor-pointer"><X size={20} /></button>
        )}
      </div>

        {vista === 'menu' && (
          <div className="space-y-4">
            <div className="-mx-4 sm:mx-0 border-y sm:border border-gray-200 sm:rounded-xl overflow-hidden divide-y divide-gray-100">
              {OPCIONES.map(({ key, label, icon: Icon }) => {
                const conteoNotif = key === 'ventas' ? notif?.ventas_nuevas : key === 'envios' ? notif?.envios_actualizados : 0
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setVista(key)}
                    className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-gray-50 transition-colors"
                  >
                    <Icon size={16} className="text-gray-400 flex-shrink-0" />
                    <span className="flex-1 text-sm font-bold text-gray-900">{label}</span>
                    {conteoNotif > 0 && (
                      <span className="min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-red-600 text-white text-[10px] font-black leading-none flex-shrink-0">
                        {conteoNotif > 9 ? '9+' : conteoNotif}
                      </span>
                    )}
                    <ChevronRight size={16} className="text-gray-300 flex-shrink-0" />
                  </button>
                )
              })}
            </div>

            <div className="border-t border-gray-200 pt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => setVista('mipaquete')}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50/80 hover:bg-zinc-100/80 px-3.5 py-3 flex items-center gap-3 text-left transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-700 flex-shrink-0">
                  <PackageCheck size={15} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-zinc-900 leading-snug">Envíos nacionales automáticos (opcional)</p>
                  <p className="text-[11px] text-zinc-500 truncate mt-0.5">Conecta MiPaquete para guías PDF con Servientrega, Envía y más.</p>
                </div>
                <ChevronRight size={16} className="text-zinc-400 flex-shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => setVista('meta')}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50/80 hover:bg-zinc-100/80 px-3.5 py-3 flex items-center gap-3 text-left transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-700 flex-shrink-0">
                  <Megaphone size={15} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-zinc-900 leading-snug">¿Haces anuncios en Facebook o Instagram? (opcional)</p>
                  <p className="text-[11px] text-zinc-500 truncate mt-0.5">Conecta tu catálogo de INKognito y tu Meta Pixel con Meta Ads.</p>
                </div>
                <ChevronRight size={16} className="text-zinc-400 flex-shrink-0" />
              </button>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <label className={labelClass}>Mercado Pago</label>
              {estudio.mp_conectado ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border" style={{ borderColor: MP_BLUE }}>
                  <img src={MP_LOGO_URL} alt="Mercado Pago" className="h-4" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                  <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: MP_BLUE }}>Conectado</span>
                </span>
              ) : (
                <a
                  href={`${PANEL_URL}/api/estudios-mp-conectar?token=${encodeURIComponent(token)}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-white text-[11px] font-black shadow-md hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: MP_BLUE }}
                >
                  Conecta Mercado Pago <ExternalLink size={12} />
                </a>
              )}
              {!estudio.mp_conectado && (
                <p className="text-gray-400 text-[10px] mt-1.5">Sin esto conectado, nadie puede pagarte por tus productos de Suple — la plata te llega directo a tu cuenta, sin pasar por INKognito.</p>
              )}
              <p className="text-zinc-500 text-[10px] mt-1.5 leading-relaxed">
                <strong>Transparencia de pasarela:</strong> Mercado Pago descuenta automáticamente su comisión estándar de procesamiento (~3.29% + $800 COP + IVA según método de pago). Tenlo en cuenta al definir tus precios.
              </p>
              {mpStatus === 'ok' && <p className="text-green-600 text-[11px] font-bold mt-1.5">¡Mercado Pago conectado!</p>}
              {mpStatus === 'error' && <p className="text-red-600 text-[11px] font-bold mt-1.5">No pudimos conectar tu cuenta — intenta de nuevo.</p>}
            </div>
          </div>
        )}

        {vista === 'perfil' && (
          <EditarPerfilSupleSection
            token={token}
            estudio={estudio}
            cloud_name={cloud_name}
            upload_preset={upload_preset}
            onSaved={onEstudioUpdate}
          />
        )}

        {vista === 'productos' && (
          <MisProductosSupleSection token={token} cloud_name={cloud_name} upload_preset={upload_preset} estudioId={estudio.id} estudioSlug={estudio.slug} mpConectado={estudio.mp_conectado} />
        )}

        {vista === 'ventas' && (
          <MisVentasVendorSection token={token} module="suplementos" vendorNombre={estudio?.nombre_suple || estudio?.nombre} />
        )}

        {vista === 'envios' && (
          <MisEnviosVendorSection token={token} module="suplementos" enCoberturaRuta={estudio.en_cobertura_ruta} onOpenMiPaquete={() => setVista('mipaquete')} />
        )}

        {vista === 'mipaquete' && (
          <MiPaqueteConectorCard token={token} />
        )}

        {vista === 'meta' && (
          <MetaAdsTiendaCard token={token} estudio={estudio} module="suplementos" onSaved={onEstudioUpdate} />
        )}
    </>
  )

  if (embedded) {
    return (
      <div className="rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-white p-4 sm:p-6">
        {contenidoPanel}
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[70] bg-black/60 flex items-stretch justify-end" onClick={onClose}>
      <div
        className={`bg-white w-full h-full overflow-y-auto p-4 sm:p-6 ${anchoCompleto ? '' : 'sm:max-w-md'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {contenidoPanel}
      </div>
    </div>
  )
}
