import { createContext, useContext, useState } from 'react'
import { Link } from 'react-router'
import { Menu, ExternalLink } from 'lucide-react'
import PerfilCuentaHeader from './PerfilCuentaHeader'

// Navegación por pestañas para "Editar mi perfil" (artista, 2026-08-19,
// Jose: "deberían tener una especie de botón hamburguesa... tal como
// funciona el panel") — sidebar fijo en PC, botón ☰ que abre una lista a
// pantalla completa en móvil.
//
// v2 (2026-09-22, Jose: "el botón hamburguesa... la idea es que quede en
// esa esquina, pero dentro de la foto de portada, como lo hace Facebook")
// — antes el botón vivía en su propia barra gris arriba de la portada
// (fila completa, con el nombre de la pestaña activa); ahora es un círculo
// que se monta DENTRO de la portada (ver BotonMenuSecciones más abajo),
// así que este componente ya no dibuja ninguna barra propia — solo expone
// `abrir()` por contexto para que quien pinte la portada (o cualquier
// pestaña sin portada) decida dónde poner el botón. Quitar esa barra
// entera también es lo que deja la portada pegada al navbar sin hueco de
// por medio (el -mt-4 de abajo ya cancelaba el colchón del padre; antes
// caía sobre la barra, ahora cae directo sobre la portada).
//
// `children` es responsabilidad de quien llama: cada pestaña de contenido
// debe traer su propia clase `block`/`hidden` según `activeTab` — este
// componente solo pinta la navegación, nunca desmonta nada (así no se
// pierde texto ya escrito en otra pestaña al cambiar de sección). Cada
// pestaña SIN portada (Mis diseños, Reservas y agenda) debe montar su
// propio <BotonMenuSecciones /> en algún punto visible de su contenido —
// si no, en móvil no hay forma de volver a "Mi perfil".
const MenuSeccionesCtx = createContext({ abrir: () => {}, totalBadges: 0 })

// Para pestañas sin portada: el mismo botón, sin overlay de foto detrás.
export function useAbrirMenuSecciones() {
  const ctx = useContext(MenuSeccionesCtx)
  return ctx?.abrir || (() => {})
}

// Círculo ☰ reutilizable — mismo look tanto incrustado en la portada
// (fondo oscuro translúcido, como el botón "Portada" que ya vive en esa
// misma esquina opuesta) como suelto en una pestaña sin foto (className
// pisa el fondo/color para verse bien sobre blanco).
export function BotonMenuSecciones({ className = 'bg-black/50 text-white backdrop-blur-sm hover:bg-black/70' }) {
  const ctx = useContext(MenuSeccionesCtx)
  const abrir = ctx?.abrir || (() => {})
  const totalBadges = Number(ctx?.totalBadges || 0)
  const posClass = /\b(absolute|fixed|sticky)\b/.test(className) ? '' : 'relative'
  return (
    <button
      type="button"
      onClick={abrir}
      aria-label="Cambiar de sección"
      className={`${posClass} lg:hidden flex items-center justify-center w-9 h-9 rounded-full transition-colors ${className}`}
    >
      <Menu size={17} />
      {totalBadges > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B3202F] text-white text-[10px] font-black flex items-center justify-center leading-none shadow-sm ring-2 ring-white">
          {totalBadges > 99 ? '99+' : totalBadges}
        </span>
      )}
    </button>
  )
}

export default function EditarPerfilTabs({ tabs, activeTab, onChange, cuentaHeader = null, children }) {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [copiadoKey, setCopiadoKey] = useState(null)

  const elegir = (key) => {
    onChange(key)
    setMenuAbierto(false)
  }

  const compartirEnlace = async (key, share) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://inkognito-ecosystem.com'
    const url = `${origin}${share.path}`
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: share.title, text: share.text, url })
        return
      }
    } catch (err) {
      if (err?.name === 'AbortError') return
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopiadoKey(key)
      setTimeout(() => setCopiadoKey(null), 2000)
    } catch {}
  }

  const totalBadges = tabs.reduce((acc, t) => acc + (Number(t.badge || 0) > 0 ? Number(t.badge) : 0), 0)

  return (
    <MenuSeccionesCtx.Provider value={{ abrir: () => setMenuAbierto(true), totalBadges }}>
    <div className="lg:flex lg:gap-6 lg:items-start lg:px-4 -mt-4">
      {/* Overlay móvil a pantalla completa — solo aparece al presionar el
          botón ☰ de la portada. Cabecera: ← · Configuración del perfil · Avatar ▾ */}
      {menuAbierto && (
        <div className="lg:hidden fixed inset-0 z-50 bg-white flex flex-col">
          <PerfilCuentaHeader
            onBack={() => setMenuAbierto(false)}
            tipo={cuentaHeader?.tipo || 'artista'}
            nombre={cuentaHeader?.nombre || ''}
            foto={cuentaHeader?.foto || null}
            perfilPublicoPath={cuentaHeader?.perfilPublicoPath || '/tattoo-artist-colombia'}
            perfilPublicoUrl={cuentaHeader?.perfilPublicoUrl || ''}
            mpConectado={!!cuentaHeader?.mpConectado}
            gpsActivo={!!cuentaHeader?.gpsActivo}
            onAfterNavigate={() => setMenuAbierto(false)}
          />
          <nav className="flex-1 overflow-y-auto py-2 pb-[76px]">
            {tabs.map(({ key, label, icon: Icon, to, share, badge }) => (
              share ? (
                <button
                  key={key}
                  type="button"
                  onClick={() => compartirEnlace(key, share)}
                  className="w-full flex items-center gap-3 px-4 py-3.5 text-sm font-bold text-left text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <Icon size={18} />
                  <span>{copiadoKey === key ? 'Enlace copiado' : label}</span>
                </button>
              ) : to ? (
                <Link
                  key={key}
                  to={to}
                  onClick={() => setMenuAbierto(false)}
                  className="w-full flex items-center gap-3 px-4 py-3.5 text-sm font-bold text-left text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  <Icon size={18} />
                  <span className="flex-1">{label}</span>
                  <ExternalLink size={14} className="text-gray-300 flex-shrink-0" />
                </Link>
              ) : (
                <button
                  key={key}
                  type="button"
                  onClick={() => elegir(key)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-bold text-left transition-colors ${
                    key === activeTab ? 'text-gray-900 bg-gray-50' : 'text-gray-500'
                  }`}
                >
                  <Icon size={18} />
                  <span className="flex-1">{label}</span>
                  {Number(badge || 0) > 0 && (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#B3202F] text-white text-[10px] font-black flex items-center justify-center leading-none">
                      {badge > 99 ? '99+' : badge}
                    </span>
                  )}
                </button>
              )
            ))}
          </nav>
        </div>
      )}

      {/* Sidebar fijo en PC */}
      <nav className="hidden lg:block lg:w-56 lg:flex-shrink-0 lg:sticky lg:top-24 space-y-1">
        {tabs.map(({ key, label, icon: Icon, to, share, badge }) => (
          share ? (
            <button
              key={key}
              type="button"
              onClick={() => compartirEnlace(key, share)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold text-left text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <Icon size={15} className="flex-shrink-0" />
              <span>{copiadoKey === key ? 'Enlace copiado' : label}</span>
            </button>
          ) : to ? (
            <Link
              key={key}
              to={to}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold text-left text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <Icon size={15} className="flex-shrink-0" />
              <span className="flex-1">{label}</span>
              <ExternalLink size={12} className="text-gray-300 flex-shrink-0" />
            </Link>
          ) : (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold text-left transition-colors ${
                key === activeTab ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Icon size={15} className="flex-shrink-0" />
              <span className="flex-1 truncate">{label}</span>
              {Number(badge || 0) > 0 && (
                <span className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-black flex items-center justify-center leading-none ${
                  key === activeTab ? 'bg-white text-gray-900' : 'bg-[#B3202F] text-white'
                }`}>
                  {badge > 99 ? '99+' : badge}
                </span>
              )}
            </button>
          )
        ))}
      </nav>

      <div className="flex-1 min-w-0">
        {children}
      </div>
    </div>
    </MenuSeccionesCtx.Provider>
  )
}
