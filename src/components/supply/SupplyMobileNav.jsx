import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Home, LayoutGrid, ShoppingCart, Menu as MenuIcon, Store, PlusCircle, GraduationCap, Globe, FileText, Shield, UserCircle, Package } from 'lucide-react'
import CategoriesGridIcon from '../CategoriesGridIcon'
import { useSupplyCart } from '../../contexts/SupplyCartContext'
import CartDrawerSupply from './CartDrawerSupply'
import LegalModal from '../legal/LegalModal'
import MisComprasPanel from '../pedido/MisComprasPanel'
import logoSupply from '../../assets/milogo/supply.webp'
import { irAMiSupply } from '../../lib/supplyTienda'
import { leerMisCompras } from '../../lib/misCompras'
import MobileNavPerfilAvatar from '../common/MobileNavPerfilAvatar'

export default function SupplyMobileNav({ active = null, light = false }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const isCategoriasPage = pathname === '/supply/categorias'
  const { count } = useSupplyCart()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [legalOpen, setLegalOpen] = useState(null)
  const [comprasOpen, setComprasOpen] = useState(false)
  const [misComprasCount, setMisComprasCount] = useState(0)
  useEffect(() => { setMisComprasCount(leerMisCompras().length) }, [])

  const tab = () => (light ? 'text-black' : 'text-zinc-500')
  const barBg = light ? 'bg-white/95' : 'bg-black/95'
  const barBorder = light ? 'border-blue-500/20' : 'border-blue-500/20'
  const cartIconClass = light ? 'text-black' : 'text-zinc-500'
  const menuBg = light ? 'bg-white' : 'bg-zinc-950'
  const menuHeaderBorder = light ? 'border-zinc-200' : 'border-zinc-900'
  const menuText = light ? 'text-zinc-900' : 'text-white'
  const menuItemText = light ? 'text-zinc-800' : 'text-zinc-200'
  const menuLabelText = light ? 'text-zinc-400' : 'text-zinc-500'
  const menuDividerBorder = light ? 'border-zinc-100' : 'border-zinc-900'

  return (
    <>
      <div data-mobile-bottom-nav="true" className={`md:hidden fixed bottom-0 left-0 right-0 z-[60] flex justify-around items-center ${barBg} backdrop-blur-md border-t ${barBorder} py-2.5`}>
        <Link to="/supply" prefetch="viewport" className={`flex flex-col items-center gap-1 ${tab('inicio')}`}>
          <Home size={19} />
          <span className="text-[9px] font-bold uppercase tracking-wide">Inicio</span>
        </Link>
        <Link
          to="/supply/categorias"
          prefetch="viewport"
          onClick={(e) => {
            if (isCategoriasPage) {
              e.preventDefault()
              if (window.history.length > 1) navigate(-1)
              else navigate('/supply')
            }
          }}
          className={`flex flex-col items-center gap-1 ${tab('categorias')}`}
        >
          <CategoriesGridIcon open={isCategoriasPage && !drawerOpen && !menuOpen} size={19} />
          <span className="text-[9px] font-bold uppercase tracking-wide">Categorías</span>
        </Link>
        <MobileNavPerfilAvatar modulo="supply" onBeforeNavigate={() => setMenuOpen(false)} />
        <button data-cart-target="supply" onClick={() => setDrawerOpen(true)} className={`relative flex flex-col items-center gap-1 ${cartIconClass}`}>
          <ShoppingCart size={19} />
          {count > 0 && (
            <span className="absolute -top-1 right-1 w-3.5 h-3.5 rounded-full bg-blue-500 text-white text-[8px] font-black flex items-center justify-center">
              {count > 9 ? '9+' : count}
            </span>
          )}
          <span className="text-[9px] font-bold uppercase tracking-wide">Carrito</span>
        </button>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
          className={`flex flex-col items-center gap-1 ${cartIconClass}`}
        >
          <span
            className="inline-flex transition-transform duration-300 ease-in-out"
            style={{ transform: menuOpen ? 'rotate(-90deg)' : 'rotate(0deg)' }}
          >
            <MenuIcon size={19} />
          </span>
          <span className="text-[9px] font-bold uppercase tracking-wide">Menú</span>
        </button>
      </div>

      <CartDrawerSupply open={drawerOpen} onClose={() => setDrawerOpen(false)} light={light} />

      <div
        aria-hidden={!menuOpen}
        className={`md:hidden fixed inset-0 z-50 ${menuBg} flex flex-col transition-transform duration-[350ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${menuOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'}`}
      >
          <div className={`flex-shrink-0 flex items-center px-5 py-4 border-b ${menuHeaderBorder}`}>
            <div className="flex items-center gap-2">
              <img src={logoSupply} alt="INKognito Supply" className="w-12 h-12 object-contain" />
              <span className={`text-xs font-black ${menuText}`}>Menú</span>
            </div>
          </div>
          {/* pb-[70px]: la barra inferior queda visible encima del menú, así
              que el último ítem no debe quedar tapado por ella. */}
          <div className="flex-1 overflow-y-auto pb-[70px]">
            {misComprasCount > 0 && (
              <>
                <p className={`px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.15em] ${menuLabelText}`}>Tus compras</p>
                <button type="button" onClick={() => { setMenuOpen(false); setComprasOpen(true) }} className={`flex items-center gap-3 w-full text-left px-6 py-4 text-[15px] font-medium ${menuItemText}`}>
                  <Package size={18} className="flex-shrink-0" />
                  Mis compras
                </button>
                <div className={`border-t ${menuDividerBorder}`} />
              </>
            )}
            <p className={`px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.15em] ${menuLabelText}`}>Proveedores</p>
            <Link to="/supply/proveedores" onClick={() => setMenuOpen(false)} className={`flex items-center gap-3 px-6 py-4 text-[15px] font-medium ${menuItemText}`}>
              <Store size={18} className="flex-shrink-0" />
              Tiendas verificadas
            </Link>
            <Link to="/supply/proveedores/unete" onClick={() => setMenuOpen(false)} className={`flex items-center gap-3 px-6 py-4 text-[15px] font-medium ${menuItemText}`}>
              <PlusCircle size={18} className="flex-shrink-0" />
              Registrar mi Supply
            </Link>

            <div className={`border-t ${menuDividerBorder}`} />
            <p className={`px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.15em] ${menuLabelText}`}>Aprende</p>
            <Link to="/supply/aprende/cursos" onClick={() => setMenuOpen(false)} className={`flex items-center gap-3 px-6 py-4 text-[15px] font-medium ${menuItemText}`}>
              <GraduationCap size={18} className="flex-shrink-0" />
              Educación para el artista
            </Link>

            <div className={`border-t ${menuDividerBorder}`} />
            <p className={`px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.15em] ${menuLabelText}`}>Mi cuenta/perfil</p>
            <button type="button" onClick={() => { setMenuOpen(false); irAMiSupply(navigate) }} className={`flex items-center gap-3 w-full text-left px-6 py-4 text-[15px] font-medium ${menuItemText}`}>
              <UserCircle size={18} className="flex-shrink-0" />
              Mi Supply
            </button>

            <div className={`border-t ${menuDividerBorder}`} />
            <p className={`px-6 pt-5 pb-1 text-[11px] font-black tracking-[0.15em] ${menuLabelText}`}>Ecosistema y legal</p>
            <Link to="/" onClick={() => setMenuOpen(false)} className={`flex items-center gap-3 px-6 py-4 text-[15px] font-medium ${menuItemText}`}>
              <Globe size={18} className="flex-shrink-0" />
              Ecosistema
            </Link>
            <button type="button" onClick={() => { setMenuOpen(false); setLegalOpen('terminos') }} className={`flex items-center gap-3 w-full text-left px-6 py-4 text-[15px] font-medium ${menuItemText}`}>
              <FileText size={18} className="flex-shrink-0" />
              Términos
            </button>
            <button type="button" onClick={() => { setMenuOpen(false); setLegalOpen('privacidad') }} className={`flex items-center gap-3 w-full text-left px-6 py-4 text-[15px] font-medium ${menuItemText}`}>
              <Shield size={18} className="flex-shrink-0" />
              Privacidad
            </button>
          </div>
        </div>

      <LegalModal type={legalOpen} variant="ecosystem" onClose={() => setLegalOpen(null)} />
      <MisComprasPanel open={comprasOpen} onClose={() => setComprasOpen(false)} />
    </>
  )
}
