import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { BadgeCheck, Sparkles, ShieldAlert, Droplets, Sun, CheckCircle2, ArrowRight, LoaderCircle, CalendarClock } from 'lucide-react'
import NavbarArtistas from './NavbarArtistas'
import { cloudinaryFill } from '../../lib/cloudinary'
import {
  CUIDADOS_DEFAULT_ETAPAS,
  CUIDADOS_DEFAULT_INTRO,
  CUIDADOS_ANTES_DEFAULT_ETAPAS,
  CUIDADOS_ANTES_DEFAULT_INTRO,
} from './cuidadosDefault'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ETAPA_ICONS_DESPUES = [Droplets, Sparkles, ShieldAlert, Sun]
const ETAPA_ICONS_ANTES = [CalendarClock, Sparkles, CheckCircle2]

export function meta() {
  return [
    { title: 'Guía de Cuidados del Tatuaje | Tattoo Artist Colombia — INK' },
    { name: 'description', content: 'Recomendaciones paso a paso antes de tu sesión y para la correcta cicatrización de tu tatuaje.' },
  ]
}

export default function CuidadosGuiaPage() {
  const { tipo, id } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const momentoInicial = searchParams.get('momento') === 'antes' ? 'antes' : 'despues'
  const [momento, setMomento] = useState(momentoInicial)
  const [autor, setAutor] = useState(null)
  const [guias, setGuias] = useState({
    antes: { introduccion: CUIDADOS_ANTES_DEFAULT_INTRO, etapas: CUIDADOS_ANTES_DEFAULT_ETAPAS },
    despues: { introduccion: CUIDADOS_DEFAULT_INTRO, etapas: CUIDADOS_DEFAULT_ETAPAS },
  })
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const qm = searchParams.get('momento') === 'antes' ? 'antes' : 'despues'
    setMomento(qm)
  }, [searchParams])

  useEffect(() => {
    let cancelado = false
    const t = encodeURIComponent(tipo || 'artista')
    const i = encodeURIComponent(id || '')
    Promise.all([
      fetch(`${PANEL_URL}/api/consentimientos-autor/${t}/${i}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`${PANEL_URL}/api/cuidados-guia/${t}/${i}?momento=antes`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`${PANEL_URL}/api/cuidados-guia/${t}/${i}?momento=despues`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ])
      .then(([autorData, guiaAntes, guiaDespues]) => {
        if (cancelado) return
        if (autorData) setAutor(autorData)
        setGuias({
          antes:
            guiaAntes?.personalizada && Array.isArray(guiaAntes.etapas) && guiaAntes.etapas.length > 0
              ? { introduccion: guiaAntes.introduccion || CUIDADOS_ANTES_DEFAULT_INTRO, etapas: guiaAntes.etapas }
              : { introduccion: CUIDADOS_ANTES_DEFAULT_INTRO, etapas: CUIDADOS_ANTES_DEFAULT_ETAPAS },
          despues:
            guiaDespues?.personalizada && Array.isArray(guiaDespues.etapas) && guiaDespues.etapas.length > 0
              ? { introduccion: guiaDespues.introduccion || CUIDADOS_DEFAULT_INTRO, etapas: guiaDespues.etapas }
              : { introduccion: CUIDADOS_DEFAULT_INTRO, etapas: CUIDADOS_DEFAULT_ETAPAS },
        })
      })
      .finally(() => { if (!cancelado) setCargando(false) })
    return () => { cancelado = true }
  }, [tipo, id])

  const cambiarMomento = (m) => {
    setMomento(m)
    setSearchParams(m === 'antes' ? { momento: 'antes' } : {}, { replace: true })
  }

  const esAntes = momento === 'antes'
  const actual = guias[momento]
  const icons = esAntes ? ETAPA_ICONS_ANTES : ETAPA_ICONS_DESPUES

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <NavbarArtistas />

      <main className="flex-1 pt-24 pb-16 px-4 max-w-2xl mx-auto w-full">
        {cargando ? (
          <div className="py-16 flex items-center justify-center gap-2 text-xs text-gray-400">
            <LoaderCircle size={15} className="animate-spin" /> Cargando guía...
          </div>
        ) : (
          <>
            {/* Tarjeta destacada del artista o estudio de donde salió el enlace */}
            {autor && (
              <Link
                to={autor.url || '/tattoo-artist-colombia'}
                className="flex items-center justify-between gap-3 mb-5 p-3.5 rounded-2xl border border-gray-200 bg-gray-50/80 hover:border-gray-400 hover:bg-white transition-all group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0 flex items-center justify-center">
                    {autor.foto ? (
                      <img src={cloudinaryFill(autor.foto, 120, 120)} alt={autor.nombre} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-base font-black text-gray-400">{autor.nombre?.[0]?.toUpperCase()}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Recomendaciones oficiales de</p>
                    <p className="text-sm font-black text-gray-900 flex items-center gap-1 group-hover:underline truncate">
                      <span className="truncate">{autor.nombre}</span>
                      <BadgeCheck size={14} className="text-stone-700 flex-shrink-0" />
                    </p>
                    {autor.municipio && (
                      <p className="text-[11px] text-gray-500 truncate">{autor.municipio}</p>
                    )}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-gray-900 text-white text-[11px] font-bold flex-shrink-0 group-hover:bg-black transition-colors">
                  Ver perfil <ArrowRight size={12} />
                </span>
              </Link>
            )}

            {/* Selector Antes vs Después */}
            <div className="inline-flex p-1 rounded-xl bg-gray-100 border border-gray-200 mb-5">
              <button
                type="button"
                onClick={() => cambiarMomento('antes')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  esAntes ? 'bg-gray-900 text-white shadow-2xs' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Antes de la sesión
              </button>
              <button
                type="button"
                onClick={() => cambiarMomento('despues')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  !esAntes ? 'bg-gray-900 text-white shadow-2xs' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Después del tatuaje
              </button>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-gray-900 leading-tight">
              {esAntes ? 'Guía de cuidados antes de tu sesión' : 'Guía de cuidados post-tatuaje'}
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1.5 leading-relaxed">
              {actual.introduccion}
            </p>

            {/* Línea de tiempo */}
            <div className="mt-6 space-y-3.5">
              {actual.etapas.map(({ dia, titulo, puntos }, etapaIdx) => {
                const Icon = icons[etapaIdx % icons.length]
                return (
                  <section key={`${momento}-${dia}-${etapaIdx}`} className="-mx-4 sm:mx-0 rounded-none sm:rounded-2xl border-y sm:border border-gray-200 bg-white px-4 py-4 sm:p-5">
                    <div className="flex items-center gap-2.5 mb-2.5">
                      <div className="w-8 h-8 rounded-xl bg-gray-100 text-gray-800 flex items-center justify-center flex-shrink-0">
                        <Icon size={16} />
                      </div>
                      <div>
                        {dia && <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{dia}</p>}
                        {titulo && <h2 className="text-sm font-bold text-gray-900 leading-snug">{titulo}</h2>}
                      </div>
                    </div>
                    <ul className="space-y-1.5">
                      {(puntos || []).map((p, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs sm:text-[13px] text-gray-600 leading-relaxed">
                          <CheckCircle2 size={13} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )
              })}
            </div>

            {/* Conexión sutil con cremas de aftercare en Supply */}
            <div className="mt-6 -mx-4 sm:mx-0 rounded-none sm:rounded-2xl border-y sm:border border-gray-200 bg-gray-50 px-4 py-4 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-gray-900">¿Necesitas crema cicatrizante profesional?</p>
                <p className="text-[11.5px] text-gray-500 mt-0.5">
                  Explora opciones formuladas especialmente para tatuajes en INKognito Supply.
                </p>
              </div>
              <Link
                to="/supply/aftercare"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gray-900 text-white text-xs font-bold hover:bg-gray-800 transition-colors self-start sm:self-auto whitespace-nowrap"
              >
                Ver aftercare <ArrowRight size={13} />
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
