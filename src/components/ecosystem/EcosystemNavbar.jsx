import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import { Info, Store, Truck, UserCircle, FileText, Shield, Sparkles, Layers, Compass, X, PenTool, Building2, Package, ShoppingBag, BedDouble, Pill, Dumbbell, ArrowRight } from 'lucide-react'
import inkognitoLogo from '../../assets/ecosystem/logo.png'
import LegalModal from '../legal/LegalModal'
import { irAMiSuple } from '../../lib/supleTienda'
import { irAMiGimnasio } from '../../lib/gymSystem'

// Menú hamburguesa reestructurado (2026-09-16, Jose) — antes era una lista
// plana (About + Tattoo Studio con sus redes anidadas). Ahora es un centro
// de navegación secundaria en 3 categorías, pensado para NO repetir los 5
// botones principales de InkognitoHome.jsx (Tattoo Studio/Supply/Store/
// Gym/Suple ya están ahí) — acá solo vive lo que esos botones no cubren:
// marca, registro de aliados (proveedores, tiendas, estudios, artistas,
// transportadoras) y accesos de cuenta, comunidad y legal.
//
// Cada link real fue verificado contra routes.js — sin URLs inventadas:
//   Supply proveedor    → /supply/proveedores/unete
//   Store tienda        → /tattoo-artist-colombia/tienda/unete
//   Estudio de tatuaje  → /tattoo-artist-colombia/estudio/unete
//   Registro de artista → /tattoo-artist-colombia/unete (2026-09-16: no se
//                          exponía todavía desde ningún link, ver nota
//                          vieja en routes.js — ahora sí, a pedido de Jose)
//   Transportadoras     → /transportadoras/unete (registro, red "Ruta del
//                          Golfo") / mi-panel (acceso)
//   Mi perfil artista   → /tattoo-artist-colombia/mi-perfil
//   Mi perfil estudio   → /tattoo-artist-colombia/estudio/mi-perfil
// No existe hoy un login unificado de "tienda"/"proveedor Supply" (se
// gestionan con un token propio guardado en su misma URL de tienda, no una
// página de acceso aparte) — el submenú de "Mi cuenta" los manda al
// directorio real donde encuentran/abren su propia tienda
// (/supply/proveedores, /store/tiendas), no un login inventado.
//
// "Marca patrocinadora" y "Redes sociales" (Instagram/Facebook de
// jhumaneztattoo) — quitados a pedido de Jose (2026-09-16), la primera de
// "Vende en la plataforma" sin reemplazo, la segunda de "Comunidad &
// legal" completa. "Contacto & soporte" también se quitó de "Ecosistema &
// marca" — Jose: "ese lo agrego después".
//
// tattooLabel/showTattooSection (props viejas de la sección "Tattoo
// Studio") quedaron obsoletas con este cambio — el menú ahora es el mismo
// en cualquier página que use este navbar (hoy: InkognitoHome.jsx y
// ProductLandingPage.jsx).
// mobileLight (2026-09-15, Jose: "quítale la opacidad a la imagen del home
// del ecosystem, y el logo conviértelo a negro, pues quedará sobre un
// fondo blanco") — el fondo de InkognitoHome.jsx ahora es una imagen clara
// en móvil (ver InkognitoHome.jsx); logo y barras de la hamburguesa son
// blancos por default (pensados para el fondo oscuro de siempre), así que
// necesitan volverse oscuros SOLO en móvil para seguir siendo visibles —
// en desktop ese mismo navbar sigue sobre el fondo oscuro de siempre.
// Default false para no afectar ProductLandingPage.jsx, que no lo pasa.
const JOIN_ROLES = [
  { label: 'Soy tatuador (INK)', desc: 'Recibe citas con horario y vende diseños', to: '/tattoo-artist-colombia/unete', Icon: PenTool, color: '#dc2626' },
  { label: 'Estudio de tatuaje', desc: 'Perfil oficial, equipo de artistas y stands', to: '/tattoo-artist-colombia/estudio/unete', Icon: Building2, color: '#b91c1c' },
  { label: 'Proveedor Supply', desc: 'Vende insumos y equipamiento de tatuaje', to: '/supply/proveedores/unete', Icon: Package, color: '#2563eb' },
  { label: 'Tienda en Store', desc: 'Vende ropa, calzado y comercio local', to: '/tattoo-artist-colombia/tienda/unete', Icon: ShoppingBag, color: '#C9A84C' },
  { label: 'Hotel u hospedaje', desc: 'Reservas online con RNT y voucher QR', to: '/store/hoteles/unete', Icon: BedDouble, color: '#d97706' },
  { label: 'Vendedor Suple', desc: 'Vende proteínas, creatina y suplementos', to: '/suplementos/proveedores/unete', Icon: Pill, color: '#10b981' },
  { label: 'Dueño de gimnasio', desc: 'Software QR, cobros y control de alumnos', to: '/gym/para-gimnasios', Icon: Dumbbell, color: '#4b5563' },
  { label: 'Transportadora', desc: 'Únete a la red logística Ruta del Golfo', to: '/transportadoras/unete', Icon: Truck, color: '#0284c7' },
]

export default function EcosystemNavbar({ logoFilter = null, showTagline = false, mobileLight = false, hideMenu = false, hideLogo = false }) {
  const navigate = useNavigate()
  const [menuOpen,  setMenuOpen]  = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [joinOpen,  setJoinOpen]  = useState(false)
  const [scrolled,  setScrolled]  = useState(false)
  // legalOpen (2026-09-15, Jose: "cuando le doy a políticas o privacidad...
  // la idea es que sea como lo que ya solucionamos [el modal de Sobre
  // INKognito] — el modal abre directo donde estoy... blanco... ocupa toda
  // la pantalla") — mismo patrón que aboutOpen: no navega, abre encima del
  // menú sin cerrarlo. null | 'terminos' | 'privacidad'.
  const [legalOpen, setLegalOpen] = useState(null)

  useEffect(() => {
    document.body.style.overflow = (menuOpen || aboutOpen || joinOpen || legalOpen) ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen, aboutOpen, joinOpen, legalOpen])

  // Accesibilidad por teclado (2026-09-16, Jose: "manejo de estado y
  // accesibilidad mediante teclado") — Escape cierra lo que esté abierto,
  // el modal "Sobre INKognito"/legal primero si ambos están abiertos a la vez.
  useEffect(() => {
    if (!menuOpen && !aboutOpen && !joinOpen && !legalOpen) return
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return
      if (legalOpen) setLegalOpen(null)
      else if (joinOpen) setJoinOpen(false)
      else if (aboutOpen) setAboutOpen(false)
      else setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen, aboutOpen, joinOpen, legalOpen])

  useEffect(() => {
    if (!showTagline) return
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [showTagline])

  // Abre encima del propio menú, sin cerrarlo primero (2026-09-16, Jose:
  // "que el modal se abra allí mismo... y no que se devuelva al home para
  // abrir") — antes cerraba el drawer y esperaba a que terminara de
  // deslizarse (300ms) para recién abrir "Sobre INKognito" sobre lo que
  // hubiera detrás (el home). El modal ya tiene z-index más alto que el
  // drawer (z-80 vs z-70), así que solo hacía falta dejar de cerrar el
  // menú.
  const openAbout = () => setAboutOpen(true)

  return (
    <>
      {/* NAVBAR */}
      {/* z-[75] (2026-11-20, Jose: "quiero que el botón hamburguesa gire
          sobre su eje a la izquierda... en vez de desaparecer y mostrar una
          x") — la barra queda POR ENCIMA del drawer (z-70) para que el mismo
          botón siga visible y clicable con el menú abierto, en vez del "✕"
          que vivía dentro del drawer. Sigue debajo del modal "Sobre
          INKognito" (z-80) y de LegalModal (z-95). */}
      <nav className={`fixed top-0 left-0 right-0 z-[75] flex items-center justify-between pl-2 pr-6 py-4 transition-colors duration-300 ${menuOpen ? 'bg-white md:bg-transparent' : 'bg-transparent'}`}>
        {/* Logo blanco siempre (2026-09-15, Jose: "que el logo sea blanco y
            no negro") — mobileLight ya no lo toca; con la opacidad/overlay
            de InkognitoHome.jsx restaurada, el blanco vuelve a leerse bien
            sin necesidad de oscurecerlo. Solo la hamburguesa (abajo) sigue
            reaccionando a mobileLight.
            Excepción 2026-11-20: con el menú abierto el navbar queda sobre
            el drawer blanco, así que el logo (blanco en el asset) tiene que
            volverse negro para no desaparecer — mismo brightness(0) que ya
            usa el logo del drawer. La transición de filter suaviza el
            cambio mientras el drawer se desliza. */}
        <img
          id="ecosystem-nav-logo"
          src={inkognitoLogo}
          alt="INKognito"
          className={`h-[52px] w-auto object-contain mr-8 transition-all duration-300 ${menuOpen ? 'brightness-0 md:brightness-100' : ''}`}
          style={{
            opacity: hideLogo ? 0 : 1,
            filter: menuOpen ? undefined : (logoFilter || undefined),
          }}
        />

        {showTagline && (
          <span
            className="absolute left-1/2 -translate-x-1/2 text-white/35 text-[9px] tracking-[0.15em] uppercase font-bold pointer-events-none transition-opacity duration-500 whitespace-nowrap"
            style={{ opacity: scrolled ? 0 : 1 }}
          >
            Disciplina. Arte. Identidad.
          </span>
        )}

        {/* Caja blanca en móvil (2026-09-15, Jose: "el botón hamburguesa
            debería estar metido en un cuadrado blanco para que se pueda
            diferenciar del negro del fondo en esa zona") — la imagen nueva
            tiene líneas negras cruzando justo esa esquina; sin una base
            sólida detrás, las barras negras del ícono se pierden contra
            ellas. bg-white/85, no bg-white sólido (Jose: "déjalo con
            opacidad como antes") — translúcida en vez de un bloque blanco
            opaco. Desktop se queda sin caja, transparente como siempre. */}
        {/* hideMenu (2026-09-24, Jose: "esas landing son para ventas, no
            pueden distraer al cliente") — ProductLandingPage.jsx es la
            única que lo pasa: una landing de un solo producto no debe
            ofrecer una salida a navegar el resto del sitio. El drawer/menú
            de abajo queda igual, simplemente nunca se puede abrir sin este
            botón (menuOpen nunca pasa a true). */}
        {/* Botón único de abrir/cerrar (2026-11-20, Jose: "cuando presione
            ese botón hamburguesa, en vez de desaparecer y mostrar una x para
            salir, quiero que el botón gire sobre su eje a la izquierda... y
            que al presionarlo vuelva a su estado original") — antes el click
            solo abría (setMenuOpen(true)) y cerrar era tarea del "✕" del
            drawer. Ahora el mismo botón alterna, y las tres barras
            horizontales rotan -90° (a la izquierda) hasta quedar verticales;
            al volver a tocarlo regresan a 0°.
            Inversión de colores al abrir (2026-11-20, Jose: "él está en una
            burbuja blanca porque el fondo de la página donde están los
            módulos es más oscurita o grisácea... cuando cambia, este nuevo
            fondo es blanco y se pierde un poco... ¿qué tal si invertimos,
            que aquí sea más gris?") — cerrado: burbuja blanca con barras
            negras (fondo de módulos). Abierto: burbuja gris oscura con
            barras blancas (drawer blanco), el negativo exacto del estado
            cerrado. Se aplica en los dos breakpoints: con el menú abierto el
            navbar es blanco en desktop también, así que las barras blancas
            necesitan la burbuja oscura para leerse. */}
        {!hideMenu && (
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            className={`flex items-center justify-center cursor-pointer border-none transition-colors duration-300 ${
              menuOpen
                ? 'p-2.5 bg-zinc-800 rounded-lg shadow-sm'
                : (mobileLight
                    ? 'p-2.5 bg-white/85 rounded-lg shadow-sm md:p-1 md:bg-transparent md:rounded-none md:shadow-none'
                    : 'p-1 bg-transparent')
            }`}
          >
            <span
              className="flex flex-col gap-[5px] origin-center transition-transform duration-300 ease-in-out"
              style={{ transform: menuOpen ? 'rotate(-90deg)' : 'rotate(0deg)' }}
            >
              <span className={`block w-6 h-[2px] rounded-sm transition-colors duration-300 ${menuOpen ? 'bg-white/90' : (mobileLight ? 'bg-black/80 md:bg-white/90' : 'bg-white/90')}`} />
              <span className={`block w-6 h-[2px] rounded-sm transition-colors duration-300 ${menuOpen ? 'bg-white/90' : (mobileLight ? 'bg-black/80 md:bg-white/90' : 'bg-white/90')}`} />
              <span className={`block w-6 h-[2px] rounded-sm transition-colors duration-300 ${menuOpen ? 'bg-white/90' : (mobileLight ? 'bg-black/80 md:bg-white/90' : 'bg-white/90')}`} />
            </span>
          </button>
        )}
      </nav>

      {/* OVERLAY MENÚ */}
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 bg-black/60 z-[60]"
        />
      )}

      {/* DRAWER — fondo blanco (2026-09-16, Jose: "ese modal del botón
          hamburguesa deberá ser de fondo blanco") — antes oscuro, todo el
          set de colores de acá abajo se invirtió a versión clara (texto
          zinc-900/500, hover zinc-100, bordes zinc-200). El logo (blanco
          en el archivo real, pensado para fondo oscuro) necesita
          brightness(0) para verse sobre blanco — mismo mecanismo de
          logoFilter que ya usa esta navbar en ProductLandingPage.jsx,
          aplicado acá directo porque este logo SIEMPRE es sobre blanco,
          sin importar qué logoFilter le pasen a la barra de arriba. */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menú de navegación"
        className={`fixed inset-y-0 right-0 left-0 md:left-auto h-screen w-full md:w-[380px] bg-white md:border-l md:border-zinc-200 md:shadow-2xl z-[70] flex flex-col overflow-y-auto transition-transform duration-[350ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
          menuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Fila del logo/cerrar en la MISMA posición exacta que la barra
            fija de arriba (2026-09-16, Jose: "el navbar debería ser su
            defecto el mismo que ya está en la home page, o bien, ubicarlo
            en ese mismo lugar") — mismas clases pl-2/pr-6/py-4 que <nav>
            arriba, a propósito FUERA del max-w-2xl del contenido: así el
            logo no salta de sitio al abrir el menú, queda pegado al
            mismo borde izquierdo real de la pantalla.*/}
        <div className="flex items-center pl-2 pr-6 py-4 flex-shrink-0">
          {/* Logo duplicado a propósito: mantiene la MISMA altura de fila
              (pl-2/pr-6/py-4 + h-52px = 84px) que el navbar fijo de arriba,
              así el contenido del menú no salta al abrirse. Queda tapado por
              el logo del navbar (z-[75]); alt vacío para no repetirlo a los
              lectores de pantalla.
              El "✕" que vivía aquí se quitó (2026-11-20, Jose): el botón
              hamburguesa del navbar ahora es el único que abre y cierra. */}
          <img src={inkognitoLogo} alt="" aria-hidden="true" className="h-[52px] w-auto object-contain" style={{ filter: 'brightness(0)' }} />
        </div>

        {/* max-w-2xl mx-auto (2026-09-16, Jose: "el menú debe ocupar toda
            la pantalla") — el fondo/overlay ya es 100% ancho/alto; este
            wrapper solo evita que la columna de texto se estire de borde
            a borde en monitores anchos, mismo criterio de columna
            limitada que ya usa el resto del sitio (max-w-3xl en
            InkognitoHome.jsx, FooterSupply.jsx, etc.). */}
        <div className="w-full max-w-2xl mx-auto flex flex-col flex-1 min-h-0 px-6 md:px-10">
          <nav className="flex flex-col gap-1">

          {/* Contacto & soporte quitado por ahora (2026-09-16, Jose: "ese
              lo agrego después") — vuelve cuando haya un canal definido. */}
          <MenuSectionLabel>Ecosistema & marca</MenuSectionLabel>
          <MenuLink icon={Info} label="Sobre INKognito" onClick={openAbout} />

          <MenuDivider />

          {/* "Marca patrocinadora" quitado (2026-09-16, Jose: "no debe
              llamarse marca patrocinadora, es más, ese quítalo de
              momento"). Se agrega "Registrarme como artista" — ruta real
              ya existente (/tattoo-artist-colombia/unete) que no se había
              expuesto todavía desde ningún link (ver comentario en
              routes.js), ahora sí.
              Orden alineado con "Mi cuenta / perfil" de abajo (2026-09-16,
              Jose: "si artista está de primero en ambas debe estar así,
              para que todo sea fácil de identificar") — mismo rol, mismo
              lugar en las dos listas: artista → estudio → Supply → Store. */}
          <MenuSectionLabel>Aliados & logística</MenuSectionLabel>
          <MenuLink icon={Store} label="Unirme / Registrar mi negocio" onClick={() => setJoinOpen(true)} />
          {/* Red de transportadoras (2026-09-16, Jose: "no debe aparecer
              'Red de transportadoras — Ruta del Golfo', ruta del golfo
              debe estar abajo al lado a red de transportadores, y debe
              llevar directo a la web ruta del golfo, y abajo el
              formulario de registro") — desplegable con 2 sub-ítems: la
              web real de Ruta del Golfo (Jose la pasó directo, todavía
              sin dominio propio — desplegada en Vercel bajo el nombre
              viejo "Eljach", pendiente de renombrar) y el formulario de
              registro de siempre. */}
          <ExpandableSection
            icon={Truck}
            label="Red de transportadoras"
            items={[
              { label: 'Ruta del Golfo', href: 'https://rutadelgolfo.inkognito-ecosystem.com/' },
              { label: 'Mi panel de transportadora', to: '/transportadoras/mi-panel' },
              { label: 'Formulario de registro', to: '/transportadoras/unete' },
            ]}
            onNavigate={() => setMenuOpen(false)}
          />
          {/* Mi cuenta / perfil (2026-09-16, Jose: "falta también el de
              supply, y el de store") — Supply/Store no tienen un login
              propio por correo como artista/estudio/transportadora (el
              dueño entra directo a la URL de su tienda, que recuerda su
              token guardado en este navegador); el link real más cercano
              es el directorio donde puede encontrar/abrir su propia
              tienda. */}
          <ExpandableSection
            icon={UserCircle}
            label="Mi cuenta / perfil"
            items={[
              { label: 'Artista', to: '/tattoo-artist-colombia/mi-perfil' },
              { label: 'Estudio', to: '/tattoo-artist-colombia/estudio/mi-perfil' },
              { label: 'Supply', to: '/supply/proveedores' },
              { label: 'Store (tiendas)', to: '/store/tiendas' },
              { label: 'Mi Hotel (hospedaje)', to: '/store/hoteles/mi-hotel' },
              { label: 'Suple', action: () => irAMiSuple(navigate) },
              { label: 'Mi Gimnasio (Gym System)', action: () => irAMiGimnasio(navigate) },
              { label: 'Transportadora', to: '/transportadoras/mi-panel' },
            ]}
            onNavigate={() => setMenuOpen(false)}
          />

          <MenuDivider />

          {/* Redes sociales quitado (2026-09-16, Jose) */}
          <MenuSectionLabel>Comunidad & legal</MenuSectionLabel>
          {/* Sin `to` (2026-09-15) — abre el modal en vez de navegar a
              /terminos //privacidad; MenuLink ya soporta modo botón cuando
              no se le pasa `to`/`href`. */}
          <MenuLink icon={FileText} label="Términos y condiciones" onClick={() => setLegalOpen('terminos')} />
            <MenuLink icon={Shield} label="Política de privacidad" onClick={() => setLegalOpen('privacidad')} />
          </nav>

          <div className="mt-auto border-t border-zinc-200 pt-6 pb-6">
            <p className="text-zinc-400 text-[10px] tracking-[0.2em] uppercase text-center">
              INKognito Ecosystem © 2026
            </p>
          </div>
        </div>
      </div>

      {/* OVERLAY MODAL SELECTOR DE ROL ("¿Cómo quieres usar INKognito?") */}
      {joinOpen && (
        <div
          onClick={() => setJoinOpen(false)}
          className="fixed inset-0 bg-black/60 z-[76]"
        />
      )}

      {/* MODAL SELECTOR VISUAL DE REGISTRO */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="¿Cómo quieres usar INKognito?"
        className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[80] w-[93%] max-w-[600px] max-h-[88vh] overflow-y-auto bg-white border border-zinc-200 shadow-2xl rounded-3xl transition-all duration-300 ease-in-out ${
          joinOpen ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'
        }`}
      >
        <div className="relative bg-zinc-950 text-white px-6 pt-6 pb-5">
          <button
            type="button"
            onClick={() => setJoinOpen(false)}
            aria-label="Cerrar selector"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-400">
            Registro de aliados
          </p>
          <h2 className="mt-1 text-xl font-black tracking-tight text-white">
            ¿Cómo quieres usar INKognito?
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Elige tu perfil para ir directo al formulario correspondiente.
          </p>
        </div>

        <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {JOIN_ROLES.map(({ label, desc, to, Icon, color }) => (
            <Link
              key={to}
              to={to}
              onClick={() => {
                setJoinOpen(false)
                setMenuOpen(false)
              }}
              className="group flex items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50/70 hover:bg-white hover:border-zinc-400 p-3 transition-all"
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
                style={{ backgroundColor: `${color}18`, color }}
              >
                <Icon size={19} strokeWidth={2} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-extrabold text-zinc-900 leading-tight">{label}</div>
                <div className="text-[11px] text-zinc-500 leading-snug mt-0.5">{desc}</div>
              </div>
              <ArrowRight size={14} className="text-zinc-400 group-hover:text-zinc-900 group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>
          ))}
        </div>
      </div>

      {/* OVERLAY MODAL ABOUT */}
      {aboutOpen && (
        <div
          onClick={() => setAboutOpen(false)}
          className="fixed inset-0 bg-black/60 z-[60]"
        />
      )}

      {/* MODAL ABOUT — ficha editorial de marca (mismo mensaje, presentación ejecutiva) */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sobre INKognito"
        className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[80] w-[92%] max-w-[560px] max-h-[88vh] overflow-y-auto bg-white border border-zinc-200 shadow-2xl rounded-3xl transition-all duration-300 ease-in-out ${
          aboutOpen ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'
        }`}
      >
        {/* Cabecera editorial oscura */}
        <div className="relative bg-zinc-950 text-white px-7 pt-7 pb-6 overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle at 85% 20%, rgba(255,255,255,0.6), transparent 55%), repeating-linear-gradient(0deg,transparent,transparent 27px,rgba(255,255,255,0.5) 27px,rgba(255,255,255,0.5) 28px)',
            }}
          />
          <button
            onClick={() => setAboutOpen(false)}
            aria-label="Cerrar"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white flex items-center justify-center border-none cursor-pointer transition-colors"
          >
            <X size={16} />
          </button>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <img src={inkognitoLogo} alt="INKognito" className="h-9 w-auto object-contain" />
              <span className="h-4 w-px bg-white/20" />
              <span className="text-[10px] font-bold tracking-[0.26em] uppercase text-zinc-400">
                Sobre INKognito
              </span>
            </div>

            <h2 className="text-2xl sm:text-[26px] font-black tracking-tight leading-[1.15] text-white">
              INKognito.<br />
              <span className="text-zinc-400 font-bold">Una forma de ver el mundo.</span>
            </h2>
          </div>
        </div>

        {/* Cuerpo estructurado */}
        <div className="px-6 sm:px-7 py-6 space-y-3.5">
          {[
            {
              num: '01',
              icon: Sparkles,
              title: 'Origen',
              text: 'Disciplina, arte, identidad. Nace de alguien que pregunta demasiado — que quiso construir algo real, desde cero, con intención.',
            },
            {
              num: '02',
              icon: Layers,
              title: 'Qué es hoy',
              text: 'Un ecosistema digital que nació del tatuaje y creció hacia el comercio, el hospedaje turístico y la tecnología deportiva: catálogos con proveedores verificados, reservas de hoteles, software para gimnasios (Gym System), suplementación y logística desde Urabá para toda Colombia.',
            },
            {
              num: '03',
              icon: Compass,
              title: 'Visión',
              text: 'Construir, desde Urabá, la infraestructura digital que conecte proveedores y compradores de todas partes de Colombia de manera online.',
            },
          ].map((b) => {
            const Icon = b.icon
            return (
              <div
                key={b.num}
                className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4 flex items-start gap-3.5"
              >
                <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Icon size={16} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono font-bold text-zinc-400">{b.num}</span>
                    <p className="text-[11px] font-black tracking-[0.18em] uppercase text-zinc-900">
                      {b.title}
                    </p>
                  </div>
                  <p className="text-zinc-600 text-[13px] leading-relaxed">
                    {b.text}
                  </p>
                </div>
              </div>
            )
          })}

          {/* Pilares del ecosistema */}
          <div className="pt-1 flex flex-wrap gap-1.5">
            {['INK', 'Supply', 'Store & Hoteles', 'Suple', 'Gym System', 'Ruta del Golfo'].map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-full bg-zinc-100 border border-zinc-200/80 text-[10.5px] font-bold text-zinc-700"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Firma de cierre */}
          <div className="pt-4 mt-2 border-t border-zinc-200 flex items-center justify-between gap-3">
            <p className="text-zinc-900 text-xs font-black tracking-[0.18em] uppercase">
              Una visión. Dejar marca.
            </p>
            <span className="text-[10.5px] font-medium text-zinc-400 whitespace-nowrap">
              Chigorodó · Urabá, CO
            </span>
          </div>
        </div>
      </div>

      <LegalModal type={legalOpen} variant="ecosystem" onClose={() => setLegalOpen(null)} />
    </>
  )
}

// Título de categoría (2026-09-16) — mayúscula + tracking ancho + tamaño
// reducido, mismo recurso que ya usan los footers de los módulos
// (FooterSupply.jsx etc.) para "Navegación"/"Ecosistema", así la jerarquía
// se siente consistente con el resto del sitio, no un componente aparte.
// Vuelve a mayúscula (2026-09-17, Jose: "Ecosistema y marca, Aliados y
// logística, y Comunidad y legal debe ir en mayúscula, misma lógica que ya
// usamos en los demás") — el 2026-09-16 se había quitado `uppercase` de
// TODO el menú (categorías, items, sub-items) por sentence case; ese
// mismo día, en paralelo, Supply/Store/INK terminaron consolidando el
// patrón contrario para sus propios menús: SOLO el section label va en
// mayúscula, los items (MenuLink de abajo) se quedan en minúscula/frase.
// Esto alinea el menú del ecosistema con ese patrón ya extendido a los
// demás — MenuLink NO cambia, sigue sin `uppercase`.
function MenuSectionLabel({ children }) {
  return (
    <p className="px-4 pt-2 pb-1 text-zinc-400 text-[10px] font-semibold uppercase tracking-wide">
      {children}
    </p>
  )
}

function MenuDivider() {
  return <div className="border-t border-zinc-200 my-3" />
}

// label + (to interno | href externo | onClick) — un solo componente para
// los 3 casos en vez de si/Link/a repetidos en cada sitio de uso. icon
// (2026-09-16, Jose: "con íconos en los ítems principales") — opcional,
// solo los MenuLink/ExpandableSection de nivel superior lo pasan; los
// SubLink de un desplegable se quedan sin ícono, serían ruido a esa
// profundidad.
function MenuLink({ icon: Icon, label, to, href, onClick }) {
  const className = "w-full text-left px-4 py-[14px] text-zinc-800 bg-transparent border-none cursor-pointer tracking-wide text-[14px] font-medium rounded hover:bg-zinc-100 hover:text-black transition-all duration-200 flex items-center gap-3"
  const content = (
    <>
      {Icon && <Icon size={17} className="flex-shrink-0 text-zinc-400" />}
      <span>{label}</span>
    </>
  )
  if (to) {
    return <Link to={to} onClick={onClick} className={className}>{content}</Link>
  }
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} className={className}>
        {content}
      </a>
    )
  }
  return (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  )
}

// Generaliza el desplegable que antes solo existía para "Tattoo Studio" →
// redes sociales (2026-08-02) — ahora lo reusan "Vende en la plataforma",
// "Mi cuenta / perfil" y "Redes sociales", cada uno con su propia lista de
// items (to interno o href externo, igual que MenuLink).
function ExpandableSection({ icon: Icon, label, items, onNavigate }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="w-full text-left px-4 py-[14px] text-zinc-800 bg-transparent border-none cursor-pointer tracking-wide text-[14px] font-medium rounded hover:bg-zinc-100 hover:text-black transition-all duration-200 flex items-center justify-between"
      >
        <span className="flex items-center gap-3">
          {Icon && <Icon size={17} className="flex-shrink-0 text-zinc-400" />}
          {label}
        </span>
        <span
          className="text-zinc-400 text-[10px] transition-transform duration-300"
          style={{ display: 'inline-block', transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          ▾
        </span>
      </button>
      <div
        className="overflow-hidden transition-all duration-300 ease-in-out"
        style={{ maxHeight: open ? '600px' : '0px', opacity: open ? 1 : 0 }}
      >
        <div className="flex flex-col pb-1">
          {items.map((item) => (
            <SubLink key={item.label} {...item} onClick={onNavigate} />
          ))}
        </div>
      </div>
    </div>
  )
}

function SubLink({ label, to, href, action, onClick }) {
  const className = "block px-8 py-[10px] text-zinc-500 hover:text-black tracking-wide text-[13px] font-medium hover:bg-zinc-100 transition-all duration-200 rounded"
  if (to) {
    return <Link to={to} onClick={onClick} className={className}>{label}</Link>
  }
  // `action` — para destinos que se resuelven al hacer clic (p. ej. irAMiSuple
  // mira el token guardado en este navegador), no una URL fija.
  if (action) {
    return (
      <button type="button" onClick={() => { onClick?.(); action() }} className={`${className} w-full text-left bg-transparent border-none cursor-pointer`}>
        {label}
      </button>
    )
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {label}
    </a>
  )
}
