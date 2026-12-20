import { useState } from 'react'
import { X, ExternalLink, ChevronLeft, Pencil, ShoppingBag, Wallet, ChevronRight, Megaphone, Truck, PackageCheck } from 'lucide-react'
import EditarPerfilSupplySection from './EditarPerfilSupplySection'
import MisProductosSupplySection from './MisProductosSupplySection'
import MisVentasSupplySection from './MisVentasSupplySection'
import MisEnviosVendorSection from '../pedido/MisEnviosVendorSection'
import MiPaqueteConectorCard from '../pedido/MiPaqueteConectorCard'
import PerfilCuentaHeader from '../artistas/PerfilCuentaHeader'
import MetaAdsTiendaCard from '../common/MetaAdsTiendaCard'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const SITE_URL = import.meta.env.VITE_SITE_URL
const MP_BLUE = '#3483FA'
const MP_LOGO_URL = 'https://http2.mlstatic.com/frontend-assets/mp-web-navigation/ui-navigation/5.21.0/mercadopago/logo__large@2x.png'
const labelClass = 'text-xs font-bold text-gray-500 mb-1.5 block'

const OPCIONES = [
  { key: 'perfil', label: 'Editar mi perfil', icon: Pencil },
  { key: 'productos', label: 'Mis productos en Supply', icon: ShoppingBag },
  { key: 'ventas', label: 'Mis ventas', icon: Wallet },
  { key: 'envios', label: 'Mis envíos', icon: Truck },
]

const TITULOS = { perfil: 'Editar mi perfil', productos: 'Mis productos en Supply', ventas: 'Mis ventas', envios: 'Mis envíos', mipaquete: 'Envíos nacionales (MiPaquete)', meta: 'Anuncios en Facebook e Instagram' }

// Panel de gestión del catálogo (2026-09-12) — mismo espíritu que
// EstudioTiendaOwnerPanel.jsx en Store, reconstruido tras el primer
// intento (que solo tenía links de salida a /estudio/mi-perfil — Jose:
// "no se ve organizado, ni tan claro como en Store"). Ahora es un menú
// real: cada opción abre su propia pantalla CON botón "← Volver", sin
// salir de este panel — "Mis productos"/"Mis ventas" reutilizan tal cual
// los componentes ya extraídos de EstudioEditarPerfilPage.jsx, "Editar mi
// perfil" es un formulario nuevo y liviano (EditarPerfilSupplySection.jsx)
// pero habla con el MISMO endpoint (PUT /api/estudios-editar-por-token)
// que ya usaba ese dashboard viejo — no hay dos fuentes de verdad.
// Mercado Pago va SIEMPRE visible en el menú (como en Store), no escondido
// detrás de un clic — es lo primero que hace falta para poder cobrar.
export default function EstudioSupplyOwnerPanel({ estudio, token, cloud_name, upload_preset, onClose, onEstudioUpdate }) {
  const [vista, setVista] = useState('menu')

  const rutaPublica = `/supply/${estudio.slug || `estudio/${estudio.id}`}`
  const linkPublico = `${SITE_URL}${rutaPublica}`
  const inkEstudioPath = estudio.tipo !== 'proveedor'
    ? `/tattoo-artist-colombia/estudio/mi-perfil?token=${encodeURIComponent(token)}`
    : null

  const anchoCompleto = vista === 'productos'

  return (
    <div className="fixed inset-0 z-[70] bg-black/60 flex items-stretch justify-end" onClick={onClose}>
      <div
        className={`bg-white w-full h-full overflow-y-auto ${anchoCompleto ? '' : 'sm:max-w-md'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {vista === 'menu' ? (
          <div className="sticky top-0 z-10 bg-white">
            <PerfilCuentaHeader
              onBack={onClose}
              titulo="Panel de tu catálogo"
              tipo="supply"
              nombre={estudio.nombre_supply || estudio.nombre || ''}
              foto={estudio.tipo === 'estudio' ? (estudio.logo_url_supply || estudio.logo_url || null) : (estudio.logo_url || null)}
              perfilPublicoPath={rutaPublica}
              perfilPublicoUrl={linkPublico}
              mpConectado={!!estudio.mp_conectado}
              inkEstudioPath={inkEstudioPath}
              estudioId={estudio.id}
              onAfterNavigate={onClose}
            />
          </div>
        ) : (
          <div className="flex items-center gap-2 sticky top-0 bg-white px-4 sm:px-6 pt-4 pb-3 z-10 border-b border-gray-100">
            <button type="button" onClick={() => setVista('menu')} aria-label="Volver" className="text-gray-400 hover:text-gray-700 flex-shrink-0">
              <ChevronLeft size={20} />
            </button>
            <p className="flex-1 text-sm font-black text-gray-900">
              {TITULOS[vista]}
            </p>
            <button type="button" onClick={onClose} aria-label="Cerrar" className="text-gray-400 hover:text-gray-700 flex-shrink-0"><X size={20} /></button>
          </div>
        )}

        <div className="p-4 sm:p-6">
        {vista === 'menu' && (
          <div className="space-y-4">
            <div className="-mx-4 sm:mx-0 border-y sm:border border-gray-200 sm:rounded-xl overflow-hidden divide-y divide-gray-100">
              {OPCIONES.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setVista(key)}
                  className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-gray-50 transition-colors"
                >
                  <Icon size={16} className="text-gray-400 flex-shrink-0" />
                  <span className="flex-1 text-sm font-bold text-gray-900">{label}</span>
                  <ChevronRight size={16} className="text-gray-300 flex-shrink-0" />
                </button>
              ))}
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
                <p className="text-gray-400 text-[10px] mt-1.5">Sin esto conectado, nadie puede pagarte por tus productos de Supply — la plata te llega directo a tu cuenta, sin pasar por INKognito.</p>
              )}
              <p className="text-zinc-500 text-[10px] mt-1.5 leading-relaxed">
                <strong>Transparencia de pasarela:</strong> Mercado Pago descuenta automáticamente su comisión estándar de procesamiento (~3.29% + $800 COP + IVA según método de pago). Tenlo en cuenta al definir tus precios.
              </p>
            </div>
          </div>
        )}

        {vista === 'perfil' && (
          <EditarPerfilSupplySection
            token={token}
            estudio={estudio}
            cloud_name={cloud_name}
            upload_preset={upload_preset}
            onSaved={onEstudioUpdate}
          />
        )}

        {vista === 'productos' && (
          <MisProductosSupplySection token={token} cloud_name={cloud_name} upload_preset={upload_preset} standalone mpConectado={estudio.mp_conectado} />
        )}

        {vista === 'ventas' && (
          <MisVentasSupplySection token={token} standalone vendorNombre={estudio?.nombre_supply || estudio?.nombre} />
        )}

        {vista === 'envios' && (
          <MisEnviosVendorSection token={token} module="supply" enCoberturaRuta={estudio.en_cobertura_ruta} onOpenMiPaquete={() => setVista('mipaquete')} />
        )}

        {vista === 'mipaquete' && (
          <MiPaqueteConectorCard token={token} />
        )}

        {vista === 'meta' && (
          <MetaAdsTiendaCard token={token} estudio={estudio} module="supply" onSaved={onEstudioUpdate} />
        )}
        </div>
      </div>
    </div>
  )
}
