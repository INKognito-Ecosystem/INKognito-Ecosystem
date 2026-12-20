import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router'
import { X, ArrowRight, ChevronDown, Store, UserCircle } from 'lucide-react'
import GoogleLoginButton from './GoogleLoginButton'
import { irAMiSuple } from '../../lib/supleTienda'
import { irAMiGimnasio } from '../../lib/gymSystem'

const FALLBACK_LINKS = [
  { label: 'Artista INK', to: '/tattoo-artist-colombia/mi-perfil' },
  { label: 'Estudio INK', to: '/tattoo-artist-colombia/estudio/mi-perfil' },
  { label: 'Proveedor Supply', to: '/supply/proveedores' },
  { label: 'Tienda Store', to: '/store/tiendas' },
  { label: 'Mi Hotel', to: '/store/hoteles/mi-hotel' },
  { label: 'Tienda Suple', type: 'suple' },
  { label: 'Mi Gimnasio', type: 'gym' },
  { label: 'Transportadora', to: '/transportadoras/mi-panel' },
]

export default function MiCuentaModal({ open, onClose, onNavigate, onOpenJoin }) {
  const navigate = useNavigate()
  const [resultado, setResultado] = useState(null)
  const [mostrarManual, setMostrarManual] = useState(false)

  useEffect(() => {
    if (!open) {
      setResultado(null)
      setMostrarManual(false)
      return
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open || typeof document === 'undefined') return null

  const handleGoogleSuccess = (data) => {
    const perfiles = data?.perfiles || []
    // Si solo tiene 1 perfil registrado, entra directo sin escalas
    if (perfiles.length === 1) {
      onClose?.()
      onNavigate?.()
      navigate(perfiles[0].panel_url)
      return
    }
    setResultado(data)
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Mi cuenta en INKognito"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] max-h-[86dvh] flex flex-col overflow-hidden bg-white border border-zinc-200 shadow-2xl rounded-3xl text-left"
      >
        <div className="relative bg-zinc-950 text-white px-6 pt-6 pb-5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar Mi cuenta"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-400">
            Acceso unificado
          </p>
          <h2 className="mt-1 text-xl font-black tracking-tight text-white pr-8">
            {resultado ? '¿Cuál panel quieres abrir?' : 'Entra a tu cuenta'}
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            {resultado
              ? `Sesión iniciada como ${resultado.user?.email}`
              : 'Con Google abres todos tus perfiles en 1 clic sin contraseñas ni correos.'}
          </p>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {!resultado ? (
            <>
              <div className="py-2 flex flex-col items-center">
                <GoogleLoginButton onSuccess={handleGoogleSuccess} width={320} />
              </div>

              <div className="pt-3 border-t border-zinc-200">
                <button
                  type="button"
                  onClick={() => setMostrarManual((v) => !v)}
                  className="w-full flex items-center justify-between text-xs font-semibold text-zinc-500 hover:text-zinc-900 py-1 cursor-pointer"
                >
                  <span>¿No usas Gmail? Entrar con enlace al correo</span>
                  <ChevronDown
                    size={15}
                    className={`transition-transform duration-200 ${mostrarManual ? 'rotate-180' : ''}`}
                  />
                </button>

                {mostrarManual && (
                  <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                    {FALLBACK_LINKS.map((item) =>
                      item.to ? (
                        <Link
                          key={item.label}
                          to={item.to}
                          onClick={() => {
                            onClose?.()
                            onNavigate?.()
                          }}
                          className="rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 px-3 py-2 text-[11.5px] font-semibold text-zinc-700 transition-colors truncate"
                        >
                          {item.label}
                        </Link>
                      ) : (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            onClose?.()
                            onNavigate?.()
                            if (item.type === 'suple') irAMiSuple(navigate)
                            else if (item.type === 'gym') irAMiGimnasio(navigate)
                          }}
                          className="text-left rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 px-3 py-2 text-[11.5px] font-semibold text-zinc-700 transition-colors truncate cursor-pointer"
                        >
                          {item.label}
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            </>
          ) : resultado.perfiles?.length > 0 ? (
            <div className="space-y-2">
              {resultado.perfiles.map((p) => (
                <Link
                  key={`${p.rol}-${p.id}`}
                  to={p.panel_url}
                  onClick={() => {
                    onClose?.()
                    onNavigate?.()
                  }}
                  className="group flex items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50/80 hover:bg-white hover:border-zinc-400 p-3 transition-all"
                >
                  {p.foto_url ? (
                    <img
                      src={p.foto_url}
                      alt={p.nombre}
                      className="h-10 w-10 rounded-full object-cover border border-zinc-200 shrink-0"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-zinc-900 text-white text-xs font-black flex items-center justify-center shrink-0">
                      <UserCircle size={18} />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                      {p.etiqueta}
                    </div>
                    <div className="text-xs font-extrabold text-zinc-900 truncate">{p.nombre}</div>
                    {p.municipio && (
                      <div className="text-[10.5px] text-zinc-500 truncate">{p.municipio}</div>
                    )}
                  </div>
                  <ArrowRight
                    size={15}
                    className="text-zinc-400 group-hover:text-zinc-900 group-hover:translate-x-0.5 transition-all shrink-0"
                  />
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-3 space-y-3">
              <p className="text-xs text-zinc-600 leading-relaxed">
                Aún no encontramos ningún negocio o perfil registrado con{' '}
                <strong className="text-zinc-900">{resultado.user?.email}</strong>.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose?.()
                  onOpenJoin?.()
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white px-5 py-2.5 text-xs font-bold transition-colors cursor-pointer"
              >
                <Store size={14} /> Registrar mi negocio o perfil
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}
