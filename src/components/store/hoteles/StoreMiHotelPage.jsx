import { useState } from 'react'
import { Link } from 'react-router'
import { Mail, BedDouble, ArrowLeft } from 'lucide-react'
import NavbarCategoryStore from '../NavbarCategoryStore'
import StoreMobileNav from '../StoreMobileNav'
import FooterStore from '../FooterStore'
import GoogleModuleLoginBlock from '../../common/GoogleModuleLoginBlock'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export function meta() {
  return [{ title: 'Mi Hotel | INKognito Store' }]
}

export default function StoreMiHotelPage() {
  const [email, setEmail] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  const enviar = async (e) => {
    e.preventDefault()
    if (!email.trim()) return
    setEnviando(true)
    try {
      await fetch(`${PANEL_URL}/api/estudios-solicitar-edicion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), tipo: 'hotel' }),
      })
    } catch {} finally {
      setEnviando(false)
      setEnviado(true)
    }
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
      <NavbarCategoryStore pageName="Mi Hotel" hideMobileActions logoOnly showShare />

      <main className="flex-1 pt-22 md:pt-28 pb-8 md:pb-10 px-4 max-w-sm mx-auto w-full">
        <Link to="/store/hoteles" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 mb-6">
          <ArrowLeft size={14} /> Volver a Hoteles
        </Link>

        {enviado ? (
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 text-center">
            <Mail size={38} className="mx-auto mb-3 text-[#9A7B2C]" />
            <h1 className="text-lg font-black text-zinc-900 mb-2">Revisa tu correo</h1>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Si <strong>{email}</strong> tiene un hotel registrado y confirmado, te enviamos un link directo para administrar tus habitaciones y reservas.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6">
            <div className="w-11 h-11 rounded-xl bg-zinc-900 text-[#E6C767] flex items-center justify-center mb-3">
              <BedDouble size={20} />
            </div>
            <h1 className="text-xl font-black text-zinc-900">Mi Hotel</h1>
            <p className="text-xs text-zinc-500 mt-1 mb-5 leading-relaxed">
              Entra en un toque con Google o pide un enlace seguro a tu correo.
            </p>
            <GoogleModuleLoginBlock
              rolEsperado="hotel"
              nombreRol="hotel"
              registerUrl="/store/hoteles/unete"
              registerLabel="Registrar mi hotel"
            />
            <form onSubmit={enviar} className="space-y-3">
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="reservas@tuhotel.com"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:outline-none focus:border-[#C9A84C]"
              />
              <button
                type="submit"
                disabled={enviando}
                className="w-full py-3 rounded-full bg-zinc-900 hover:bg-black text-[#E6C767] text-xs font-black transition-colors disabled:opacity-50 cursor-pointer"
              >
                {enviando ? 'Enviando enlace...' : 'Enviarme el enlace'}
              </button>
            </form>
            <p className="text-center text-xs text-zinc-500 mt-5">
              ¿Aún no registras tu hotel?{' '}
              <Link to="/store/hoteles/unete" className="font-bold text-[#9A7B2C] hover:underline">
                Registrar mi hotel →
              </Link>
            </p>
          </div>
        )}
      </main>

      <FooterStore />
      <StoreMobileNav active="inicio" />
    </div>
  )
}
