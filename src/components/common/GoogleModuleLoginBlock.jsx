import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AlertCircle, ArrowRight } from 'lucide-react'
import GoogleLoginButton from './GoogleLoginButton'

export default function GoogleModuleLoginBlock({
  rolEsperado,
  nombreRol,
  registerUrl,
  registerLabel = 'Registrarme ahora',
  dividerText = 'o entra con enlace al correo',
}) {
  const navigate = useNavigate()
  const [noMatchInfo, setNoMatchInfo] = useState(null)

  const handleSuccess = (data) => {
    setNoMatchInfo(null)
    if (data?.perfil_match?.panel_url) {
      navigate(data.perfil_match.panel_url)
      return
    }
    setNoMatchInfo({
      email: data?.user?.email || '',
      otrosPerfiles: data?.perfiles || [],
    })
  }

  return (
    <div className="mb-5">
      <GoogleLoginButton
        rolEsperado={rolEsperado}
        onSuccess={handleSuccess}
        width={320}
      />

      {noMatchInfo && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-left">
          <div className="flex items-start gap-2">
            <AlertCircle size={15} className="text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <p className="font-semibold">
                No encontramos un perfil de {nombreRol} con <strong>{noMatchInfo.email}</strong>.
              </p>
              {registerUrl && (
                <Link
                  to={registerUrl}
                  className="inline-flex items-center gap-1 mt-2 font-bold text-zinc-900 underline underline-offset-2 hover:text-black"
                >
                  {registerLabel}
                  <ArrowRight size={12} />
                </Link>
              )}
              {noMatchInfo.otrosPerfiles.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-amber-200/80">
                  <p className="text-[11px] text-amber-800 mb-1.5">
                    Con este correo sí tienes acceso a:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {noMatchInfo.otrosPerfiles.map((p) => (
                      <button
                        key={`${p.rol}-${p.id}`}
                        type="button"
                        onClick={() => navigate(p.panel_url)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-amber-300 text-[11px] font-bold text-zinc-800 hover:bg-zinc-900 hover:text-white transition-colors cursor-pointer"
                      >
                        {p.etiqueta}: {p.nombre}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 mt-5">
        <div className="h-px flex-1 bg-zinc-200" />
        <span className="text-[11px] font-medium text-zinc-400">{dividerText}</span>
        <div className="h-px flex-1 bg-zinc-200" />
      </div>
    </div>
  )
}
