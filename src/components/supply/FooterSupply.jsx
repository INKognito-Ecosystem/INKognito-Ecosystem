import { useState } from 'react'
import { ShieldCheck, Truck, Lock } from 'lucide-react'
import LegalModal from '../legal/LegalModal'

const DOT_PATTERN = {
  backgroundImage: 'radial-gradient(rgba(161,161,170,1) 1px, transparent 1px)',
  backgroundSize: '18px 18px',
}

export default function FooterSupply({ light = true, mostrarInfo = false, conTabBar = true }) {
  const [legalOpen, setLegalOpen] = useState(null)
  const isLight = light !== false
  const padBottom = 'pb-3.5'

  return (
    <>
      <footer
        id="contacto"
        className={`relative overflow-hidden border-t px-4 sm:px-6 ${
          isLight ? 'border-zinc-200 bg-white' : 'border-zinc-900 bg-zinc-950'
        } ${mostrarInfo ? `pt-6 md:pt-8 ${padBottom}` : `pt-3.5 ${padBottom}`}`}
      >
        <div className={`absolute inset-0 ${isLight ? 'opacity-[0.05]' : 'opacity-[0.11]'}`} style={DOT_PATTERN} />
        <div className="relative z-10 max-w-7xl mx-auto">

          {/* BLOQUE INSTITUCIONAL — solo en la Home de Supply */}
          {mostrarInfo && (
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="max-w-md">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-blue-600 mb-1">
                  INKognito Supply · Ecosistema INKognito
                </p>
                <p className={`${isLight ? 'text-zinc-600' : 'text-zinc-400'} text-xs sm:text-sm leading-relaxed`}>
                  Infraestructura digital de distribución profesional. Conectamos tatuadores y estudios con proveedores verificados en toda Colombia.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold ${isLight ? 'bg-zinc-50 border-zinc-200 text-zinc-700' : 'bg-zinc-900 border-zinc-800 text-zinc-300'}`}>
                  <ShieldCheck size={13} className="text-blue-600" />
                  Proveedores verificados
                </span>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold ${isLight ? 'bg-zinc-50 border-zinc-200 text-zinc-700' : 'bg-zinc-900 border-zinc-800 text-zinc-300'}`}>
                  <Truck size={13} className="text-blue-600" />
                  Despacho nacional
                </span>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold ${isLight ? 'bg-zinc-50 border-zinc-200 text-zinc-700' : 'bg-zinc-900 border-zinc-800 text-zinc-300'}`}>
                  <Lock size={13} className="text-blue-600" />
                  Compra segura
                </span>
              </div>
            </div>
          )}

          {/* LÍNEA INFERIOR / COPYRIGHT */}
          <div className={`${mostrarInfo ? `border-t ${isLight ? 'border-zinc-200' : 'border-zinc-800'} mt-5 pt-3.5` : ''} flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2`}>
            <p className={`${isLight ? 'text-zinc-500' : 'text-zinc-500'} text-[10.5px] sm:text-xs text-center sm:text-left whitespace-nowrap`}>
              © {new Date().getFullYear()} INKognito Supply. Todos los derechos reservados.
            </p>
            <div className="flex flex-wrap justify-center sm:justify-end items-center gap-x-5 gap-y-1 text-[11px] sm:text-xs">
              <button
                type="button"
                onClick={() => setLegalOpen('terminos')}
                className={`${isLight ? 'text-zinc-500 hover:text-blue-600' : 'text-zinc-400 hover:text-white'} transition-colors cursor-pointer`}
              >
                Términos
              </button>
              <button
                type="button"
                onClick={() => setLegalOpen('privacidad')}
                className={`${isLight ? 'text-zinc-500 hover:text-blue-600' : 'text-zinc-400 hover:text-white'} transition-colors cursor-pointer`}
              >
                Privacidad
              </button>
              <span className="text-zinc-400">Desarrollado por INKognito</span>
            </div>
          </div>

        </div>
      </footer>
      <LegalModal type={legalOpen} variant="ecosystem" onClose={() => setLegalOpen(null)} />
    </>
  )
}
