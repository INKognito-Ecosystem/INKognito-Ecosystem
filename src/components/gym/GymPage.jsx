import { useState, useEffect } from 'react'
import { Link } from 'react-router'
import { Wrench, Dumbbell, ArrowRight, ShieldCheck, MapPin, ChevronRight, Store, FlaskConical } from 'lucide-react'
import NavbarGym from './NavbarGym'
import GymMobileNav from './GymMobileNav'
import DesktopHomeGym from './DesktopHomeGym'
import FooterGym from './FooterGym'
import { GYM_SECCIONES } from '../../data/gymSecciones'
import { DEMO_GYMS_DIRECTORIO } from '../../data/demoGymSystem'
import { fetchCatalogPage } from '../../hooks/useCatalog'
import CotizarMaquinaModal from './categories/CotizarMaquinaModal'
import bannerGymSystem from '../../assets/gym/banner-gym-system.webp'

const ogGym = '/og/gym.webp'

const GRID_PATTERN = {
  backgroundImage:
    'repeating-linear-gradient(0deg,transparent,transparent 39px,rgba(156,163,175,1) 39px,rgba(156,163,175,1) 40px),repeating-linear-gradient(90deg,transparent,transparent 39px,rgba(156,163,175,1) 39px,rgba(156,163,175,1) 40px)',
}

const gymJsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${import.meta.env.VITE_SITE_URL}/gym#business`,
  "name": "INKognito Gym System",
  "description": "Máquinas de gym construidas con soldadura profesional bajo pedido, tienda INKognito Gym Equipment, planos técnicos descargables, tutoriales y cursos. Envíos a toda Colombia desde Urabá, Antioquia.",
  "url": `${import.meta.env.VITE_SITE_URL}/gym`,
  "email": "soporte@inkognito-ecosystem.com",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Chigorodó",
    "addressRegion": "Antioquia",
    "addressCountry": "CO"
  },
  "areaServed": "CO",
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Equipos y recursos de INKognito Gym System",
    "itemListElement": [
      { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Máquinas de gym bajo pedido" } },
      { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Planos técnicos descargables" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Tutoriales de construcción en video" } }
    ]
  }
}

const RIBBON_ITEM = 'flex-shrink-0 text-[13px] font-extrabold text-white/70 pb-1.5 border-b-2 border-transparent whitespace-nowrap'
const PANEL_URL = import.meta.env.VITE_PANEL_URL

export function meta() {
  const title = 'INKognito Gym System | Máquinas Bajo Pedido y Planos Técnicos — Colombia'
  const description = 'Máquinas de gym construidas con soldadura profesional bajo pedido, planos técnicos descargables, tutoriales y recursos en INKognito Gym System. Envíos a toda Colombia.'
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:image', content: `${import.meta.env.VITE_SITE_URL}${ogGym}` },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/gym` },
    { 'script:ld+json': gymJsonLd },
  ]
}

export default function GymPage() {
  const [cotizarAbierto, setCotizarAbierto]     = useState(false)
  const [maquinasCatalogo, setMaquinasCatalogo] = useState([])
  const [gimnasios, setGimnasios]               = useState(import.meta.env.DEV ? DEMO_GYMS_DIRECTORIO : [])
  const [busquedaGym, setBusquedaGym]           = useState('')

  const gimnasiosFiltrados = busquedaGym.trim()
    ? gimnasios.filter((g) => {
        const q = busquedaGym.trim().toLowerCase()
        return (
          (g.nombre || '').toLowerCase().includes(q) ||
          (g.ciudad || '').toLowerCase().includes(q) ||
          (g.direccion || '').toLowerCase().includes(q)
        )
      })
    : gimnasios

  useEffect(() => {
    fetch(`${PANEL_URL}/api/gym-directorio`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.items?.length > 0) setGimnasios(d.items)
      })
      .catch(() => {})
    fetchCatalogPage('gym', { tipo: 'fisico', limit: 100, orden: 'antiguos' })
      .then((res) => { if (res?.items?.length) setMaquinasCatalogo(res.items) })
      .catch(() => {})
  }, [])

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      {/* ── VERSIÓN ESCRITORIO (PC) estilo Mercado Libre / Hub profesional ── */}
      <div className="hidden md:block">
        <DesktopHomeGym
          gimnasios={gimnasios}
          maquinasCatalogo={maquinasCatalogo}
          onOpenCotizar={() => setCotizarAbierto(true)}
        />
      </div>

      {/* ── VERSIÓN MÓVIL (100% intacta) ── */}
      <div className="md:hidden">
        <NavbarGym searchValue={busquedaGym} onSearchChange={setBusquedaGym} />

        {/* CATEGORÍAS — listón móvil */}
        <div className="pt-16">
          <div className="flex gap-5 overflow-x-auto px-4 py-3 bg-zinc-700 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="flex-shrink-0 text-[13px] font-extrabold pb-1.5 border-b-2 whitespace-nowrap text-white border-white">
              Todos
            </span>
            {GYM_SECCIONES.map(s => (
              s.scrollTo ? (
                <button
                  key={s.titulo}
                  type="button"
                  onClick={() => scrollToSection(s.scrollTo)}
                  className={RIBBON_ITEM}
                >
                  {s.titulo}
                </button>
              ) : (
                <Link key={s.titulo} to={s.link} className={RIBBON_ITEM}>
                  {s.titulo}
                </Link>
              )
            ))}
          </div>
        </div>

        {/* BANNER MÓVIL — fotografía editorial HD + textos y botones originales nítidos */}
        <div className="relative overflow-hidden mx-4 mt-4 mb-6 rounded-2xl border border-zinc-400/20 bg-zinc-950 px-5 py-6 shadow-md">
          <img
            src={bannerGymSystem}
            alt="INKognito Gym System"
            className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none select-none"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(95deg, rgba(9,9,11,0.92) 0%, rgba(9,9,11,0.78) 55%, rgba(9,9,11,0.28) 100%)',
            }}
          />
          <div className="relative z-10">
            <p className="uppercase tracking-[0.22em] text-zinc-300 text-[10px] font-bold mb-2">
              INKognito Gym System · Urabá y Colombia
            </p>
            <h1 className="text-2xl font-black leading-[1.1] mb-2 text-white">
              Entrena mejor, <span className="inline-block bg-white text-zinc-950 px-1.5 -mx-0.5">en tu zona</span>
            </h1>
            <p className="text-zinc-200 text-xs leading-relaxed mb-4 max-w-[17rem]">
              Encuentra gimnasios en tu ciudad, revisa planes y horarios, y accede a suplementación deportiva en un solo lugar.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link to="/gym/gimnasios" className="px-4 py-2.5 rounded-lg bg-white text-zinc-950 text-xs font-black whitespace-nowrap shadow-sm">
                Ver gimnasios
              </Link>
              <Link to="/suplementos" className="px-4 py-2.5 rounded-lg bg-black/35 backdrop-blur-xs border border-white/40 text-white text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5">
                <FlaskConical size={13} /> Suplementos
              </Link>
            </div>
          </div>
        </div>

        {/* VITRINA DE GIMNASIOS REGISTRADOS */}
        <section className="px-4 py-8 bg-white border-b border-zinc-100">
          <div className="flex items-end justify-between gap-2 mb-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Directorio regional</p>
              <h2 className="text-xl font-black text-zinc-900 leading-tight">
                Gimnasios registrados
              </h2>
            </div>
            <Link to="/gym/gimnasios" className="text-xs font-bold text-zinc-700 hover:text-zinc-950 whitespace-nowrap pb-0.5">
              Ver todos →
            </Link>
          </div>

          {gimnasiosFiltrados.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {gimnasiosFiltrados.slice(0, 4).map((g) => (
                <div
                  key={g.id}
                  className="group rounded-2xl border border-zinc-200 bg-white hover:border-zinc-900 hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                >
                  <Link to={`/gym/club/${encodeURIComponent(g.slug)}`} className="block">
                    <div className="relative aspect-[16/10] bg-zinc-900 overflow-hidden">
                      {g.foto_portada ? (
                        <img src={g.foto_portada} alt={g.nombre} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-600"><Dumbbell size={36} /></div>
                      )}
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/70 text-white text-[10px] font-bold flex items-center gap-1">
                        <MapPin size={10} /> {g.ciudad}
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="text-base font-black text-zinc-900 truncate">{g.nombre}</h3>
                      {g.direccion && <p className="text-xs text-zinc-500 truncate mt-0.5">{g.direccion}</p>}
                    </div>
                  </Link>
                  <div className="px-4 py-3 border-t border-zinc-100 bg-zinc-50/60 flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-zinc-900">
                      {g.precio_desde ? `Desde $${Number(g.precio_desde).toLocaleString('es-CO')}` : 'Ver planes'}
                    </span>
                    <div className="flex items-center gap-2">
                      {g.suple_slug && (
                        <Link
                          to={`/suplementos/${encodeURIComponent(g.suple_slug)}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-zinc-300 hover:border-zinc-900 text-[11px] font-bold text-zinc-800 transition-colors"
                        >
                          <Store size={11} /> Tienda
                        </Link>
                      )}
                      <Link
                        to={`/gym/club/${encodeURIComponent(g.slug)}`}
                        className="text-[11px] font-bold text-zinc-900 inline-flex items-center gap-0.5 hover:underline"
                      >
                        Ver gimnasio <ChevronRight size={13} />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 text-center">
              <p className="text-xs text-zinc-500 mb-3">Pronto verás aquí los gimnasios aliados en tu municipio.</p>
              <Link to="/gym/para-gimnasios" className="text-xs font-bold text-zinc-900 hover:underline">
                ¿Administras un gimnasio? Regístralo aquí →
              </Link>
            </div>
          )}

          {/* Puente directo a Suplementos (Suple) */}
          <Link
            to="/suplementos"
            className="mt-6 rounded-2xl border border-zinc-200 bg-zinc-50 hover:border-zinc-900 p-4 flex items-center justify-between gap-3 transition-all"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center flex-shrink-0">
                <FlaskConical size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500">INKognito Suple</p>
                <p className="text-sm font-black text-zinc-900 leading-tight">Suplementación deportiva</p>
                <p className="text-[11px] text-zinc-500 mt-0.5 truncate">Proteínas, creatina y pre-entrenos con stock real</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-zinc-900 text-white text-[11px] font-bold flex-shrink-0">
              Ver <ArrowRight size={12} />
            </span>
          </Link>

          {/* Franja compacta para dueños de gimnasio */}
          <div className="mt-4 rounded-2xl bg-zinc-900 text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Para dueños de gimnasio</p>
              <p className="text-xs sm:text-sm font-bold text-white mt-0.5">
                Administra entradas con QR, control antropométrico y mensualidades desde un solo panel.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
              <Link
                to="/gym/para-gimnasios"
                className="px-4 py-2 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-black whitespace-nowrap"
              >
                Conocer planes →
              </Link>
              <Link
                to="/gym/mi-gimnasio"
                className="px-3.5 py-2 rounded-full border border-white/25 hover:border-white/50 text-white text-[11px] font-bold whitespace-nowrap"
              >
                Mi Gimnasio
              </Link>
            </div>
          </div>
        </section>

        {/* SOPORTE TÉCNICO Y EQUIPAMIENTO PARA GIMNASIOS (secundario y discreto) */}
        <section className="pb-10 px-4 pt-6">
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-700 flex-shrink-0 mt-0.5">
                <Wrench size={15} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500">
                  Taller y soporte para gimnasios
                </p>
                <h2 className="text-sm font-black text-zinc-900 mt-0.5">
                  Fabricación bajo pedido, reparación de máquinas y planos técnicos
                </h2>
                <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                  Acompañamos a los gimnasios registrados con soporte técnico, mantenimiento, reparación y fabricación a medida en acero profesional.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/gym/maquinas-pedido"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-black transition-colors"
              >
                Catálogo y planos <ArrowRight size={13} />
              </Link>
              <button
                type="button"
                onClick={() => setCotizarAbierto(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-zinc-300 text-zinc-800 text-xs font-bold hover:border-zinc-900 transition-colors cursor-pointer"
              >
                Cotizar equipo o reparación
              </button>
            </div>
          </div>
        </section>

        <FooterGym mostrarInfo />
        <div className="h-16" />
        <GymMobileNav active="inicio" />
      </div>

      <CotizarMaquinaModal open={cotizarAbierto} onClose={() => setCotizarAbierto(false)} maquinas={maquinasCatalogo} />
    </div>
  )
}
