import { useEffect, useLayoutEffect, useState } from 'react'
import { Meta, Links, Outlet, Scripts, isRouteErrorResponse, useLocation, useMatches, useNavigation, useNavigationType, useRouteError } from 'react-router'
import { HelmetProvider } from 'react-helmet-async'
import { WifiOff, Wifi, RefreshCw } from 'lucide-react'
import { SupplyCartProvider } from './contexts/SupplyCartContext'
import { StoreCartProvider } from './contexts/StoreCartContext'
import { GymCartProvider } from './contexts/GymCartContext'
import { SupleCartProvider } from './contexts/SupleCartContext'
import { InkFavoritosProvider } from './contexts/InkFavoritosContext'
import './index.css'

const ORGANIZATION_JSONLD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': 'https://inkognito-ecosystem.com/#website',
      url: 'https://inkognito-ecosystem.com/',
      name: 'INKognito Ecosystem',
      description:
        'Ecosistema digital modular en Colombia (sede en Chigorodó, Urabá): buscador nacional de tatuadores (INK), insumos profesionales para tatuaje (Supply), marketplace de tiendas y oficios aliados (Store), suplementación deportiva (Suple), entrenamiento y máquinas a pedido (Gym) y red logística (Ruta del Golfo).',
      publisher: { '@id': 'https://inkognito-ecosystem.com/#organization' },
      inLanguage: 'es-CO',
    },
    {
      '@type': 'Organization',
      '@id': 'https://inkognito-ecosystem.com/#organization',
      name: 'INKognito Ecosystem',
      alternateName: 'INKognito',
      url: 'https://inkognito-ecosystem.com/',
      logo: { '@type': 'ImageObject', url: 'https://inkognito-ecosystem.com/logo.png' },
      email: 'soporte@inkognito-ecosystem.com',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Chigorodó',
        addressRegion: 'Antioquia',
        addressCountry: 'CO',
      },
      contactPoint: {
        '@type': 'ContactPoint',
        email: 'soporte@inkognito-ecosystem.com',
        contactType: 'customer support',
        areaServed: 'CO',
        availableLanguage: 'Spanish',
      },
      subOrganization: {
        '@type': 'Organization',
        '@id': 'https://rutadelgolfo.inkognito-ecosystem.com/#organization',
        name: 'Ruta del Golfo — Red Logística INKognito',
        url: 'https://rutadelgolfo.inkognito-ecosystem.com/',
        description:
          'Red logística multitenant de mensajería, transportadoras locales y envíos en Urabá (Chigorodó, Apartadó, Carepa, Turbo, Mutatá) y Colombia, integrada al ecosistema INKognito.',
        areaServed: 'CO',
      },
    },
    {
      '@type': 'ItemList',
      name: 'Módulos de INKognito Ecosystem',
      itemListElement: [
        {
          '@type': 'SiteNavigationElement',
          position: 1,
          name: 'INK — Buscador Nacional de Tatuadores y Estudios en Colombia',
          description:
            'Buscador de artistas tatuadores y estudios verificados en Colombia por estilo y ciudad, con portafolios reales, reservas con anticipo y venta de diseños digitales.',
          url: 'https://inkognito-ecosystem.com/tattoo-artist-colombia',
        },
        {
          '@type': 'SiteNavigationElement',
          position: 2,
          name: 'INKognito Supply — Insumos Profesionales para Tatuaje',
          description:
            'Distribución B2B y marketplace de máquinas, tintas, cartuchos, mobiliario y marcas oficiales (Tattoo Vision, Don Melo, WJX, Dynamic, Vice Colors, Industrias Warlock) con despacho a toda Colombia.',
          url: 'https://inkognito-ecosystem.com/supply',
        },
        {
          '@type': 'SiteNavigationElement',
          position: 3,
          name: 'INKognito Store — Tiendas y Oficios Aliados',
          description:
            'Marketplace de tiendas locales, indumentaria urbana, calzado, carpintería, herrería y manufactura aliada con envíos coordinados.',
          url: 'https://inkognito-ecosystem.com/store',
        },
        {
          '@type': 'SiteNavigationElement',
          position: 4,
          name: 'INKognito Suple — Suplementación y Nutrición Deportiva',
          description:
            'Marketplace de proteínas, creatina, pre-entrenos y vitaminas de tiendas aliadas verificadas con envío nacional en Colombia.',
          url: 'https://inkognito-ecosystem.com/suplementos',
        },
        {
          '@type': 'SiteNavigationElement',
          position: 5,
          name: 'INKognito Gym — Máquinas a Pedido y Entrenamiento',
          description:
            'Máquinas de gimnasio fabricadas bajo pedido en acero estructural, tutoriales en video, cursos y recursos de entrenamiento.',
          url: 'https://inkognito-ecosystem.com/gym',
        },
        {
          '@type': 'SiteNavigationElement',
          position: 6,
          name: 'Ruta del Golfo — Red Logística y Transportadoras',
          description:
            'Plataforma logística de envíos locales y regionales en Urabá (Antioquia, Colombia) integrada a las tiendas de INKognito Ecosystem.',
          url: 'https://rutadelgolfo.inkognito-ecosystem.com/',
        },
      ],
    },
  ],
}

// Fallback para rutas que todavía no tienen su propio export `meta()` — cada
// ruta hoja puede reemplazarlo exportando su propio meta().
export function meta() {
  return [
    { title: 'INKognito Ecosystem | INK, Supply, Store, Suple, Gym y Ruta del Golfo' },
    {
      name: 'description',
      content:
        'Ecosistema digital en Colombia: buscador de tatuadores INK, insumos profesionales Supply, tiendas y oficios Store, suplementación Suple, Gym y red logística Ruta del Golfo.',
    },
  ]
}

export function Layout({ children }) {
  return (
    <html lang="es">
      <head>
        {/* Apaga la restauración nativa de scroll del navegador ANTES de que
            el navegador llegue a restaurarla — hacerlo en un useEffect de
            React (como se intentó primero, ver ScrollToHash) llega demasiado
            tarde: el navegador ya restauró el scroll durante la carga de la
            página, antes de que React hidrate y corra sus efectos. Por eso
            recargar (F5) /jhumaneztattoo estando en "Cuida tu tatuaje"
            seguía volviendo ahí en vez de al hero. */}
        <script dangerouslySetInnerHTML={{ __html: "if ('scrollRestoration' in history) history.scrollRestoration = 'manual';" }} />
        <meta charSet="UTF-8" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="google-site-verification" content="Hs3ziNnEk3QirSduF0Re7dFBF2se5XiT3bxeH_e0A50" />
        {/* Evita que Chrome/Edge ofrezcan traducir la página (2026-09-15,
            Jose: nombres de tienda como "INKognito Supply" o botones como
            "Registrar mi Supply" salían traducidos a "Suministro de
            INKognito" / "Registrador mi Suministro" — el navegador detecta
            la palabra en inglés "Supply" repetida en medio de texto en
            español y ofrece/activa su traductor automático, que mezcla mal
            nombres propios con verbos en imperativo). lang="es" arriba no
            alcanza a evitarlo por sí solo — esta meta apaga la sugerencia
            de traducción por completo. */}
        <meta name="google" content="notranslate" />
        {/* JSON-LD estático: los crawlers lo leen sin ejecutar JS */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSONLD) }} />
        <Meta />
        <Links />
      </head>
      <body>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src="https://www.facebook.com/tr?id=988223313973699&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        {children}
        {/* Sin <ScrollRestoration/> a propósito: peleaba con ScrollToHash de
            abajo (ambos actúan en cada cambio de ruta, incluido "atrás" del
            navegador) — a veces ganaba la posición restaurada de
            ScrollRestoration en vez del scroll-to-top/hash determinista que
            ScrollToHash ya maneja para todo el sitio. ScrollToHash es ahora
            la única fuente de verdad para el scroll en cada navegación. */}
        <Scripts />
      </body>
    </html>
  )
}

// Recuerda el scroll de cada entrada del historial (por location.key) para
// poder restaurarlo en navegación "atrás/adelante" — ver nota abajo sobre
// por qué no se usa el <ScrollRestoration/> nativo de react-router.
const scrollPositions = new Map()

// Antes vivía en main.jsx envolviendo <App/> — ahora tiene que estar DENTRO
// del árbol de rutas (necesita useLocation, que exige contexto de router), así
// que se mueve acá como hermano de <Outlet/> en vez de wrapper desde afuera.
function ScrollToHash() {
  const { pathname, hash, key, state } = useLocation()
  const navigationType = useNavigationType() // 'PUSH' | 'POP' | 'REPLACE'

  // Guarda continuamente el scroll de la página actual bajo su propia key,
  // para tenerlo disponible si el usuario vuelve a ella con "atrás".
  useEffect(() => {
    const onScroll = () => scrollPositions.set(key, window.scrollY)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [key])

  // La restauración nativa del navegador ya se apaga antes, con el script
  // inline en <head> (ver Layout arriba) — hacerlo acá con un efecto de
  // React llegaba demasiado tarde para el caso de recarga (F5). Por eso este
  // componente es la única fuente de verdad para el scroll — pero antes
  // forzaba scroll-to-top/hash en TODA navegación, incluida "atrás", lo que
  // mandaba al usuario al hero en vez de dejarlo donde estaba (reportado en
  // Supply, pero el bug es de todo el sitio). Ahora "atrás/adelante" (POP)
  // restaura la posición guardada arriba en vez de forzar nada.
  useLayoutEffect(() => {
    // `state.sinScroll` (2026-09-19) — señal opcional para reescrituras de
    // URL que NO son un cambio de página (ej. restaurar el ?token= del
    // dueño en Supply/Store): sin esto, ese `navigate(..., {replace:true})`
    // mandaba el scroll al tope y deshacía el deep link "Armar mi caja"
    // (?caja=1) apenas terminaba de recargar. Opt-in a propósito: otros
    // REPLACE (ej. cambiar de pestaña en el editar perfil del artista)
    // SÍ dependen de este scroll-to-top. Solo REPLACE — si el usuario
    // vuelve a esa entrada con "atrás" (POP) se restaura el scroll normal.
    if (navigationType === 'REPLACE' && state?.sinScroll) return
    if (navigationType === 'POP') {
      const saved = scrollPositions.get(key)
      if (saved != null) {
        window.scrollTo({ top: saved, behavior: 'instant' })
        return
      }
      // Sin posición guardada (ej. "atrás" hacia una entrada de antes de
      // cargar la página, como tras un F5) — cae al comportamiento normal.
    }
    if (hash) {
      setTimeout(() => {
        const el = document.querySelector(hash)
        // Si el hash no tiene un elemento real (ej. #antes/#despues de
        // CuidadosPage, que son solo señales internas de tab, no anclas)
        // se cae al tope en vez de dejar el scroll que traía la página
        // anterior — sin esto se veía el footer de la nueva página primero.
        if (el) el.scrollIntoView({ behavior: 'smooth' })
        else window.scrollTo({ top: 0, behavior: 'instant' })
      }, 100)
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [pathname, hash, key, navigationType])

  return null
}

// Feedback inmediato al hacer clic en un <Link> — sin esto, cualquier ruta
// con loader() que pega a la API del panel (Railway) se sentía "pegada": el
// clic sí se registraba, pero no había NINGUNA señal visual hasta que el
// fetch del loader terminaba, así que parecía que el botón no había hecho
// nada. useNavigation().state cambia a 'loading' de forma síncrona apenas
// arranca la transición, antes de que resuelva el loader.
function NavigationProgress() {
  const navigation = useNavigation()
  if (navigation.state === 'idle') return null
  return (
    <div className="fixed top-0 left-0 right-0 h-[3px] z-[9999] overflow-hidden bg-black/10">
      <div className="h-full w-1/3 bg-red-600 animate-nav-progress" />
    </div>
  )
}

// GA4 y Meta Pixel se cargan acá (efecto post-hidratación), NO como <script>
// en Layout/<head> — el snippet del Pixel se inserta a sí mismo un
// <script src=fbevents.js> nuevo vía document.createElement/insertBefore, y
// hacer eso DURANTE la hidratación de React corrompe el árbol de <head> que
// React está reconciliando (error #418/423, confirmado con Playwright tanto
// en dev como en el build de producción — suppressHydrationWarning en los
// scripts individuales NO alcanza, porque el nodo insertado desplaza la
// posición de todo lo que viene después). Cargarlos post-mount evita que
// exista siquiera esa ventana de conflicto.
function useAnalyticsScripts() {
  useEffect(() => {
    if (window.gtag) return // evita duplicar en re-renders / HMR

    // No cargar analítica de terceros en rutas con token o paneles privados
    // (evita filtrar ?token= o datos sensibles a GA4 / Meta Pixel).
    const path = window.location.pathname || ''
    const hasToken = new URLSearchParams(window.location.search).has('token')
    const esPrivada =
      hasToken ||
      path.includes('/mi-perfil') ||
      path.includes('/mi-panel') ||
      path.includes('/seguimiento') ||
      path.includes('/consentimiento/')
    if (esPrivada) return

    const gtagScript = document.createElement('script')
    gtagScript.async = true
    gtagScript.src = 'https://www.googletagmanager.com/gtag/js?id=G-G9KWZEY1GY'
    document.head.appendChild(gtagScript)

    window.dataLayer = window.dataLayer || []
    window.gtag = function gtag() { window.dataLayer.push(arguments) }
    window.gtag('js', new Date())
    window.gtag('config', 'G-G9KWZEY1GY', {
      page_location: `${window.location.origin}${window.location.pathname}`,
    })

    ;(function (f, b, e, v, n, t, s) {
      if (f.fbq) return
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments)
      }
      if (!f._fbq) f._fbq = n
      n.push = n
      n.loaded = true
      n.version = '2.0'
      n.queue = []
      t = b.createElement(e)
      t.async = true
      t.src = v
      s = b.getElementsByTagName(e)[0]
      s.parentNode.insertBefore(t, s)
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js')
    window.fbq('init', '988223313973699')
    window.fbq('track', 'PageView')
  }, [])
}

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

// Deriva el módulo de negocio del pathname — reglas fijas sobre el árbol
// real de rutas (ver routes.js), no heurística. Todo lo de tatuajes vive
// fuera de un prefijo único (/jhumaneztattoo, /tattoo-artist-colombia,
// /artista/:id, /portafolio, /cuidados, /agendaenlinea), así que se listan
// explícitamente; el resto de módulos ya vive bajo un solo prefijo.
function moduloDesdeRuta(pathname) {
  if (pathname === '/') return 'home'
  if (pathname.startsWith('/supply')) return 'supply'
  if (pathname.startsWith('/store')) return 'store'
  if (pathname.startsWith('/gym')) return 'gym'
  if (pathname.startsWith('/suplementos')) return 'suplementos'
  if (
    pathname.startsWith('/jhumaneztattoo') ||
    pathname.startsWith('/tattoo-artist-colombia') ||
    pathname.startsWith('/artista/') ||
    pathname === '/portafolio' || pathname === '/cuidados' || pathname === '/agendaenlinea'
  ) return 'tattoo'
  return 'otro'
}

// UUID persistente en localStorage — sin cookies, sin consentimiento. Solo
// distingue "visitas únicas" de "vistas totales" en el panel; no identifica
// a la persona. Si localStorage falla (modo privado), el tracking sigue
// funcionando, solo se pierde esa deduplicación para esa sesión.
function visitorIdPersistente() {
  try {
    const KEY = 'inkognito_visitor_id'
    let id = localStorage.getItem(KEY)
    if (!id) { id = crypto.randomUUID(); localStorage.setItem(KEY, id) }
    return id
  } catch { return null }
}

// Registra cada cambio de ruta contra el panel — analítica propia
// multitenant, admin-only en el panel (ver GET /api/stats/visitas).
// Client-only a propósito (después de hidratar): no ve tráfico sin JS ni
// bots — tradeoff aceptado, la meta es señal de interés humano real por
// tenant, no volumen crudo de SEO (GA4, ya cargado por useAnalyticsScripts
// arriba, sigue siendo la fuente para eso).
function PageVisitTracker() {
  const { pathname } = useLocation()
  const matches = useMatches()

  useEffect(() => {
    // .data del match más profundo (la página hoja actual) — el resto de
    // matches en la cadena (layouts) no llevan loader propio relevante acá.
    const data = matches[matches.length - 1]?.data
    const estudio = data?.estudio
    const artista = data?.artista

    // fuente solo se llena cuando la página coincide con una de las 3
    // páginas de perfil que sí generan ingreso — mismos 3 valores que usa
    // el UNION ALL de GET /api/stats/multitenant en el panel, para poder
    // cruzar visitas contra ventas por (fuente, tenant_id) sin adivinar.
    let fuente = null
    if (estudio && pathname.startsWith('/store/')) fuente = 'tienda'
    // 2026-09-12: ya no solo /supply/estudio/:id — con slugs (mismo
    // criterio que Store arriba, misma fila) la URL real es /supply/:slug;
    // `estudio` ya viene null en cualquier página que no sea el perfil
    // (categorías, etc.), así que basta con el prefijo del módulo.
    else if (estudio && pathname.startsWith('/supply/')) fuente = 'supply'
    else if (artista && pathname.startsWith('/artista/')) fuente = 'reservas'

    const payload = {
      path: pathname,
      modulo: moduloDesdeRuta(pathname),
      fuente,
      estudio_id: estudio?.id ?? null,
      estudio_tipo: estudio?.tipo ?? null,
      artista_id: artista?.id ?? null,
      visitor_id: visitorIdPersistente(),
    }

    fetch(`${PANEL_URL}/api/visitas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true, // que sobreviva si el usuario navega/cierra antes de resolver
    }).catch(() => {}) // fire-and-forget — un fallo de tracking nunca debe verse por el visitante
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]) // NO 'matches' en deps — es un array nuevo en cada render aunque el loader data no cambie; solo debe disparar en cambio real de ruta

  return null
}

// Aviso profesional global cuando el dispositivo pierde conexión a internet
// (datos móviles / Wi-Fi) y confirmación breve cuando la señal regresa.
function OfflineNotice() {
  const [offline, setOffline] = useState(false)
  const [reconnected, setReconnected] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (navigator.onLine === false) setOffline(true)

    let hideTimer
    const onOffline = () => {
      clearTimeout(hideTimer)
      setReconnected(false)
      setOffline(true)
    }
    const onOnline = () => {
      setOffline(false)
      setReconnected(true)
      hideTimer = setTimeout(() => setReconnected(false), 3200)
    }

    window.addEventListener('offline', onOffline)
    window.addEventListener('online', onOnline)
    return () => {
      clearTimeout(hideTimer)
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('online', onOnline)
    }
  }, [])

  if (!offline && !reconnected) return null

  if (reconnected) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed top-4 left-1/2 -translate-x-1/2 z-[9998] px-4 py-2.5 rounded-full bg-zinc-950/95 text-white border border-emerald-500/30 shadow-2xl backdrop-blur-md flex items-center gap-2 text-xs font-semibold tracking-wide"
      >
        <Wifi size={15} className="text-emerald-400 shrink-0" />
        <span>Conexión restablecida</span>
      </div>
    )
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-[9998] w-[calc(100%-2rem)] max-w-md rounded-2xl bg-zinc-950/95 text-white border border-white/10 shadow-2xl backdrop-blur-md px-4 py-3.5"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-red-500/15 border border-red-500/25 flex items-center justify-center shrink-0 mt-0.5">
          <WifiOff size={17} className="text-red-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-400">
            INKognito Ecosystem
          </p>
          <p className="text-sm font-black tracking-tight text-white leading-snug mt-0.5">
            Sin conexión a internet
          </p>
          <p className="text-xs text-zinc-300 leading-relaxed mt-1">
            Verifica tus datos móviles o red Wi-Fi. La plataforma se actualizará en cuanto vuelva tu señal.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.location.reload()}
          aria-label="Reintentar conexión"
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 text-[10px] font-black uppercase tracking-[0.14em] transition-colors cursor-pointer"
        >
          <RefreshCw size={12} />
          Reintentar
        </button>
      </div>
    </div>
  )
}

export default function Root() {
  useAnalyticsScripts()
  return (
    <HelmetProvider>
      <SupplyCartProvider>
        <StoreCartProvider>
          <GymCartProvider>
            <SupleCartProvider>
              <InkFavoritosProvider>
                <ScrollToHash />
                <NavigationProgress />
                <OfflineNotice />
                <PageVisitTracker />
                <Outlet />
              </InkFavoritosProvider>
            </SupleCartProvider>
          </GymCartProvider>
        </StoreCartProvider>
      </SupplyCartProvider>
    </HelmetProvider>
  )
}

// Pantalla de recuperación ante falta de conexión a internet, caídas
// momentáneas de señal móvil (4G) o chunks desactualizados tras un deploy.
export function ErrorBoundary() {
  const error = useRouteError()
  const isHttpError = isRouteErrorResponse(error)
  const msg = error instanceof Error ? error.message : String(error || '')
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  )
  const isNetworkOrChunkError =
    !isHttpError &&
    /failed to fetch|load failed|networkerror|dynamically imported module|loading chunk/i.test(msg)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const onOffline = () => setIsOffline(true)
    const onOnline = () => {
      setIsOffline(false)
      window.location.reload()
    }
    window.addEventListener('offline', onOffline)
    window.addEventListener('online', onOnline)

    if (isNetworkOrChunkError && navigator.onLine !== false) {
      try {
        const KEY = 'ink_auto_reload_ts'
        const last = Number(sessionStorage.getItem(KEY) || 0)
        // Reintento automático único (enfriamiento de 15s para nunca entrar en bucle)
        if (Date.now() - last > 15_000) {
          sessionStorage.setItem(KEY, String(Date.now()))
          window.location.reload()
        }
      } catch {}
    }

    return () => {
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('online', onOnline)
    }
  }, [isNetworkOrChunkError])

  const sinInternet = isOffline || isNetworkOrChunkError

  const titulo = isHttpError && error.status === 404
    ? 'Página no encontrada'
    : isOffline
      ? 'Sin conexión a internet'
      : isNetworkOrChunkError
        ? 'No pudimos conectar con el servidor'
        : 'Algo salió mal al cargar'

  const detalle = isHttpError && error.status === 404
    ? 'El enlace que abriste no existe o cambió de dirección.'
    : isOffline
      ? 'No detectamos acceso a internet en tu dispositivo. Verifica tus datos móviles o red Wi-Fi; apenas regrese la señal podrás continuar.'
      : isNetworkOrChunkError
        ? 'Tu señal móvil se interrumpió mientras cargaba esta sección. Verifica tu conexión a internet y toca Reintentar.'
        : 'Ocurrió un inconveniente temporal al abrir esta vista.'

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col items-center justify-center px-6 text-center">
      <div className="max-w-sm w-full border border-zinc-200 rounded-3xl p-7 shadow-sm bg-zinc-50/70">
        {sinInternet && (
          <div className="w-12 h-12 rounded-2xl bg-zinc-900 text-white flex items-center justify-center mx-auto mb-4 shadow-sm">
            <WifiOff size={22} />
          </div>
        )}
        <p className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-400 mb-2">
          INKognito Ecosystem
        </p>
        <h1 className="text-xl font-black uppercase tracking-tight text-zinc-900 mb-2">
          {titulo}
        </h1>
        <p className="text-sm text-zinc-600 leading-relaxed mb-6">
          {detalle}
        </p>
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-zinc-900 text-white text-xs font-bold uppercase tracking-[0.16em] hover:bg-black transition-colors cursor-pointer"
          >
            <RefreshCw size={14} />
            Reintentar conexión
          </button>
          <a
            href="/"
            className="w-full py-3 rounded-xl border border-zinc-300 bg-white text-zinc-800 text-xs font-bold uppercase tracking-[0.16em] hover:border-zinc-900 transition-colors"
          >
            Ir al inicio
          </a>
        </div>
      </div>
    </div>
  )
}
