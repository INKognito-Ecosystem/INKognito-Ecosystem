import { CheckCircle2, Mail, ShieldCheck } from 'lucide-react'
import GoogleLoginButton from './GoogleLoginButton'

export default function GoogleRegistroGate({
  titulo = 'Crea tu cuenta para empezar',
  subtitulo = 'Verifica tu correo en un toque y completa los datos de tu perfil.',
  accentColor = '#18181b',
  onGoogleSuccess,
  onManualContinue,
}) {
  return (
    <div className="max-w-md mx-auto my-4 sm:my-8">
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-sm text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-[11px] font-bold text-zinc-600 mb-4">
          <span>Paso 1 de 2</span>
        </div>

        <h2 className="text-xl font-black tracking-tight text-zinc-900">
          {titulo}
        </h2>
        <p className="text-xs sm:text-sm text-zinc-500 mt-1.5 mb-6 leading-relaxed">
          {subtitulo}
        </p>

        <GoogleLoginButton
          text="continue_with"
          width={310}
          onSuccess={(data, credential) => {
            const user = data?.user
            if (!user?.email) return
            onGoogleSuccess?.({
              email: user.email,
              nombre: user.nombre || '',
              avatar_url: user.avatar_url || '',
              google_credential: credential || '',
            })
          }}
        />

        <div className="flex items-center gap-3 my-5">
          <div className="h-px flex-1 bg-zinc-200" />
          <span className="text-[11px] font-medium text-zinc-400">o</span>
          <div className="h-px flex-1 bg-zinc-200" />
        </div>

        <button
          type="button"
          onClick={onManualContinue}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-zinc-300 bg-zinc-50 hover:bg-zinc-100 text-xs font-bold text-zinc-700 transition-colors cursor-pointer"
        >
          <Mail size={14} />
          <span>Continuar con otro correo</span>
        </button>

        <div className="mt-5 pt-4 border-t border-zinc-100 flex items-center justify-center gap-1.5 text-[11px] text-zinc-400">
          <ShieldCheck size={13} style={{ color: accentColor }} />
          <span>Con Google tu correo se verifica al instante</span>
        </div>
      </div>
    </div>
  )
}

export function GoogleVerificadoPill({ email }) {
  if (!email) return null
  return (
    <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 flex items-center gap-2.5">
      <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
      <p className="text-xs font-semibold text-emerald-900 truncate">
        Correo verificado: <span className="font-black">{email}</span>
      </p>
    </div>
  )
}
