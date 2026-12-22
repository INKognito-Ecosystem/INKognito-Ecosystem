import { Link, useNavigate } from 'react-router'
import { useEffect, useState } from 'react'
import { Menu, ShoppingCart, LayoutGrid, Sparkles, Truck, Phone, Store, PlusCircle, UserCircle, Globe, FileText, Shield, Package } from 'lucide-react'
import { useStoreCart } from '../../contexts/StoreCartContext'
import EcosystemAppLauncher from '../common/EcosystemAppLauncher'
import SharePageButton from '../common/SharePageButton'
import CartDrawerStore from './CartDrawerStore'
import logoStore from '../../assets/milogo/store.webp'
import AnimatedWordmark from '../AnimatedWordmark'
import LegalModal from '../legal/LegalModal'
import MisComprasPanel from '../pedido/MisComprasPanel'
import { irAMiTienda } from '../../lib/storeTienda'
import { irAMiHotel } from '../../lib/storeHotel'
import { leerMisCompras } from '../../lib/misCompras'

// Blanco (2026-09-16, Jose: "como la estructura de store está fácil pues
// en su mayoría es blanco, procede con actualizar todos los navbar de las
// pages que tengan que ver con store") — el navbar era el último rincón
// oscuro heredado del diseño original; mismos tokens que ya usa la topbar
// de MobileHomeStore.jsx (bg-white/95 backdrop-blur, border-zinc-200).
export default function NavbarStore() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  // legalOpen (2026-09-16, mismo patrón que NavbarSupply.jsx) — el modal
  // abre directo donde está el usuario en vez de navegar a /terminos.
  const [legalOpen, setLegalOpen] = useState(null)
  const [comprasOpen, setComprasOpen] = useState(false)
  // "Mis compras" (2026-09-22) — el ícono solo aparece si este navegador ya
  // guardó alguna compra (mismo criterio condicional que el badge de
  // cantidad del carrito, ver `count` arriba); se relee al montar, no hace
  // falta más que eso para un ícono de utilidad.
  const [misComprasCount, setMisComprasCount] = useState(0)
  useEffect(() => { setMisComprasCount(leerMisCompras().length) }, [])
  const { count } = useStoreCart()

  const scrollTo = (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-50 bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="h-16 md:h-20 flex items-center justify-between">

            {/* LOGO */}
            <Link to="/store" className="flex items-center gap-2">
              <img src={logoStore} alt="INKognito Store" className="w-12 h-12 md:w-14 md:h-14 object-contain" />
              <span>
                <AnimatedWordmark
                  moduleWord="STORE"
                  accentClassName="text-[#C9A84C]"
                  inkClassName="text-gray-900"
                  className="text-xl md:text-2xl font-black md:tracking-[0.2em] leading-tight text-gray-900"
                />
                <span className="block text-[9px] md:text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-500 whitespace-nowrap">
                  Tienda Online
                </span>
              </span>
            </Link>

            {/* MENU DESKTOP */}
            <div className="hidden md:flex items-center gap-5">
              {/* Link, no scrollTo (2026-09-16) — las 2 cards de categorías
                  se movieron a su propia página (StoreCategoriasPage.jsx),
                  ya no hay id="categorias" en esta page para hacer scroll. */}
              <Link to="/store/categorias" className="text-sm tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] transition-all duration-300">
                Categorías
              </Link>
              <button onClick={() => scrollTo('destacados')} className="text-sm tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] transition-all duration-300">
                Destacados
              </button>
              <button onClick={() => scrollTo('envios')} className="text-sm tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] transition-all duration-300">
                Envíos
              </button>
              <button onClick={() => scrollTo('contacto')} className="text-sm tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] transition-all duration-300">
                Contacto
              </button>
            </div>

            {/* ECOSISTEMA + CARRITO + HAMBURGUESA */}
            <div className="flex items-center gap-3 sm:gap-4">
              <EcosystemAppLauncher current="store" theme="light" />
              <SharePageButton title="INKognito Store" theme="light" />

              {/* MIS COMPRAS (2026-09-22) — solo si hay alguna guardada en
                  este navegador, aparte de "Mi cuenta/perfil" (esa es para
                  el DUEÑO de la tienda, no para el comprador). */}
              {misComprasCount > 0 && (
                <button
                  onClick={() => setComprasOpen(true)}
                  aria-label="Mis compras"
                  className="text-zinc-500 hover:text-[#C9A84C] transition-all duration-300"
                >
                  <Package size={20} />
                </button>
              )}

              {/* CARRITO CON BADGE DORADO */}
              <button
                data-cart-target="store"
                onClick={() => setDrawerOpen(true)}
                className="relative text-zinc-500 hover:text-[#C9A84C] transition-all duration-300"
              >
                <ShoppingCart size={20} />
                {count > 0 && (
                  <span
                    className="absolute -top-2 -right-2 min-w-[18px] h-[18px] rounded-full text-black text-[9px] font-black flex items-center justify-center px-0.5"
                    style={{ backgroundColor: '#C9A84C' }}
                  >
                    {count > 99 ? '99+' : count}
                  </span>
                )}
              </button>

              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="text-zinc-500 hover:text-[#C9A84C] transition-all duration-300"
              >
                <span
                  className="inline-flex transition-transform duration-300 ease-in-out"
                  style={{ transform: menuOpen ? 'rotate(-90deg)' : 'rotate(0deg)' }}
                >
                  <Menu size={22} />
                </span>
              </button>
            </div>

            {/* DROPDOWN — jerarquía por secciones, mismo criterio que
                NavbarSupply.jsx/NavbarArtistas.jsx: eyebrow + divisores
                agrupando por tema en vez de lista plana. */}
            {menuOpen && (
              <>
                <div
                  onClick={() => setMenuOpen(false)}
                  className="hidden md:block fixed inset-0 top-20 bg-black/25 z-40"
                />
                <div className="fixed left-0 right-0 md:left-auto md:right-4 top-16 md:top-[84px] md:w-80 bg-white border-t md:border border-zinc-200 md:rounded-2xl md:shadow-2xl z-50 max-h-[calc(100vh-4rem)] md:max-h-[calc(100vh-6rem)] overflow-y-auto">
                <p className="px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.2em] text-zinc-400">Explorar</p>
                <Link to="/store/categorias" onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
                  <LayoutGrid size={16} className="flex-shrink-0" /> Categorías
                </Link>
                <button onClick={() => { scrollTo('destacados'); setMenuOpen(false) }}
                  className="flex items-center gap-3 w-full text-left px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
                  <Sparkles size={16} className="flex-shrink-0" /> Destacados
                </button>
                <button onClick={() => { scrollTo('envios'); setMenuOpen(false) }}
                  className="flex items-center gap-3 w-full text-left px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
                  <Truck size={16} className="flex-shrink-0" /> Envíos
                </button>
                <button onClick={() => { scrollTo('contacto'); setMenuOpen(false) }}
                  className="flex items-center gap-3 w-full text-left px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
                  <Phone size={16} className="flex-shrink-0" /> Contacto
                </button>

                <div className="border-t border-zinc-100" />
                <p className="px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.2em] text-zinc-400">Tiendas</p>
                <Link to="/store/tiendas" onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
                  <Store size={16} className="flex-shrink-0" /> Tiendas verificadas
                </Link>
                <Link to="/tattoo-artist-colombia/tienda/unete" onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
                  <PlusCircle size={16} className="flex-shrink-0" /> Registrar mi tienda
                </Link>

                <div className="border-t border-zinc-100" />
                {/* Mi cuenta/perfil — una tienda Store ES un estudio con
                    tipo='empresa' (ver CLAUDE.md), reusa el mismo
                    /estudio/mi-perfil que ya usa INK para "Estudio". */}
                <p className="px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.2em] text-zinc-400">Mi cuenta/perfil</p>
                <button type="button" onClick={() => { setMenuOpen(false); irAMiTienda(navigate) }}
                  className="flex items-center gap-3 w-full text-left px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
                  <UserCircle size={16} className="flex-shrink-0" /> Mi Tienda
                </button>

                <div className="border-t border-zinc-100" />
                <p className="px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.2em] text-zinc-400">Hoteles y hospedaje</p>
                <Link to="/store/hoteles" onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
                  <Store size={16} className="flex-shrink-0" /> Ver hoteles
                </Link>
                <Link to="/store/hoteles/unete" onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
                  <PlusCircle size={16} className="flex-shrink-0" /> Registrar mi hotel
                </Link>
                <button type="button" onClick={() => { setMenuOpen(false); irAMiHotel(navigate) }}
                  className="flex items-center gap-3 w-full text-left px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
                  <UserCircle size={16} className="flex-shrink-0" /> Mi Hotel
                </button>

                <div className="border-t border-zinc-100" />
                <p className="px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.2em] text-zinc-400">Ecosistema y legal</p>
                <Link to="/" onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
                  <Globe size={16} className="flex-shrink-0" /> Ecosistema
                </Link>
                <button type="button" onClick={() => { setMenuOpen(false); setLegalOpen('terminos') }}
                  className="flex items-center gap-3 w-full text-left px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
                  <FileText size={16} className="flex-shrink-0" /> Términos
                </button>
                <button type="button" onClick={() => { setMenuOpen(false); setLegalOpen('privacidad') }}
                  className="flex items-center gap-3 w-full text-left px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
                  <Shield size={16} className="flex-shrink-0" /> Privacidad
                </button>
              </div>
              </>
            )}

          </div>
        </div>
      </nav>

      <CartDrawerStore open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <MisComprasPanel open={comprasOpen} onClose={() => setComprasOpen(false)} />
      <LegalModal type={legalOpen} variant="ecosystem" onClose={() => setLegalOpen(null)} />
    </>
  )
}
