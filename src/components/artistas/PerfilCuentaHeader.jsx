import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  ArrowLeft, ChevronDown, ExternalLink, Copy, Check, LogOut,
  Building2, UserCircle, MapPin, Wallet, X, ArrowLeftRight,
} from 'lucide-react'
import { cloudinaryFill } from '../../lib/cloudinary'

// Cabecera del menú "Configuración del perfil" (solo visible al pulsar ☰ en la
// portada de Artista o Estudio):
//   [ ← ]      Configuración del perfil      [ Avatar ▾ ]
// Al tocar el avatar + flechita despliega el centro rápido de cuenta:
//   1. Cambiar entre perfiles (Artista ↔ Estudio) o crear el otro perfil
//   2. Ver perfil público
//   3. Copiar link público del perfil
//   4. Estado rápido (Mercado Pago + GPS)
//   5. Cerrar sesión en este dispositivo
export default function PerfilCuentaHeader({
  onBack,
  tipo = 'artista', // 'artista' | 'estudio'
  nombre = '',
  foto = null,
  perfilPublicoPath = '/tattoo-artist-colombia',
  perfilPublicoUrl = '',
  mpConectado = false,
  gpsActivo = false,
  onAfterNavigate,
}) {
  const navigate = useNavigate()
  const [modalAbierto, setModalAbierto] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const [tieneOtroPerfil, setTieneOtroPerfil] = useState(false)

  useEffect(() => {
    try {
      const otroKey = tipo === 'artista' ? 'estudio_edit_token' : 'artista_edit_token'
      setTieneOtroPerfil(!!localStorage.getItem(otroKey))
    } catch {}
  }, [tipo])

  const urlFinal = perfilPublicoUrl || (typeof window !== 'undefined' ? `${window.location.origin}${perfilPublicoPath}` : perfilPublicoPath)

  const copiarLink = () => {
    if (!urlFinal) return
    navigator.clipboard?.writeText(urlFinal).then(() => {
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1800)
    }).catch(() => {})
  }

  const cerrarSesion = () => {
    try {
      localStorage.removeItem(tipo === 'artista' ? 'artista_edit_token' : 'estudio_edit_token')
    } catch {}
    setModalAbierto(false)
    if (onAfterNavigate) onAfterNavigate()
    navigate(tipo === 'artista' ? '/tattoo-artist-colombia/mi-perfil' : '/tattoo-artist-colombia/estudio/mi-perfil', { replace: true })
    if (typeof window !== 'undefined') window.location.reload()
  }

  const rutaOtroPerfil = tipo === 'artista'
    ? '/tattoo-artist-colombia/estudio/mi-perfil'
    : '/tattoo-artist-colombia/mi-perfil'
  const rutaCrearOtro = tipo === 'artista'
    ? '/tattoo-artist-colombia/estudio/unete'
    : '/tattoo-artist-colombia/unete'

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
          Configuración del perfil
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
            className="w-full sm:max-w-sm bg-white rounded-t-2xl sm:rounded-2xl border border-gray-200 shadow-2xl overflow-hidden pb-6 sm:pb-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera del modal con identidad actual */}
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
                  <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                    {tipo === 'estudio' ? 'Perfil de estudio' : 'Perfil de artista'}
                  </p>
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

            {/* 4. Estado rápido de la cuenta */}
            <div className="px-4 py-3 bg-gray-50/80 border-b border-gray-100 flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                gpsActivo ? 'bg-green-50 border-green-200 text-green-700' : 'bg-white border-gray-200 text-gray-500'
              }`}>
                <MapPin size={11} />
                {gpsActivo ? 'GPS activo' : 'GPS pendiente'}
              </span>
              <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                mpConectado ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-gray-200 text-gray-500'
              }`}>
                <Wallet size={11} />
                {mpConectado ? 'Mercado Pago conectado' : 'Mercado Pago sin conectar'}
              </span>
            </div>

            {/* Acciones rápidas */}
            <div className="divide-y divide-gray-100">
              {/* 1. Cambiar de perfil (Artista ↔ Estudio) */}
              {tieneOtroPerfil ? (
                <Link
                  to={rutaOtroPerfil}
                  onClick={() => { setModalAbierto(false); if (onAfterNavigate) onAfterNavigate() }}
                  className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors"
                >
                  <ArrowLeftRight size={16} className="text-stone-700 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black uppercase text-gray-900">
                      {tipo === 'artista' ? 'Cambiar a mi Estudio' : 'Cambiar a mi perfil de Artista'}
                    </p>
                    <p className="text-[11px] text-gray-500">Salta directo entre tus dos perfiles</p>
                  </div>
                </Link>
              ) : (
                <Link
                  to={rutaCrearOtro}
                  onClick={() => { setModalAbierto(false); if (onAfterNavigate) onAfterNavigate() }}
                  className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors"
                >
                  {tipo === 'artista' ? <Building2 size={16} className="text-stone-600 flex-shrink-0" /> : <UserCircle size={16} className="text-stone-600 flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black uppercase text-gray-900">
                      {tipo === 'artista' ? '¿Tienes estudio? Regístralo' : '¿También tatúas? Crea tu perfil'}
                    </p>
                    <p className="text-[11px] text-gray-500">
                      {tipo === 'artista' ? 'Gestiona tu equipo y tienda desde aquí' : 'Aparece también como artista en el buscador'}
                    </p>
                  </div>
                </Link>
              )}

              {/* 2. Ver perfil público */}
              <Link
                to={perfilPublicoPath}
                onClick={() => { setModalAbierto(false); if (onAfterNavigate) onAfterNavigate() }}
                className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors"
              >
                <ExternalLink size={16} className="text-gray-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-900">Ver mi perfil como cliente</p>
                  <p className="text-[11px] text-gray-500">Vista previa pública en INK</p>
                </div>
              </Link>

              {/* 3. Copiar link de mi perfil */}
              <button
                type="button"
                onClick={copiarLink}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-gray-50 transition-colors cursor-pointer"
              >
                {copiado ? <Check size={16} className="text-green-600 flex-shrink-0" /> : <Copy size={16} className="text-gray-500 flex-shrink-0" />}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-900">{copiado ? '¡Link copiado!' : 'Copiar link de mi perfil'}</p>
                  <p className="text-[11px] text-gray-500 truncate">Ideal para tu bio de Instagram o WhatsApp</p>
                </div>
              </button>

              {/* 5. Cerrar sesión en este dispositivo */}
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
