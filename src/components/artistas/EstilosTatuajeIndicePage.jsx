import { Link } from 'react-router'
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react'
import NavbarArtistas from './NavbarArtistas'
import { ESTILOS_TATUAJE } from '../../data/estilosTatuaje'

const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://inkognito-ecosystem.com'

export function meta() {
  const title = 'Guía de estilos de tatuaje en Colombia | Tattoo Artist Colombia'
  const description =
    'Explora los 16 estilos principales de tatuaje: Black & Grey, Realismo, Surrealismo, Fine Line, Minimalismo, Blackwork, Tradicional y más. Historia, técnica y artistas verificados.'
  return [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${SITE_URL}/tattoo-artist-colombia/estilos` },
  ]
}

export default function EstilosTatuajeIndicePage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
      <NavbarArtistas titulo="Estilos de tatuaje" />

      <section className="pt-20 md:pt-24 pb-8 px-4 bg-zinc-950 text-white">
        <div className="max-w-5xl mx-auto">
          <Link
            to="/tattoo-artist-colombia"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-white mb-4"
          >
            <ArrowLeft size={14} />
            <span>Volver al buscador INK</span>
          </Link>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold text-zinc-200 mb-3 ml-3">
            <BookOpen size={12} className="text-red-400" />
            <span>Guía editorial INK · 16 estilos</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Estilos de tatuaje
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
            Conoce la historia, la técnica y cómo envejece cada estilo en la piel antes de elegir tu próxima pieza y encontrar al artista indicado en Colombia.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8 md:py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {ESTILOS_TATUAJE.map((estilo) => (
            <Link
              key={estilo.slug}
              to={`/tattoo-artist-colombia/estilos/${estilo.slug}`}
              className="group rounded-2xl border border-zinc-200 bg-white overflow-hidden hover:border-zinc-400 hover:shadow-md transition-all flex flex-col"
            >
              <div className="aspect-[16/9] bg-zinc-900 overflow-hidden relative">
                <img
                  src={estilo.imagen}
                  alt={`Estilo de tatuaje ${estilo.nombre}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
                <span className="absolute top-2.5 left-2.5 rounded-full bg-black/70 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-0.5">
                  {estilo.categoria}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <h2 className="text-base font-black text-zinc-900 group-hover:text-[#B3202F] transition-colors">
                  {estilo.nombre}
                </h2>
                <p className="text-xs text-zinc-600 mt-1 leading-relaxed line-clamp-2 flex-1">
                  {estilo.subtitulo}
                </p>
                <div className="mt-3 pt-2.5 border-t border-zinc-100 flex items-center justify-between text-[11px] font-bold text-zinc-800">
                  <span>Leer guía completa</span>
                  <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <footer className="border-t border-zinc-200 py-4 px-4 mt-8">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-zinc-400 text-[12px] gap-2">
          <p className="text-[10.5px] sm:text-xs">
            © {new Date().getFullYear()} Tattoo Artist Colombia — Todos los derechos reservados.
          </p>
          <span className="text-zinc-300">INKognito Ecosystem</span>
        </div>
      </footer>
    </div>
  )
}
