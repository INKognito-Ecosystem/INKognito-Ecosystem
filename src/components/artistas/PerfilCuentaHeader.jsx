import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  ArrowLeft, ChevronDown, ExternalLink, Copy, Check, LogOut,
  Building2, UserCircle, MapPin, Wallet, X, ArrowLeftRight, ShoppingBag, Store,
} from 'lucide-react'
import { cloudinaryFill } from '../../lib/cloudinary'

// Cabecera unificada de configuración de cuenta (Artista, Estudio y Supply):
//   [ ← ]      Configuración del perfil / Panel de tu catálogo      [ Avatar ▾ ]
// Solo aparece al pulsar el botón ☰ del perfil/catálogo.
export default function PerfilCuentaHeader({
  onBack,
  titulo = 'Configuración del perfil',
  tipo = 'artista', // 'artista' | 'estudio' | 'supply'
  nombre = '',
  foto = null,
  perfilPublicoPath = '/tattoo-artist-colombia',
  perfilPublicoUrl = '',
  mpConectado = false,
  gpsActivo = false,
  // Exclusivo de estudio con tienda Supply activa:
  supplyEditPath = null,
  supplyPublicUrl = '',
  // Exclusivo de Supply (volver al perfil de estudio en INK):
  inkEstudioPath = null,
  estudioId = null,
  onAfterNavigate,
}) {
  const navigate = useNavigate()
  const [modalAbierto, setModalAbierto] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const [copiadoSupply, setCopiadoSupply] = useState(false)
  const [tieneArtista, setTieneArtista] = useState(false)
  const [tieneEstudio, setTieneEstudio] = useState(false)

  useEffect(() => {
    try {
      setTieneArtista(!!localStorage.getItem('artista_edit_token'))
      setTieneEstudio(!!localStorage.getItem('estudio_edit_token'))
    } catch {}
  }, [])

  const urlFinal = perfilPublicoUrl || (typeof window !== 'undefined' ? `${window.location.origin}${perfilPublicoPath}` : perfilPublicoPath)
  const previewPath = perfilPublicoPath.includes('?') ? `${perfilPublicoPath}&preview=1` : `${perfilPublicoPath}?preview=1`

  const copiarLink = () => {
    if (!urlFinal) return
    navigator.clipboard?.writeText(urlFinal).then(() => {
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1800)
    }).catch(() => {})
  }

  const copiarLinkSupply = () => {
    if (!supplyPublicUrl) return
    navigator.clipboard?.writeText(supplyPublicUrl).then(() => {
      setCopiadoSupply(true)
      setTimeout(() => setCopiadoSupply(false), 1800)
    }).catch(() => {})
  }

  const cerrarSesion = () => {
    try {
      if (tipo === 'artista') {
        localStorage.removeItem('artista_edit_token')
      } else if (tipo === 'estudio') {
        localStorage.removeItem('estudio_edit_token')
      } else if (tipo === 'supply') {
        if (estudioId) localStorage.removeItem(`supply_edit_token_${estudioId}`)
        localStorage.removeItem('estudio_edit_token')
      }
    } catch {}
    setModalAbierto(false)
    if (onAfterNavigate) onAfterNavigate()
    if (tipo === 'artista') {
      navigate('/tattoo-artist-colombia/mi-perfil', { replace: true })
    } else if (tipo === 'estudio') {
      navigate('/tattoo-artist-colombia/estudio/mi-perfil', { replace: true })
    } else {
      navigate(perfilPublicoPath, { replace: true })
    }
    if (typeof window !== 'undefined') window.location.reload()
  }

  const subtituloTipo =
    tipo === 'supply' ? 'Tienda en Supply' : tipo === 'estudio' ? 'Perfil de estudio' : 'Perfil de artista'

  return (
    <>
      <div className="flex items-center justify-between gap-2 px-4 py-3.5 border-b border-gray-200 bg-white">
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver"
          className="w-9 h-9 rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer flex-shrink-0"
        >
          <ArrowLeft size={19} />
        </button>

        <p className="text-xs font-black uppercase tracking-widest text-gray-900 text-center truncate">
          {titulo}
        </p>

        <button
          type="button"
          onClick={() => setModalAbierto(true)}
          aria-label="Opciones rápidas de cuenta"
          className="inline-flex items-center gap-1 pl-0.5 pr-1.5 py-0.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer flex-shrink-0"
        >
          <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center">
            {foto ? (
              <img src={cloudinaryFill(foto, 96, 96)} alt={nombre} className="w-full h-full object-cover" />
            ) : (
              <span className="text-xs font-black text-gray-400">{nombre?.[0]?.toUpperCase() || '?'}</span>
            )}
          </div>
          <ChevronDown size={14} className="text-gray-500" />
        </button>
      </div>

      {/* Modal / Bottom-sheet de opciones rápidas de cuenta */}
      {modalAbierto && (
        <div
          className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setModalAbierto(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Centro rápido de cuenta"
        >
          <div
            className="w-full sm:max-w-sm bg-white rounded-t-2xl sm:rounded-2xl border border-gray-200 shadow-2xl overflow-hidden pb-6 sm:pb-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Identidad actual */}
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-gray-100">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center flex-shrink-0">
                  {foto ? (
                    <img src={cloudinaryFill(foto, 100, 100)} alt={nombre} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-black text-gray-400">{nombre?.[0]?.toUpperCase() || '?'}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-black uppercase text-gray-900 truncate">{nombre || 'Mi cuenta'}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">{subtituloTipo}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                aria-label="Cerrar"
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Estado rápido de la cuenta */}
            <div className="px-4 py-3 bg-gray-50/80 border-b border-gray-100 flex flex-wrap items-center gap-2">
              {tipo === 'supply' ? (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border bg-green-50 border-green-200 text-green-700">
                  <Store size={11} />
                  Tienda activa en Supply
                </span>
              ) : (
                <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                  gpsActivo ? 'bg-green-50 border-green-200 text-green-700' : 'bg-white border-gray-200 text-gray-500'
                }`}>
                  <MapPin size={11} />
                  {gpsActivo ? 'GPS activo' : 'GPS pendiente'}
                </span>
              )}
              <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                mpConectado ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-gray-200 text-gray-500'
              }`}>
                <Wallet size={11} />
                {mpConectado ? 'Mercado Pago conectado' : 'Mercado Pago sin conectar'}
              </span>
            </div>

            {/* Acciones rápidas */}
            <div className="divide-y divide-gray-100">
              {/* Navegación entre perfiles según el módulo actual */}
              {tipo === 'artista' && (
                tieneEstudio ? (
                  <Link
                    to="/tattoo-artist-colombia/estudio/mi-perfil"
                    onClick={() => { setModalAbierto(false); if (onAfterNavigate) onAfterNavigate() }}
                    className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors"
                  >
                    <ArrowLeftRight size={16} className="text-stone-700 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black uppercase text-gray-900">Cambiar a mi Estudio</p>
                      <p className="text-[11px] text-gray-500">Salta directo entre tus dos perfiles</p>
                    </div>
                  </Link>
                ) : (
                  <Link
                    to="/tattoo-artist-colombia/estudio/unete"
                    onClick={() => { setModalAbierto(false); if (onAfterNavigate) onAfterNavigate() }}
                    className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors"
                  >
                    <Building2 size={16} className="text-stone-600 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black uppercase text-gray-900">¿Tienes estudio? Regístralo</p>
                      <p className="text-[11px] text-gray-500">Gestiona tu equipo y tienda desde aquí</p>
                    </div>
                  </Link>
                )
              )}

              {tipo === 'estudio' && (
                <>
                  {supplyEditPath && (
                    <Link
                      to={supplyEditPath}
                      onClick={() => { setModalAbierto(false); if (onAfterNavigate) onAfterNavigate() }}
                      className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors"
                    >
                      <ShoppingBag size={16} className="text-blue-600 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black uppercase text-gray-900">Ir a editar mi tienda Supply</p>
                        <p className="text-[11px] text-gray-500">Gestiona productos, precios y ventas</p>
                      </div>
                    </Link>
                  )}
                  {tieneArtista ? (
                    <Link
                      to="/tattoo-artist-colombia/mi-perfil"
                      onClick={() => { setModalAbierto(false); if (onAfterNavigate) onAfterNavigate() }}
                      className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors"
                    >
                      <ArrowLeftRight size={16} className="text-stone-700 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black uppercase text-gray-900">Cambiar a mi perfil de Artista</p>
                        <p className="text-[11px] text-gray-500">Salta directo entre tus dos perfiles</p>
                      </div>
                    </Link>
                  ) : (
                    <Link
                      to="/tattoo-artist-colombia/unete"
                      onClick={() => { setModalAbierto(false); if (onAfterNavigate) onAfterNavigate() }}
                      className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors"
                    >
                      <UserCircle size={16} className="text-stone-600 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black uppercase text-gray-900">¿También tatúas? Crea tu perfil</p>
                        <p className="text-[11px] text-gray-500">Aparece también como artista en el buscador</p>
                      </div>
                    </Link>
                  )}
                </>
              )}

              {tipo === 'supply' && (
                <>
                  {inkEstudioPath && (
                    <Link
                      to={inkEstudioPath}
                      onClick={() => { setModalAbierto(false); if (onAfterNavigate) onAfterNavigate() }}
                      className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors"
                    >
                      <Building2 size={16} className="text-stone-700 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black uppercase text-gray-900">Ir a mi perfil de Estudio en INK</p>
                        <p className="text-[11px] text-gray-500">Vuelve al panel de tu estudio en el buscador</p>
                      </div>
                    </Link>
                  )}
                  {tieneArtista && (
                    <Link
                      to="/tattoo-artist-colombia/mi-perfil"
                      onClick={() => { setModalAbierto(false); if (onAfterNavigate) onAfterNavigate() }}
                      className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors"
                    >
                      <ArrowLeftRight size={16} className="text-stone-700 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black uppercase text-gray-900">Cambiar a mi perfil de Artista</p>
                        <p className="text-[11px] text-gray-500">Salta directo a tu perfil personal en INK</p>
                      </div>
                    </Link>
                  )}
                </>
              )}

              {/* Ver perfil / tienda como cliente (con píldora de regreso) */}
              <Link
                to={previewPath}
                onClick={() => { setModalAbierto(false); if (onAfterNavigate) onAfterNavigate() }}
                className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors"
              >
                <ExternalLink size={16} className="text-gray-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-900">
                    {tipo === 'supply' ? 'Ver mi tienda como cliente' : 'Ver mi perfil como cliente'}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {tipo === 'supply' ? 'Vista previa pública en Supply' : 'Vista previa pública en INK'}
                  </p>
                </div>
              </Link>

              {/* Copiar link público principal */}
              <button
                type="button"
                onClick={copiarLink}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-gray-50 transition-colors cursor-pointer"
              >
                {copiado ? <Check size={16} className="text-green-600 flex-shrink-0" /> : <Copy size={16} className="text-gray-500 flex-shrink-0" />}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-900">
                    {copiado
                      ? '¡Link copiado!'
                      : tipo === 'supply'
                        ? 'Copiar link de mi tienda Supply'
                        : 'Copiar link de mi perfil'}
                  </p>
                  <p className="text-[11px] text-gray-500 truncate">Ideal para tu bio de Instagram o WhatsApp</p>
                </div>
              </button>

              {/* Si es Estudio con Supply activo, también copiar link de Supply */}
              {tipo === 'estudio' && supplyPublicUrl && (
                <button
                  type="button"
                  onClick={copiarLinkSupply}
                  className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  {copiadoSupply ? <Check size={16} className="text-green-600 flex-shrink-0" /> : <Copy size={16} className="text-amber-600 flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-gray-900">
                      {copiadoSupply ? '¡Link de Supply copiado!' : 'Copiar link de mi tienda Supply'}
                    </p>
                    <p className="text-[11px] text-gray-500 truncate">Comparte tu catálogo directo con tus clientes</p>
                  </div>
                </button>
              )}

              {/* Cerrar sesión en este dispositivo */}
              <button
                type="button"
                onClick={cerrarSesion}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-red-50/60 transition-colors cursor-pointer"
              >
                <LogOut size={16} className="text-[#B3202F] flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#B3202F]">Cerrar sesión en este dispositivo</p>
                  <p className="text-[11px] text-gray-400">Quita el acceso guardado en este navegador</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
