import { useEffect, useState } from 'react'
import { X, ExternalLink, ChevronLeft, Pencil, ShoppingBag, Wallet, ChevronRight, Truck, Megaphone, PackageCheck } from 'lucide-react'
import EditarPerfilTiendaSection from './EditarPerfilTiendaSection'
import MisVentasVendorSection from '../pedido/MisVentasVendorSection'
import MisProductosTiendaSection from './MisProductosTiendaSection'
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
  { key: 'productos', label: 'Mis productos en Store', icon: ShoppingBag },
  { key: 'ventas', label: 'Mis ventas', icon: Wallet },
  // "Ruta del Golfo" (2026-08-30) — elegir transportadora por compra.
  { key: 'envios', label: 'Mis envíos', icon: Truck },
]

const TITULOS = { perfil: 'Editar mi perfil', productos: 'Mis productos en Store', ventas: 'Mis ventas', envios: 'Mis envíos', mipaquete: 'Envíos nacionales (MiPaquete)', meta: 'Anuncios en Facebook e Instagram' }

// Panel de gestión de la tienda (Store multitenant, 2026-08-30) — lo que
// abre el botón hamburguesa que solo ve el dueño en EstudioTiendaPage.jsx.
// Reemplaza el dashboard viejo (EstudioEditarPerfilPage.jsx) SOLO para
// tiendas. v2 (2026-08-30, Jose: "el botón no debería abrir de una vez
// la edición, mis productos en Store debería verse aparte") — antes
// abría directo el formulario de perfil con todo lo demás apilado
// debajo; ahora abre primero un menú (mismo espíritu que el overlay de
// NavbarArtistas.jsx), cada opción es su propia pantalla con botón
// "← Volver". Mercado Pago se queda en el menú mismo (es solo un
// estado + un botón, no amerita su propia pantalla).
export default function EstudioTiendaOwnerPanel({ estudio, token, cloud_name, upload_preset, mpStatus, notif, onNotifVista, onClose, onEstudioUpdate }) {
  // Campana de notificaciones (2026-09-11, Jose) — si al abrir el panel
  // hay avisos de UN SOLO tipo pendiente, aterriza directo en esa
  // pantalla en vez del menú (con las dos a la vez, no hay una respuesta
  // obvia de a cuál ir primero, así que se queda en el menú con ambas
  // marcadas). El useEffect de abajo limpia el contador apenas se
  // aterriza o se navega a esa sección, sea por el salto automático o
  // por un clic normal en el menú.
  const [vista, setVista] = useState(() => {
    const hayVentas = (notif?.ventas_nuevas || 0) > 0
    const hayEnvios = (notif?.envios_actualizados || 0) > 0
    if (hayVentas && !hayEnvios) return 'ventas'
    if (hayEnvios && !hayVentas) return 'envios'
    return 'menu'
  })
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    if (vista === 'ventas' || vista === 'envios') onNotifVista?.(vista)
  }, [vista])

  // Link para clientes (2026-08-30, Jose: "no tiene forma de ver el link
  // que deberá compartir para que las personas no vean ese botón") — la
  // única URL a la que el dueño tiene acceso naturalmente es la SUYA
  // (con su ?token= en la barra del navegador); si la copia y comparte
  // tal cual, un cliente que la abra vería este mismo panel de gestión.
  // Este botón arma la versión limpia, sin token, para compartir.
  const linkPublico = `${SITE_URL}/store/${estudio.slug || `estudio/${estudio.id}`}`
  const copiarLinkPublico = async () => {
    try {
      await navigator.clipboard.writeText(linkPublico)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1500)
    } catch {}
  }

  // "Mis productos en Store" (2026-08-30, Jose) — es una tabla, se ve
  // apretada en el ancho angosto del drawer normal; en PC ocupa toda la
  // pantalla en vez del bloque a la derecha. El resto (menú/perfil/
  // ventas, todo listas simples) se queda con el drawer angosto de
  // siempre.
  const anchoCompleto = vista === 'productos'

  return (
    <div className="fixed inset-0 z-[70] bg-black/60 flex items-stretch justify-end" onClick={onClose}>
      <div
        className={`bg-white w-full h-full overflow-y-auto p-4 sm:p-6 ${anchoCompleto ? '' : 'sm:max-w-md'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 mb-5 sticky top-0 bg-white pt-1 pb-2 -mx-1 px-1 z-10">
          {vista !== 'menu' ? (
            <button type="button" onClick={() => setVista('menu')} aria-label="Volver" className="text-gray-400 hover:text-gray-700 flex-shrink-0">
              <ChevronLeft size={20} />
            </button>
          ) : (
            <span className="w-5 flex-shrink-0" />
          )}
          <p className="flex-1 text-sm font-black text-gray-900">
            {vista === 'menu' ? 'Panel de tu tienda' : TITULOS[vista]}
          </p>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="text-gray-400 hover:text-gray-700 flex-shrink-0"><X size={20} /></button>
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
                    {/* El punto de cobertura de Ruta del Golfo que vivía acá
                        se quitó (2026-09-23, Jose: "confuso... esa info la
                        dice al abrir mis envíos") — ese aviso ya se muestra
                        dentro de "Mis envíos" (badge permanente, ver
                        MisEnviosVendorSection.jsx), no hacía falta
                        duplicarlo acá afuera. */}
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
                <p className="text-gray-400 text-[10px] mt-1.5">Sin esto conectado, nadie puede pagarte por tus productos de Store — la plata te llega directo a tu cuenta, sin pasar por INKognito.</p>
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
          <EditarPerfilTiendaSection
            token={token}
            estudio={estudio}
            cloud_name={cloud_name}
            upload_preset={upload_preset}
            onSaved={onEstudioUpdate}
          />
        )}

        {vista === 'productos' && (
          <MisProductosTiendaSection token={token} cloud_name={cloud_name} upload_preset={upload_preset} estudioId={estudio.id} estudioSlug={estudio.slug} mpConectado={estudio.mp_conectado} />
        )}

        {vista === 'ventas' && (
          <MisVentasVendorSection token={token} module="store" vendorNombre={estudio?.nombre_tienda || estudio?.nombre} />
        )}

        {vista === 'envios' && (
          <MisEnviosVendorSection token={token} module="store" enCoberturaRuta={estudio.en_cobertura_ruta} onOpenMiPaquete={() => setVista('mipaquete')} />
        )}

        {vista === 'mipaquete' && (
          <MiPaqueteConectorCard token={token} />
        )}

        {vista === 'meta' && (
          <MetaAdsTiendaCard token={token} estudio={estudio} module="store" onSaved={onEstudioUpdate} />
        )}
      </div>
    </div>
  )
}
