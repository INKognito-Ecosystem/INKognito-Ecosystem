import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Sparkles, MapPin, UserCheck, Dumbbell, ArrowRight, Award } from 'lucide-react'
import NavbarGym from '../NavbarGym'
import GymCategoryRibbon from '../GymCategoryRibbon'
import GymMobileNav from '../GymMobileNav'
import FooterGym from '../FooterGym'

const normalizaTexto = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

const DEMO_ENTRENADORES_DIRECTORIO = [
  {
    id: 901,
    nombre: 'Carlos Fit Coaching',
    slug: 'carlos-fit-coaching',
    especialidad: 'Hipertrofia y Recomposición Online',
    ciudad: 'Colombia · 100% Online',
    bio: 'Asesorías personalizadas a distancia con rutinas en GIF paso a paso, control antropométrico y seguimiento real.',
    foto_url: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=300&q=80',
    es_independiente: true,
    mp_conectado: true,
    certificados_count: 2,
    precio_desde_cop: 120000,
    planes: [
      { id: 101, nombre: 'Mensual', precio_cop: 120000, duracion_dias: 30 },
      { id: 102, nombre: 'Trimestral', precio_cop: 310000, duracion_dias: 90 },
      { id: 103, nombre: 'Anual', precio_cop: 1080000, duracion_dias: 365 },
    ],
  },
  {
    id: 902,
    nombre: 'Prof. Laura Mendoza',
    slug: 'laura-mendoza-coach',
    especialidad: 'Glúteo, tono y pérdida de grasa',
    ciudad: 'Apartadó · Online',
    bio: 'Entrenadora en Iron Urabá Fitness Club con planes presenciales y 100 % online para casa o gimnasio.',
    foto_url: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=300&q=80',
    es_independiente: false,
    gimnasio_nombre: 'Iron Urabá',
    gimnasio_ciudad: 'Apartadó',
    mp_conectado: true,
    certificados_count: 1,
    precio_desde_cop: 110000,
    planes: [
      { id: 201, nombre: 'Mensual', precio_cop: 110000, duracion_dias: 30 },
      { id: 202, nombre: 'Trimestral', precio_cop: 285000, duracion_dias: 90 },
    ],
  },
  {
    id: 903,
    nombre: 'Andrés Fuerza & Salud',
    slug: 'andres-fuerza-salud',
    especialidad: 'Fuerza funcional y entrenamiento en casa',
    ciudad: 'Medellín · Online',
    bio: 'Planes adaptados a tu horario con mancuernas o peso corporal, sin excusas y con validación diaria en Ranking.',
    foto_url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=300&q=80',
    es_independiente: true,
    mp_conectado: true,
    precio_desde_cop: 95000,
    planes: [
      { id: 301, nombre: 'Quincenal', precio_cop: 55000, duracion_dias: 15 },
      { id: 302, nombre: 'Mensual', precio_cop: 95000, duracion_dias: 30 },
      { id: 303, nombre: 'Semestral', precio_cop: 490000, duracion_dias: 180 },
    ],
  },
]

export function meta() {
  return [
    { title: 'Entrenadores · Training Digital | INKognito Gym System' },
    { name: 'description', content: 'Entrenadores personales con rutinas digitales, GIFs paso a paso y seguimiento antropométrico en toda Colombia.' },
  ]
}

export default function GymEntrenadoresDirectorioPage() {
  const [searchParams] = useSearchParams()
  const [items, setItems] = useState([])
  const [cargando, setCargando] = useState(true)
  const [busq, setBusq] = useState(() => searchParams.get('q') || '')

  useEffect(() => {
    const qUrl = searchParams.get('q')
    if (qUrl !== null) setBusq(qUrl)
  }, [searchParams])

  useEffect(() => {
    fetch(`${PANEL_URL}/api/gym-training-directorio`)
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => {
        const list = d.items || []
        setItems(import.meta.env.DEV && list.length === 0 ? DEMO_ENTRENADORES_DIRECTORIO : list)
      })
      .catch(() => setItems(import.meta.env.DEV ? DEMO_ENTRENADORES_DIRECTORIO : []))
      .finally(() => setCargando(false))
  }, [])

  const filtrados = useMemo(() => {
    const tokens = normalizaTexto(busq).split(' ').filter(Boolean)
    if (!tokens.length) return items
    return items.filter((c) => {
      const planesTxt = Array.isArray(c.planes) ? c.planes.map((p) => p.nombre).join(' ') : ''
      const modalidadTxt = c.es_independiente ? 'online independiente virtual casa colombia' : 'gym gimnasio presencial online'
      const haystack = normalizaTexto(
        `${c.nombre} ${c.especialidad || ''} ${c.ciudad || ''} ${c.bio || ''} ${c.gimnasio_nombre || ''} ${c.gimnasio_ciudad || ''} ${planesTxt} ${modalidadTxt}`
      )
      return tokens.every((tk) => haystack.includes(tk))
    })
  }, [items, busq])

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
      <NavbarGym searchValue={busq} onSearchChange={setBusq} />
      <GymCategoryRibbon />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 pt-5 md:pt-6 pb-20 md:pb-16 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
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
                    {(Number(c.certificados_count) > 0 || (Array.isArray(c.certificados) && c.certificados.length > 0)) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-bold">
                        <Award size={10} />
                        {Number(c.certificados_count || c.certificados?.length) === 1
                          ? 'Certificado'
                          : `${c.certificados_count || c.certificados.length} diplomas`}
                      </span>
                    )}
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
      <GymMobileNav />
    </div>
  )
}
