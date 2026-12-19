import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Swiper, SwiperSlide } from 'swiper/react'
import { EffectCoverflow, Keyboard, A11y } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/effect-coverflow'
import { PenTool, Package, ShoppingBag, Dumbbell, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react'
import EcosystemNavbar from './EcosystemNavbar'
import EcosystemBootIntro from './EcosystemBootIntro'
import LegalModal from '../legal/LegalModal'
import ecosystemBg from '../../assets/ecosystem/ecosystem-bg.jpg'
// Imagen nueva subida a Obsidian (2026-09-15, Jose: "esta imagen la usarás
// para el fondo del home del ecosistema... solo para móvil de momento") —
// retrato (encaja mejor en pantalla de celular que el hoyo negro panorámico
// de ecosystemBg); desktop se queda con el fondo de siempre hasta que Jose
// decida algo para esa vista.
import ecosystemBgMobile from '../../assets/ecosystem/ecosystem-bg-mobile.jpg'
// Máscara de las líneas del fondo móvil (2026-11-21, Jose: "que esas texturas
// parecidas a neuronas se iluminen también, del color de la card que esté al
// frente") — mismo dibujo que ecosystem-bg-mobile.jpg pero solo el trazo:
// blanco con transparencia donde hay línea y transparente en el resto (sin el
// blob turquesa ni la marca de agua). Se usa como mask-image de las capas de
// color de abajo, así el color solo se ve sobre las líneas.
import ecosystemLinesMobile from '../../assets/ecosystem/ecosystem-lines-mobile.png'
import cardInkImg from '../../assets/ecosystem/cards/card-ink.webp'
import cardSupplyImg from '../../assets/ecosystem/cards/card-supply.webp'
import cardStoreImg from '../../assets/ecosystem/cards/card-store.webp'
import cardGymImg from '../../assets/ecosystem/cards/card-gym.webp'

export function meta() {
  const title = 'INKognito Ecosystem | Tatuajes, Comercio y Fitness en Colombia'
  const description =
    'Ecosistema digital en Colombia con sede en Chigorodó, Urabá: buscador nacional de tatuadores (INK), insumos profesionales para tatuaje (Supply), tiendas, hoteles y hospedaje con RNT (Store), suplementación deportiva (Suple), software QR para gimnasios y máquinas bajo pedido (Gym System) y logística (Ruta del Golfo).'
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:site_name', content: 'INKognito Ecosystem' },
    { property: 'og:url', content: `${import.meta.env.VITE_SITE_URL}/` },
    { property: 'og:image', content: `${import.meta.env.VITE_SITE_URL}/og/ecosystem-og.png` },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/` },
  ]
}

// Tipografía propia para "INK" en el home (2026-11-21, Jose: "deja las
// letras como estaban antes, pero usando una tipografía diferente a la que
// tiene ognito"). Cinzel es una serif de inscripción romana —el aire de
// letra grabada/tatuaje— y contrasta con el sans itálico pesado de OGNITO.
// Se carga solo en esta ruta para no tocar el resto del ecosistema.
export function links() {
  return [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@700&display=swap',
    },
  ]
}

// Carrusel de módulos (2026-11-20) — reemplaza la lista vertical de 5
// botones. Mismas 5 rutas, mismo orden. `color` sale de los hover que ya
// tenía cada botón (rojo INK, azul Supply, dorado #C9A84C Store, gris Gym,
// gris claro Suple) y se usa para: borde de la card activa, botón "Entrar",
// punto de la paginación y tinte del fondo. `on` = color del texto sobre ese
// color (negro sobre dorado/gris claro, igual que el hover viejo de Store).
//
// TODO Jose: los textos de `tagline` y `facts` de INK/Supply/Store salen de
// lo que ya dice el sitio (menú, "Sobre INKognito", meta). Los de Gym y Suple
// son provisionales — cámbialos por lo que realmente ofrece cada módulo.
const ECOSYSTEM_SCHEMA_JSON = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'INKognito Ecosystem',
      url: 'https://inkognito-ecosystem.com/',
      logo: 'https://inkognito-ecosystem.com/og/ecosystem-og.png',
      description:
        'Ecosistema digital colombiano de tatuadores verificados (INK), insumos para tatuaje (Supply), tiendas locales y hoteles con RNT (Store), suplementación deportiva (Suple), software QR y máquinas para gimnasios (Gym System) y red logística (Ruta del Golfo).',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Chigorodó',
        addressRegion: 'Antioquia',
        addressCountry: 'CO',
      },
    },
    {
      '@type': 'WebSite',
      name: 'INKognito Ecosystem',
      url: 'https://inkognito-ecosystem.com/',
      inLanguage: 'es-CO',
    },
  ],
})

const MODULES = [
  {
    id: 'ink',
    to: '/tattoo-artist-colombia',
    name: 'Encuentra tu Tatuador',
    Icon: PenTool,
    color: '#dc2626',
    on: '#ffffff',
    banner: cardInkImg,
    badge: 'INK · BUSCADOR DE TATUADORES',
    headline: 'Elige con certeza y agenda sin intermediarios',
    copy: 'Filtra artistas y estudios verificados por ciudad, técnica y estilo, o crea tu perfil profesional con citas en línea.',
    highlights: ['Buscador por estilo', 'Citas directas', 'Venta de diseños'],
    ctaLabel: 'Explorar artistas',
    secondaryCta: { label: 'Soy tatuador · Registrarme', to: '/tattoo-artist-colombia/unete' },
  },
  {
    id: 'supply',
    to: '/supply',
    name: 'Insumos para Tatuaje',
    Icon: Package,
    color: '#2563eb',
    on: '#ffffff',
    banner: cardSupplyImg,
    badge: 'SUPPLY · DISTRIBUCIÓN OFICIAL',
    headline: 'Equipamiento real para estudios exigentes',
    copy: 'Accede a Tattoo Vision, WJX, Dynamic, Vice Colors, Warlock y Don Melo con respaldo y envío nacional.',
    highlights: ['Stock verificado', 'Compra protegida', 'Envío nacional'],
    ctaLabel: 'Ver insumos',
    secondaryCta: { label: 'Unirme como proveedor', to: '/supply/proveedores/unete' },
  },
  {
    id: 'store',
    to: '/store',
    name: 'Tiendas, Oficios & Hoteles',
    Icon: ShoppingBag,
    color: '#C9A84C',
    on: '#000000',
    banner: cardStoreImg,
    badge: 'STORE · TIENDAS & HOTELES',
    headline: 'Comercio local y hospedaje real en un mismo lugar',
    copy: 'Compra a tiendas verificadas con logística de Ruta del Golfo o reserva tu estadía en hoteles aliados con disponibilidad real.',
    highlights: ['Hoteles & Hospedaje', 'Moda & Calzado', 'Ruta del Golfo'],
    ctaLabel: 'Explorar tiendas',
    secondaryCta: { label: 'Explorar hoteles y hospedajes', to: '/store/hoteles' },
  },
  {
    id: 'gym',
    to: '/gym',
    name: 'Gym System',
    Icon: Dumbbell,
    color: '#6b7280',
    on: '#ffffff',
    banner: cardGymImg,
    badge: 'GYM · SUPLEMENTOS & EQUIPAMIENTO',
    headline: 'Entrena, suplementa y equipa tu espacio en un solo lugar',
    copy: 'Inscríbete a gimnasios con acceso QR, compra proteínas y creatinas originales en Suple, administra tu gym sin papel o pide máquinas fabricadas en taller.',
    highlights: ['Gimnasios & QR', 'Suplementos', 'Máquinas a pedido'],
    ctaLabel: 'Explorar gyms y equipos',
    secondaryCta: { label: 'Ir directo a Suplementos', to: '/suplementos' },
  },
]

export default function InkognitoHome() {
  const [legalOpen, setLegalOpen] = useState(null)
  const [active, setActive] = useState(0)
  const [showBoot, setShowBoot] = useState(false)
  const [mounted, setMounted] = useState(false)
  const swiperRef = useRef(null)
  const lightRefs = useRef([])

  useEffect(() => {
    setMounted(true)
    try {
      const params = new URLSearchParams(window.location.search)
      const force = params.get('boot') === '1'
      const seen = sessionStorage.getItem('ink_ecosystem_boot_seen_v1')
      if (force || !seen) {
        setShowBoot(true)
      }
    } catch {}
  }, [])

  // Corrientazo: cada vez que cambia el módulo la hoja de luz del módulo nuevo
  // cruza la pantalla (2000ms). Se cancela cualquier destello anterior antes
  // de lanzar el nuevo. El destello se reinicia siempre desde fuera de pantalla
  // (no importa si se cambia de módulo rápido), y usa transform para no repintar.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Cancela cualquier destello anterior antes de lanzar el nuevo.
    lightRefs.current.forEach((node) => {
      node?.getAnimations().forEach((anim) => anim.cancel())
    })
    const light = lightRefs.current[active]
    if (!light || reduced) return

    const up = active % 2 === 0
    light.animate(
      [
        { transform: `translateY(${up ? '130%' : '-130%'})` },
        { transform: `translateY(${up ? '-130%' : '130%'})` },
      ],
      { duration: 2000, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'both' },
    )
  }, [active])

  const goTo = (i) => swiperRef.current?.slideToLoop(i)

  return (
    <section className="relative h-dvh md:h-auto md:min-h-dvh bg-black text-white flex flex-col items-center px-6 overflow-hidden md:overflow-x-hidden md:overflow-y-auto">
      {/* Datos estructurados Schema.org (Organization + WebSite) para Google y buscadores de IA */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ECOSYSTEM_SCHEMA_JSON }} />
      {/* ── SECUENCIA DE ENCENDIDO ECOSYSTEM (BOOT TO NAVBAR ESTILO WILTECH) ── */}
      {showBoot && <EcosystemBootIntro onComplete={() => setShowBoot(false)} />}

      {/* meta() arriba ya cubre SSR — no se renderiza <Seo>/<Helmet> para
          evitar que las dos mecánicas escriban <head> a la vez (rompía la
          hidratación, ver nota en HomePage.jsx). */}

      {/* El CSS va como texto crudo (dangerouslySetInnerHTML) a propósito:
          React escapa las comillas de los nodos de texto en el SSR
          (" → &quot;), pero <style> es un elemento de texto crudo donde el
          navegador NO decodifica esas entidades. El comentario que dice
          la "corriente" llegaba al cliente como &quot;corriente&quot; y React
          abortaba la hidratación del home entero (errores #418/#425/#423 en
          producción). Con texto crudo, servidor y cliente coinciden. */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes inkFloat { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-7px) } }
        .ink-float { animation: inkFloat 4.2s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .ink-float { animation: none; } }

        /* Corrientazo del fondo móvil (2026-11-21). Tailwind no cubre las
           máscaras, por eso viven acá. La textura se usa SOLO como máscara:
           el fondo queda negro como antes y lo único que se enciende es la
           luz que la recorre (--corriente). */
        .ink-lines { mix-blend-mode: screen; }
        .ink-mod { position: absolute; inset: 0; }
        .ink-ln {
          position: absolute; inset: 0;
          -webkit-mask: var(--ink-lines) center / cover no-repeat;
          mask: var(--ink-lines) center / cover no-repeat;
        }
        /* Banda de luz ancha: blanca al centro y del color del módulo hacia
           los bordes. El color solo se ve a través de las líneas.
           La hoja de luz va DENTRO de la máscara y se mueve con transform
           (translateY), no con background-position: así el navegador solo
           desliza una capa ya dibujada en la GPU y no repinta la pantalla
           en cada cuadro. Ver .ink-core-light. */
        .ink-core { opacity: 0; }
        .ink-core-light {
          position: absolute; inset: 0;
          background: radial-gradient(ellipse 68% 32% at 50% 50%, #fff 0%, var(--m) 58%, transparent 80%);
          transform: translateY(130%);
        }
        /* Un solo corrientazo por módulo: entra al pararse en la card y no
           se repite. Los módulos pares (INK, Store, Suple) lo suben de abajo
           hacia arriba; los impares (Supply, Gym) lo bajan. El movimiento lo
           lanza el useEffect de la sección (Web Animations API). La hoja arranca y
           termina a 130% (totalmente fuera de pantalla), por eso no se queda
           a medio salir en los bordes. */
        .ink-mod.is-on .ink-core { opacity: 1; }
        .ink-mod.is-on .ink-core-light { will-change: transform; }

        /* Ancho de cada slide: compacto en móvil (intacto), más amplio en PC;
           altura 100% del carrusel para adaptarse a cualquier monitor sin generar scroll. */
        .ink-home-slide {
          width: min(76vw, 308px) !important;
          height: 100% !important;
        }
        @media (min-width: 768px) {
          .ink-home-slide {
            width: 360px !important;
            height: 420px !important;
          }
        }
      ` }} />

      {/* NAVBAR — mobileLight (2026-09-15, ver EcosystemNavbar.jsx) SOLO
          afecta la hamburguesa en móvil ahora (caja blanca + barras
          negras) — el logo se revirtió a blanco (Jose: "que el logo sea
          blanco y no negro"). */}
      <EcosystemNavbar mobileLight hideLogo={showBoot} />

      {/* FONDO — imagen distinta en móvil (ver import arriba), desktop se
          queda con el hoyo negro de siempre. opacity-80 de vuelta en móvil
          (2026-09-15, Jose: "revierte los cambios, deja la opacidad" —
          deshace el "quítale la opacidad" de un mensaje anterior).
          Lleva adentro el overlay oscuro, el tinte por módulo y las líneas
          iluminadas para que las líneas sigan pegadas a los trazos de la imagen. */}
      <div className="absolute inset-0">
        <img
          src={ecosystemBgMobile}
          alt=""
          className="md:hidden absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <img
          src={ecosystemBg}
          alt=""
          className="hidden md:block absolute inset-0 w-full h-full object-cover opacity-80"
        />

        {/* OVERLAY OSCURO — de vuelta en móvil también (2026-09-15, Jose:
            "revierte los cambios, deja la opacidad"). Con la opacidad
            restaurada, los colores originales (blancos) de "Disciplina · Arte
            · Identidad" y "Select Module" vuelven a leerse bien — por eso
            esos dos textos también vuelven a su color de siempre más abajo.
            2026-11-21: móvil baja de /45 a /35 (Jose, probando la vista
            previa del brillo de líneas: "oscurecer fondo lo dejé en 35");
            escritorio se queda en /60. */}
        <div className="absolute inset-0 bg-black/35 md:bg-black/60"></div>

        {/* CORRIENTAZO (2026-11-21) — SOLO móvil, que es donde el fondo es la
            imagen de líneas; el de escritorio es otra imagen y no tiene
            líneas. El fondo ya no se tiñe ni se ilumina con el color del
            módulo: queda negro como antes. La textura (ecosystemLinesMobile)
            se usa solo como máscara y lo único que se enciende es una banda
            de luz que la recorre de un borde al otro.
            Dirección: los módulos pares (INK, Store, Suple) la suben de
            abajo hacia arriba; los impares (Supply, Gym) la bajan. Pasa una
            sola vez al pararse en cada módulo, no en bucle.
            La luz es una hoja (.ink-core-light) dentro de la máscara y se
            mueve con transform: la GPU la desliza sin repintar el fondo. La
            animación se lanza desde el useEffect de la sección (ver lightRefs).
            mix-blend-mode: screen suma la luz a la imagen oscurecida en vez
            de taparla. */}
        <div
          aria-hidden="true"
          className="md:hidden absolute inset-0 pointer-events-none ink-lines"
          style={{ '--ink-lines': `url("${ecosystemLinesMobile}")` }}
        >
          {MODULES.map((m, i) => (
            <div
              key={m.id}
              className={`ink-mod ${i === active ? 'is-on' : ''}`}
              style={{ '--m': m.color }}
            >
              <div className="ink-ln ink-core">
                <div
                  ref={(node) => { if (node) lightRefs.current[i] = node }}
                  className="ink-core-light"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CONTENIDO — centrado y proporcionado en móvil; en PC el título sube al centro libre del navbar para que quepa todo sin scroll */}
      <div className="relative z-10 flex flex-col items-center justify-center md:justify-start gap-3 md:gap-2 w-full flex-1 min-h-0 pt-[76px] sm:pt-[84px] md:pt-4 pb-2 md:pb-1">

        {/* Encabezado limpio y proporcionado — H1 semántico con sr-only para SEO/accesibilidad sin ensuciar el diseño */}
        <div className="text-center shrink-0 pt-1 pb-0.5 md:py-0">
          <h1 className="sr-only">
            INKognito Ecosystem — Tatuajes, insumos, comercio local, hoteles y fitness en Colombia
          </h1>
          <p className="text-zinc-300 uppercase tracking-[0.25em] sm:tracking-[0.5em] text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap px-2">
            Disciplina • Arte • Identidad
          </p>

          <p className="text-white/80 uppercase tracking-[0.35em] sm:tracking-[0.45em] text-[11px] sm:text-xs mt-0.5 font-medium">
            Select Module
          </p>
        </div>

        {/* CARRUSEL — en SSR se renderizan solo los 4 módulos (0 duplicados para SEO/IA);
            al hidratar en cliente se duplican para el bucle infinito de Swiper. */}
        <div className="relative w-screen flex-1 min-h-0 max-h-[455px] [@media(min-height:780px)]:max-h-[470px] md:flex-none md:h-[436px] md:max-h-none">
          <Swiper
            key={mounted ? 'loop-ready' : 'ssr-single'}
            modules={[EffectCoverflow, Keyboard, A11y]}
            effect="coverflow"
            loop={mounted}
            initialSlide={0}
            loopAdditionalSlides={2}
            grabCursor
            centeredSlides
            slidesPerView="auto"
            slideToClickedSlide
            speed={550}
            keyboard={{ enabled: true }}
            a11y={{ prevSlideMessage: 'Módulo anterior', nextSlideMessage: 'Módulo siguiente' }}
            coverflowEffect={{ rotate: 12, stretch: 0, depth: 120, modifier: 1, scale: 0.88, slideShadows: false }}
            onSwiper={(s) => {
              swiperRef.current = s
              setActive(s.realIndex % MODULES.length)
            }}
            onSlideChange={(s) => {
              setActive(s.realIndex % MODULES.length)
            }}
            style={{ width: '100%', height: '100%', padding: '10px 0' }}
          >
            {(mounted ? [...MODULES, ...MODULES] : MODULES).map((m, idx) => {
              const i = idx % MODULES.length
              const isClone = idx >= MODULES.length
              const slideKey = `${m.id}-${idx}`
              const isActive = i === active
              const Icon = m.Icon

              return (
                <SwiperSlide
                  key={slideKey}
                  aria-label={`${m.name}, ${i + 1} de ${MODULES.length}`}
                  aria-hidden={isClone || undefined}
                  className="ink-home-slide"
                >
                  {/* Tarjeta editorial sólida — el giro 3D queda reservado para futuras promociones (videos/fotos) */}
                  <div className={`h-full ${isActive ? 'ink-float' : ''}`}>
                    <article
                      className="h-full overflow-hidden rounded-xl border flex flex-col justify-between bg-[#0d0e12] transition-[border-color,box-shadow] duration-500"
                      style={{
                        borderColor: isActive ? m.color : 'rgba(255,255,255,0.14)',
                        boxShadow: isActive ? `0 20px 44px -18px ${m.color}` : 'none',
                      }}
                    >
                      {/* BANNER EDITORIAL SUPERIOR */}
                      <div className="relative w-full h-[32%] min-h-[112px] md:h-[146px] md:min-h-[146px] overflow-hidden bg-[#14161d] shrink-0">
                        <img
                          src={m.banner}
                          alt={m.name}
                          className={`h-full w-full object-cover transition-transform duration-700 ${isActive ? 'scale-[1.03]' : 'scale-100 opacity-80'}`}
                        />

                        {/* Degradado inferior para fundir la foto con el cuerpo sólido */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0d0e12] via-[#0d0e12]/55 to-transparent"
                        />

                        {/* Badge del módulo sobre el banner */}
                        <div
                          className="absolute bottom-2.5 left-3.5 right-3.5 md:left-5 md:right-5 z-10 flex items-center gap-1.5"
                        >
                          <span
                            className="inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.18em] bg-black/75 text-white backdrop-blur-sm border border-white/10"
                            style={{ borderLeft: `2px solid ${m.color}` }}
                          >
                            <Icon size={11} style={{ color: m.color }} aria-hidden="true" />
                            <span>{m.badge}</span>
                          </span>
                        </div>
                      </div>

                      {/* CUERPO SÓLIDO CON INFORMACIÓN CLARA + ACCIONES */}
                      <div className="flex flex-1 min-h-0 flex-col justify-between gap-2 p-3.5 pt-2.5 md:px-5 md:py-3.5 bg-[#0d0e12]">
                        <div className="min-h-0">
                          {isClone ? (
                            <div className="text-[14px] md:text-[16.5px] font-bold leading-snug text-white">
                              {m.headline}
                            </div>
                          ) : (
                            <h2 className="text-[14px] md:text-[16.5px] font-bold leading-snug text-white">
                              {m.headline}
                            </h2>
                          )}
                          <p className="mt-1 md:mt-1.5 text-[11px] md:text-[12px] leading-snug md:leading-relaxed text-zinc-400">
                            {m.copy}
                          </p>
                          <div className="mt-2 md:mt-2.5 flex flex-wrap md:flex-nowrap items-center gap-1 md:gap-1.5">
                            {m.highlights.map((chip) => (
                              <span
                                key={chip}
                                className="whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[9.5px] md:text-[10px] font-semibold tracking-normal text-zinc-200"
                              >
                                {chip}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div
                          className="mt-1.5 md:mt-2 flex flex-col gap-1.5 shrink-0 transition-opacity duration-300"
                          style={{ opacity: isActive ? 1 : 0.45 }}
                        >
                          <Link
                            to={m.to}
                            onClick={(e) => e.stopPropagation()}
                            tabIndex={isActive ? 0 : -1}
                            className="flex w-full items-center justify-center gap-1.5 rounded-md px-3 py-2.5 text-[11px] sm:text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-opacity hover:opacity-90"
                            style={{ backgroundColor: m.color, color: m.on }}
                          >
                            {m.ctaLabel} <ArrowRight size={13} aria-hidden="true" className="shrink-0" />
                          </Link>

                          {m.secondaryCta && (
                            <Link
                              to={m.secondaryCta.to}
                              onClick={(e) => e.stopPropagation()}
                              tabIndex={isActive ? 0 : -1}
                              className="flex w-full items-center justify-center rounded-md border border-white/20 bg-white/[0.05] py-1.5 md:py-2 text-[11px] font-semibold tracking-wide text-zinc-100 transition-colors hover:border-white/35 hover:bg-white/[0.1]"
                            >
                              {m.secondaryCta.label}
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  </div>
                </SwiperSlide>
              )
            })}
          </Swiper>

          {/* Flechas — solo desktop; en móvil se desliza con el dedo (bucle infinito). */}
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label="Módulo anterior"
            className="hidden md:flex absolute left-6 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm cursor-pointer transition-opacity hover:bg-white/20"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            aria-label="Módulo siguiente"
            className="hidden md:flex absolute right-6 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm cursor-pointer transition-opacity hover:bg-white/20"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Paginación — un punto por módulo, el activo se alarga y toma el
            color del módulo. */}
        <div className="mt-1 flex items-center gap-2.5" role="group" aria-label="Elegir módulo">
          {MODULES.map((m, i) => (
            <button
              key={m.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Ir a ${m.name}`}
              aria-current={i === active}
              className="h-2 rounded-full border-none p-0 cursor-pointer transition-all duration-300"
              style={{ width: i === active ? 24 : 8, backgroundColor: i === active ? m.color : 'rgba(255,255,255,0.35)' }}
            />
          ))}
        </div>

      </div>

      {/* COPYRIGHT — mismo tamaño/estilo que los footers de los módulos
          (2026-09-16, Jose: "que sea consistente con los que ya están
          dentro de los módulos" — el texto acá era text-xs uppercase
          tracking-widest, mucho más grande/pesado que el
          text-[9.5px] sm:text-[12px] en frase normal que ya usan
          FooterSupply.jsx y el resto). */}
      {/* Texto blanco (2026-09-21, Jose: "el copyright en la home del
          ecosistema debería ser más claro, o blanco, para que se pueda
          entender") — era text-zinc-600, casi invisible sobre la imagen
          oscura del fondo. Con una sombra suave para que también se lea
          donde la imagen tiene zonas claras (el fondo de móvil). Los links
          de Términos/Privacidad ya no pueden usar "hover:text-white" como
          señal (ahora son blancos de base): subrayan al pasar el mouse. */}
      <div className="relative z-10 w-full text-center pb-2 sm:pb-3 shrink-0" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.75)' }}>
        <p className="text-white text-[9.5px] sm:text-[12px]">
          © 2026 INKognito Ecosystem. Todos los derechos reservados.
        </p>
        <div className="flex justify-center items-center gap-3 mt-1.5 text-[11px] sm:text-[12px]">
          {/* Botones, no Links (2026-09-15) — abren el modal en vez de
              navegar a /terminos //privacidad, ver comentario de estado
              arriba. */}
          <button type="button" onClick={() => setLegalOpen('terminos')} className="text-white/90 hover:text-white hover:underline underline-offset-2 transition-colors">
            Términos
          </button>
          <span className="text-white/35" aria-hidden="true">·</span>
          <button type="button" onClick={() => setLegalOpen('privacidad')} className="text-white/90 hover:text-white hover:underline underline-offset-2 transition-colors">
            Privacidad
          </button>
        </div>
      </div>

      <LegalModal type={legalOpen} variant="ecosystem" onClose={() => setLegalOpen(null)} />
    </section>
  )
}