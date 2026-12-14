import { useState } from 'react'
import { ShieldCheck, Truck, Lock } from 'lucide-react'
import LegalModal from '../legal/LegalModal'

const STRIPE_PATTERN = {
  backgroundImage: 'repeating-linear-gradient(45deg,transparent,transparent 19px,rgba(201,168,76,1) 19px,rgba(201,168,76,1) 20px)',
}

export default function FooterStore({ mostrarInfo = false, conTabBar = true }) {
  const [legalOpen, setLegalOpen] = useState(null)
  const padBottom = 'pb-3.5'

  return (
    <>
      <footer id="contacto" className={`relative overflow-hidden border-t border-zinc-200 bg-white px-4 sm:px-6 ${mostrarInfo ? `pt-6 md:pt-8 ${padBottom}` : `pt-3.5 ${padBottom}`}`}>
        <div className="absolute inset-0 opacity-[0.06]" style={STRIPE_PATTERN} />
        <div className="relative z-10 max-w-7xl mx-auto">

          {/* BLOQUE INSTITUCIONAL — solo en la Home de Store */}
          {mostrarInfo && (
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
              <div className="max-w-md">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9A7B2C] mb-1">
                  INKognito Store · Ecosistema INKognito
                </p>
                <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed">
                  Infraestructura digital de comercio local. Conectamos tiendas verificadas con compradores de forma directa, transparente y segura.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-50 border border-zinc-200 text-zinc-700 text-[11px] font-semibold">
                  <ShieldCheck size={13} className="text-[#9A7B2C]" />
                  Tiendas verificadas
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-50 border border-zinc-200 text-zinc-700 text-[11px] font-semibold">
                  <Truck size={13} className="text-[#9A7B2C]" />
                  Logística regional
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-50 border border-zinc-200 text-zinc-700 text-[11px] font-semibold">
                  <Lock size={13} className="text-[#9A7B2C]" />
                  Compra segura
                </span>
              </div>
            </div>
          )}

          {/* LÍNEA INFERIOR / COPYRIGHT */}
          <div className={`${mostrarInfo ? 'border-t border-zinc-200 mt-5 pt-3.5' : ''} flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2`}>
            <p className="text-zinc-500 text-[10.5px] sm:text-xs text-center sm:text-left whitespace-nowrap">
              © {new Date().getFullYear()} INKognito Store. Todos los derechos reservados.
            </p>
            <div className="flex flex-wrap justify-center sm:justify-end items-center gap-x-5 gap-y-1 text-[11px] sm:text-xs">
              <button
                type="button"
                onClick={() => setLegalOpen('terminos')}
                className="text-zinc-500 hover:text-[#9A7B2C] transition-colors cursor-pointer"
              >
                Términos
              </button>
              <button
                type="button"
                onClick={() => setLegalOpen('privacidad')}
                className="text-zinc-500 hover:text-[#9A7B2C] transition-colors cursor-pointer"
              >
                Privacidad
              </button>
              <span className="text-zinc-500">Desarrollado por INKognito</span>
            </div>
          </div>

        </div>
      </footer>
      <LegalModal type={legalOpen} variant="ecosystem" onClose={() => setLegalOpen(null)} />
    </>
  )
}
