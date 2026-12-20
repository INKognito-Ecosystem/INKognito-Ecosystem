import { Link, useLoaderData } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  MapPin,
  Palette,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import NavbarArtistas from './NavbarArtistas'
import { ESTILOS_TATUAJE, buscarEstiloPorSlug } from '../../data/estilosTatuaje'
import { artistaUrl } from './artistaSlug'
import { cloudinaryFill } from '../../lib/cloudinary'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://panel.inkognito-ecosystem.com'
const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://inkognito-ecosystem.com'

export async function loader({ params }) {
  const estilo = buscarEstiloPorSlug(params.slug)
  if (!estilo) {
    throw new Response('Estilo no encontrado', { status: 404 })
  }
  let artistas = []
  try {
    const res = await fetch(
      `${PANEL_URL}/api/artistas?q=${encodeURIComponent(estilo.queryArtistas)}&limit=6`
    )
    if (res.ok) {
      const data = await res.json()
      artistas = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : []
    }
  } catch {
    artistas = []
  }
  return { slug: estilo.slug, artistas }
}

export function meta({ params }) {
  const estilo = buscarEstiloPorSlug(params.slug)
  if (!estilo) {
    return [{ title: 'Estilo de tatuaje | Tattoo Artist Colombia' }]
  }
  const title = `Tatuaje ${estilo.nombre}: historia, técnica y artistas en Colombia | INK`
  const description = `${estilo.resumen} Descubre cómo envejece en la piel, zonas ideales y artistas verificados en Colombia.`
  const canonical = `${SITE_URL}/tattoo-artist-colombia/estilos/${estilo.slug}`
  return [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: canonical },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'article' },
  ]
}

export default function EstiloTatuajeBlogPage() {
  const { slug, artistas } = useLoaderData()
  const estilo = buscarEstiloPorSlug(slug)
  if (!estilo) return null

  const otrosEstilos = ESTILOS_TATUAJE.filter((e) => e.slug !== estilo.slug).slice(0, 6)

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `Tatuaje ${estilo.nombre}: historia, técnica y cuidados en la piel`,
    description: estilo.resumen,
    author: {
      '@type': 'Organization',
      name: 'INKognito Ecosystem — Tattoo Artist Colombia',
    },
    publisher: {
      '@type': 'Organization',
      name: 'INKognito Ecosystem',
      url: SITE_URL,
    },
    mainEntityOfPage: `${SITE_URL}/tattoo-artist-colombia/estilos/${estilo.slug}`,
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
      <NavbarArtistas titulo={estilo.nombre} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      {/* HERO EDITORIAL */}
      <section className="relative pt-16 md:pt-20 bg-zinc-950 text-white overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 pt-6 pb-8 md:pt-8 md:pb-12">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <Link
              to="/tattoo-artist-colombia/estilos"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-white transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Todos los estilos</span>
            </Link>
            <div className="flex items-center gap-2 text-[11px] text-zinc-300">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 font-semibold">
                <Palette size={11} className="text-red-400" />
                {estilo.categoria}
              </span>
              <span className="inline-flex items-center gap-1 text-zinc-400">
                <Clock size={11} />
                Lectura {estilo.tiempoLectura}
              </span>
            </div>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.08]">
            {estilo.nombre}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
            {estilo.subtitulo}
          </p>

          <div className="mt-6 rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-zinc-900 aspect-[16/9]">
            <img
              src={estilo.imagen}
              alt={`Ejemplo editorial de tatuaje estilo ${estilo.nombre}`}
              className="w-full h-full object-cover"
              loading="eager"
            />
          </div>
        </div>
      </section>

      {/* CUERPO DEL ARTÍCULO */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 md:py-12 space-y-10">
        {/* Resumen introductorio */}
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-zinc-500 mb-2">
            <BookOpen size={14} className="text-[#B3202F]" />
            <span>En pocas palabras</span>
          </div>
          <p className="text-sm sm:text-base text-zinc-800 leading-relaxed font-medium">
            {estilo.resumen}
          </p>
        </div>

        {/* Historia y origen */}
        <section>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-900 mb-4">
            Historia y origen del {estilo.nombre}
          </h2>
          <div className="space-y-4 text-sm sm:text-[15.5px] text-zinc-700 leading-relaxed">
            {estilo.historia.map((parrafo, idx) => (
              <p key={idx}>{parrafo}</p>
            ))}
          </div>
        </section>

        {/* Qué lo define técnicamente */}
        <section>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-900 mb-4">
            ¿Qué lo define técnicamente?
          </h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {estilo.tecnica.map((punto, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs"
              >
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-zinc-900 text-white text-[11px] font-black mb-2.5">
                  {idx + 1}
                </span>
                <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">{punto}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Envejecimiento y zonas ideales */}
        <section className="grid md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50/80 p-5">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-zinc-800 mb-2">
              <ShieldCheck size={15} className="text-emerald-600" />
              <span>Cómo envejece en la piel</span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
              {estilo.envejecimiento}
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-zinc-50/80 p-5">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-zinc-800 mb-3">
              <Sparkles size={15} className="text-[#B3202F]" />
              <span>Zonas ideales del cuerpo</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {estilo.zonasIdeales.map((zona) => (
                <span
                  key={zona}
                  className="inline-flex items-center rounded-full bg-white border border-zinc-200 px-3 py-1 text-xs font-semibold text-zinc-800"
                >
                  {zona}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Consejos antes de tatuarte */}
        <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-black tracking-tight text-zinc-900 mb-3">
            Consejos antes de tatuarte {estilo.nombre}
          </h2>
          <ul className="space-y-2.5">
            {estilo.consejos.map((consejo, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-700 leading-relaxed">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <span>{consejo}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Artistas verificados en INK */}
        <section className="pt-2">
          <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-[#B3202F]">
                Directorio verificado INK
              </p>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-900">
                Artistas de {estilo.nombre} en Colombia
              </h2>
            </div>
            <Link
              to={`/tattoo-artist-colombia?q=${encodeURIComponent(estilo.queryArtistas)}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-zinc-700 hover:text-black"
            >
              <span>Ver en el buscador</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {artistas.length > 0 ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {artistas.map((a) => (
                <Link
                  key={a.id}
                  to={artistaUrl(a)}
                  className="group rounded-2xl border border-zinc-200 bg-white overflow-hidden hover:border-zinc-400 transition-all shadow-xs"
                >
                  <div className="aspect-[4/3] bg-zinc-100 overflow-hidden">
                    {a.foto_trabajo_1 || a.foto_url ? (
                      <img
                        src={cloudinaryFill(a.foto_trabajo_1 || a.foto_url, 600, 450)}
                        alt={a.nombre}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-300 text-2xl font-black">
                        {a.nombre?.[0]?.toUpperCase() || 'I'}
                      </div>
                    )}
                  </div>
                  <div className="p-3.5">
                    <p className="text-sm font-black text-zinc-900 truncate">{a.nombre}</p>
                    <p className="text-[11px] text-zinc-500 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin size={11} className="shrink-0" />
                      <span>{a.municipio || a.departamento || 'Colombia'}</span>
                    </p>
                    {a.estilo && (
                      <p className="text-[11px] font-semibold text-[#B3202F] mt-1 truncate">
                        {a.estilo}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 text-center">
              <p className="text-sm font-bold text-zinc-800">
                ¿Eres tatuador especialista en {estilo.nombre}?
              </p>
              <p className="text-xs text-zinc-500 mt-1 mb-4">
                Registra tu perfil verificado en Tattoo Artist Colombia y aparece automáticamente aquí cuando los clientes busquen este estilo.
              </p>
              <div className="flex flex-wrap justify-center gap-2.5">
                <Link
                  to="/tattoo-artist-colombia/unete"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-zinc-900 hover:bg-black text-white text-xs font-black transition-colors"
                >
                  Registrarme como artista
                  <ArrowRight size={13} />
                </Link>
                <Link
                  to="/tattoo-artist-colombia"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-xs font-bold transition-colors"
                >
                  Explorar todos los artistas
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* Explorar otros estilos */}
        <section className="pt-4 border-t border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-black tracking-tight text-zinc-900">
              Explora otros estilos de tatuaje
            </h2>
            <Link
              to="/tattoo-artist-colombia/estilos"
              className="text-xs font-bold text-[#B3202F] hover:underline"
            >
              Ver los 16 estilos →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {otrosEstilos.map((otro) => (
              <Link
                key={otro.slug}
                to={`/tattoo-artist-colombia/estilos/${otro.slug}`}
                className="group rounded-xl border border-zinc-200 overflow-hidden bg-white hover:border-zinc-400 transition-colors"
              >
                <div className="aspect-[16/9] bg-zinc-900 overflow-hidden">
                  <img
                    src={otro.imagen}
                    alt={otro.nombre}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div className="p-2.5">
                  <p className="text-xs font-black text-zinc-900 truncate">{otro.nombre}</p>
                  <p className="text-[10.5px] text-zinc-500 truncate mt-0.5">{otro.categoria}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 py-4 px-4 mt-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-zinc-400 text-[12px] gap-2">
          <p className="text-[10.5px] sm:text-xs">
            © {new Date().getFullYear()} Tattoo Artist Colombia — Guía de estilos INK.
          </p>
          <span className="text-zinc-300">INKognito Ecosystem</span>
        </div>
      </footer>
    </div>
  )
}
