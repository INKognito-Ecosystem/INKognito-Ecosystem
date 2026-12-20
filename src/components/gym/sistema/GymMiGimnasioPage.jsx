import { useState } from 'react'
import { Link } from 'react-router'
import { Dumbbell, Mail, ArrowLeft } from 'lucide-react'
import NavbarGym from '../NavbarGym'
import FooterGym from '../FooterGym'
import GymMobileNav from '../GymMobileNav'
import GoogleModuleLoginBlock from '../../common/GoogleModuleLoginBlock'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export function meta() {
  return [{ title: 'Mi Gimnasio | INKognito Gym System' }]
}

export default function GymMiGimnasioPage() {
  const [email, setEmail] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  const pedirLink = async (e) => {
    e.preventDefault()
    if (!email.trim()) return
    setEnviando(true)
    try {
      await fetch(`${PANEL_URL}/api/gym-solicitar-acceso`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      })
    } finally {
      setEnviando(false)
      setEnviado(true)
    }
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
      <NavbarGym />

      <main className="flex-1 pt-24 md:pt-28 pb-8 md:pb-10 px-4 max-w-sm mx-auto w-full">
        <Link to="/gym" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 mb-6">
          <ArrowLeft size={14} /> Volver a Gym System
        </Link>

        {enviado ? (
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 text-center">
            <Mail size={38} className="mx-auto mb-3 text-zinc-800" />
            <h1 className="text-lg font-black text-zinc-900 mb-2">Revisa tu correo</h1>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Si <strong>{email}</strong> tiene un gimnasio registrado, te enviamos un enlace directo para abrir tu panel administrativo.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6">
            <div className="w-11 h-11 rounded-xl bg-zinc-900 text-white flex items-center justify-center mb-3">
              <Dumbbell size={20} />
            </div>
            <h1 className="text-xl font-black text-zinc-900">Mi Gimnasio</h1>
            <p className="text-xs text-zinc-500 mt-1 mb-5 leading-relaxed">
              Entra en un toque con Google o pide un enlace seguro a tu correo.
            </p>
            <GoogleModuleLoginBlock
              rolEsperado="gym"
              nombreRol="gimnasio"
              registerUrl="/gym/registrar"
              registerLabel="Registrar mi gimnasio"
            />

            <form onSubmit={pedirLink} className="space-y-3">
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@tugimnasio.com"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-zinc-900"
              />
              <button
                type="submit"
                disabled={enviando}
                className="w-full py-3 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black transition-colors disabled:opacity-50 cursor-pointer"
              >
                {enviando ? 'Enviando enlace...' : 'Enviar enlace de acceso'}
              </button>
            </form>

            <p className="text-xs text-zinc-500 text-center mt-5 pt-4 border-t border-zinc-200">
              ¿Aún no registras tu gimnasio?{' '}
              <Link to="/gym/registrar" className="font-bold text-zinc-900 hover:underline">
                Activar gratis
              </Link>
            </p>
          </div>
        )}
      </main>

      <FooterGym />
      <GymMobileNav active="inicio" />
    </div>
  )
}
