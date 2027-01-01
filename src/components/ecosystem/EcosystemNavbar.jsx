import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import { Info, Store, Truck, UserCircle, FileText, Shield, Sparkles, Layers, Compass, X } from 'lucide-react'
import inkognitoLogo from '../../assets/ecosystem/logo.png'
import LegalModal from '../legal/LegalModal'
import JoinEcosystemModal from '../common/JoinEcosystemModal'
import MiCuentaModal from '../common/MiCuentaModal'
import { irAMiSuple } from '../../lib/supleTienda'
import { irAMiGimnasio } from '../../lib/gymSystem'

export default function EcosystemNavbar({ logoFilter = null, showTagline = false, mobileLight = false, hideMenu = false, hideLogo = false }) {
  const navigate = useNavigate()
  const [menuOpen,  setMenuOpen]  = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [joinOpen,  setJoinOpen]  = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [scrolled,  setScrolled]  = useState(false)
  const [legalOpen, setLegalOpen] = useState(null)

  useEffect(() => {
    document.body.style.overflow = (menuOpen || aboutOpen || joinOpen || accountOpen || legalOpen) ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen, aboutOpen, joinOpen, accountOpen, legalOpen])

  useEffect(() => {
    if (!menuOpen && !aboutOpen && !joinOpen && !accountOpen && !legalOpen) return
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return
      if (legalOpen) setLegalOpen(null)
      else if (accountOpen) setAccountOpen(false)
      else if (joinOpen) setJoinOpen(false)
      else if (aboutOpen) setAboutOpen(false)
      else setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen, aboutOpen, joinOpen, accountOpen, legalOpen])

  useEffect(() => {
    if (!showTagline) return
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [showTagline])

  const openAbout = () => setAboutOpen(true)

  return (
    <>
      {/* NAVBAR */}
      <nav className={`fixed top-0 left-0 right-0 z-[75] flex items-center justify-between pl-2 pr-6 py-4 transition-colors duration-300 ${menuOpen ? 'bg-white md:bg-transparent' : 'bg-transparent'}`}>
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

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menú de navegación"
        className={`fixed inset-y-0 right-0 left-0 md:left-auto h-screen w-full md:w-[380px] bg-white md:border-l md:border-zinc-200 md:shadow-2xl z-[70] flex flex-col overflow-y-auto transition-transform duration-[350ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
          menuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center pl-2 pr-6 py-4 flex-shrink-0">
          <img src={inkognitoLogo} alt="" aria-hidden="true" className="h-[52px] w-auto object-contain" style={{ filter: 'brightness(0)' }} />
        </div>

        <div className="w-full max-w-2xl mx-auto flex flex-col flex-1 min-h-0 px-6 md:px-10">
          <nav className="flex flex-col gap-1">

          <MenuSectionLabel>Ecosistema & marca</MenuSectionLabel>
          <MenuLink icon={Info} label="Sobre INKognito" onClick={openAbout} />

          <MenuDivider />

          <MenuSectionLabel>Aliados & logística</MenuSectionLabel>
          <MenuLink icon={Store} label="Unirme / Registrar mi negocio" onClick={() => setJoinOpen(true)} />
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
          <MenuLink icon={UserCircle} label="Mi cuenta / perfil" onClick={() => setAccountOpen(true)} />

          <MenuDivider />

          <MenuSectionLabel>Comunidad & legal</MenuSectionLabel>
          <MenuLink icon={FileText} label="Términos y condiciones" onClick={() => setLegalOpen('terminos')} />
            <MenuLink icon={Shield} label="Política de privacidad" onClick={() => setLegalOpen('privacidad')} />
          </nav>

          <div className="mt-auto border-t border-zinc-200 pt-6 pb-6">
            <p className="text-zinc-400 text-[10px] tracking-[0.2em] uppercase text-center">
              INKognito Ecosystem © {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </div>

      {/* MODAL SELECTOR VISUAL DE REGISTRO (compartido con EcosystemAppLauncher) */}
      <JoinEcosystemModal
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
        onNavigate={() => setMenuOpen(false)}
      />

      {/* MODAL MI CUENTA UNIFICADO CON GOOGLE */}
      <MiCuentaModal
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        onNavigate={() => setMenuOpen(false)}
        onOpenJoin={() => setJoinOpen(true)}
      />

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
              title: 'Identidad y origen',
              text: 'Nacimos en Chigorodó, Urabá, Antioquia (Colombia), bajo tres principios innegociables: arte, disciplina e identidad. Somos una plataforma tecnológica colombiana desarrollada con ingeniería propia para profesionalizar, conectar y escalar negocios independientes en todo el país.',
            },
            {
              num: '02',
              icon: Layers,
              title: 'Qué integra el ecosistema',
              text: 'Seis verticales conectadas sobre un mismo núcleo seguro: directorio nacional de tatuadores y estudios (INK), distribución B2B de insumos (Supply), comercio multitenant y reservas de hoteles con RNT (Store), suplementación deportiva (Suple), software SaaS con acceso QR y antropometría para gimnasios (Gym System) y red logística con envíos nacionales (Ruta del Golfo).',
            },
            {
              num: '03',
              icon: Compass,
              title: 'Estándar y visión',
              text: 'Operamos con pagos directos sin retención de fondos (Mercado Pago Split), validación de NIT, mapas interactivos y notificaciones oficiales por WhatsApp. Nuestra visión es consolidar, desde Chigorodó y Urabá para toda Colombia, la infraestructura digital más confiable para el comercio, el talento y los servicios.',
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
