import { Link } from 'react-router'
import { useEffect, useRef, useState } from 'react'
import EcosystemAppLauncher from '../common/EcosystemAppLauncher'
import { Menu, X, Search, Palette, Building2, UserPlus, UserCircle, FileText, Shield, Navigation, LoaderCircle, Store, Globe, GraduationCap, Flame, CalendarRange, Heart, Share2, Award } from 'lucide-react'
import inkognitoLogo from '../../assets/artistas-logo-mark.png'
import AnimatedCityWordmark from './AnimatedCityWordmark'
import LogoLupaIntro from './LogoLupaIntro'
import LegalModal from '../legal/LegalModal'
import InkMobileNav from './InkMobileNav'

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

export default function NavbarArtistas({ ciudadDetectada = null, titulo = null, searchValue = null, onSearchChange = null, searchPlaceholder = 'Buscar', categoria = null, onCategoriaChange = null, ubicando = false, onUbicacion = null, cercaDeTiActivo = false, tooltipUbicacion = false, onCerrarTooltipUbicacion = null, mostrarMarcas = false, marcasActivo = false, hideBottomNav = false }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const close = () => setMenuOpen(false)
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

          <Link to="/tattoo-artist-colombia" className="flex items-center flex-shrink-0">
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
                  {ubicando ? 'Ubicando...' : 'Cerca de mí'}
                </button>
              </div>
            )}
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
          <MenuSectionLabel>Explorar</MenuSectionLabel>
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
          <MenuLink to="/tattoo-artist-colombia/estudio/unete" icon={Building2} onClick={close}>
            Registra tu estudio
          </MenuLink>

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
          <MenuDivider />
          <MenuSectionLabel>Ecosistema y legal</MenuSectionLabel>
          <MenuLink to="/" icon={Globe} onClick={close}>
            Ecosistema
          </MenuLink>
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
