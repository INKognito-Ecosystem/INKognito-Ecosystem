import { useState } from 'react'
import { QrCode, Activity, Lock } from 'lucide-react'
import LegalModal from '../legal/LegalModal'

const GRID_PATTERN = {
  backgroundImage:
    'repeating-linear-gradient(0deg,transparent,transparent 39px,rgba(24,24,27,1) 39px,rgba(24,24,27,1) 40px),repeating-linear-gradient(90deg,transparent,transparent 39px,rgba(24,24,27,1) 39px,rgba(24,24,27,1) 40px)',
}

export default function FooterGym({ mostrarInfo = false, conTabBar = true }) {
  const [legalOpen, setLegalOpen] = useState(null)
  const padBottom = 'pb-3.5'

  return (
    <>
      <footer className={`relative overflow-hidden border-t border-zinc-200 bg-white px-4 sm:px-6 ${mostrarInfo ? `pt-6 md:pt-8 ${padBottom}` : `pt-3.5 ${padBottom}`}`}>
        <div className="absolute inset-0 opacity-[0.04]" style={GRID_PATTERN} />
        <div className="relative z-10 max-w-7xl mx-auto">

          {/* BLOQUE INSTITUCIONAL — solo en la Home de Gym System */}
          {mostrarInfo && (
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
              <div className="max-w-md">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-700 mb-1">
                  INKognito Gym System · Ecosistema INKognito
                </p>
                <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed">
                  Software de gestión para gimnasios, control de entradas por QR, seguimiento antropométrico, máquinas bajo pedido y recursos de entrenamiento.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-50 border border-zinc-200 text-zinc-700 text-[11px] font-semibold">
                  <QrCode size={13} className="text-zinc-800" />
                  Control de entradas QR
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-50 border border-zinc-200 text-zinc-700 text-[11px] font-semibold">
                  <Activity size={13} className="text-zinc-800" />
                  Control antropométrico
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-50 border border-zinc-200 text-zinc-700 text-[11px] font-semibold">
                  <Lock size={13} className="text-zinc-800" />
                  Pagos seguros
                </span>
              </div>
            </div>
          )}

          {/* LÍNEA INFERIOR / COPYRIGHT */}
          <div className={`${mostrarInfo ? 'border-t border-zinc-200 mt-5 pt-3.5' : ''} flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2`}>
            <p className="text-zinc-500 text-[10.5px] sm:text-xs text-center sm:text-left whitespace-nowrap">
              © {new Date().getFullYear()} INKognito Gym System. Todos los derechos reservados.
            </p>
            <div className="flex flex-wrap justify-center sm:justify-end items-center gap-x-5 gap-y-1 text-[11px] sm:text-xs">
              <button
                type="button"
                onClick={() => setLegalOpen('terminos')}
                className="text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
              >
                Términos
              </button>
              <button
                type="button"
                onClick={() => setLegalOpen('privacidad')}
                className="text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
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
