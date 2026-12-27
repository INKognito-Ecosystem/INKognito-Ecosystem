import { useState, useRef, useMemo } from 'react'
import { useLoaderData, Link, useNavigate } from 'react-router'
import {
  Search, Share2, ChevronRight, Dumbbell, Wrench, FileText,
  PlayCircle, GraduationCap, BookOpen, FlaskConical, MapPin, ExternalLink,
} from 'lucide-react'
import GymMobileNav from './GymMobileNav'
import EcosystemAppLauncher from '../common/EcosystemAppLauncher'
import FooterGym from './FooterGym'
import GymMaquinaCard from './GymMaquinaCard'
import { fetchCatalogPage } from '../../hooks/useCatalog'
import { resolveGymMachineImage } from '../../lib/gymImages'
import { DEMO_GYMS_DIRECTORIO } from '../../data/demoGymSystem'
import logoGym from '../../assets/milogo/gym.webp'

const PANEL_URL = import.meta.env.VITE_PANEL_URL

const GYM_CATEGORIES = [
  { id: 'gimnasios', name: 'Gimnasios', path: '/gym/gimnasios', icon: Dumbbell },
  { id: 'maquinas', name: 'Máquinas', path: '/gym/maquinas-pedido', icon: Wrench },
  { id: 'repuestos', name: 'Repuestos', path: '/gym/materiales', icon: Wrench },
  { id: 'tutoriales', name: 'Tutoriales', path: '/gym/tutoriales', icon: PlayCircle },
  { id: 'cursos', name: 'Cursos', path: '/gym/cursos', icon: GraduationCap },
  { id: 'recursos', name: 'Recursos', path: '/gym/recursos', icon: BookOpen },
  { id: 'suplementos', name: 'Suplementos', path: '/suplementos', icon: FlaskConical },
]

const PLANOS_ITEMS = [
  { id: 'plano-1', name: 'Prensa Hack 45° — Armado general', badge: 'PDF', image: '/gym-assets/planos/muestra-1.webp', to: '/gym/maquinas-pedido#planos' },
  { id: 'plano-2', name: 'Jalón Dorsal de Discos — Vistas y 3D', badge: 'PDF', image: '/gym-assets/planos/muestra-2.webp', to: '/gym/maquinas-pedido#planos' },
  { id: 'plano-3', name: 'Máquina Smith Inclinada — Ensamble', badge: 'PDF', image: '/gym-assets/planos/muestra-3.webp', to: '/gym/maquinas-pedido#planos' },
  { id: 'plano-all', name: 'Membresía de por vida (biblioteca completa)', badge: 'Acceso total', image: null, to: '/gym/maquinas-pedido#planos' },
]

const TUTORIALES_ITEMS = [
  { id: 'tut-1', name: 'Cómo hacer discos de cemento caseros', badge: 'Discos', image: 'https://i.ytimg.com/vi/eSFDi483lGc/hqdefault.jpg', to: '/gym/tutoriales' },
  { id: 'tut-2', name: 'Mancuernas caseras de cemento — Timelapse', badge: 'Mancuernas', image: 'https://i.ytimg.com/vi/-kyLJpmBtn0/hqdefault.jpg', to: '/gym/tutoriales' },
  { id: 'tut-3', name: 'Aparato casero para fortalecer el tibial anterior', badge: 'Tren inferior', image: 'https://i.ytimg.com/vi/ChCrs-vKvdA/hqdefault.jpg', to: '/gym/tutoriales' },
  { id: 'tut-4', name: 'Cómo hacer mancuernas de cemento — Tutorial explicado', badge: 'Mancuernas', image: 'https://i.ytimg.com/vi/7KPO3MGvrzY/hqdefault.jpg', to: '/gym/tutoriales' },
  { id: 'tut-5', name: 'Rack casero de madera para pesas', badge: 'Estructura', image: 'https://i.ytimg.com/vi/6pe_x5fqYOM/hqdefault.jpg', to: '/gym/tutoriales' },
]

const SUPLEMENTOS_ITEMS = [
  { id: 'sup-prot', name: 'Proteínas', badge: 'Suple', image: '/master-catalog/suplementos/on-gold-standard-whey-1.webp', isCutout: true, to: '/suplementos/proteinas' },
  { id: 'sup-crea', name: 'Creatina', badge: 'Suple', image: '/master-catalog/suplementos/on-micronized-creatine-1.webp', isCutout: true, to: '/suplementos/creatina' },
  { id: 'sup-pre', name: 'Pre-entreno', badge: 'Suple', image: '/master-catalog/suplementos/cellucor-c4-original-1.webp', isCutout: true, to: '/suplementos/pre-entreno' },
  { id: 'sup-vit', name: 'Vitaminas', badge: 'Suple', image: '/master-catalog/suplementos/omega-3-fish-oil-1.webp', isCutout: true, to: '/suplementos/vitaminas' },
  { id: 'sup-acc', name: 'Accesorios', badge: 'Suple', image: '/master-catalog/suplementos/shaker-blenderbottle-1.webp', isCutout: true, to: '/suplementos/accesorios' },
  { id: 'sup-tiendas', name: 'Tiendas aliadas', badge: 'Directorio', image: '/master-catalog/suplementos/dymatize-iso-100-1.webp', isCutout: true, to: '/suplementos/tiendas' },
]

export async function loader() {
  const [maquinasRes, cursosRes, recursosRes, materialesRes, gymsRes] = await Promise.all([
    fetchCatalogPage('gym', { tipo: 'fisico', limit: 100, orden: 'antiguos' }).catch(() => ({ items: [] })),
    fetchCatalogPage('gym', { categoria: 'Cursos', tipo: 'afiliado', limit: 100 }).catch(() => ({ items: [] })),
    fetchCatalogPage('gym', { categoria: 'Recursos', tipo: 'afiliado', limit: 100 }).catch(() => ({ items: [] })),
    fetchCatalogPage('gym', { categoria: 'Materiales', tipo: 'afiliado', limit: 100 }).catch(() => ({ items: [] })),
    fetch(`${PANEL_URL}/api/gym-directorio`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.items || [])
      .catch(() => []),
  ])

  return {
    maquinas: maquinasRes?.items || [],
    cursos: cursosRes?.items || [],
    recursos: recursosRes?.items || [],
    materiales: materialesRes?.items || [],
    gimnasios: gymsRes.length > 0 ? gymsRes : (import.meta.env.DEV ? DEMO_GYMS_DIRECTORIO : []),
  }
}

export function meta() {
  const title = 'Categorías | INKognito Gym System'
  const description = 'Explora gimnasios registrados, máquinas bajo pedido, planos PDF, tutoriales, cursos, recursos y suplementos en INKognito Gym System.'
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/gym/categorias` },
  ]
}

const normaliza = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function GymCategoriasPage() {
  const {
    maquinas = [],
    cursos = [],
    recursos = [],
    materiales = [],
    gimnasios = [],
  } = useLoaderData() || {}

  const navigate = useNavigate()
  const [activeId, setActiveId] = useState('gimnasios')
  const [busqueda, setBusqueda] = useState('')
  const [shareMsg, setShareMsg] = useState(null)
  const rightPaneRef = useRef(null)

  const shareUrl = `${import.meta.env.VITE_SITE_URL}/gym/categorias`
  const handleShare = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'Categorías | INKognito Gym System', url: shareUrl }) } catch {}
      return
    }
    try {
      await navigator.clipboard.writeText(shareUrl)
      setShareMsg('Link copiado')
      setTimeout(() => setShareMsg(null), 2000)
    } catch {}
  }

  const activeCategoryObj = useMemo(
    () => GYM_CATEGORIES.find((c) => c.id === activeId) || GYM_CATEGORIES[0],
    [activeId]
  )

  // Foto representativa por categoría en la columna izquierda (siempre imagen real/estudio, nunca ícono vacío)
  const fotoPorCategoria = useMemo(() => ({
    gimnasios: { src: gimnasios[0]?.foto_portada || '/gym-assets/categorias/gimnasios.webp', cutout: !gimnasios[0]?.foto_portada },
    maquinas: { src: (maquinas[0] ? resolveGymMachineImage(maquinas[0].name, maquinas[0].image_url) : null) || '/gym-assets/jalones-al-pecho.webp', cutout: false },
    repuestos: { src: materiales[0]?.image_url || '/gym-assets/categorias/repuestos.webp', cutout: !materiales[0]?.image_url },
    planos: { src: PLANOS_ITEMS[0].image, cutout: false },
    tutoriales: { src: '/gym-assets/categorias/tutoriales.webp', cutout: true },
    cursos: { src: cursos[0]?.image_url || '/gym-assets/categorias/cursos.webp', cutout: !cursos[0]?.image_url },
    recursos: { src: recursos[0]?.image_url || '/gym-assets/categorias/recursos.webp', cutout: !recursos[0]?.image_url },
    suplementos: { src: '/master-catalog/suplementos/on-gold-standard-whey-1.webp', cutout: true },
  }), [gimnasios, maquinas, materiales, cursos, recursos])

  // Tarjetas dinámicas del panel derecho según la categoría activa
  const itemsActivos = useMemo(() => {
    if (activeId === 'gimnasios') {
      const cards = gimnasios.map((g) => ({
        id: `gym-${g.id}`,
        name: g.nombre,
        badge: g.ciudad || 'Gym',
        image: g.foto_portada || null,
        to: `/gym/club/${encodeURIComponent(g.slug)}`,
        available: true,
      }))
      cards.push({
        id: 'gym-b2b',
        name: '¿Tienes un gimnasio? Conoce los planes',
        badge: 'Software',
        image: '/gym-assets/categorias/gimnasios.webp',
        isCutout: true,
        to: '/gym/para-gimnasios',
        available: true,
      })
      return cards
    }

    if (activeId === 'maquinas') {
      return maquinas.map((m, idx) => {
        const invId = m.variantes?.[0]?.id
        return {
          id: `maq-${invId ?? idx}`,
          name: m.name,
          badge: m.variantes?.[0]?.price ? `$${Number(m.variantes[0].price).toLocaleString('es-CO')}` : 'Bajo pedido',
          image: resolveGymMachineImage(m.name, m.image_url),
          to: invId ? `/gym/producto/${invId}` : '/gym/maquinas-pedido',
          available: true,
        }
      })
    }

    if (activeId === 'repuestos') {
      if (materiales.length === 0) {
        return [{ id: 'rep-empty', name: 'Ver repuestos y materiales', badge: 'Afiliados', image: '/gym-assets/categorias/repuestos.webp', isCutout: true, to: '/gym/materiales', available: true }]
      }
      return materiales.map((m, i) => ({
        id: `rep-${m.variantes?.[0]?.id ?? i}`,
        name: m.name,
        badge: m.plataforma || 'Repuesto',
        image: m.image_url || '/gym-assets/categorias/repuestos.webp',
        isCutout: !m.image_url,
        href: m.url_ventas || m.url_checkout || null,
        to: '/gym/materiales',
        available: true,
      }))
    }

    if (activeId === 'planos') {
      return PLANOS_ITEMS.map((p) => ({ ...p, available: true }))
    }

    if (activeId === 'tutoriales') {
      return TUTORIALES_ITEMS.map((t) => ({ ...t, available: true }))
    }

    if (activeId === 'cursos') {
      if (cursos.length === 0) {
        return [{ id: 'cur-empty', name: 'Ver sección de cursos', badge: 'Próximamente', image: '/gym-assets/categorias/cursos.webp', isCutout: true, to: '/gym/cursos', available: true }]
      }
      return cursos.map((c, i) => ({
        id: `cur-${i}`,
        name: c.name,
        badge: c.plataforma || 'Curso',
        image: c.image_url || '/gym-assets/categorias/cursos.webp',
        isCutout: !c.image_url,
        href: c.url_ventas || c.url_checkout || null,
        to: '/gym/cursos',
        available: true,
      }))
    }

    if (activeId === 'recursos') {
      if (recursos.length === 0) {
        return [{ id: 'rec-empty', name: 'Ver biblioteca de recursos', badge: 'Gratis', image: '/gym-assets/categorias/recursos.webp', isCutout: true, to: '/gym/recursos', available: true }]
      }
      return recursos.map((r, i) => ({
        id: `rec-${i}`,
        name: r.name,
        badge: r.plataforma || 'Recurso',
        image: r.image_url || '/gym-assets/categorias/recursos.webp',
        isCutout: !r.image_url,
        href: r.url_ventas || r.url_checkout || null,
        to: '/gym/recursos',
        available: true,
      }))
    }

    if (activeId === 'suplementos') {
      return SUPLEMENTOS_ITEMS.map((s) => ({ ...s, available: true }))
    }

    return []
  }, [activeId, gimnasios, maquinas, materiales, cursos, recursos])

  const totalCategoria = useMemo(() => {
    if (activeId === 'gimnasios') return gimnasios.length
    if (activeId === 'maquinas') return maquinas.length
    if (activeId === 'repuestos') return materiales.length
    if (activeId === 'planos') return PLANOS_ITEMS.length
    if (activeId === 'tutoriales') return TUTORIALES_ITEMS.length
    if (activeId === 'cursos') return cursos.length
    if (activeId === 'recursos') return recursos.length
    return 0
  }, [activeId, gimnasios.length, maquinas.length, materiales.length, cursos.length, recursos.length])

  // Búsqueda global instantánea en Gym System (gimnasios, máquinas, cursos, recursos, tutoriales)
  const qNorm = normaliza(busqueda.trim())
  const enBusqueda = qNorm.length >= 2

  const resultadosBusqueda = useMemo(() => {
    if (!enBusqueda) return null
    const gymsMatch = gimnasios.filter(
      (g) => normaliza(g.nombre).includes(qNorm) || normaliza(g.ciudad).includes(qNorm) || normaliza(g.direccion).includes(qNorm)
    )
    const maqMatch = maquinas.filter(
      (m) => normaliza(m.name).includes(qNorm) || normaliza(m.descripcion).includes(qNorm)
    )
    const otrosMatch = [
      ...cursos.map((c, i) => ({ id: `c-${i}`, name: c.name, badge: 'Curso', image: c.image_url, href: c.url_ventas || c.url_checkout, to: '/gym/cursos' })),
      ...recursos.map((r, i) => ({ id: `r-${i}`, name: r.name, badge: 'Recurso', image: r.image_url, href: r.url_ventas || r.url_checkout, to: '/gym/recursos' })),
      ...TUTORIALES_ITEMS,
    ].filter((x) => normaliza(x.name).includes(qNorm) || normaliza(x.badge).includes(qNorm))

    return {
      gyms: gymsMatch,
      maquinas: maqMatch,
      otros: otrosMatch,
      total: gymsMatch.length + maqMatch.length + otrosMatch.length,
    }
  }, [enBusqueda, qNorm, gimnasios, maquinas, cursos, recursos])

  const handleSelectCategory = (id) => {
    setActiveId(id)
    if (rightPaneRef.current) rightPaneRef.current.scrollTop = 0
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-900">
      {/* HEADER FIJO: logo Gym + buscador global + compartir */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <div className="h-16 md:h-20 max-w-7xl mx-auto px-3 md:px-6 flex items-center gap-2">
          <Link to="/gym" aria-label="Volver a Gym System" className="flex-shrink-0">
            <img src={logoGym} alt="INKognito Gym System" className="w-11 h-11 md:w-14 md:h-14 object-contain" />
          </Link>

          <div className="relative flex-1 min-w-0">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() } }}
              placeholder="Buscar gimnasios, máquinas, tutoriales, cursos..."
              className="w-full bg-zinc-100 border border-zinc-200 text-zinc-900 text-sm rounded-full pl-9 pr-4 py-2 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-900"
            />
          </div>

          <EcosystemAppLauncher current="gym" theme="light" />
          <button
            type="button"
            onClick={handleShare}
            aria-label="Compartir"
            className="flex-shrink-0 flex items-center justify-center w-9 h-9 text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
          >
            <Share2 size={18} />
          </button>
        </div>

        {shareMsg && (
          <div className="absolute left-0 right-0 top-full mt-2 flex justify-center pointer-events-none">
            <p className="bg-zinc-900 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg">{shareMsg}</p>
          </div>
        )}
      </div>

      {/* CONTENIDO PRINCIPAL */}
      {enBusqueda && resultadosBusqueda ? (
        <div className="flex-1 pt-20 md:pt-24 pb-8 md:pb-12 px-4 md:px-6 max-w-7xl mx-auto w-full space-y-8">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-zinc-600">
              Resultados ({resultadosBusqueda.total})
            </h2>
            <button
              type="button"
              onClick={() => setBusqueda('')}
              className="text-xs font-bold text-zinc-500 hover:text-zinc-900 cursor-pointer"
            >
              Limpiar búsqueda
            </button>
          </div>

          {resultadosBusqueda.total === 0 ? (
            <p className="text-zinc-500 text-sm">No encontramos resultados para “{busqueda}”.</p>
          ) : (
            <>
              {resultadosBusqueda.gyms.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-zinc-400 mb-3">Gimnasios</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {resultadosBusqueda.gyms.map((g) => (
                      <Link
                        key={g.id}
                        to={`/gym/club/${encodeURIComponent(g.slug)}`}
                        className="flex items-center gap-3 p-3 rounded-2xl border border-zinc-200 hover:border-zinc-900 transition-all"
                      >
                        <div className="w-14 h-14 rounded-xl bg-zinc-100 overflow-hidden flex-shrink-0 flex items-center justify-center">
                          {g.foto_portada
                            ? <img src={g.foto_portada} alt={g.nombre} className="w-full h-full object-cover" />
                            : <Dumbbell size={20} className="text-zinc-400" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-black text-zinc-900 truncate">{g.nombre}</p>
                          <p className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5">
                            <MapPin size={11} /> {g.ciudad}
                          </p>
                        </div>
                        <ChevronRight size={16} className="text-zinc-400" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {resultadosBusqueda.maquinas.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-zinc-400 mb-3">Máquinas bajo pedido</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                    {resultadosBusqueda.maquinas.map((item) => (
                      <GymMaquinaCard key={item.name} item={item} />
                    ))}
                  </div>
                </div>
              )}

              {resultadosBusqueda.otros.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-zinc-400 mb-3">Tutoriales y recursos</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {resultadosBusqueda.otros.map((item) => {
                      const inner = (
                        <div className="p-3 rounded-2xl border border-zinc-200 hover:border-zinc-900 transition-all h-full flex flex-col">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">{item.badge}</span>
                          <p className="text-xs font-bold text-zinc-900 mt-1 line-clamp-2">{item.name}</p>
                        </div>
                      )
                      return item.href ? (
                        <a key={item.id} href={item.href} target="_blank" rel="noopener noreferrer">{inner}</a>
                      ) : (
                        <Link key={item.id} to={item.to}>{inner}</Link>
                      )
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        /* LAYOUT 2 COLUMNAS ESTILO MERCADO LIBRE — scroll independiente por columna */
        <div className="mt-16 md:mt-20 h-[calc(100dvh-4rem)] md:h-[calc(100dvh-5rem)] flex items-start max-w-7xl mx-auto w-full overflow-hidden">
          {/* COLUMNA IZQUIERDA: CATEGORÍAS PRINCIPALES */}
          <aside
            aria-label="Categorías de Gym System"
            className="w-[104px] sm:w-[144px] md:w-[230px] max-h-full flex-shrink-0 bg-zinc-100/90 border-r border-zinc-200 overflow-y-auto pb-24 md:pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {GYM_CATEGORIES.map((cat) => {
              const Icon = cat.icon
              const isSelected = cat.id === activeId
              const catImgObj = fotoPorCategoria[cat.id] || null
              const catPhoto = catImgObj?.src || null
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`relative w-full text-left px-2 sm:px-3 md:px-3.5 py-2.5 md:py-3 flex flex-col md:flex-row items-center gap-1.5 md:gap-3 border-b border-zinc-200/70 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-white text-zinc-900 font-black'
                      : 'bg-transparent text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 font-semibold'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-zinc-900" />
                  )}
                  <span
                    className={`relative w-12 h-12 md:w-11 md:h-11 rounded-xl overflow-hidden flex items-center justify-center flex-shrink-0 border ${
                      isSelected ? 'border-zinc-900 bg-white shadow-xs' : 'border-zinc-200 bg-white'
                    }`}
                  >
                    {catPhoto ? (
                      <img
                        src={catPhoto}
                        alt={cat.name}
                        className={`w-full h-full ${catImgObj?.cutout ? 'object-contain p-1' : 'object-cover'}`}
                        loading="lazy"
                      />
                    ) : (
                      <Icon size={18} strokeWidth={1.8} className={isSelected ? 'text-zinc-900' : 'text-zinc-400'} />
                    )}
                  </span>
                  <span className="text-[10px] sm:text-[11px] md:text-xs leading-tight text-center md:text-left flex-1 min-w-0">
                    {cat.name}
                  </span>
                </button>
              )
            })}
          </aside>

          {/* PANEL DERECHO: CONTENIDO DE LA CATEGORÍA ACTIVA */}
          <main
            ref={rightPaneRef}
            className="flex-1 min-w-0 h-full bg-white overflow-y-auto px-3.5 sm:px-5 md:px-8 pt-4 md:pt-6 pb-24 md:pb-10"
          >
            {/* ENCABEZADO DE LA CATEGORÍA ACTIVA */}
            <div className="flex items-center justify-between gap-2 pb-3.5 mb-4 border-b border-zinc-100">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                  Categoría Gym System
                </p>
                <h1 className="mt-0.5 text-base sm:text-xl md:text-2xl font-black tracking-tight text-zinc-900 truncate">
                  {activeCategoryObj.name}
                </h1>
              </div>

              <Link
                to={activeCategoryObj.path}
                className="flex-shrink-0 inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-zinc-700 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200/70 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full transition-colors"
              >
                <span>{totalCategoria > 0 ? `Ver todos (${totalCategoria})` : 'Ver todo'}</span>
                <ChevronRight size={14} />
              </Link>
            </div>

            <p className="text-[11px] font-bold text-zinc-400 mb-3">
              Qué encuentras en {activeCategoryObj.name}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
              {itemsActivos.map((item) => {
                const ActiveIcon = activeCategoryObj.icon
                const cardContent = (
                  <>
                    <div className="relative aspect-square w-full bg-zinc-50 rounded-xl overflow-hidden flex items-center justify-center p-2 border border-zinc-100">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          className={`w-full h-full ${item.isCutout ? 'object-contain p-1' : 'object-cover rounded-lg'} transition-transform duration-300 group-hover:scale-105`}
                        />
                      ) : (
                        <ActiveIcon size={28} strokeWidth={1.5} className="text-zinc-600" />
                      )}
                      {item.badge && (
                        <span className="absolute top-1.5 right-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-zinc-900 text-white shadow-sm max-w-[85%] truncate">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-[11px] sm:text-xs font-bold leading-snug text-center px-0.5 line-clamp-2 text-zinc-900 group-hover:text-black flex items-center justify-center gap-1">
                      <span>{item.name}</span>
                      {item.href && <ExternalLink size={10} className="flex-shrink-0 text-zinc-400" />}
                    </p>
                  </>
                )

                if (item.href) {
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col items-center text-left p-2 rounded-2xl border border-zinc-300 bg-white hover:border-zinc-900 hover:shadow-md transition-all cursor-pointer"
                    >
                      {cardContent}
                    </a>
                  )
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.to)}
                    className="group flex flex-col items-center text-left p-2 rounded-2xl border border-zinc-300 bg-white hover:border-zinc-900 hover:shadow-md transition-all cursor-pointer"
                  >
                    {cardContent}
                  </button>
                )
              })}
            </div>
          </main>
        </div>
      )}

      <FooterGym />
      <GymMobileNav active="categorias" />
    </div>
  )
}
