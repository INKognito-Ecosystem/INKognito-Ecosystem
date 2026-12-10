import { Link, useNavigate, useLocation } from 'react-router'
import { useState } from 'react'
import { Menu, Dumbbell, ShoppingCart, Share2 } from 'lucide-react'
import logoGym from '../../assets/milogo/gym.webp'
import { useGymCart } from '../../contexts/GymCartContext'
import CartDrawerGym from './CartDrawerGym'

const LINK = 'uppercase text-sm tracking-[0.2em] text-gray-400 hover:text-white transition-all duration-300'
const MOBILE_LINK = 'block px-6 py-4 uppercase text-xs tracking-[0.2em] text-gray-400 hover:text-white hover:bg-gray-900 transition-all duration-300'
const MOBILE_BTN  = 'block w-full text-left px-6 py-4 uppercase text-xs tracking-[0.2em] text-gray-400 hover:text-white hover:bg-gray-900 transition-all duration-300 bg-transparent border-none cursor-pointer'

// 2026-09-21 (Jose, Gym pasa a fondo blanco como los demás módulos): este
// navbar es lo ÚNICO oscuro que queda arriba — barra negra con el logo, el
// texto "GYM SYSTEM", el botón de compartir, el carrito y el menú en blanco.
// Navbar de Gym System (2026-09-20, Jose: "en el navbar de arriba, agregarás
// el botón compartir al costado derecho, y ahora se llamará en el navbar gym
// system, y no solo gym"). En móvil el carrito y el menú ya no viven acá:
// pasaron al tab bar inferior (GymMobileNav.jsx, mismo esquema de los demás
// módulos); en escritorio se mantienen con sus links de siempre.
export default function NavbarGym({ shareTitle = 'INKognito Gym System' }) {
  const [menuOpen, setMenuOpen]   = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [shareMsg, setShareMsg] = useState(null)
  const navigate   = useNavigate()
  const { pathname } = useLocation()
  const { count }  = useGymCart()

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
      <nav className="fixed top-0 left-0 w-full z-50 bg-black border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="h-16 md:h-20 flex items-center justify-between">

            {/* LOGO — sin AnimatedWordmark (2026-09-20, Jose: "quita la
                animación... heredó la animación que tenía INKOGNITO GYM").
                El wordmark animado guarda si ya se vio por sessionStorage
                usando moduleWord como key; al renombrar "GYM" → "GYM SYSTEM"
                la key cambió, así que la animación volvía a reproducirse de
                cero para quien ya la había visto — texto estático, como
                queda siempre el wordmark al terminar de animar. */}
            <Link to="/gym" className="flex items-center gap-2">
              <img src={logoGym} alt="INKognito Gym" className="w-12 h-12 md:w-14 md:h-14 object-contain brightness-0 invert" />
              <span className="font-black uppercase tracking-wide md:tracking-[0.2em] text-xl md:text-2xl text-white whitespace-nowrap">
                GYM SYSTEM
              </span>
              <Dumbbell size={18} className="text-white" />
            </Link>

            {/* MENÚ DESKTOP */}
            <div className="hidden md:flex items-center gap-8">
              <Link to="/gym/maquinas-pedido" className={pathname === '/gym/maquinas-pedido' ? 'uppercase text-sm tracking-[0.2em] text-white font-bold transition-all duration-300' : LINK}>Máquinas</Link>
              <button onClick={goToPlanos} className={LINK}>Planos</button>
              <Link to="/gym/tutoriales" className={pathname === '/gym/tutoriales' ? 'uppercase text-sm tracking-[0.2em] text-white font-bold transition-all duration-300' : LINK}>Tutoriales</Link>
              <Link to="/gym/cursos" className={pathname === '/gym/cursos' ? 'uppercase text-sm tracking-[0.2em] text-white font-bold transition-all duration-300' : LINK}>Cursos</Link>
              <Link to="/gym/recursos" className={pathname === '/gym/recursos' ? 'uppercase text-sm tracking-[0.2em] text-white font-bold transition-all duration-300' : LINK}>Recursos</Link>
              <Link to="/suplementos" className={LINK}>Suplementos</Link>
            </div>

            {/* COMPARTIR + CARRITO + HAMBURGUESA (carrito y menú solo en
                escritorio — en móvil viven en el tab bar de abajo) */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <button
                  onClick={compartir}
                  aria-label="Compartir"
                  className="text-white hover:text-zinc-300 transition-all duration-300"
                >
                  <Share2 size={20} />
                </button>
                {shareMsg && (
                  <p className="absolute right-0 top-full mt-2 bg-white text-gray-950 text-xs font-medium px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap">
                    {shareMsg}
                  </p>
                )}
              </div>
              <div className="hidden md:flex items-center gap-4">
                <button
                  onClick={() => setDrawerOpen(true)}
                  className="relative text-white hover:text-zinc-300 transition-all duration-300"
                  aria-label="Abrir carrito"
                >
                  <ShoppingCart size={20} />
                  {count > 0 && (
                    <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] rounded-full bg-white text-gray-950 text-[9px] font-black flex items-center justify-center px-0.5">
                      {count > 99 ? '99+' : count}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  aria-label="Abrir menú"
                  className="text-white hover:text-zinc-300 transition-all duration-300"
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
            <div className="fixed left-0 right-0 md:left-auto md:right-4 top-16 md:top-[84px] md:w-80 bg-black border-t md:border border-zinc-800 md:rounded-2xl md:shadow-2xl z-50 max-h-[calc(100vh-4rem)] md:max-h-[calc(100vh-6rem)] overflow-y-auto">
            <Link to="/gym"                 onClick={close} className={MOBILE_LINK}>Inicio</Link>
            <Link to="/gym/gimnasios"       onClick={close} className={MOBILE_LINK}>Ver gimnasios</Link>
            <Link to="/gym/para-gimnasios"  onClick={close} className={MOBILE_LINK}>Planes para gimnasios</Link>
            <Link to="/gym/mi-gimnasio"     onClick={close} className={MOBILE_LINK}>Mi Gimnasio</Link>
            <Link to="/gym/maquinas-pedido" onClick={close} className={MOBILE_LINK}>Máquinas</Link>
            <button                         onClick={goToPlanos} className={MOBILE_BTN}>Planos</button>
            <Link to="/gym/tutoriales"      onClick={close} className={MOBILE_LINK}>Tutoriales</Link>
            <Link to="/gym/cursos"          onClick={close} className={MOBILE_LINK}>Cursos</Link>
            <Link to="/gym/recursos"        onClick={close} className={MOBILE_LINK}>Recursos</Link>
            <div className="border-t border-zinc-800 mt-1 pt-1">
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
