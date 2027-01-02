import { Link, useNavigate, useLocation, useSearchParams } from 'react-router'
import { useEffect, useState } from 'react'
import { Menu, ShoppingCart, Share2, Search, X } from 'lucide-react'
import logoGym from '../../assets/milogo/gym.webp'
import EcosystemAppLauncher from '../common/EcosystemAppLauncher'
import { useGymCart } from '../../contexts/GymCartContext'
import CartDrawerGym from './CartDrawerGym'

const LINK = 'text-sm text-zinc-600 hover:text-zinc-950 font-medium transition-colors duration-200'
const MOBILE_LINK = 'block px-6 py-3.5 text-xs font-medium text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 transition-colors duration-200'
const MOBILE_BTN  = 'block w-full text-left px-6 py-3.5 text-xs font-medium text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 transition-colors duration-200 bg-transparent border-none cursor-pointer'

export default function NavbarGym({
  shareTitle = 'INKognito Gym System',
  hideSearch = false,
  searchValue = undefined,
  onSearchChange = undefined,
}) {
  const [menuOpen, setMenuOpen]   = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [shareMsg, setShareMsg] = useState(null)
  const navigate   = useNavigate()
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()
  const [localQ, setLocalQ] = useState(() => searchParams.get('q') || '')
  const { count }  = useGymCart()

  const esPaginaMaquinas = pathname.startsWith('/gym/maquinas-pedido')
  const esPaginaEntrenadores = pathname.startsWith('/gym/entrenadores')
  const esPaginaCursos = pathname.startsWith('/gym/cursos')
  const esPaginaTutoriales = pathname.startsWith('/gym/tutoriales')
  const esPaginaRecursos = pathname.startsWith('/gym/recursos')
  const esPaginaMateriales = pathname.startsWith('/gym/materiales')
  const esPaginaTarea =
    pathname.startsWith('/gym/mi-gimnasio') ||
    pathname.startsWith('/gym/registrar') ||
    pathname.startsWith('/gym/registro') ||
    pathname.startsWith('/gym/carnet') ||
    pathname.startsWith('/gym/entrada') ||
    (pathname.startsWith('/gym/entrenador') && !esPaginaEntrenadores)
  const mostrarBuscador = !hideSearch && !esPaginaTarea

  const placeholderBuscador = esPaginaEntrenadores
    ? 'Buscar entrenador, especialidad o ciudad...'
    : esPaginaMaquinas
      ? 'Buscar máquina o plano...'
      : esPaginaMateriales
        ? 'Buscar repuesto o accesorio...'
        : esPaginaCursos
          ? 'Buscar curso o tema...'
          : esPaginaTutoriales
            ? 'Buscar tutorial...'
            : esPaginaRecursos
              ? 'Buscar ebook o guía...'
              : 'Buscar gimnasio o ciudad...'

  const valorBuscador = searchValue !== undefined ? searchValue : localQ

  useEffect(() => {
    if (searchValue === undefined) {
      setLocalQ(searchParams.get('q') || '')
    }
  }, [searchParams, searchValue])

  const manejarCambio = (v) => {
    if (onSearchChange) onSearchChange(v)
    else setLocalQ(v)
  }

  const manejarEnvio = (e) => {
    e.preventDefault()
    const q = valorBuscador.trim()
    if (esPaginaEntrenadores) {
      navigate(q ? `/gym/entrenadores?q=${encodeURIComponent(q)}` : '/gym/entrenadores', { replace: true })
      return
    }
    if (esPaginaMaquinas || esPaginaMateriales || esPaginaCursos || esPaginaTutoriales || esPaginaRecursos) {
      navigate(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname, { replace: true })
      return
    }
    if (pathname === '/gym/gimnasios') {
      navigate(q ? `/gym/gimnasios?q=${encodeURIComponent(q)}` : '/gym/gimnasios', { replace: true })
      return
    }
    navigate(q ? `/gym/gimnasios?q=${encodeURIComponent(q)}` : '/gym/gimnasios')
  }

  // Comparte la página actual con su URL pública (Web Share API; sin ella,
  // copia el link) — mismo comportamiento que NavbarSuple.jsx.
  const compartir = async () => {
    const base = import.meta.env.VITE_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '')
    const url = `${base}${pathname}`
    if (navigator.share) {
      try { await navigator.share({ title: shareTitle, url }) } catch {}
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareMsg('Link copiado')
      setTimeout(() => setShareMsg(null), 2000)
    } catch {}
  }

  const goToPlanos = () => {
    setMenuOpen(false)
    if (pathname === '/gym') {
      document.getElementById('planos')?.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/gym')
      setTimeout(() => document.getElementById('planos')?.scrollIntoView({ behavior: 'smooth' }), 400)
    }
  }

  const close = () => setMenuOpen(false)

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-50 bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="h-16 md:h-20 flex items-center justify-between gap-3">

            {/* LOGO limpio sin texto redundante */}
            <Link to="/gym" className="flex items-center flex-shrink-0" aria-label="Inicio Gym System">
              <img src={logoGym} alt="Gym System" className="w-11 h-11 md:w-12 md:h-12 object-contain" />
            </Link>

            {/* BUSCADOR CONTEXTUAL (reemplaza el texto redundante) */}
            {mostrarBuscador && (
              <form
                onSubmit={manejarEnvio}
                className="flex-1 max-w-md relative flex items-center"
              >
                <Search size={15} className="absolute left-3.5 text-zinc-400 pointer-events-none" />
                <input
                  type="search"
                  value={valorBuscador}
                  onChange={(e) => manejarCambio(e.target.value)}
                  placeholder={placeholderBuscador}
                  className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-500 focus:bg-white rounded-full pl-9 pr-8 py-2 text-xs sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none transition-colors"
                />
                {valorBuscador && (
                  <button
                    type="button"
                    onClick={() => manejarCambio('')}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-2.5 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </form>
            )}

            {/* MENÚ DESKTOP */}
            <div className="hidden lg:flex items-center gap-6">
              <Link to="/gym/gimnasios" className={pathname === '/gym/gimnasios' ? 'text-sm text-zinc-950 font-bold transition-colors duration-200' : LINK}>Gimnasios</Link>
              <Link to="/gym/entrenadores" className={pathname === '/gym/entrenadores' ? 'text-sm text-zinc-950 font-bold transition-colors duration-200' : LINK}>Entrenadores</Link>
              <Link to="/suplementos" className={LINK}>Suplementos</Link>
              <Link to="/gym/maquinas-pedido" className={pathname === '/gym/maquinas-pedido' ? 'text-sm text-zinc-950 font-bold transition-colors duration-200' : LINK}>Máquinas</Link>
              <Link to="/gym/para-gimnasios" className={pathname === '/gym/para-gimnasios' ? 'text-sm text-zinc-950 font-bold transition-colors duration-200' : LINK}>Para gimnasios</Link>
            </div>

            {/* ECOSISTEMA + COMPARTIR + CARRITO + HAMBURGUESA */}
            <div className="flex items-center gap-1.5 sm:gap-3">
              <EcosystemAppLauncher current="gym" theme="light" />
              <div className="relative">
                <button
                  onClick={compartir}
                  aria-label="Compartir"
                  className="text-zinc-600 hover:text-zinc-950 transition-colors duration-200 cursor-pointer"
                >
                  <Share2 size={20} />
                </button>
                {shareMsg && (
                  <p className="absolute right-0 top-full mt-2 bg-zinc-900 text-white text-xs font-medium px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap">
                    {shareMsg}
                  </p>
                )}
              </div>
              <div className="hidden md:flex items-center gap-4">
                <button
                  data-cart-target="gym"
              onClick={() => setDrawerOpen(true)}
                  className="relative text-zinc-600 hover:text-zinc-950 transition-colors duration-200 cursor-pointer"
                  aria-label="Abrir carrito"
                >
                  <ShoppingCart size={20} />
                  {count > 0 && (
                    <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] rounded-full bg-zinc-900 text-white text-[9px] font-black flex items-center justify-center px-0.5">
                      {count > 99 ? '99+' : count}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  aria-label="Abrir menú"
                  className="text-zinc-600 hover:text-zinc-950 transition-colors duration-200 cursor-pointer"
                >
                  <span
                    className="inline-flex transition-transform duration-300 ease-in-out"
                    style={{ transform: menuOpen ? 'rotate(-90deg)' : 'rotate(0deg)' }}
                  >
                    <Menu size={22} />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* DROPDOWN — pantalla completa en móvil, panel derecho compacto en PC */}
        {menuOpen && (
          <>
            <div
              onClick={close}
              className="hidden md:block fixed inset-0 top-20 bg-black/30 z-40"
            />
            <div className="fixed left-0 right-0 md:left-auto md:right-4 top-16 md:top-[84px] md:w-80 bg-white border-t md:border border-zinc-200 md:rounded-2xl md:shadow-2xl z-50 max-h-[calc(100vh-4rem)] md:max-h-[calc(100vh-6rem)] overflow-y-auto">
            <Link to="/gym"                 onClick={close} className={MOBILE_LINK}>Inicio</Link>
            <Link to="/gym/gimnasios"       onClick={close} className={MOBILE_LINK}>Ver gimnasios</Link>
            <Link to="/gym/entrenadores"    onClick={close} className={MOBILE_LINK}>Entrenadores · Training Digital</Link>
            <Link to="/gym/entrenador/registrar" onClick={close} className={MOBILE_LINK}>Soy entrenador independiente</Link>
            <Link to="/gym/para-gimnasios"  onClick={close} className={MOBILE_LINK}>Planes para gimnasios</Link>
            <Link to="/gym/mi-gimnasio"     onClick={close} className={MOBILE_LINK}>Mi Gimnasio</Link>
            <Link to="/gym/maquinas-pedido" onClick={close} className={MOBILE_LINK}>Máquinas</Link>
            <Link to="/gym/materiales"      onClick={close} className={MOBILE_LINK}>Repuestos</Link>
            <Link to="/gym/tutoriales"      onClick={close} className={MOBILE_LINK}>Tutoriales</Link>
            <Link to="/gym/cursos"          onClick={close} className={MOBILE_LINK}>Cursos</Link>
            <Link to="/gym/recursos"        onClick={close} className={MOBILE_LINK}>Recursos</Link>
            <div className="border-t border-zinc-200 mt-1 pt-1">
              <Link to="/jhumaneztattoo" onClick={close} className={MOBILE_LINK}>JHumanezTattoo</Link>
              <Link to="/supply"         onClick={close} className={MOBILE_LINK}>INKognito Supply</Link>
              <Link to="/store"          onClick={close} className={MOBILE_LINK}>INKognito Store</Link>
              <Link to="/suplementos"    onClick={close} className={MOBILE_LINK}>INKognito Suple</Link>
              <Link to="/"               onClick={close} className={MOBILE_LINK}>Ecosistema</Link>
            </div>
          </div>
          </>
        )}
      </nav>

      <CartDrawerGym open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  )
}
