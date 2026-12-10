import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Swiper, SwiperSlide } from 'swiper/react'
import { EffectCoverflow, Keyboard, A11y } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/effect-coverflow'
import { PenTool, Package, ShoppingBag, Dumbbell, Pill, ChevronLeft, ChevronRight, ArrowRight, RotateCw, RotateCcw, Sparkles } from 'lucide-react'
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
// Monograma "INK" del banner del módulo INK (mismo asset vertical 398×824
// que usa ArtistasColombiaPage.jsx en el hero del directorio). En el home
// reemplaza el ícono + la palabra "INK" dentro de la card del carrusel.
import inkMark from '../../assets/artistas-ink-mark.png'

export function meta() {
  const title = 'INKognito Ecosystem | Buscador INK, Supply, Store, Suple, Gym y Ruta del Golfo'
  const description =
    'Ecosistema digital en Colombia con sede en Chigorodó, Urabá: buscador nacional de tatuadores (INK), insumos profesionales para tatuaje (Supply), tiendas, hoteles y hospedaje (Store), suplementación deportiva (Suple), software para gimnasios y máquinas bajo pedido (Gym System) y red logística (Ruta del Golfo).'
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
const MODULES = [
  {
    id: 'ink',
    to: '/tattoo-artist-colombia',
    eyebrow: 'Directorio Nacional',
    name: 'Encuentra tu Tatuador',
    Icon: PenTool,
    color: '#dc2626',
    on: '#ffffff',
    tagline: 'Plataforma nacional de artistas tatuadores, portafolios verificados y agenda directa.',
    facts: [
      'Portafolios por estilo y técnica',
      'Contacto y agenda directa con el artista',
      'Registro oficial para tatuadores y estudios',
    ],
    back: {
      // Listo para recibir { type: 'image', src } o { type: 'video', src, poster }
      media: null,
      badge: 'INK · BUSCADOR DE TATUADORES',
      headline: 'Elige con certeza y agenda sin intermediarios',
      copy: 'Filtra artistas y estudios verificados por ciudad, técnica y estilo, o crea tu perfil profesional con citas en línea.',
      highlights: ['Buscador por estilo', 'Citas directas', 'Venta de diseños'],
      secondaryCta: { label: 'Soy tatuador · Registrarme', to: '/tattoo-artist-colombia/unete' },
    },
  },
  {
    id: 'supply',
    to: '/supply',
    eyebrow: 'Equipamiento B2B',
    name: 'Insumos para Tatuaje',
    Icon: Package,
    color: '#2563eb',
    on: '#ffffff',
    tagline: 'Distribución oficial de máquinas, tintas, cartuchos y mobiliario para estudios y artistas.',
    facts: [
      'Marcas originales y proveedores verificados',
      'Inventario con stock real y compra protegida',
      'Despacho inmediato a toda Colombia',
    ],
    back: {
      media: null,
      badge: 'DISTRIBUCIÓN OFICIAL',
      headline: 'Equipamiento real para estudios exigentes',
      copy: 'Accede a Tattoo Vision, WJX, Dynamic, Vice Colors, Warlock y Don Melo con respaldo y envío nacional.',
      highlights: ['Stock verificado', 'Compra protegida', 'Envío nacional'],
      secondaryCta: { label: 'Unirme como proveedor', to: '/supply/proveedores/unete' },
    },
  },
  {
    id: 'store',
    to: '/store',
    eyebrow: 'Comercio & Hospedaje',
    name: 'Tiendas, Oficios & Hoteles',
    Icon: ShoppingBag,
    color: '#C9A84C',
    on: '#000000',
    tagline: 'Marketplace de tiendas aliadas, moda, calzado y reservas de hoteles y hospedaje verificados con RNT en Urabá y Colombia.',
    facts: [
      'Hoteles y hospedajes con reserva online y tarifas claras',
      'Tiendas de moda, calzado, carpintería y herrería aliadas',
      'Pago seguro con Mercado Pago y entrega coordinada',
    ],
    back: {
      media: null,
      badge: 'STORE · TIENDAS & HOTELES',
      headline: 'Comercio local y hospedaje real en un mismo lugar',
      copy: 'Compra a tiendas verificadas con logística de Ruta del Golfo o reserva tu estadía en hoteles aliados con disponibilidad real.',
      highlights: ['Hoteles & Hospedaje', 'Moda & Calzado', 'Ruta del Golfo'],
      secondaryCta: { label: 'Explorar hoteles y hospedajes', to: '/store/hoteles' },
    },
  },
  {
    id: 'gym',
    to: '/gym',
    eyebrow: 'Software & Equipamiento',
    name: 'Gym System',
    Icon: Dumbbell,
    color: '#6b7280',
    on: '#ffffff',
    tagline: 'Software de gestión para gimnasios (acceso QR, antropometría y pagos online), directorio de gimnasios y máquinas bajo pedido.',
    facts: [
      'Gimnasios aliados con ingreso QR y portal de progreso físico',
      'Panel SaaS para dueños y entrenadores con caja y cobros online',
      'INKognito Gym Equipment: máquinas a pedido y planos PDF',
    ],
    back: {
      media: null,
      badge: 'GYM SYSTEM · SOFTWARE & TALLER',
      headline: 'Encuentra tu gym, administra el tuyo o equipa tu espacio',
      copy: 'Inscríbete online a gimnasios registrados, gestiona tu gimnasio sin papel con control QR y fotos de progreso, o pide máquinas fabricadas en taller.',
      highlights: ['Software para Gyms', 'Directorio', 'Máquinas a pedido'],
      secondaryCta: { label: 'Soy dueño · Planes para gimnasios', to: '/gym/para-gimnasios' },
    },
  },
  {
    id: 'suple',
    to: '/suplementos',
    eyebrow: 'Nutrición Deportiva',
    name: 'Suplementos & Nutrición',
    Icon: Pill,
    color: '#9E9E9E',
    on: '#000000',
    tagline: 'Nutrición deportiva y suplementación original de tiendas y gimnasios aliados con stock real y entrega rápida.',
    facts: [
      'Proteínas, creatina, pre-entrenos y vitaminas originales',
      'Tiendas y gimnasios conectados con stock verificado',
      'Compra en línea con Mercado Pago y despacho coordinado',
    ],
    back: {
      media: null,
      badge: 'NUTRICIÓN CERTIFICADA',
      headline: 'Combustible real para llevar tu cuerpo al límite',
      copy: 'Proteínas, creatinas, pre-entrenos y vitaminas originales de tiendas aliadas y gimnasios con despacho rápido.',
      highlights: ['Proteínas', 'Creatina', 'Pre-entreno'],
      secondaryCta: { label: 'Vender en Suple', to: '/suplementos/proveedores/unete' },
    },
  },
]

export default function InkognitoHome() {
  const [legalOpen, setLegalOpen] = useState(null)
  const [active, setActive] = useState(0)
  const [flippedKey, setFlippedKey] = useState(null)
  const [showBoot, setShowBoot] = useState(false)
  const swiperRef = useRef(null)
  const lightRefs = useRef([])
  const pointerStartRef = useRef(null)

  useEffect(() => {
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
    <section className="relative h-dvh bg-black text-white flex flex-col items-center px-6 overflow-hidden">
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

        /* Giro 3D (Flip Card) — cara frontal traslúcida y reverso sólido con soporte
           para imagen o video sin interferir con el gesto de deslizamiento de Swiper. */
        .ink-flip-scene { perspective: 1200px; }
        .ink-flip-inner {
          position: relative;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
          transition: transform 0.62s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .ink-flip-inner.is-flipped { transform: rotateY(180deg); }
        .ink-flip-face {
          position: absolute;
          inset: 0;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }
        .ink-flip-back { transform: rotateY(180deg); }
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

      {/* CONTENIDO — espacio equilibrado en móvil: ni muy abajo ni pegado al navbar */}
      <div className="relative z-10 flex flex-col items-center justify-start md:justify-center gap-3 sm:gap-4 w-full flex-1 min-h-0 pt-[88px] sm:pt-[96px] pb-2">

        {/* Encabezado limpio y proporcionado */}
        <div className="text-center shrink-0 pt-1 pb-0.5 sm:py-2">
          <p className="text-zinc-300 uppercase tracking-[0.25em] sm:tracking-[0.5em] text-xs sm:text-sm md:text-base font-semibold whitespace-nowrap px-2">
            Disciplina • Arte • Identidad
          </p>

          <p className="text-white/80 uppercase tracking-[0.35em] sm:tracking-[0.45em] text-[11px] sm:text-xs mt-1 font-medium">
            Select Module
          </p>
        </div>

        {/* CARRUSEL — bucle infinito bidireccional arrancando SIEMPRE en INK al centro,
            con Supply asomando a la derecha y Suplementación asomando a la izquierda */}
        <div className="relative w-screen flex-1 min-h-0 max-h-[450px] [@media(min-height:780px)]:max-h-[500px]">
          <Swiper
            modules={[EffectCoverflow, Keyboard, A11y]}
            effect="coverflow"
            loop
            initialSlide={0}
            loopAdditionalSlides={2}
            grabCursor
            centeredSlides
            slidesPerView="auto"
            slideToClickedSlide
            speed={550}
            keyboard={{ enabled: true }}
            a11y={{ prevSlideMessage: 'Módulo anterior', nextSlideMessage: 'Módulo siguiente' }}
            coverflowEffect={{ rotate: 14, stretch: 0, depth: 140, modifier: 1, scale: 0.86, slideShadows: false }}
            onSwiper={(s) => {
              swiperRef.current = s
              setActive(s.realIndex % MODULES.length)
            }}
            onSlideChange={(s) => {
              setActive(s.realIndex % MODULES.length)
              setFlippedKey(null)
            }}
            style={{ width: '100%', height: '100%', padding: '10px 0' }}
          >
            {[...MODULES, ...MODULES].map((m, idx) => {
              const i = idx % MODULES.length
              const slideKey = `${m.id}-${idx}`
              const isActive = i === active
              const isFlipped = isActive && flippedKey === slideKey
              const Icon = m.Icon
              const backMedia = m.back?.media

              const handleCardPointerDown = (e) => {
                pointerStartRef.current = { x: e.clientX, y: e.clientY }
              }

              const handleCardPointerUp = (e) => {
                if (!isActive || !pointerStartRef.current) return
                const dx = Math.abs(e.clientX - pointerStartRef.current.x)
                const dy = Math.abs(e.clientY - pointerStartRef.current.y)
                pointerStartRef.current = null
                // Solo girar si fue toque directo (no swipe) y fuera de enlaces/botones
                if (dx < 8 && dy < 8 && !e.target.closest('a, button')) {
                  setFlippedKey((prev) => (prev === slideKey ? null : slideKey))
                }
              }

              return (
                <SwiperSlide
                  key={slideKey}
                  aria-label={`${m.name}, ${i + 1} de ${MODULES.length}`}
                  style={{ width: 'min(74vw, 300px)', height: '100%' }}
                >
                  {/* Flotar solo la activa mientras está de frente */}
                  <div
                    className={`h-full ink-flip-scene ${isActive && !isFlipped ? 'ink-float' : ''}`}
                    onPointerDown={handleCardPointerDown}
                    onPointerUp={handleCardPointerUp}
                  >
                    <div className={`ink-flip-inner ${isFlipped ? 'is-flipped' : ''}`}>
                      {/* ── CARA FRONTAL ── */}
                      <article
                        className={`ink-flip-face overflow-hidden rounded-lg border p-5 flex flex-col justify-between backdrop-blur-md transition-[border-color,box-shadow] duration-500 ${isFlipped ? 'pointer-events-none' : 'pointer-events-auto'} ${isActive ? 'cursor-pointer' : ''}`}
                        style={{
                          background: `linear-gradient(160deg, ${m.color}33 0%, rgba(0,0,0,0.58) 62%)`,
                          borderColor: isActive ? m.color : 'rgba(255,255,255,0.14)',
                          boxShadow: isActive ? `0 18px 40px -18px ${m.color}` : 'none',
                        }}
                      >
                        {/* Ícono grande de fondo — póster del catálogo */}
                        <Icon
                          aria-hidden="true"
                          size={190}
                          strokeWidth={1}
                          className="absolute -right-5 -bottom-5 pointer-events-none"
                          style={{ opacity: 0.1, color: m.color }}
                        />

                        {/* Indicador sutil de giro (solo card activa) */}
                        {isActive && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setFlippedKey(slideKey)
                            }}
                            aria-label={`Ver más de ${m.name}`}
                            className="absolute top-3 right-3 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-black/35 text-white/75 backdrop-blur-sm transition-colors hover:bg-black/60 hover:text-white cursor-pointer"
                          >
                            <RotateCw size={13} aria-hidden="true" />
                          </button>
                        )}

                        <div className="relative pr-7">
                          {m.id === 'ink' ? (
                            <div className="flex items-center gap-3">
                              <img
                                src={inkMark}
                                alt={m.eyebrow}
                                className="block h-16 w-auto flex-shrink-0 pointer-events-none [@media(min-height:760px)]:h-20"
                              />
                              <h2 className="min-w-0 text-2xl font-bold leading-tight tracking-wide text-white">
                                {m.name}
                              </h2>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center gap-2">
                                <Icon size={16} aria-hidden="true" style={{ color: m.color }} />
                                <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70">
                                  {m.eyebrow}
                                </span>
                              </div>
                              <h2 className="mt-3 text-2xl font-bold leading-tight tracking-wide text-white">
                                {m.name}
                              </h2>
                            </>
                          )}
                        </div>

                        {/* Información extra: solo visible y enfocable en la card activa */}
                        <div
                          className="relative transition-all duration-500"
                          style={{ opacity: isActive ? 1 : 0, transform: isActive ? 'none' : 'translateY(8px)' }}
                          aria-hidden={!isActive}
                        >
                          <p className="text-sm leading-relaxed text-white/80 [@media(max-height:700px)]:hidden">
                            {m.tagline}
                          </p>
                          <ul className="mt-3 flex flex-col gap-1.5">
                            {m.facts.map((f) => (
                              <li key={f} className="flex items-start gap-2 text-[13px] text-white/90">
                                <span
                                  aria-hidden="true"
                                  className="mt-[7px] h-1 w-1 flex-shrink-0 rounded-full"
                                  style={{ backgroundColor: m.color }}
                                />
                                {f}
                              </li>
                            ))}
                          </ul>
                          <Link
                            to={m.to}
                            onClick={(e) => e.stopPropagation()}
                            tabIndex={isActive && !isFlipped ? 0 : -1}
                            className="mt-4 flex w-full items-center justify-center gap-2 rounded py-3 text-center font-medium uppercase tracking-wide transition-opacity duration-300 hover:opacity-90"
                            style={{ backgroundColor: m.color, color: m.on }}
                          >
                            Entrar <ArrowRight size={16} aria-hidden="true" />
                          </Link>
                        </div>
                      </article>

                      {/* ── CARA TRASERA (SÓLIDA · PREPARADA PARA IMAGEN O VIDEO) ── */}
                      <article
                        aria-hidden={!isFlipped}
                        className={`ink-flip-face ink-flip-back overflow-hidden rounded-lg border flex flex-col justify-between bg-[#0d0e12] ${isFlipped ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'}`}
                        style={{
                          borderColor: m.color,
                          boxShadow: isFlipped ? `0 20px 44px -18px ${m.color}` : 'none',
                        }}
                      >
                        {/* BANNER EDITORIAL SUPERIOR — acepta imagen, video o escena sólida base */}
                        <div className="relative h-[38%] min-h-[126px] w-full overflow-hidden bg-[#14161d] shrink-0">
                          {backMedia?.type === 'video' ? (
                            <video
                              src={backMedia.src}
                              poster={backMedia.poster}
                              autoPlay
                              loop
                              muted
                              playsInline
                              className="h-full w-full object-cover"
                            />
                          ) : backMedia?.type === 'image' ? (
                            <img
                              src={backMedia.src}
                              alt={m.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div
                              className="relative h-full w-full flex items-center justify-center overflow-hidden"
                              style={{
                                background: `radial-gradient(circle at 82% 20%, ${m.color}40 0%, #14161d 68%)`,
                              }}
                            >
                              <Icon
                                aria-hidden="true"
                                size={112}
                                strokeWidth={1.1}
                                className="opacity-20"
                                style={{ color: m.color }}
                              />
                              <div className="absolute bottom-2.5 left-4 right-4 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-white/75">
                                <Sparkles size={11} style={{ color: m.color }} aria-hidden="true" />
                                <span>{m.back.badge}</span>
                              </div>
                            </div>
                          )}

                          {/* Degradado inferior para fundir el banner con el cuerpo sólido */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0d0e12] to-transparent"
                          />

                          {/* Badge sobre media cuando ya hay imagen/video */}
                          {backMedia && (
                            <span
                              className="absolute bottom-2.5 left-4 z-10 rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.2em] bg-black/75 text-white"
                              style={{ borderLeft: `2px solid ${m.color}` }}
                            >
                              {m.back.badge}
                            </span>
                          )}

                          {/* Botón volver al frente */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setFlippedKey(null)
                            }}
                            tabIndex={isFlipped ? 0 : -1}
                            aria-label="Volver al frente"
                            className="absolute top-3 right-3 z-20 flex h-7 items-center gap-1 rounded-full border border-white/20 bg-black/70 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-white/90 hover:bg-black cursor-pointer"
                          >
                            <RotateCcw size={11} aria-hidden="true" />
                            <span>Girar</span>
                          </button>
                        </div>

                        {/* CUERPO SÓLIDO CON INFORMACIÓN RELEVANTE + ACCIONES */}
                        <div className="flex flex-1 flex-col justify-between p-4 pt-3 bg-[#0d0e12]">
                          <div>
                            <h3 className="text-[15px] font-bold leading-snug text-white">
                              {m.back.headline}
                            </h3>
                            <p className="mt-1.5 text-[12px] leading-relaxed text-zinc-400">
                              {m.back.copy}
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {m.back.highlights.map((chip) => (
                                <span
                                  key={chip}
                                  className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-zinc-200"
                                >
                                  {chip}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="mt-3 flex flex-col gap-2">
                            <Link
                              to={m.to}
                              onClick={(e) => e.stopPropagation()}
                              tabIndex={isFlipped ? 0 : -1}
                              className="flex w-full items-center justify-center gap-2 rounded py-2.5 text-xs font-semibold uppercase tracking-wider transition-opacity hover:opacity-90"
                              style={{ backgroundColor: m.color, color: m.on }}
                            >
                              Entrar <ArrowRight size={14} aria-hidden="true" />
                            </Link>

                            {m.back.secondaryCta && (
                              <Link
                                to={m.back.secondaryCta.to}
                                onClick={(e) => e.stopPropagation()}
                                tabIndex={isFlipped ? 0 : -1}
                                className="flex w-full items-center justify-center rounded border border-white/15 bg-white/[0.03] py-2 text-[11px] font-medium tracking-wide text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/[0.08]"
                              >
                                {m.back.secondaryCta.label}
                              </Link>
                            )}
                          </div>
                        </div>
                      </article>
                    </div>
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