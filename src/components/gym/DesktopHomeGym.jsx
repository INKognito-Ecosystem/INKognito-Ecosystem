import { useState, useEffect, useRef, useMemo } from 'react'
import { Link } from 'react-router'
import EcosystemAppLauncher from '../common/EcosystemAppLauncher'
import {
  Search, ShoppingCart, Globe, ArrowRight, X, ChevronDown,
  ChevronLeft, ChevronRight, Dumbbell, QrCode, Activity,
  Wrench, FileText, MapPin, Share2, ShieldCheck, Building2, Store, FlaskConical, UserCheck,
} from 'lucide-react'
import { useGymCart } from '../../contexts/GymCartContext'
import CartDrawerGym from './CartDrawerGym'
import FooterGym from './FooterGym'
import { GYM_SECCIONES } from '../../data/gymSecciones'
import logoGym from '../../assets/milogo/gym.webp'
import bannerGymSystem from '../../assets/gym/banner-gym-system.webp'
import bannerSupleUraba from '../../assets/suple/banner-suplementos-uraba.webp'

const normaliza = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

function formatPrecioMaquina(item) {
  const raw = item?.variantes?.[0]?.price ?? item?.price ?? null
  if (raw == null) return 'Bajo pedido'
  const num = typeof raw === 'number' ? raw : Number(String(raw).replace(/[^\d]/g, ''))
  if (!Number.isFinite(num) || num <= 0) return 'Bajo pedido'
  return `$${Math.round(num).toLocaleString('es-CO')}`
}

function getFotoMaquina(item) {
  return item?.variantes?.find((v) => v.image_url)?.image_url || item?.image_url || null
}

// Carril horizontal compacto de máquinas estilo Mercado Libre PC
function MaquinasCarouselRow({ maquinas, onCotizar }) {
  const scrollRef = useRef(null)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(true)

  const syncArrows = () => {
    const el = scrollRef.current
    if (!el) return
    setCanLeft(el.scrollLeft > 8)
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8)
  }

  useEffect(() => {
    syncArrows()
    window.addEventListener('resize', syncArrows)
    return () => window.removeEventListener('resize', syncArrows)
  }, [maquinas.length])

  const scrollByPage = (dir) => {
    const el = scrollRef.current
    if (!el) return
    el.scrollBy({ left: dir * Math.max(el.clientWidth * 0.82, 420), behavior: 'smooth' })
  }

  if (!maquinas.length) return null

  return (
    <section className="max-w-7xl mx-auto px-6">
      <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs p-5 lg:p-6">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-0.5">
              INKognito Gym Equipment
            </p>
            <h2 className="text-xl font-black tracking-tight text-zinc-900">
              Máquinas fabricadas bajo pedido
            </h2>
          </div>
          <div className="flex items-center gap-4 flex-shrink-0">
            <button
              type="button"
              onClick={onCotizar}
              className="text-xs font-semibold text-zinc-600 hover:text-zinc-950 cursor-pointer"
            >
              Cotizar a medida
            </button>
            <Link
              to="/gym/maquinas-pedido"
              className="text-xs font-bold text-zinc-900 hover:underline inline-flex items-center gap-1"
            >
              Ver catálogo y planos <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        <div className="relative group/rail">
          {canLeft && (
            <button
              type="button"
              onClick={() => scrollByPage(-1)}
              aria-label="Anterior"
              className="absolute -left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-zinc-200 shadow-lg text-zinc-700 hover:text-zinc-950 hover:border-zinc-400 flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronLeft size={20} />
            </button>
          )}

          <div
            ref={scrollRef}
            onScroll={syncArrows}
            className="flex gap-3.5 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {maquinas.map((item, idx) => {
              const foto = getFotoMaquina(item)
              return (
                <Link
                  key={item.variantes?.[0]?.id ?? `${item.name}-${idx}`}
                  to="/gym/maquinas-pedido"
                  className="flex-shrink-0 w-[168px] lg:w-[182px] bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col hover:border-zinc-400 hover:shadow-sm transition-all"
                >
                  <div className="aspect-square w-full bg-zinc-50 overflow-hidden flex items-center justify-center">
                    {foto ? (
                      <img src={foto} alt={item.name} loading="lazy" className="w-full h-full object-cover" />
                    ) : (
                      <Wrench size={24} className="text-zinc-300" strokeWidth={1.3} />
                    )}
                  </div>
                  <div className="p-2.5 flex flex-col gap-1 flex-1">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-400">
                      Bajo pedido
                    </span>
                    <h3 className="text-xs font-bold text-zinc-900 leading-snug line-clamp-2">
                      {item.name}
                    </h3>
                    <span className="mt-auto pt-1 text-sm font-black text-zinc-900">
                      {formatPrecioMaquina(item)}
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>

          {canRight && (
            <button
              type="button"
              onClick={() => scrollByPage(1)}
              aria-label="Siguiente"
              className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-zinc-200 shadow-lg text-zinc-700 hover:text-zinc-950 hover:border-zinc-400 flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronRight size={20} />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

export default function DesktopHomeGym({
  gimnasios = [],
  maquinasCatalogo = [],
  onOpenCotizar,
}) {
  const { count } = useGymCart()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [catMenuOpen, setCatMenuOpen] = useState(false)
  const [shareMsg, setShareMsg] = useState(null)
  const [busqueda, setBusqueda] = useState('')
  const catMenuRef = useRef(null)
  const searchInputRef = useRef(null)

  useEffect(() => {
    function onOutside(e) {
      if (catMenuRef.current && !catMenuRef.current.contains(e.target)) setCatMenuOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [])

  const compartir = async () => {
    const base = import.meta.env.VITE_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '')
    const url = `${base}/gym`
    if (navigator.share) {
      try { await navigator.share({ title: 'INKognito Gym System', url }) } catch {}
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareMsg('Link copiado')
      setTimeout(() => setShareMsg(null), 2000)
    } catch {}
  }

  // Búsqueda instantánea sobre gimnasios y máquinas
  const resultados = useMemo(() => {
    const q = normaliza(busqueda.trim())
    if (q.length < 2) return null
    const gyms = gimnasios.filter(
      (g) => normaliza(g.nombre).includes(q) || normaliza(g.ciudad).includes(q) || normaliza(g.direccion).includes(q)
    )
    const maqs = maquinasCatalogo.filter(
      (m) => normaliza(m.name).includes(q) || normaliza(m.descripcion).includes(q)
    )
    const secs = GYM_SECCIONES.filter(
      (s) => normaliza(s.titulo).includes(q) || normaliza(s.texto).includes(q)
    )
    return { gyms, maqs, secs, total: gyms.length + maqs.length + secs.length }
  }, [busqueda, gimnasios, maquinasCatalogo])

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900 font-sans antialiased selection:bg-zinc-900 selection:text-white">
      {/* ── HEADER ESTILO MERCADO LIBRE PC (2 NIVELES) ── */}
      <header className="sticky top-0 z-40 bg-white border-b border-zinc-200 shadow-xs">
        {/* Nivel 1: Logo + Buscador central ancho + Acciones */}
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-6">
          <Link to="/gym" className="flex items-center gap-2.5 shrink-0 group">
            <img
              src={logoGym}
              alt="Gym System"
              className="w-10 h-10 object-contain transition-transform group-hover:scale-105"
            />
            <div>
              <div className="text-lg font-black uppercase tracking-[0.12em] leading-tight text-zinc-900">
                GYM <span className="text-zinc-500">SYSTEM</span>
              </div>
              <span className="block text-[9px] font-bold uppercase tracking-[0.22em] text-zinc-400">
                Gimnasios & Suplementos
              </span>
            </div>
          </Link>

          {/* Buscador central */}
          <div className="relative flex-1 max-w-2xl">
            <input
              ref={searchInputRef}
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar gimnasios por nombre o ciudad..."
              className="w-full pl-11 pr-10 py-2.5 bg-zinc-100 hover:bg-zinc-100/80 focus:bg-white text-zinc-900 text-sm rounded-xl border border-zinc-200 focus:border-zinc-700 focus:ring-4 focus:ring-zinc-900/10 outline-none transition-all placeholder:text-zinc-400"
            />
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            {busqueda && (
              <button
                type="button"
                onClick={() => { setBusqueda(''); searchInputRef.current?.focus() }}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200 cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Acciones derecha */}
          <div className="flex items-center gap-3.5 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={compartir}
                aria-label="Compartir"
                className="p-2 rounded-lg text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                <Share2 size={17} />
              </button>
              {shareMsg && (
                <span className="absolute right-0 top-full mt-1.5 bg-zinc-900 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-md whitespace-nowrap">
                  {shareMsg}
                </span>
              )}
            </div>

            <div className="border-l border-zinc-200 pl-3">
              <EcosystemAppLauncher current="gym" theme="light" />
            </div>

            <button
              type="button"
              data-cart-target="gym"
              onClick={() => setDrawerOpen(true)}
              className="relative flex items-center gap-2 px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl shadow-xs transition-all font-bold text-xs cursor-pointer"
            >
              <ShoppingCart size={16} />
              <span>Carrito</span>
              {count > 0 && (
                <span className="min-w-[18px] h-[18px] rounded-full bg-white text-zinc-900 text-[10px] font-black flex items-center justify-center px-1">
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Nivel 2: Sub-barra con desplegable Categorías ▾ */}
        <div className="bg-zinc-50/90 border-t border-zinc-200/70">
          <div className="max-w-7xl mx-auto px-6 h-10 flex items-center justify-between text-xs text-zinc-600">
            <div className="flex items-center gap-6">
              {/* Desplegable Categorías */}
              <div className="relative" ref={catMenuRef}>
                <button
                  type="button"
                  onClick={() => setCatMenuOpen((o) => !o)}
                  aria-expanded={catMenuOpen}
                  className={`inline-flex items-center gap-1 font-bold py-1.5 transition-colors cursor-pointer ${
                    catMenuOpen ? 'text-zinc-950' : 'text-zinc-800 hover:text-zinc-950'
                  }`}
                >
                  <span>Categorías</span>
                  <ChevronDown size={14} className={`transition-transform duration-200 ${catMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {catMenuOpen && (
                  <div className="absolute left-0 top-full mt-1.5 w-[480px] bg-white border border-zinc-200 rounded-2xl shadow-xl p-4 z-50">
                    <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-zinc-100">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                        Secciones de Gym System
                      </span>
                      <Link
                        to="/gym/categorias"
                        onClick={() => setCatMenuOpen(false)}
                        className="text-xs font-bold text-zinc-900 hover:underline"
                      >
                        Ver explorador completo →
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {GYM_SECCIONES.map((s) => {
                        const Icon = s.icon
                        return (
                          <Link
                            key={s.titulo}
                            to={s.link}
                            onClick={() => setCatMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-zinc-100 text-zinc-700 hover:text-zinc-950 transition-colors"
                          >
                            {Icon && <Icon size={15} className="text-zinc-500 flex-shrink-0" />}
                            <span className="text-xs font-semibold truncate">{s.titulo}</span>
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

              <Link
                to="/suplementos"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-900 text-white hover:bg-white hover:text-zinc-950 text-xs font-bold shadow-xs transition-colors"
              >
                <FlaskConical size={12} /> Suplementación
              </Link>
              <Link to="/gym/gimnasios" className="font-semibold text-zinc-800 hover:text-zinc-950 transition-colors">
                Gimnasios
              </Link>
              <Link to="/gym/entrenadores" className="font-semibold text-zinc-800 hover:text-zinc-950 transition-colors">
                Entrenadores
              </Link>
              <Link to="/gym/maquinas-pedido" className="font-medium hover:text-zinc-950 transition-colors">
                Máquinas
              </Link>
              <Link to="/gym/materiales" className="font-medium hover:text-zinc-950 transition-colors">
                Repuestos
              </Link>
              <Link to="/gym/tutoriales" className="font-medium hover:text-zinc-950 transition-colors">
                Tutoriales
              </Link>
            </div>

            <div className="flex items-center gap-4 text-[11px]">
              <Link
                to="/gym/mi-gimnasio"
                className="font-semibold text-zinc-600 hover:text-zinc-950 inline-flex items-center gap-1"
              >
                <Building2 size={12} /> Mi Gimnasio
              </Link>
              <Link
                to="/gym/para-gimnasios"
                className="font-bold text-zinc-900 hover:underline"
              >
                Planes para gimnasios →
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ── RESULTADOS DE BÚSQUEDA EN VIVO ── */}
      {resultados !== null ? (
        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-black text-zinc-900">
                  Resultados para &ldquo;{busqueda}&rdquo;
                </h1>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {resultados.total} coincidencia{resultados.total !== 1 ? 's' : ''} encontradas
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBusqueda('')}
                className="text-xs font-bold px-3.5 py-2 bg-zinc-100 hover:bg-zinc-200 rounded-lg text-zinc-700 cursor-pointer"
              >
                Limpiar búsqueda
              </button>
            </div>

            {resultados.total === 0 ? (
              <div className="text-center py-12 bg-zinc-50 rounded-xl border border-zinc-100">
                <p className="text-zinc-600 text-sm font-bold mb-1">No encontramos coincidencias</p>
                <p className="text-zinc-500 text-xs">Prueba con &ldquo;Chigorodó&rdquo;, &ldquo;Apartadó&rdquo;, &ldquo;polea&rdquo;, &ldquo;planos&rdquo; o &ldquo;cursos&rdquo;.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {resultados.gyms.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-3">Gimnasios</p>
                    <div className="grid grid-cols-3 gap-4">
                      {resultados.gyms.map((g) => (
                        <Link
                          key={g.id}
                          to={`/gym/club/${encodeURIComponent(g.slug)}`}
                          className="rounded-xl border border-zinc-200 hover:border-zinc-900 p-3.5 flex items-center gap-3 transition-colors"
                        >
                          <div className="w-12 h-12 rounded-lg bg-zinc-100 overflow-hidden flex-shrink-0 flex items-center justify-center">
                            {g.foto_portada ? (
                              <img src={g.foto_portada} alt={g.nombre} className="w-full h-full object-cover" />
                            ) : (
                              <Dumbbell size={18} className="text-zinc-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-zinc-900 truncate">{g.nombre}</p>
                            <p className="text-xs text-zinc-500 truncate">{g.ciudad}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {resultados.maqs.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-3">Máquinas bajo pedido</p>
                    <div className="grid grid-cols-5 gap-3.5">
                      {resultados.maqs.map((m, idx) => {
                        const foto = getFotoMaquina(m)
                        return (
                          <Link
                            key={m.variantes?.[0]?.id ?? `${m.name}-${idx}`}
                            to="/gym/maquinas-pedido"
                            className="rounded-xl border border-zinc-200 hover:border-zinc-900 overflow-hidden flex flex-col"
                          >
                            <div className="aspect-square bg-zinc-50 flex items-center justify-center">
                              {foto ? (
                                <img src={foto} alt={m.name} className="w-full h-full object-cover" />
                              ) : (
                                <Wrench size={20} className="text-zinc-300" />
                              )}
                            </div>
                            <div className="p-2.5">
                              <p className="text-xs font-bold text-zinc-900 line-clamp-2">{m.name}</p>
                              <p className="text-xs font-black text-zinc-800 mt-1">{formatPrecioMaquina(m)}</p>
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                )}

                {resultados.secs.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-3">Secciones</p>
                    <div className="grid grid-cols-3 gap-3">
                      {resultados.secs.map((s) => (
                        <Link
                          key={s.titulo}
                          to={s.link}
                          className="rounded-xl border border-zinc-200 hover:border-zinc-900 p-3.5 transition-colors"
                        >
                          <p className="text-xs font-bold text-zinc-900">{s.titulo}</p>
                          <p className="text-[11px] text-zinc-500 line-clamp-2 mt-0.5">{s.texto}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      ) : (
        <main className="pb-8 space-y-6">
          {/* ── HERO LIMPIO + TARJETA VISUAL HD A LA DERECHA ── */}
          <section className="bg-gradient-to-b from-zinc-200/60 via-white to-zinc-100 pt-7 pb-2 border-b border-zinc-200/60">
            <div className="max-w-7xl mx-auto px-6 space-y-5">
              <div className="grid grid-cols-12 gap-8 items-center">
                {/* Izquierda: titular y CTAs */}
                <div className="col-span-7">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-200/80 border border-zinc-300 text-zinc-700 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                    Gym System · Urabá y Colombia
                  </span>
                  <h1 className="text-3xl lg:text-4xl font-black tracking-tight leading-[1.08] text-zinc-950">
                    Encuentra tu gimnasio y entrena con <span className="text-zinc-500">seguimiento real</span>
                  </h1>
                  <p className="text-zinc-600 text-sm lg:text-base leading-relaxed mt-2.5 max-w-xl">
                    Encuentra gimnasios en tu ciudad, revisa planes y horarios, y accede a suplementación deportiva original en un solo lugar.
                  </p>
                  <div className="flex items-center gap-3 mt-5">
                    <Link
                      to="/gym/gimnasios"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold transition-colors"
                    >
                      Explorar gimnasios <ArrowRight size={14} />
                    </Link>
                    <Link
                      to="/suplementos"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-800 text-xs font-semibold transition-colors"
                    >
                      <FlaskConical size={14} /> Suplementos
                    </Link>
                    <Link
                      to="/gym/para-gimnasios"
                      className="text-xs font-semibold text-zinc-600 hover:text-zinc-950 px-2"
                    >
                      ¿Tienes un gimnasio? →
                    </Link>
                  </div>
                </div>

                {/* Derecha: Banner fotográfico HD balanceado con pilares reales */}
                <div className="col-span-5">
                  <div className="relative rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-800 shadow-sm min-h-[215px]">
                    <img
                      src={bannerGymSystem}
                      alt="Gym System — Software y equipamiento"
                      className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none select-none"
                    />
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(95deg, rgba(9,9,11,0.94) 0%, rgba(9,9,11,0.82) 58%, rgba(9,9,11,0.28) 100%)',
                      }}
                    />
                    <div className="relative z-10 p-5 text-white space-y-3 max-w-[76%]">
                      <span className="inline-block text-[9.5px] font-bold uppercase tracking-[0.2em] text-zinc-300 bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full">
                        Experiencia Gym System
                      </span>
                      <div className="space-y-2">
                        {[
                          { icon: QrCode, title: 'Ingreso rápido con QR', desc: 'Escanea en la entrada y valida tus días.' },
                          { icon: Activity, title: 'Control antropométrico', desc: 'Peso, medidas y evolución desde tu portal.' },
                          { icon: FlaskConical, title: 'Suplementación aliada', desc: 'Proteínas y creatina con stock verificado.' },
                        ].map((f) => {
                          const Icon = f.icon
                          return (
                            <div key={f.title} className="flex items-start gap-2.5">
                              <div className="w-7 h-7 rounded-lg bg-white/15 border border-white/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Icon size={14} className="text-white" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold leading-tight">{f.title}</p>
                                <p className="text-[11px] text-zinc-300 leading-snug">{f.desc}</p>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tira de 4 beneficios compacta */}
              <div className="grid grid-cols-4 gap-3">
                {[
                  { icon: QrCode, title: 'Acceso con QR', desc: 'Entrada ágil desde tu celular' },
                  { icon: Activity, title: 'Seguimiento físico', desc: 'Medidas y progreso en tu portal' },
                  { icon: FlaskConical, title: 'Suplementación', desc: 'Tiendas y gimnasios con stock real' },
                  { icon: Wrench, title: 'Soporte a gimnasios', desc: 'Reparación en Urabá y máquinas bajo pedido' },
                ].map((b) => {
                  const Icon = b.icon
                  return (
                    <div key={b.title} className="bg-white rounded-xl border border-zinc-200/80 px-4 py-3 flex items-center gap-3 shadow-xs">
                      <div className="w-9 h-9 rounded-full bg-zinc-100 text-zinc-800 flex items-center justify-center flex-shrink-0">
                        <Icon size={17} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-zinc-900 truncate">{b.title}</p>
                        <p className="text-[11px] text-zinc-500 truncate">{b.desc}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>

          {/* ── VITRINA DE GIMNASIOS REGISTRADOS ── */}
          <section className="max-w-7xl mx-auto px-6">
            <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs p-5 lg:p-6">
              <div className="flex items-end justify-between gap-4 mb-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-0.5">
                    Directorio regional
                  </p>
                  <h2 className="text-xl font-black tracking-tight text-zinc-900">
                    Gimnasios registrados
                  </h2>
                </div>
                <Link
                  to="/gym/gimnasios"
                  className="text-xs font-bold text-zinc-900 hover:underline inline-flex items-center gap-1"
                >
                  Ver todos <ArrowRight size={13} />
                </Link>
              </div>

              {gimnasios.length > 0 ? (
                <div className="grid grid-cols-3 gap-4">
                  {gimnasios.slice(0, 6).map((g) => (
                    <div
                      key={g.id}
                      className="group rounded-xl border border-zinc-200 bg-white hover:border-zinc-900 hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                    >
                      <Link to={`/gym/club/${encodeURIComponent(g.slug)}`} className="block">
                        <div className="relative aspect-[16/10] bg-zinc-900 overflow-hidden">
                          {g.foto_portada ? (
                            <img
                              src={g.foto_portada}
                              alt={g.nombre}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-600">
                              <Dumbbell size={32} />
                            </div>
                          )}
                          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/70 text-white text-[10px] font-bold inline-flex items-center gap-1">
                            <MapPin size={10} /> {g.ciudad}
                          </span>
                        </div>
                        <div className="p-3.5">
                          <h3 className="text-sm font-black text-zinc-900 truncate">{g.nombre}</h3>
                          {g.direccion && <p className="text-xs text-zinc-500 truncate mt-0.5">{g.direccion}</p>}
                        </div>
                      </Link>
                      <div className="px-3.5 py-2.5 border-t border-zinc-100 bg-zinc-50/70 flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-zinc-900">
                          {g.precio_desde ? `Desde $${Number(g.precio_desde).toLocaleString('es-CO')}` : 'Ver planes'}
                        </span>
                        <div className="flex items-center gap-2">
                          {g.suple_slug && (
                            <Link
                              to={`/suplementos/${encodeURIComponent(g.suple_slug)}`}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-zinc-300 hover:border-zinc-900 text-[11px] font-bold text-zinc-800 transition-colors"
                            >
                              <Store size={11} /> Tienda
                            </Link>
                          )}
                          <Link
                            to={`/gym/club/${encodeURIComponent(g.slug)}`}
                            className="text-[11px] font-bold text-zinc-800 inline-flex items-center gap-0.5 hover:text-black hover:underline"
                          >
                            Ver gimnasio <ChevronRight size={13} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-zinc-100 bg-zinc-50 p-6 text-center">
                  <p className="text-xs text-zinc-500 mb-2">Pronto verás aquí los gimnasios aliados en tu municipio.</p>
                  <Link to="/gym/para-gimnasios" className="text-xs font-bold text-zinc-900 hover:underline">
                    ¿Administras un gimnasio? Regístralo aquí →
                  </Link>
                </div>
              )}

              {/* Tarjeta compacta de acceso a Entrenadores · Training Digital debajo de gimnasios */}
              <div className="mt-5 pt-4 border-t border-zinc-100 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center flex-shrink-0">
                    <UserCheck size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-zinc-900">¿Buscas entrenador personal o asesoría online?</p>
                    <p className="text-[11px] text-zinc-500 truncate">Explora entrenadores con Training Digital (rutinas en GIF + seguimiento) en toda Colombia.</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    to="/gym/entrenador/registrar"
                    className="px-3.5 py-2 rounded-full border border-zinc-300 hover:border-zinc-900 text-zinc-800 text-xs font-bold transition-colors"
                  >
                    Soy entrenador
                  </Link>
                  <Link
                    to="/gym/entrenadores"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-bold transition-colors"
                  >
                    Ver entrenadores <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* ── DESTACADO SUPLEMENTACIÓN DEPORTIVA (SUPLE — foto encuadrada + degradado fluido) ── */}
          <section className="max-w-7xl mx-auto px-6">
            <div className="relative rounded-2xl border border-zinc-800 bg-[#0B0D11] overflow-hidden shadow-xs min-h-[215px] flex items-center">
              <div className="absolute inset-y-0 right-0 w-[48%] pointer-events-none select-none overflow-hidden">
                <img
                  src={bannerSupleUraba}
                  alt="INKognito Suple — Suplementación deportiva en Urabá"
                  className="w-full h-full object-cover object-[75%_18%]"
                />
                <div
                  className="absolute inset-y-0 left-0 w-32 pointer-events-none"
                  style={{
                    background: 'linear-gradient(90deg, #0B0D11 0%, rgba(11,13,17,0.82) 45%, transparent 100%)',
                  }}
                />
              </div>
              <div className="relative z-10 max-w-2xl p-6 lg:p-8 text-white">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-400">
                  INKognito Suple · Nutrición deportiva
                </p>
                <h2 className="text-xl lg:text-2xl font-black tracking-tight mt-1">
                  Proteínas, creatinas y pre-entrenos de tiendas y gimnasios aliados
                </h2>
                <p className="text-xs lg:text-sm text-zinc-300 mt-1.5 max-w-xl leading-relaxed">
                  Stock verificado en tiempo real en Urabá y Colombia, compra segura con Mercado Pago y despacho rápido directo a tu puerta.
                </p>
                <div className="flex items-center gap-3 mt-4">
                  <Link
                    to="/suplementos"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold transition-colors"
                  >
                    Explorar suplementos <ArrowRight size={14} />
                  </Link>
                  <Link
                    to="/suplementos/tiendas"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-black/30 backdrop-blur-xs border border-white/25 hover:border-white/50 text-white text-xs font-semibold transition-colors"
                  >
                    Ver tiendas aliadas
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* ── DOS TARJETAS B2B EN PARALELO: DUEÑOS DE GYM + SOPORTE Y EQUIPAMIENTO ── */}
          <section className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-2 gap-4">
              {/* Izquierda: Para dueños de gimnasio */}
              <div className="rounded-2xl bg-zinc-900 text-white p-6 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                    Para dueños de gimnasio
                  </p>
                  <h2 className="text-lg font-black mt-1 leading-snug">
                    Administra accesos QR, antropometría y mensualidades en un solo panel
                  </h2>
                  <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">
                    Controla alumnos activos, entrenadores, renovaciones online con Mercado Pago, tienda en Suple y alertas de vencimiento.
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <Link
                    to="/gym/para-gimnasios"
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold transition-colors"
                  >
                    Conocer planes →
                  </Link>
                  <Link
                    to="/gym/mi-gimnasio"
                    className="px-4 py-2.5 rounded-xl border border-white/25 hover:border-white/50 text-white text-xs font-semibold transition-colors"
                  >
                    Mi Gimnasio
                  </Link>
                </div>
              </div>

              {/* Derecha: Soporte técnico, reparación y equipamiento para gimnasios */}
              <div className="rounded-2xl bg-white border border-zinc-200/90 p-6 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 inline-flex items-center gap-1.5">
                    <ShieldCheck size={12} /> Taller y soporte para gimnasios · Zona de Urabá
                  </p>
                  <h2 className="text-lg font-black text-zinc-900 mt-1 leading-snug">
                    Soporte técnico, reparación y máquinas bajo pedido para tu gimnasio
                  </h2>
                  <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">
                    Respaldamos a los gimnasios de la zona de Urabá con mantenimiento y reparación de equipos, además de fabricación en acero profesional y planos técnicos.
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <Link
                    to="/gym/maquinas-pedido"
                    className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold transition-colors"
                  >
                    Catálogo y planos
                  </Link>
                  <button
                    type="button"
                    onClick={onOpenCotizar}
                    className="px-4 py-2.5 rounded-xl border border-zinc-300 hover:border-zinc-900 text-zinc-800 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Cotizar equipo o reparación
                  </button>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      <FooterGym mostrarInfo />

      <CartDrawerGym open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  )
}
