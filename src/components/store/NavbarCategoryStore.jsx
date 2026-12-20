import { Link, useNavigate } from 'react-router'
import { useEffect, useState } from 'react'
import { ShoppingCart, Menu, LayoutGrid, Store, PlusCircle, UserCircle, Globe, FileText, Shield, Package, Share2, Check } from 'lucide-react'
import { useStoreCart } from '../../contexts/StoreCartContext'
import EcosystemAppLauncher from '../common/EcosystemAppLauncher'
import CartDrawerStore from './CartDrawerStore'
import logoStore from '../../assets/milogo/store.webp'
import AnimatedWordmark from '../AnimatedWordmark'
import LegalModal from '../legal/LegalModal'
import MisComprasPanel from '../pedido/MisComprasPanel'
import { irAMiTienda } from '../../lib/storeTienda'
import { leerMisCompras } from '../../lib/misCompras'

// hideMenu (2026-08-30, Jose; corregido 2026-09-13) — el catálogo de una
// tienda (EstudioTiendaPage.jsx) ya tiene su propio botón de gestión en el
// hero (solo el dueño lo ve). Al principio se ocultaba el menú genérico
// SIEMPRE en esa página, pero eso también lo escondía para un visitante
// normal que llega buscando desde el módulo — debe ver la navegación de
// siempre. Ahora EstudioTiendaPage.jsx pasa hideMenu={esDueno}: solo se
// oculta cuando quien mira la página es de verdad el dueño (token
// verificado), momento en el que su propio botón de gestión reemplaza al
// menú genérico en vez de competir con él.
//
// Blanco + jerarquía + Mi cuenta/perfil (2026-09-16, Jose: "actualizar
// todos los navbar de las pages que tengan que ver con store") — mismo
// tratamiento que ya recibió NavbarStore.jsx: este es el navbar compartido
// por las 7 páginas de categoría, el directorio de tiendas y la ficha de
// una tienda — un solo cambio acá cubre todas.
// hideMobileActions (2026-09-16, Jose: "el navbar superior de las
// categorías y de la tienda siguen con el navbar viejo, recuerda que el
// botón hamburguesa y el carrito ahora viven en el navbar inferior") —
// mismo prop/criterio que ya resolvió esto en Supply (NavbarCategory.jsx):
// default false para no romper ningún consumidor viejo, las páginas que
// ya suman su propio StoreMobileNav lo pasan explícito.
export default function NavbarCategoryStore({ pageName, hideMenu = false, hideMobileActions = false, logoOnly = false, showShare = true, shareUrl = '' }) {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [legalOpen, setLegalOpen] = useState(null)
  const [comprasOpen, setComprasOpen] = useState(false)
  const [misComprasCount, setMisComprasCount] = useState(0)
  const [shareCopiado, setShareCopiado] = useState(false)
  useEffect(() => { setMisComprasCount(leerMisCompras().length) }, [])
  const { count } = useStoreCart()

  const handleShare = async () => {
    let url = shareUrl
    if (!url && typeof window !== 'undefined') {
      try {
        const u = new URL(window.location.href)
        u.searchParams.delete('token')
        url = u.toString()
      } catch {
        url = window.location.href
      }
    }
    if (!url) return
    if (navigator.share) {
      try {
        await navigator.share({ title: pageName ? `${pageName} | INKognito` : 'INKognito Store', url })
      } catch {}
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareCopiado(true)
      setTimeout(() => setShareCopiado(false), 2000)
    } catch {}
  }

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-50 bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="h-16 md:h-20 flex items-center justify-between">

            {/* LOGO */}
            <Link to="/store" aria-label="Volver a INKognito Store" className="flex items-center gap-2">
              <img src={logoStore} alt="INKognito Store" className="w-12 h-12 md:w-14 md:h-14 object-contain" />
              {!logoOnly && (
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
              )}
            </Link>

            {/* NOMBRE DE PÁGINA */}
            <span className="hidden md:block text-sm tracking-[0.2em] text-zinc-500">
              {pageName}
            </span>

            {/* ACCIONES DERECHA */}
            <div className="flex items-center gap-2 sm:gap-3">
              <EcosystemAppLauncher current="store" theme="light" />
              {showShare && (
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Compartir página"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
                >
                  {shareCopiado ? (
                    <>
                      <Check size={16} className="text-emerald-600" />
                      <span className="text-[11px] font-bold text-emerald-700">Copiado</span>
                    </>
                  ) : (
                    <Share2 size={18} />
                  )}
                </button>
              )}

              {/* CARRITO + HAMBURGUESA — ocultos en móvil cuando la página ya
                  tiene su propio StoreMobileNav abajo (hideMobileActions). */}
              <div className={`${hideMobileActions ? 'hidden md:flex' : 'flex'} items-center gap-4`}>

              {/* MIS COMPRAS (2026-09-27) — mismo criterio que
                  NavbarStore.jsx: solo si este navegador ya guardó alguna. */}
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

              {!hideMenu && (
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="text-zinc-500 hover:text-[#C9A84C] transition-all duration-300"
                >
                  <span
                    className="inline-flex transition-transform duration-300 ease-in-out"
                    style={{ transform: menuOpen ? 'rotate(-90deg)' : 'rotate(0deg)' }}
                  >
                    <Menu size={20} />
                  </span>
                </button>
              )}
              </div>
            </div>

          </div>
        </div>

        {/* DROPDOWN — jerarquía por secciones (2026-09-16), mismo criterio
            que NavbarStore.jsx: Tiendas / Mi cuenta/perfil / módulos /
            Ecosistema y legal. */}
        {!hideMenu && menuOpen && (
          <>
            <div
              onClick={() => setMenuOpen(false)}
              className="hidden md:block fixed inset-0 top-20 bg-black/25 z-40"
            />
            <div className="fixed left-0 right-0 md:left-auto md:right-4 top-16 md:top-[84px] md:w-80 bg-white border-t md:border border-zinc-200 md:rounded-2xl md:shadow-2xl z-50 max-h-[calc(100vh-4rem)] md:max-h-[calc(100vh-6rem)] overflow-y-auto">
            <Link to="/store" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
              <Store size={16} className="flex-shrink-0" /> Inicio Store
            </Link>
            <Link to="/store/categorias" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
              <LayoutGrid size={16} className="flex-shrink-0" /> Categorías
            </Link>

            <div className="border-t border-zinc-100" />
            <p className="px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.2em] text-zinc-400">Tiendas</p>
            <Link to="/store/tiendas" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
              <Store size={16} className="flex-shrink-0" /> Tiendas verificadas
            </Link>
            <Link to="/tattoo-artist-colombia/tienda/unete" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
              <PlusCircle size={16} className="flex-shrink-0" /> Registrar mi tienda
            </Link>

            <div className="border-t border-zinc-100" />
            <p className="px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.2em] text-zinc-400">Mi cuenta/perfil</p>
            <button type="button" onClick={() => { setMenuOpen(false); irAMiTienda(navigate) }} className="flex items-center gap-3 w-full text-left px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
              <UserCircle size={16} className="flex-shrink-0" /> Mi Tienda
            </button>

            <div className="border-t border-zinc-100" />
            <p className="px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.2em] text-zinc-400">Ecosistema y legal</p>
            <Link to="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
              <Globe size={16} className="flex-shrink-0" /> Ecosistema
            </Link>
            <button type="button" onClick={() => { setMenuOpen(false); setLegalOpen('terminos') }} className="flex items-center gap-3 w-full text-left px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
              <FileText size={16} className="flex-shrink-0" /> Términos
            </button>
            <button type="button" onClick={() => { setMenuOpen(false); setLegalOpen('privacidad') }} className="flex items-center gap-3 w-full text-left px-6 py-4 text-xs tracking-[0.2em] text-zinc-500 hover:text-[#C9A84C] hover:bg-zinc-50 transition-all duration-300">
              <Shield size={16} className="flex-shrink-0" /> Privacidad
            </button>
          </div>
          </>
        )}
      </nav>

      <CartDrawerStore open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <MisComprasPanel open={comprasOpen} onClose={() => setComprasOpen(false)} />
      <LegalModal type={legalOpen} variant="ecosystem" onClose={() => setLegalOpen(null)} />
    </>
  )
}
