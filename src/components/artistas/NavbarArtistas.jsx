import { Link } from 'react-router'
import { useEffect, useRef, useState } from 'react'
import EcosystemAppLauncher from '../common/EcosystemAppLauncher'
import { Menu, X, Search, Palette, Building2, UserPlus, UserCircle, FileText, Shield, Navigation, LoaderCircle, Store, Globe, GraduationCap, Flame, CalendarRange, Heart, Share2, Award } from 'lucide-react'
// Recorte del logo genérico (assets/ecosystem/logo.png) sin el margen
// transparente que trae de fábrica — ese margen hacía que se viera más
// chico que los logos por módulo (supply.webp, etc.) aunque la caja
// midiera lo mismo (2026-08-03, reportado por Jose).
import inkognitoLogo from '../../assets/artistas-logo-mark.png'
import AnimatedCityWordmark from './AnimatedCityWordmark'
import LogoLupaIntro from './LogoLupaIntro'
import LegalModal from '../legal/LegalModal'
import InkMobileNav from './InkMobileNav'

// Navbar propio del módulo (2026-08-03) — antes usaba el EcosystemNavbar
// genérico (pensado para landings sueltas de producto), pero al pasar a
// paleta blanco/rojo/gris y llevar el texto del módulo acá (antes vivía
// como eyebrow en el hero, quedaba muy lejos del navbar), necesitaba su
// propio navbar — mismo patrón que NavbarSuple.jsx/NavbarStore.jsx (logo +
// nombre del módulo + menú hamburguesa con InkognitoModuleMenu).
//
// "Urabá" → "Colombia" (2026-08-04, expansión nacional aprobada por Jose
// — ver informe de viabilidad): el registro ya no restringe la ciudad de
// origen del artista, así que el navbar tampoco debía seguir anclado a
// Urabá. `ciudadDetectada` (opcional, viene del loader de cada página vía
// geolocalización por IP de Vercel) hace que "Colombia" se encoja y el
// nombre de la ciudad detectada aparezca en su lugar — mismo mecanismo que
// ya usa AnimatedWordmark.jsx para "INKOGNITO" → nombre del módulo, pero
// en su propio componente (AnimatedCityWordmark) porque acá la palabra que
// desaparece es dinámica según si hubo detección o no.
//
// Navbar oscuro → blanco → gris medio (2026-08-05, pedido de Jose): el
// azul de la hamburguesa tricolor casi no se veía sobre el fondo gris muy
// oscuro original (gray-800). Se probó blanco puro, pero Jose pidió un
// punto intermedio: gris más oscuro que el hero (que a su vez se oscureció
// un poco, ver ArtistasColombiaPage.jsx), para que el navbar mantenga algo de
// peso visual sin volver a esconder el azul. Con el navbar de nuevo en un
// tono medio/oscuro, logo/textos vuelven a la versión clara (como en el
// diseño original), no la oscura que se usó durante la versión blanca.
// titulo (2026-08-06) — override opcional del wordmark central, solo para
// pantallas de tarea puntual (ej. "Editar mi perfil") donde repetir el
// nombre de marca no orienta tanto como decir en qué pantalla está el
// artista. Sigue enlazando a /tattoo-artist-colombia igual que siempre.
//
// Jerarquía visual + íconos en el menú (2026-09-15, Jose: "agrégale a este
// botón jerarquía visual y sus íconos, como ya hicimos con el home del
// ecosystem y con Supply") — mismo patrón de EcosystemNavbar.jsx (eyebrow +
// divisores agrupando por tema) y de SupplyMobileNav.jsx (ícono antes de
// cada nombre). Helpers locales, no compartidos — el menú de este módulo
// es chico y ya tenía su propia paleta blanco/gris.
// Frase, no mayúscula (2026-09-15, Jose: "el contenido del botón hamburguesa
// de INK está en mayúscula, déjalo con la consistencia que ya traemos") —
// mismo criterio que EcosystemNavbar.jsx: el texto real ya se escribe en
// frase donde se usa cada componente, sin forzar por CSS.
function MenuSectionLabel({ children }) {
  return (
    <p className="px-6 pt-5 pb-1 text-[10px] font-black uppercase tracking-[0.1em] text-gray-400">
      {children}
    </p>
  )
}

function MenuDivider() {
  return <div className="border-t border-gray-100" />
}

// Modo botón cuando no hay `to` (2026-09-15) — usado por Términos/Privacidad
// para abrir el modal legal en vez de navegar (ver LegalModal.jsx).
// text-[15px] (2026-09-16, Jose: "los items del menú hamburguesa de INK
// están muy pequeños, ponlos como los de Supply/Store" — corregido a
// text-sm→text-[15px], MISMA minúscula que Supply/Store usan en sus
// propios items (SupplyMobileNav.jsx/StoreMobileNav.jsx: solo los
// section labels van en mayúscula, no cada item — la mayúscula se había
// aplicado por error también acá en un primer intento).
function MenuLink({ to, icon: Icon, onClick, children }) {
  const className = "flex items-center gap-3 px-6 py-4 text-[15px] font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-all duration-300"
  const content = (
    <>
      {Icon && <Icon size={16} className="flex-shrink-0 text-gray-400" />}
      {children}
    </>
  )
  if (!to) {
    return <button type="button" onClick={onClick} className={`w-full text-left border-none bg-transparent cursor-pointer ${className}`}>{content}</button>
  }
  return (
    <Link to={to} onClick={onClick} className={className}>
      {content}
    </Link>
  )
}

// searchValue/onSearchChange/searchPlaceholder (2026-09-15, Jose: "el
// buscador lo vamos a situar arriba en el navbar, como ya lo hace Supply")
// — mismo criterio opcional que NavbarCategory.jsx: la presencia de
// onSearchChange activa el modo buscador (reemplaza el wordmark central),
// default null para no afectar los demás navbars que usan este componente
// (Editar perfil, Registro de estudio, etc. siguen mostrando su `titulo`).
// categoria/onCategoriaChange (mismo pedido) — activan el listón gris de
// categorías (Artistas/Estudios) pegado debajo del navbar, mismo criterio
// opcional. Solo ArtistasColombiaPage.jsx pasa estos props hoy.
// ubicando/onUbicacion/cercaDeTiActivo/tooltipUbicacion/onCerrarTooltipUbicacion
// (2026-09-15, Jose: "agrega el botón cerca de ti, al lado de los dos de
// arriba que dicen artistas, estudios") — "Cerca de ti" vivía solo en el
// hero de ArtistasColombiaPage.jsx; ahora se suma como tercer botón del
// listón, mismo criterio opcional que el resto (onUbicacion ausente = no
// se renderiza). El estado (ubicando, tooltip, etc.) sigue viviendo en la
// page — acá solo se refleja, igual que categoria/onCategoriaChange.
export default function NavbarArtistas({ ciudadDetectada = null, titulo = null, searchValue = null, onSearchChange = null, searchPlaceholder = 'Buscar', categoria = null, onCategoriaChange = null, ubicando = false, onUbicacion = null, cercaDeTiActivo = false, tooltipUbicacion = false, onCerrarTooltipUbicacion = null, mostrarMarcas = false, marcasActivo = false, hideBottomNav = false }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const close = () => setMenuOpen(false)
  // legalOpen (2026-09-15, Jose: "el modal abre directo donde estoy...
  // blanco... ocupa toda la pantalla" — mismo patrón que EcosystemNavbar.jsx).
  const [legalOpen, setLegalOpen] = useState(null)
  const [shareToast, setShareToast] = useState(null)
  const ubicacionBtnRef = useRef(null)
  const [tooltipPos, setTooltipPos] = useState(null)

  useEffect(() => {
    if (!tooltipUbicacion) {
      setTooltipPos(null)
      return
    }
    const calcular = () => {
      const el = ubicacionBtnRef.current
      if (!el || typeof window === 'undefined') return
      const rect = el.getBoundingClientRect()
      const vw = window.innerWidth
      const boxW = Math.min(256, vw - 32)
      const btnCenter = rect.left + rect.width / 2
      const boxLeft = Math.max(16, Math.min(vw - boxW - 16, btnCenter - boxW / 2))
      const arrowLeft = Math.max(16, Math.min(boxW - 24, btnCenter - boxLeft - 6))
      setTooltipPos({ boxLeft, arrowLeft })
    }
    calcular()
    window.addEventListener('resize', calcular)
    return () => window.removeEventListener('resize', calcular)
  }, [tooltipUbicacion])

  const handleCompartir = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : 'https://inkognito-ecosystem.com/tattoo-artist-colombia'
    const title = typeof document !== 'undefined' ? document.title : 'Tattoo Artist Colombia — INK'
    if (typeof navigator !== 'undefined' && navigator.share) {
      try { await navigator.share({ title, url }) } catch {}
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareToast('Link copiado')
      setTimeout(() => setShareToast(null), 2000)
    } catch {}
  }

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-gray-600 border-b border-gray-700">
      <div className="relative max-w-6xl mx-auto px-4 md:px-6">
        <div className="h-16 md:h-20 flex items-center gap-3 justify-between">

          {/* Logo pegado a la izquierda, tal cual estaba — lo que se centra
              es solo el texto, no el logo (Jose, 2026-08-03: "era centrar
              el texto no mover el logo"). El texto se centra en TODO el
              navbar (absolute + left-1/2), no en el espacio libre entre
              logo y hamburguesa, para que quede alineado con el centro
              real de la barra sin importar el ancho de cada lado. Este
              centrado absoluto solo aplica al modo wordmark — en modo
              buscador (ver abajo) el input vive en el flujo flex normal,
              entre el logo y la hamburguesa. */}
          <Link to="/tattoo-artist-colombia" className="flex items-center flex-shrink-0">
            {/* Medido contra el navbar de Supply con Playwright+sharp: su
                logo ocupa ~57% de su caja de w-12/w-14 (el archivo trae aire
                de fábrica) — acá el archivo ya viene recortado, así que el
                <img> se achica al 57% dentro de la misma caja para igualar
                el tamaño real en pantalla, no solo el de la caja
                (2026-08-03). Blanco de nuevo (2026-08-05) — vuelve el
                navbar a un fondo medio/oscuro, así que el logo vuelve a
                necesitar invert(1) para leerse claro sobre él. */}
            <div className="relative w-12 h-12 md:w-14 md:h-14 flex items-center justify-center flex-shrink-0">
              <img src={inkognitoLogo} alt="INKognito" className="w-7 h-7 md:w-8 md:h-8 object-contain" style={{ filter: 'brightness(0) invert(1)' }} />
              <LogoLupaIntro />
            </div>
          </Link>

          {onSearchChange ? (
            <div className="relative flex-1 max-w-md">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={searchValue || ''}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                autoComplete="off"
                className="w-full bg-gray-700 border border-gray-500/50 rounded-full pl-10 pr-9 py-2 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:border-gray-300 transition-colors"
              />
              {searchValue && (
                <button
                  onClick={() => onSearchChange('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ) : (
            <Link
              to="/tattoo-artist-colombia"
              className="absolute left-1/2 -translate-x-1/2 text-base md:text-xl font-black leading-tight whitespace-nowrap"
            >
              {titulo ? (
                <span className="text-gray-100">{titulo}</span>
              ) : (
                <>
                  <span className="text-gray-100">Tattoo Artist</span>{' '}
                  <span className="text-gray-300">Colombia</span>
                </>
              )}
            </Link>
          )}

          {/* En móvil el menú hamburguesa vive ahora en el navbar inferior
              (InkMobileNav), así que en la esquina superior derecha queda el
              botón de Compartir esta página. En desktop (donde no hay barra
              inferior) se muestran Compartir + Menú hamburguesa. */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
            <EcosystemAppLauncher current="ink" theme="dark" />
            <button
              type="button"
              onClick={handleCompartir}
              aria-label="Compartir esta página"
              className="flex items-center justify-center w-8 h-8 rounded-full text-gray-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Share2 size={18} />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(o => !o)}
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="hidden md:flex flex-shrink-0 items-center justify-center w-[22px] h-[22px] cursor-pointer"
            >
              <span
                className="inline-flex transition-transform duration-300 ease-in-out"
                style={{ transform: menuOpen ? 'rotate(-90deg)' : 'rotate(0deg)' }}
              >
                <Menu size={22} className="text-gray-300 hover:text-white transition-colors" />
              </span>
            </button>
          </div>
        </div>
      </div>

      {shareToast && (
        <div className="fixed top-20 inset-x-0 z-[70] flex justify-center px-4 pointer-events-none">
          <p className="bg-gray-900 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg">{shareToast}</p>
        </div>
      )}

      {/* LISTÓN GLASSMORPHISM — pegado debajo del navbar (2026-09-16, Jose:
          "dame las clases... para hacer que este listón sea suave y claro
          [gris cálido o glassmorphism], manteniendo un alto nivel de
          elegancia y contraste legible... que la transición visual entre
          la cabecera y el cuerpo claro se sienta fluida y artística" —
          revierte el zinc-900 casi negro de la iteración anterior). Recetas:
          fondo `bg-stone-100/70` (gris CÁLIDO — Tailwind stone, no zinc/slate
          que son fríos — al 70% de opacidad) + `backdrop-blur-md` (vidrio
          esmerilado real: intensifica o suaviza lo que sea que haya scrolleado
          detrás de este listón `fixed`) + `border-b border-stone-200/60`
          (borde también translúcido, no una línea dura) + `shadow-[...]`
          sutil hacia abajo en vez de un borde marcado — juntos hacen que el
          listón se sienta como una capa de vidrio flotando entre el navbar
          oscuro de arriba y el cuerpo claro de abajo, no un bloque de color
          sólido cortando la transición. Texto: stone-500/800 en vez de
          zinc-400/white — mismo criterio "cálido, no frío" que el fondo. */}
      {onCategoriaChange && (
        <div className="fixed top-16 md:top-20 left-0 w-full z-40 bg-stone-100/70 backdrop-blur-md border-b border-stone-200/60 shadow-[0_4px_20px_-8px_rgba(0,0,0,0.15)]">
          {/* overflow-x-auto — con el botón de Supply son 4 items; en
              celulares angostos no entran todos en una fila sin scroll.
              justify-start, NO justify-center (bug real ya corregido antes:
              "el ícono de artistas quedó cortado a la izquierda") —
              justify-center en un contenedor con overflow reparte el
              desborde a AMBOS lados y el de la izquierda queda
              inalcanzable. */}
          <div className="max-w-6xl mx-auto px-4 md:px-6 h-11 flex items-center justify-start md:justify-center gap-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {[
              { key: 'artistas', label: 'Artistas', icon: Palette },
              { key: 'estudios', label: 'Estudios', icon: Building2 },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => onCategoriaChange(key)}
                className={`flex-shrink-0 flex items-center gap-1.5 pb-1.5 border-b-2 text-[12.5px] font-semibold transition-colors ${
                  categoria === key ? 'border-stone-800 text-stone-900' : 'border-transparent text-stone-500 hover:text-stone-700'
                }`}
              >
                <Icon size={13} />
                {label}
              </button>
            ))}
            {onUbicacion && (
              <div className="relative flex-shrink-0">
                <button
                  ref={ubicacionBtnRef}
                  onClick={onUbicacion}
                  disabled={ubicando}
                  className={`flex items-center gap-1.5 pb-1.5 border-b-2 text-[12.5px] font-semibold transition-colors disabled:opacity-60 ${
                    cercaDeTiActivo ? 'border-stone-800 text-stone-900' : 'border-transparent text-stone-500 hover:text-stone-700'
                  }`}
                >
                  {ubicando ? <LoaderCircle size={13} className="animate-spin" /> : <Navigation size={13} />}
                  {/* "Cerca de ti" → "Cerca de mí" (2026-09-15, pedido
                      explícito de Jose) */}
                  {ubicando ? 'Ubicando...' : 'Cerca de mí'}
                </button>
              </div>
            )}
            {/* Botón nuevo (2026-09-15, Jose: "vas a agregar allí otro
                botón que se llamará Supply y será la url que lleva a la
                page principal del módulo Supply") — Link directo, no un
                toggle de categoría como los dos primeros: navega fuera de
                esta página, no cambia ningún estado local. */}
            <Link
              to="/supply"
              className="flex-shrink-0 flex items-center gap-1.5 pb-1.5 border-b-2 border-transparent text-[12.5px] font-semibold text-stone-500 hover:text-stone-700 transition-colors"
            >
              <Store size={13} />
              Supply
            </Link>
            {mostrarMarcas && (
              <Link
                to="/tattoo-artist-colombia/marcas"
                className={`flex-shrink-0 flex items-center gap-1.5 pb-1.5 border-b-2 text-[12.5px] font-semibold transition-colors ${
                  marcasActivo ? 'border-stone-800 text-stone-900' : 'border-transparent text-stone-500 hover:text-stone-700'
                }`}
              >
                <Award size={13} />
                Marcas
              </Link>
            )}
          </div>
          {/* Tooltip de onboarding "Cerca de mí" montado FUERA del contenedor
              overflow-x-auto para que CSS no lo recorte verticalmente; calcula
              su posición exacta desde el centro real del botón "Cerca de mí". */}
          {tooltipUbicacion && (
            <div
              className="absolute z-50 top-full mt-2 w-64 max-w-[calc(100vw-2rem)] bg-gray-900 text-white rounded-xl p-4 shadow-xl text-left"
              style={tooltipPos ? { left: `${tooltipPos.boxLeft}px` } : { right: '1rem' }}
            >
              <span
                className="absolute -top-1.5 w-3 h-3 bg-gray-900 rotate-45"
                style={tooltipPos ? { left: `${tooltipPos.arrowLeft}px` } : { right: '2.5rem' }}
              />
              <p className="text-xs leading-relaxed text-gray-200">
                Con tu permiso de ubicación te mostramos artistas y estudios reales cerca de ti, ordenados por distancia — no una lista genérica.
              </p>
              <button
                onClick={onCerrarTooltipUbicacion}
                className="mt-2.5 text-[10px] font-black uppercase tracking-widest text-white hover:opacity-80 transition-opacity cursor-pointer"
              >
                Entendido
              </button>
            </div>
          )}
        </div>
      )}

      {/* Estructura del menú (2026-08-06, Jose: "analiza su botón
          hamburguesa... quiero que sea así mismo pero con nuestra
          información") — Tattoodo separa su menú en "buscar/explorar" vs.
          "para artistas" (gestión de cuenta), y cierra con legal. Antes
          acá solo había "Inicio" + otros módulos + "Ecosistema", sin
          ningún link para que un artista se registre o edite su perfil
          desde el menú — había que conocer la URL de memoria.
          v2 (Jose: "que al dar clic ocupe toda la pantalla, no un
          pedacito") — pasa de un dropdown chico en la esquina a un
          overlay a pantalla completa (fixed inset-0, debajo del navbar),
          mismo patrón de menú full-screen que usa Tattoodo en móvil. */}
      {/* Drawer SIEMPRE montado (2026-11-21, Jose: "el módulo ink... la
          transición no es de derecha a izquierda como las demás, sino que
          aparece y desaparece") — antes era `{menuOpen && (...)}`, así que
          React lo insertaba/quitaba del DOM sin animación. Ahora se queda
          montado y se desliza con translate-x, igual que SupplyMobileNav /
          StoreMobileNav / GymMobileNav / SupleMobileNav y que el drawer del
          EcosystemNavbar: abierto `translate-x-0`, cerrado
          `translate-x-full pointer-events-none` para que el panel fuera de
          pantalla no capture clics. */}
      {menuOpen && (
        <div
          onClick={close}
          className="hidden md:block fixed inset-0 top-20 bg-black/30 z-40"
        />
      )}
      <div
        role="dialog"
        aria-modal={menuOpen ? 'true' : undefined}
        aria-label="Menú de navegación"
        className={`fixed inset-y-0 right-0 left-0 md:left-auto md:w-[380px] top-16 md:top-20 bg-white md:border-l md:border-zinc-200 md:shadow-2xl z-50 overflow-y-auto pb-[76px] md:pb-8 transition-transform duration-[350ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${menuOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'}`}
      >
          {/* Jerarquía por secciones (2026-09-15) — antes era una lista
              plana sin agrupar; ahora sigue el mismo criterio que
              EcosystemNavbar.jsx: un eyebrow por tema, con íconos en cada
              link (mismo patrón que SupplyMobileNav.jsx). */}
          <MenuSectionLabel>Explorar</MenuSectionLabel>
          {/* Búsqueda sectorizada (fase 6.5, 2026-08-07, Jose: "por si solo
              quiero búsquedas de estudios, o tatuadores") — ambos links
              aterrizan directo en modo "cerca de mí" para su categoría
              (mismo filtro de ArtistasColombiaPage.jsx, fase 6.3), sin
              tener que tocar el pill después de cargar. */}
          <MenuLink to="/tattoo-artist-colombia?categoria=artistas" icon={Palette} onClick={close}>
            Buscar artistas
          </MenuLink>
          <MenuLink to="/tattoo-artist-colombia?categoria=estudios" icon={Building2} onClick={close}>
            Buscar estudios
          </MenuLink>
          <MenuLink to="/tattoo-artist-colombia/novedades" icon={Flame} onClick={close}>
            Novedades y eventos
          </MenuLink>
          <MenuLink to="/tattoo-artist-colombia/stands" icon={CalendarRange} onClick={close}>
            Arriendo de stands
          </MenuLink>
          <MenuLink to="/tattoo-artist-colombia/favoritos" icon={Heart} onClick={close}>
            Mis favoritos
          </MenuLink>

          <MenuDivider />
          <MenuSectionLabel>Únete</MenuSectionLabel>
          <MenuLink to="/tattoo-artist-colombia/unete" icon={UserPlus} onClick={close}>
            Únete como artista
          </MenuLink>
          {/* fase 6.3 (2026-08-07, Jose) — el registro de estudio existía
              pero sin ningún link público hacia él, solo por URL directa.
              Las marcas (tipo='empresa') a propósito NO tienen link acá —
              Jose las sigue creando él directamente desde el panel. */}
          <MenuLink to="/tattoo-artist-colombia/estudio/unete" icon={Building2} onClick={close}>
            Registra tu estudio
          </MenuLink>

          {/* "Para artistas" dividido en piezas más chicas (2026-09-15,
              Jose: "para artistas deberá llamarse mi cuenta/perfil, y allí
              estará artista, y el otro es estudio... el ítem aprende
              tendrá cursos, y el supply quedará solo, pero se llamará
              supply y no inkognito supply") — reemplaza el InkognitoModuleMenu
              expandible de antes (un solo botón "Para artistas" con
              extraLinks + el módulo Supply escondido adentro) por 3 grupos
              sueltos, mismo criterio de sección que ya usan los 4 menús de
              Supply (Proveedores/Aprende como secciones planas, no
              desplegables). */}
          <MenuDivider />
          <MenuSectionLabel>Mi cuenta/perfil</MenuSectionLabel>
          <MenuLink to="/tattoo-artist-colombia/mi-perfil" icon={UserCircle} onClick={close}>
            Artista
          </MenuLink>
          <MenuLink to="/tattoo-artist-colombia/estudio/mi-perfil" icon={Building2} onClick={close}>
            Estudio
          </MenuLink>

          <MenuDivider />
          <MenuSectionLabel>Aprende</MenuSectionLabel>
          <MenuLink to="/supply/aprende/cursos" icon={GraduationCap} onClick={close}>
            Cursos
          </MenuLink>

          <MenuDivider />
          <MenuLink to="/supply" icon={Store} onClick={close}>
            Supply
          </MenuLink>
          {/* "Ecosistema" de vuelta (2026-09-15, Jose: "la page INK no tiene
              botón en el navbar que lleve de vuelta a los módulos, como sí
              lo tiene Supply" — se había quitado el 2026-08-06 pensando que
              ni cliente ni artista lo necesitaban; ahora se agrega para que
              INK tenga el mismo atajo que ya tienen los 4 menús de Supply,
              agrupado junto con legal como allá ("Ecosistema y legal"). */}
          <MenuDivider />
          <MenuSectionLabel>Ecosistema y legal</MenuSectionLabel>
          <MenuLink to="/" icon={Globe} onClick={close}>
            Ecosistema
          </MenuLink>
          {/* Sin `to` (2026-09-15) — abre el modal (variant="artistas",
              mismo contenido que /tattoo-artist-colombia/terminos y
              /privacidad) en vez de navegar. */}
          <MenuLink icon={FileText} onClick={() => setLegalOpen('terminos')}>
            Términos
          </MenuLink>
          <MenuLink icon={Shield} onClick={() => setLegalOpen('privacidad')}>
            Privacidad
          </MenuLink>
        </div>

      {!hideBottomNav && (
        <InkMobileNav
          menuOpen={menuOpen}
          onToggleMenu={() => setMenuOpen(o => !o)}
          onCloseMenu={close}
        />
      )}

      <LegalModal type={legalOpen} variant="artistas" onClose={() => setLegalOpen(null)} />
    </nav>
  )
}
