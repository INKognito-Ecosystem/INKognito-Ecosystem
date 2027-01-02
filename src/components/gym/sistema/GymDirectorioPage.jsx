import { useEffect, useMemo, useState } from 'react'
import { Link, useLoaderData, useSearchParams } from 'react-router'
import { Dumbbell, MapPin, Clock, Search, QrCode, Activity, CreditCard, ChevronRight, X, Images, Map as MapIcon, LayoutGrid } from 'lucide-react'
import NavbarGym from '../NavbarGym'
import FooterGym from '../FooterGym'
import GymMobileNav from '../GymMobileNav'
import { MapaDirectorio } from '../../common/MapaUbicacion'
import { DEMO_GYMS_DIRECTORIO } from '../../../data/demoGymSystem'
import { intercalarGimnasiosJusto } from '../../../lib/homeVitrina'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export async function loader() {
  try {
    const res = await fetch(`${PANEL_URL}/api/gym-directorio`)
    if (!res.ok) return { items: [] }
    return await res.json()
  } catch {
    return { items: [] }
  }
}

export function meta() {
  return [
    { title: 'Gimnasios registrados | INKognito Gym System' },
    { name: 'description', content: 'Encuentra gimnasios en Urabá y Colombia con acceso QR, control antropométrico y planes claros.' },
  ]
}

export default function GymDirectorioPage() {
  const { items: iniciales = [] } = useLoaderData() || {}
  const [searchParams] = useSearchParams()
  const usandoDemo = import.meta.env.DEV && iniciales.length === 0
  const gimnasios = usandoDemo ? DEMO_GYMS_DIRECTORIO : iniciales
  const [busqueda, setBusqueda] = useState(() => searchParams.get('q') || '')
  const [vistaMapa, setVistaMapa] = useState(false)

  useEffect(() => {
    const qUrl = searchParams.get('q') || ''
    setBusqueda(qUrl)
  }, [searchParams])

  const filtrados = useMemo(() => {
    const ordenados = intercalarGimnasiosJusto(gimnasios)
    const q = busqueda.trim().toLowerCase()
    if (!q) return ordenados
    return ordenados.filter((g) =>
      (g.nombre || '').toLowerCase().includes(q) ||
      (g.ciudad || '').toLowerCase().includes(q) ||
      (g.direccion || '').toLowerCase().includes(q)
    )
  }, [gimnasios, busqueda])

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
      <NavbarGym searchValue={busqueda} onSearchChange={setBusqueda} />

      <main className="flex-1 pt-20 md:pt-24 pb-8 md:pb-10 px-4 max-w-6xl mx-auto w-full">
        {/* Cabecera limpia con X a la derecha */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 flex items-center gap-2">
              <Dumbbell size={24} className="text-zinc-800 flex-shrink-0" />
              Gimnasios registrados
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 mt-1.5 leading-relaxed max-w-2xl">
              Explora los gimnasios aliados en tu municipio, compara planes y horarios, y entrena con acceso rápido por QR y seguimiento antropométrico.
            </p>
          </div>
          <Link
            to="/gym"
            aria-label="Cerrar y volver a Gym System"
            className="w-9 h-9 rounded-full border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-600 hover:text-zinc-900 flex items-center justify-center flex-shrink-0 transition-colors"
          >
            <X size={17} />
          </Link>
        </div>

        {/* Acceso rápido a Entrenadores · Training Digital */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3">
          <div className="min-w-0">
            <p className="text-xs font-black text-zinc-900">¿Buscas entrenador personal o asesoría online?</p>
            <p className="text-[11px] text-zinc-500">Explora entrenadores con Training Digital (rutinas en GIF + seguimiento) en toda Colombia.</p>
          </div>
          <Link
            to="/gym/entrenadores"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-bold flex-shrink-0"
          >
            Ver entrenadores →
          </Link>
        </div>

        {/* Buscador por municipio o gimnasio */}
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3 mb-5">
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por municipio o nombre del gimnasio (Apartadó, Chigorodó, Turbo...)"
              className="w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-zinc-900"
            />
          </div>
        </div>

        {/* Barra de vista: Lista vs Mapa (solo muestra los que pasan el filtro) */}
        {filtrados.length > 0 && (
          <div className="flex items-center justify-between gap-2 mb-4">
            <p className="text-xs font-semibold text-zinc-500">
              {filtrados.length} {filtrados.length === 1 ? 'gimnasio disponible' : 'gimnasios disponibles'}
            </p>
            <button
              type="button"
              onClick={() => setVistaMapa((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black transition-colors cursor-pointer"
            >
              {vistaMapa ? <LayoutGrid size={13} /> : <MapIcon size={13} />}
              <span>{vistaMapa ? 'Ver en lista' : 'Ver todos en el mapa'}</span>
            </button>
          </div>
        )}

        {/* Listado o Mapa de gimnasios */}
        {filtrados.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-8 text-center">
            <Dumbbell size={32} className="mx-auto text-zinc-300 mb-2" />
            <p className="text-sm font-bold text-zinc-700">No encontramos gimnasios con esa búsqueda.</p>
            <p className="text-xs text-zinc-500 mt-1">Prueba otro municipio o limpia el buscador.</p>
          </div>
        ) : vistaMapa ? (
          <MapaDirectorio
            items={filtrados}
            accentColor="#18181b"
            getHref={(g) => `/gym/club/${encodeURIComponent(g.slug)}`}
            getSubtitulo={(g) => g.horario || g.direccion || 'Ver planes y mensualidades'}
            getFoto={(g) => g.foto_portada || g.logo_url || ''}
            ctaLabel="Ver gimnasio →"
          />
        ) : (() => {
          const renderGymCard = (g, compact = false) => {
            const galeria = [g.foto_portada, ...(Array.isArray(g.fotos_galeria) ? g.fotos_galeria : [])].filter(Boolean)
            return (
              <Link
                key={g.id}
                to={`/gym/club/${encodeURIComponent(g.slug)}`}
                className="group rounded-2xl border border-zinc-200 bg-white hover:border-zinc-900 hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className={`relative ${compact ? 'aspect-[4/3]' : 'aspect-[16/10]'} w-full bg-zinc-900 overflow-hidden`}>
                    {g.foto_portada ? (
                      <img
                        src={g.foto_portada}
                        alt={`Fachada ${g.nombre}`}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-600">
                        <Dumbbell size={compact ? 28 : 40} />
                      </div>
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-xs text-white text-[9.5px] font-bold flex items-center gap-1 max-w-[85%] truncate">
                      <MapPin size={9} className="flex-shrink-0" /> <span className="truncate">{g.ciudad}</span>
                    </span>
                    {!compact && galeria.length > 1 && (
                      <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-xs text-white text-[10px] font-bold flex items-center gap-1">
                        <Images size={10} /> {galeria.length} fotos
                      </span>
                    )}
                  </div>

                  <div className={compact ? 'p-2.5 space-y-1.5' : 'p-4 space-y-2.5'}>
                    <div className="flex items-center gap-2">
                      {g.logo_url ? (
                        <img src={g.logo_url} alt={g.nombre} className={`${compact ? 'w-7 h-7 rounded-lg' : 'w-10 h-10 rounded-xl'} object-cover border border-zinc-200 flex-shrink-0 bg-white`} />
                      ) : (
                        <div className={`${compact ? 'w-7 h-7 rounded-lg' : 'w-10 h-10 rounded-xl'} bg-zinc-900 text-white flex items-center justify-center flex-shrink-0`}>
                          <Dumbbell size={compact ? 13 : 18} />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h2 className={`${compact ? 'text-xs' : 'text-base'} font-black text-zinc-900 group-hover:text-black truncate`}>{g.nombre}</h2>
                        {g.direccion && (
                          <p className={`${compact ? 'text-[10px]' : 'text-[11px]'} text-zinc-500 truncate`}>{g.direccion}</p>
                        )}
                      </div>
                    </div>

                    {!compact && g.descripcion && (
                      <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">{g.descripcion}</p>
                    )}

                    {!compact && g.horario && (
                      <p className="text-[11px] text-zinc-500 flex items-center gap-1.5">
                        <Clock size={12} className="flex-shrink-0 text-zinc-400" />
                        <span className="truncate">{g.horario}</span>
                      </p>
                    )}

                    {!compact && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 text-[10px] font-bold">
                          <QrCode size={10} /> Acceso QR
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 text-[10px] font-bold">
                          <Activity size={10} /> Antropometría
                        </span>
                        {g.mp_conectado && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold">
                            <CreditCard size={10} /> Pago online
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className={`${compact ? 'px-2.5 py-2' : 'px-4 py-3'} border-t border-zinc-100 flex items-center justify-between gap-1.5 bg-zinc-50/50`}>
                  <div className="min-w-0">
                    {!compact && <p className="text-[10px] uppercase font-bold text-zinc-400">Planes desde</p>}
                    <p className={`${compact ? 'text-xs' : 'text-base'} font-black text-zinc-900 truncate`}>
                      {g.precio_desde ? `$${Number(g.precio_desde).toLocaleString('es-CO')}` : 'Consultar'}
                    </p>
                  </div>
                  <span className={`inline-flex items-center gap-0.5 ${compact ? 'px-2 py-1 text-[10px]' : 'px-3.5 py-2 text-[11px]'} rounded-full bg-zinc-900 text-white font-bold group-hover:bg-black flex-shrink-0`}>
                    {compact ? 'Ver' : 'Ver planes'} <ChevronRight size={compact ? 11 : 13} />
                  </span>
                </div>
              </Link>
            )
          }

          return (
            <>
              {/* Móvil: 2 columnas escalonadas como en Supply */}
              <div className="sm:hidden flex gap-3 items-start">
                <div className="flex-1 min-w-0 flex flex-col gap-3">
                  {filtrados.filter((_, i) => i % 2 === 0).map((g) => renderGymCard(g, true))}
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-3 pt-5">
                  {filtrados.filter((_, i) => i % 2 === 1).map((g) => renderGymCard(g, true))}
                </div>
              </div>
              {/* Tablet / Desktop */}
              <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtrados.map((g) => renderGymCard(g, false))}
              </div>
            </>
          )
        })()}
      </main>

      <FooterGym />
      <GymMobileNav active="inicio" />
    </div>
  )
}
