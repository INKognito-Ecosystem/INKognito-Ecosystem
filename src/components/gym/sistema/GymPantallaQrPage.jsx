import { Link, useLoaderData } from 'react-router'
import { Dumbbell } from 'lucide-react'
import QrLocalImg from '../../artistas/QrLocalImg'
import { DEMO_GYM_DATA } from '../../../data/demoGymSystem'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export async function loader({ params }) {
  const slug = String(params.slug || '').trim().toLowerCase()
  if (import.meta.env.DEV && slug === DEMO_GYM_DATA.gym.slug) {
    return { gym: DEMO_GYM_DATA.gym }
  }
  try {
    const res = await fetch(`${PANEL_URL}/api/gym-entrada-info/${encodeURIComponent(slug)}`)
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return { gym: null, errorMsg: data.error || null }
    return { gym: data.gym, errorMsg: null }
  } catch {
    return { gym: null, errorMsg: null }
  }
}

export function meta({ data }) {
  return [{ title: data?.gym ? `Pantalla QR · ${data.gym.nombre}` : 'Pantalla QR | INKognito Gym System' }]
}

export default function GymPantallaQrPage() {
  const { gym, errorMsg } = useLoaderData() || {}

  if (!gym) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6 text-center">
        <Dumbbell size={40} className="text-zinc-500 mb-3" />
        <h1 className="text-xl font-black mb-2">{errorMsg || 'Gimnasio no encontrado'}</h1>
        <Link to="/gym" className="px-5 py-2.5 rounded-full bg-white text-zinc-950 text-xs font-bold">
          Ir a INKognito Gym System
        </Link>
      </div>
    )
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : (import.meta.env.VITE_SITE_URL || 'https://inkognito-ecosystem.com')
  const urlEntradaQr = `${origin}/gym/entrada/${gym.slug}`

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full space-y-6">
        <div className="flex flex-col items-center gap-2.5">
          {gym.logo_url ? (
            <img src={gym.logo_url} alt={gym.nombre} className="w-16 h-16 rounded-2xl object-cover bg-white" />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center">
              <Dumbbell size={28} />
            </div>
          )}
          <p className="text-[11px] font-bold text-zinc-400">
            Control de entrada
          </p>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">{gym.nombre}</h1>
          {gym.ciudad && <p className="text-xs text-zinc-400">{gym.ciudad}</p>}
        </div>

        <div className="bg-white rounded-3xl p-6 inline-block shadow-2xl">
          <QrLocalImg value={urlEntradaQr} size={270} />
        </div>

        <p className="text-sm sm:text-base font-semibold text-zinc-200 max-w-sm mx-auto leading-relaxed">
          Escanea este código QR con la cámara de tu celular para registrar tu entrada.
        </p>

        <p className="text-[11px] text-zinc-500 pt-2">
          INKognito Gym System
        </p>
      </div>
    </div>
  )
}
