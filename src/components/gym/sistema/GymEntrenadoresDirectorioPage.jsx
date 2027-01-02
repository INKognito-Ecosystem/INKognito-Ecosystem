import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, Search, Sparkles, MapPin, UserCheck, Dumbbell, ArrowRight } from 'lucide-react'
import NavbarGym from '../NavbarGym'
import FooterGym from '../FooterGym'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export function meta() {
  return [
    { title: 'Entrenadores · Training Digital | INKognito Gym System' },
    { name: 'description', content: 'Entrenadores personales con rutinas digitales, GIFs paso a paso y seguimiento antropométrico en toda Colombia.' },
  ]
}

export default function GymEntrenadoresDirectorioPage() {
  const [items, setItems] = useState([])
  const [cargando, setCargando] = useState(true)
  const [busq, setBusq] = useState('')

  useEffect(() => {
    fetch(`${PANEL_URL}/api/gym-training-directorio`)
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setItems(d.items || []))
      .catch(() => setItems([]))
      .finally(() => setCargando(false))
  }, [])

  const filtrados = useMemo(() => {
    const q = busq.trim().toLowerCase()
    if (!q) return items
    return items.filter((c) =>
      `${c.nombre} ${c.especialidad || ''} ${c.ciudad || ''} ${c.gimnasio_nombre || ''}`.toLowerCase().includes(q)
    )
  }, [items, busq])

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
      <NavbarGym />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 pt-20 pb-16 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <Link to="/gym/gimnasios" className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-900">
              <ArrowLeft size={13} /> Volver a Gym System
            </Link>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900">
              Entrenadores · Training Digital
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 max-w-xl">
              Entrena desde cualquier ciudad de Colombia con rutinas digitales paso a paso, GIFs animados, control antropométrico y Ranking de Constancia.
            </p>
          </div>
          <Link
            to="/gym/entrenador/registrar"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-bold"
          >
            <Sparkles size={13} /> Soy entrenador independiente
          </Link>
        </div>

        <div className="relative max-w-md">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            value={busq}
            onChange={(e) => setBusq(e.target.value)}
            placeholder="Buscar por nombre, especialidad o ciudad..."
            className="w-full rounded-full border border-zinc-200 bg-white pl-9 pr-4 py-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
          />
        </div>

        {cargando ? (
          <p className="text-xs text-zinc-400 py-10 text-center">Cargando entrenadores…</p>
        ) : filtrados.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-8 text-center space-y-3">
            <Dumbbell size={32} className="text-zinc-300 mx-auto" />
            <p className="text-sm font-black text-zinc-900">Sé de los primeros entrenadores en Training Digital</p>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              Crea tu perfil independiente gratis, diseña rutinas con más de 1.300 ejercicios en GIF y entrena alumnos en toda Colombia.
            </p>
            <Link
              to="/gym/entrenador/registrar"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-bold"
            >
              Crear mi perfil de entrenador <ArrowRight size={13} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtrados.map((c) => (
              <Link
                key={c.id}
                to={`/gym/coach/${c.slug}`}
                className="group rounded-2xl border border-zinc-200 bg-white p-4 hover:border-zinc-900 transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    {c.foto_url ? (
                      <img src={c.foto_url} alt={c.nombre} className="w-12 h-12 rounded-full object-cover border border-zinc-200 flex-shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-zinc-900 text-white flex items-center justify-center flex-shrink-0">
                        <UserCheck size={18} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-black text-zinc-900 truncate group-hover:underline">{c.nombre}</p>
                      <p className="text-[11px] font-semibold text-zinc-500 truncate">{c.especialidad || 'Entrenamiento personalizado'}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold">
                      {c.es_independiente ? 'Online · Toda Colombia' : `Gym ${c.gimnasio_nombre || ''} · Online`}
                    </span>
                    {(c.ciudad || c.gimnasio_ciudad) && (
                      <span className="inline-flex items-center gap-0.5 text-zinc-500">
                        <MapPin size={10} /> {c.ciudad || c.gimnasio_ciudad}
                      </span>
                    )}
                  </div>
                  {c.bio && <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed">{c.bio}</p>}
                  {Array.isArray(c.planes) && c.planes.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {c.planes.slice(0, 3).map((p) => (
                        <span key={p.id} className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
                          {p.nombre}
                        </span>
                      ))}
                      {c.planes.length > 3 && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-500">
                          +{c.planes.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <div className="pt-2.5 border-t border-zinc-100 flex items-center justify-between text-xs">
                  <span className="font-black text-zinc-900">
                    {Number(c.precio_desde_cop) > 0
                      ? `Desde $${Number(c.precio_desde_cop).toLocaleString('es-CO')}`
                      : Number(c.tarifa_online_cop || c.tarifa_mensual_cop) > 0
                        ? `$${Number(c.tarifa_online_cop || c.tarifa_mensual_cop).toLocaleString('es-CO')}/mes`
                        : 'Ver planes'}
                  </span>
                  <span className="font-bold text-zinc-600 group-hover:text-zinc-900 inline-flex items-center gap-1">
                    Ver perfil <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <FooterGym />
    </div>
  )
}
