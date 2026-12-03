import { useEffect, useMemo, useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import {
  Download, ExternalLink, FileText, BadgeCheck, Eye, Search, X,
  BookOpen, Sparkles, UserCircle, Building2,
} from 'lucide-react'
import { PANEL_URL, SeccionAfiliados, AprendePageShell } from './AprendeShared'
import { RECURSOS_PROPIOS_PDF, RECURSOS_EXTERNOS_VERIFICADOS } from '../../../data/supplyRecursos'
import { cloudinaryFill } from '../../../lib/cloudinary'
import { safeCloudinaryUrl, safeHttpUrl } from '../../../utils/safeUrl'

export async function loader() {
  const [catRes, comRes] = await Promise.all([
    fetch(`${PANEL_URL}/api/catalog/supply`).catch(() => null),
    fetch(`${PANEL_URL}/api/recursos-comunidad`).catch(() => null),
  ])
  let recursos = []
  let comunidad = []
  try {
    if (catRes && catRes.ok) {
      const data = await catRes.json()
      recursos = Object.values(data).flat()
        .filter(p => p.tipo === 'afiliado' && p.categoria === 'Recursos')
    }
  } catch {}
  try {
    if (comRes && comRes.ok) {
      const data = await comRes.json()
      comunidad = Array.isArray(data.items) ? data.items : []
    }
  } catch {}
  return { recursos, comunidad }
}

export function meta() {
  const siteUrl = import.meta.env.VITE_SITE_URL || 'https://inkognito-ecosystem.com'
  const title = 'Recursos Gratuitos para Tatuadores (PDF y Guías) | INKognito Supply'
  const description = 'Descarga gratis el Consentimiento Informado para Tatuaje en Colombia, el Manual de Bioseguridad PGIRASA (Res. 591/2024), la Tabla de Agujas y Voltajes, y guías oficiales verificadas.'

  const itemListLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Recursos Gratuitos y Descargables para Tatuadores — INKognito Supply',
    description,
    url: `${siteUrl}/supply/aprende/recursos`,
    numberOfItems: RECURSOS_PROPIOS_PDF.length + RECURSOS_EXTERNOS_VERIFICADOS.length,
    itemListElement: [
      ...RECURSOS_PROPIOS_PDF.map((pdf, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'DigitalDocument',
          name: pdf.title,
          description: pdf.description,
          encodingFormat: 'application/pdf',
          isAccessibleForFree: true,
          url: `${siteUrl}${pdf.href}`,
          author: { '@type': 'Organization', name: pdf.author },
        },
      })),
      ...RECURSOS_EXTERNOS_VERIFICADOS.map((ext, idx) => ({
        '@type': 'ListItem',
        position: RECURSOS_PROPIOS_PDF.length + idx + 1,
        item: {
          '@type': 'CreativeWork',
          name: ext.title,
          description: ext.description,
          isAccessibleForFree: true,
          url: ext.url,
          author: { '@type': 'Organization', name: ext.author },
        },
      })),
    ],
  }

  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${siteUrl}/supply/aprende/recursos` },
    { 'script:ld+json': itemListLd },
  ]
}

function normalizar(str) {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function RecursoCard({ item, onDownload }) {
  const esPdf = item.origen === 'inkognito' || item.origen === 'artistas'
  const esComunidad = item.origen === 'artistas'

  return (
    <article className="group bg-white border border-zinc-200/90 hover:border-zinc-300 rounded-2xl p-4 sm:p-5 transition-all duration-200 hover:shadow-sm flex flex-col">
      <div className="flex items-start gap-3.5">
        {/* Ícono / miniatura limpia del documento */}
        <div
          className={`w-11 h-11 rounded-xl flex-shrink-0 flex flex-col items-center justify-center border ${
            esPdf
              ? 'bg-zinc-50 border-zinc-200 text-zinc-700'
              : 'bg-blue-50/70 border-blue-100 text-blue-600'
          }`}
        >
          {esPdf ? (
            <>
              <FileText size={16} strokeWidth={2} />
              <span className="text-[8px] font-black tracking-wider mt-0.5 leading-none">PDF</span>
            </>
          ) : (
            <BookOpen size={18} strokeWidth={1.9} />
          )}
        </div>

        {/* Contenido principal */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                esComunidad
                  ? 'bg-amber-50 text-amber-800 border border-amber-200/80'
                  : esPdf
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                    : 'bg-blue-50 text-blue-700 border border-blue-200/70'
              }`}
            >
              {item.tag}
            </span>
            {item.metaText && (
              <span className="text-[11px] text-zinc-400 truncate">
                {item.metaText}
              </span>
            )}
          </div>

          <h3 className="text-sm sm:text-[15px] font-bold text-zinc-900 leading-snug [text-wrap:pretty]">
            {item.title}
          </h3>

          <p className="text-xs text-zinc-500 leading-relaxed mt-1.5 line-clamp-2">
            {item.description}
          </p>

          {item.highlights?.length > 0 && (
            <p className="text-[11px] text-zinc-400 mt-2 truncate">
              {item.highlights.join(' · ')}
            </p>
          )}
        </div>
      </div>

      {/* Pie: firma del autor + acciones limpias en una sola fila */}
      <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between gap-3">
        {/* Firma / Autor */}
        {esComunidad && item.authorUrl ? (
          <Link to={item.authorUrl} className="flex items-center gap-2 min-w-0 group/author">
            <div className="w-6 h-6 rounded-full overflow-hidden bg-zinc-100 border border-zinc-200 flex-shrink-0 flex items-center justify-center">
              {item.authorPhoto ? (
                <img src={cloudinaryFill(item.authorPhoto, 64, 64)} alt={item.author} className="w-full h-full object-cover" />
              ) : (
                <span className="text-[10px] font-black text-zinc-500">{item.author?.[0]?.toUpperCase()}</span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold text-zinc-800 group-hover/author:underline truncate flex items-center gap-1">
                <span>{item.author}</span>
                <BadgeCheck size={12} className="text-zinc-700 flex-shrink-0" />
              </p>
              {item.downloads > 0 && (
                <p className="text-[10px] text-zinc-400 leading-none mt-0.5">
                  {item.downloads} {item.downloads === 1 ? 'descarga' : 'descargas'}
                </p>
              )}
            </div>
          </Link>
        ) : (
          <div className="flex items-center gap-1.5 min-w-0">
            <BadgeCheck size={13} className={esPdf ? 'text-emerald-600 flex-shrink-0' : 'text-blue-600 flex-shrink-0'} />
            <span className="text-[11.5px] font-semibold text-zinc-600 truncate">
              {item.author}
            </span>
          </div>
        )}

        {/* Acciones */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {esPdf ? (
            <>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => esComunidad && onDownload?.(item.rawId)}
                aria-label={`Ver ${item.title}`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-zinc-200 hover:border-zinc-400 text-zinc-600 hover:text-zinc-900 text-[11px] font-semibold transition-colors"
              >
                <Eye size={13} />
                Ver
              </a>
              <a
                href={item.href}
                download={item.fileName || true}
                target={esComunidad ? '_blank' : undefined}
                rel={esComunidad ? 'noopener noreferrer' : undefined}
                onClick={() => esComunidad && onDownload?.(item.rawId)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white text-[11px] font-semibold transition-colors"
              >
                <Download size={13} />
                Descargar
              </a>
            </>
          ) : (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold transition-colors"
            >
              Abrir guía
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export default function RecursosPage() {
  const { recursos, comunidad: comunidadInicial } = useLoaderData()
  const [filtro, setFiltro] = useState('todos')
  const [busqueda, setBusqueda] = useState('')
  const [comunidadRaw, setComunidadRaw] = useState(comunidadInicial || [])

  useEffect(() => {
    setComunidadRaw(comunidadInicial || [])
  }, [comunidadInicial])

  const registrarDescarga = (rawId) => {
    if (!rawId) return
    setComunidadRaw((prev) =>
      prev.map((r) => (r.id === rawId ? { ...r, descargas: (Number(r.descargas) || 0) + 1 } : r))
    )
    try {
      fetch(`${PANEL_URL}/api/recursos-comunidad/${rawId}/descarga`, {
        method: 'POST',
        keepalive: true,
      }).catch(() => {})
    } catch {}
  }

  const recursosComunidad = useMemo(() => {
    return (comunidadRaw || []).map((r) => ({
      id: `com-${r.id}`,
      rawId: r.id,
      origen: 'artistas',
      tag: r.categoria || 'Guía',
      metaText: [
        r.tamano_kb ? (r.tamano_kb >= 1024 ? `${(r.tamano_kb / 1024).toFixed(1)} MB` : `${r.tamano_kb} KB`) : 'PDF',
        r.autor_ciudad || null,
      ].filter(Boolean).join(' · '),
      title: r.titulo,
      description: r.descripcion || 'Recurso gratuito compartido por un perfil verificado de la comunidad INK.',
      highlights: [],
      author: r.autor_nombre,
      authorPhoto: r.autor_foto || null,
      authorUrl: r.autor_url || (r.autor_tipo === 'estudio' ? `/tattoo-artist-colombia/estudio/${r.autor_id}` : `/artista/${r.autor_id}`),
      downloads: Number(r.descargas) || 0,
      href: safeCloudinaryUrl(r.archivo_url) || safeHttpUrl(r.archivo_url),
      fileName: r.archivo_nombre || `${r.titulo}.pdf`,
    }))
  }, [comunidadRaw])

  const catalogo = useMemo(() => {
    const propios = RECURSOS_PROPIOS_PDF.map((p) => ({
      id: p.id,
      origen: 'inkognito',
      tag: p.badge,
      metaText: p.format,
      title: p.title,
      description: p.description,
      highlights: p.highlights,
      author: p.author,
      href: p.href,
      fileName: p.fileName,
    }))
    const verificados = RECURSOS_EXTERNOS_VERIFICADOS.map((e) => ({
      id: e.id,
      origen: 'verificados',
      tag: e.category,
      metaText: 'Acceso libre',
      title: e.title,
      description: e.description,
      highlights: e.highlights,
      author: e.author,
      url: e.url,
    }))
    return [...recursosComunidad, ...propios, ...verificados]
  }, [recursosComunidad])

  const filtrados = useMemo(() => {
    const q = normalizar(busqueda.trim())
    return catalogo.filter((item) => {
      if (filtro !== 'todos' && item.origen !== filtro) return false
      if (!q) return true
      const texto = normalizar(`${item.title} ${item.description} ${item.author} ${item.tag} ${(item.highlights || []).join(' ')}`)
      return texto.includes(q)
    })
  }, [catalogo, filtro, busqueda])

  const tabs = [
    { id: 'todos', label: 'Todos', count: catalogo.length },
    { id: 'artistas', label: 'Artistas y Estudios', count: recursosComunidad.length },
    { id: 'inkognito', label: 'INKognito', count: RECURSOS_PROPIOS_PDF.length },
    { id: 'verificados', label: 'Verificados', count: RECURSOS_EXTERNOS_VERIFICADOS.length },
  ]

  return (
    <AprendePageShell
      slug="recursos"
      eyebrow="Biblioteca abierta · PDFs y guías gratuitas"
      titulo={<>Recursos para<br /><span className="text-zinc-500">pulir tu oficio</span></>}
      descripcion="Guías prácticas, hojas de ejercicios, formatos de bioseguridad y material gratuito compartido por INKognito, fuentes oficiales y artistas verificados."
    >
      {/* BARRA DE BÚSQUEDA + PESTAÑAS LIMPIAS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {/* Pestañas */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex-1">
            {tabs.map((tab) => {
              const active = filtro === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFiltro(tab.id)}
                  className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`text-[10px] font-bold ${active ? 'text-zinc-300' : 'text-zinc-400'}`}>
                    {tab.count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Buscador compacto */}
          <div className="relative sm:w-64 flex-shrink-0">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar guía, tema o artista..."
              className="w-full pl-9 pr-8 py-2 rounded-full border border-zinc-200 bg-zinc-50/70 focus:bg-white focus:border-zinc-400 focus:outline-none text-xs text-zinc-900 placeholder:text-zinc-400 transition-colors"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10 md:pb-14">
        {filtro === 'artistas' && recursosComunidad.length === 0 ? (
          /* Estado dedicado para la nueva pestaña de Artistas y Estudios */
          <div className="border border-zinc-200 bg-zinc-50/60 rounded-2xl p-6 sm:p-8 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-zinc-200 text-[11px] font-semibold text-zinc-700 mb-3">
              <Sparkles size={12} className="text-amber-500" />
              Espacio para artistas y estudios de INK
            </div>
            <h2 className="text-base sm:text-lg font-bold text-zinc-900 leading-snug">
              Pronto verás aquí PDFs compartidos por nuestra comunidad
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1.5 leading-relaxed">
              Los artistas y estudios verificados de INK podrán subir gratis sus propias guías, hojas de práctica, stencils o manuales de cuidado desde su perfil, y aparecerán automáticamente en esta biblioteca con enlace directo a su portafolio.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/tattoo-artist-colombia/mi-perfil"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors"
              >
                <UserCircle size={14} /> Soy artista
              </Link>
              <Link
                to="/tattoo-artist-colombia/estudio/mi-perfil"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-zinc-300 bg-white text-zinc-700 text-xs font-semibold hover:border-zinc-500 transition-colors"
              >
                <Building2 size={14} /> Soy estudio
              </Link>
            </div>
          </div>
        ) : filtrados.length === 0 ? (
          <div className="border border-zinc-200 bg-zinc-50/60 rounded-2xl p-8 text-center">
            <p className="text-sm font-bold text-zinc-800">No encontramos recursos con &ldquo;{busqueda}&rdquo;</p>
            <p className="text-xs text-zinc-500 mt-1">Prueba con otro término o limpia el filtro.</p>
            <button
              type="button"
              onClick={() => { setBusqueda(''); setFiltro('todos') }}
              className="mt-3 px-4 py-1.5 rounded-full border border-zinc-300 bg-white text-xs font-semibold text-zinc-700 hover:border-zinc-500 transition-colors cursor-pointer"
            >
              Ver todos los recursos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filtrados.map((item) => (
              <RecursoCard key={item.id} item={item} onDownload={registrarDescarga} />
            ))}
          </div>
        )}
      </section>

      {/* RECURSOS ADICIONALES SUBIDOS DESDE EL PANEL (SI EXISTEN) */}
      {recursos.length > 0 && (
        <SeccionAfiliados
          id="recursos"
          titulo="Más recursos"
          items={recursos}
          color="green"
          cols="lg:grid-cols-4"
          mostrarTitulo={false}
        />
      )}
    </AprendePageShell>
  )
}
