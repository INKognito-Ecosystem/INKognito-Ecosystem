import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { BadgeCheck, Sparkles, ShieldAlert, Droplets, Sun, CheckCircle2, ArrowRight, LoaderCircle } from 'lucide-react'
import NavbarArtistas from './NavbarArtistas'
import { cloudinaryFill } from '../../lib/cloudinary'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export function meta() {
  return [
    { title: 'Guía de Cuidados Post-Tatuaje | Tattoo Artist Colombia — INK' },
    { name: 'description', content: 'Instrucciones paso a paso para la correcta cicatrización de tu tatuaje.' },
  ]
}

const ETAPAS = [
  {
    dia: 'Día 1 · Primeras 24 horas',
    icon: Droplets,
    titulo: 'Limpieza inicial y protección',
    puntos: [
      'Mantén el vendaje o parche dérmico el tiempo exacto que te indicó tu tatuador.',
      'Lávate siempre las manos antes de tocar el tatuaje.',
      'Lava suavemente con agua tibia y jabón neutro líquido sin perfume; seca dando toques con toalla de papel limpia (no toalla de tela).',
    ],
  },
  {
    dia: 'Días 2 a 5',
    icon: Sparkles,
    titulo: 'Hidratación ligera controlada',
    puntos: [
      'Lava la zona 2 a 3 veces al día y aplica una capa muy delgada de crema cicatrizante especializada.',
      'Evita saturar la piel con exceso de crema: el tatuaje necesita respirar para cicatrizar bien.',
      'Usa ropa limpia, suave y holgada sobre la zona tatuada.',
    ],
  },
  {
    dia: 'Días 6 a 15',
    icon: ShieldAlert,
    titulo: 'Descamación y cuidados críticos',
    puntos: [
      'Es normal que aparezca picazón leve y piel fina desprendiéndose. Nunca rasques, frotes ni arranques las costras.',
      'Evita piscinas, mar, jacuzzis, saunas, sol directo y ejercicio intenso con sudoración o roce directo.',
    ],
  },
  {
    dia: 'Día 30 · Cicatrizado',
    icon: Sun,
    titulo: 'Conservación a largo plazo',
    puntos: [
      'Tu piel ya recuperó su textura natural. Aplica protector solar FPS 50+ siempre que expongas el tatuaje al sol.',
      'Envíale a tu artista una foto cicatrizada para revisión y seguimiento de tu pieza.',
    ],
  },
]

export default function CuidadosGuiaPage() {
  const { tipo, id } = useParams()
  const [autor, setAutor] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let cancelado = false
    fetch(`${PANEL_URL}/api/consentimientos-autor/${encodeURIComponent(tipo || 'artista')}/${encodeURIComponent(id || '')}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (!cancelado) setAutor(d) })
      .catch(() => {})
      .finally(() => { if (!cancelado) setCargando(false) })
    return () => { cancelado = true }
  }, [tipo, id])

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
            {/* Cabecera firmada por el artista o estudio */}
            {autor && (
              <Link to={autor.url || '/tattoo-artist-colombia'} className="flex items-center gap-3 mb-5 group">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0 flex items-center justify-center">
                  {autor.foto ? (
                    <img src={cloudinaryFill(autor.foto, 120, 120)} alt={autor.nombre} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-base font-black text-gray-400">{autor.nombre?.[0]?.toUpperCase()}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Recomendaciones de</p>
                  <p className="text-sm font-black text-gray-900 flex items-center gap-1 group-hover:underline truncate">
                    <span>{autor.nombre}</span>
                    <BadgeCheck size={14} className="text-stone-700 flex-shrink-0" />
                  </p>
                </div>
              </Link>
            )}

            <h1 className="text-xl sm:text-2xl font-black text-gray-900 leading-tight">
              Guía de cuidados post-tatuaje
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1.5 leading-relaxed">
              El 50% del resultado final de tu tatuaje depende de cómo lo cuides durante los primeros 15 días. Sigue esta rutina paso a paso:
            </p>

            {/* Línea de tiempo */}
            <div className="mt-6 space-y-3.5">
              {ETAPAS.map(({ dia, icon: Icon, titulo, puntos }) => (
                <section key={dia} className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <div className="w-8 h-8 rounded-xl bg-gray-100 text-gray-800 flex items-center justify-center flex-shrink-0">
                      <Icon size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{dia}</p>
                      <h2 className="text-sm font-bold text-gray-900 leading-snug">{titulo}</h2>
                    </div>
                  </div>
                  <ul className="space-y-1.5">
                    {puntos.map((p, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-[13px] text-gray-600 leading-relaxed">
                        <CheckCircle2 size={13} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            {/* Conexión sutil con cremas de aftercare en Supply */}
            <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
