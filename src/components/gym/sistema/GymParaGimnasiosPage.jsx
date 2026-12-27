import { Link } from 'react-router'
import { QrCode, Activity, Wallet, Store, Check, ArrowRight, ArrowLeft, Dumbbell } from 'lucide-react'
import NavbarGym from '../NavbarGym'
import GymMobileNav from '../GymMobileNav'
import FooterGym from '../FooterGym'
import { PLANES_SAAS_GYM } from '../../../lib/gymSystem'

export function meta() {
  return [
    { title: 'Software para Gimnasios | INKognito Gym System' },
    { name: 'description', content: 'Control de entradas con QR imprimible, seguimiento antropométrico con cámara web, pagos de mensualidades y tienda conectada en INKognito Suple.' },
  ]
}

const PILARES = [
  {
    icon: QrCode,
    titulo: 'Control de entradas con QR y alerta en vivo',
    desc: 'Imprime el QR oficial de tu gimnasio o ábrelo en una tablet. Los alumnos lo escanean con su celular al llegar y si alguien está vencido, salta una alerta roja instantánea en tu panel.',
  },
  {
    icon: Activity,
    titulo: 'Antropometría + cámara web integrada',
    desc: 'Registra peso, IMC automático, % de grasa y perímetros. Toma fotos de evidencia directo desde la cámara web sin llenar el celular del entrenador y compara Inicial vs. Actual.',
  },
  {
    icon: Wallet,
    titulo: 'Pagos en caja y mensualidades online',
    desc: 'Registra pagos en efectivo, Nequi o transferencia con renovación automática de días, o conecta Mercado Pago para que tus alumnos renueven desde su portal.',
  },
  {
    icon: Store,
    titulo: 'Tienda conectada en INKognito Suple',
    desc: 'Activa con un clic tu tienda de suplementos deportivos usando los mismos datos de tu gimnasio y vende proteínas, creatinas y accesorios a tus alumnos y a toda la región.',
  },
]

export default function GymParaGimnasiosPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
      <NavbarGym />

      <main className="flex-1 pt-20 md:pt-24 pb-8 md:pb-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <Link to="/gym" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 mb-5">
            <ArrowLeft size={14} /> Volver a Gym System
          </Link>

          {/* Hero B2B para dueños de gimnasio */}
          <div className="rounded-3xl bg-zinc-950 text-white p-6 sm:p-10 mb-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-400">
              INKognito Gym System · Para dueños y administradores
            </p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mt-2 max-w-2xl">
              Control total de tu gimnasio en un solo panel, sin torniquetes ni papel
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mt-3 max-w-xl">
              Diseñado para gimnasios reales en Colombia: controla accesos, vencimientos, valoraciones físicas, caja diaria y ventas de suplementación desde cualquier celular o computador.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-6">
              <Link
                to="/gym/registrar"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-black tracking-wider transition-colors"
              >
                Registrar mi gimnasio <ArrowRight size={14} />
              </Link>
              <Link
                to="/gym/mi-gimnasio"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/25 hover:border-white/50 text-white text-xs font-bold tracking-wider transition-colors"
              >
                Ya tengo cuenta · Mi Gimnasio
              </Link>
            </div>
          </div>

          {/* 4 Pilares */}
          <section className="mb-12">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-400">Qué incluye el sistema</p>
            <h2 className="text-xl sm:text-2xl font-black text-zinc-900 mt-1 mb-5">
              Todo lo que necesitas para operar y fidelizar alumnos
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {PILARES.map((p) => {
                const Icon = p.icon
                return (
                  <div key={p.titulo} className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5 flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center flex-shrink-0">
                      <Icon size={18} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-zinc-900">{p.titulo}</h3>
                      <p className="text-xs text-zinc-600 leading-relaxed mt-1">{p.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Planes claros */}
          <section className="mb-8">
            <div className="text-center mb-7">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-400">Planes para gimnasios</p>
              <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 mt-1">Elige el plan ideal para tu gimnasio</h2>
              <p className="text-xs sm:text-sm text-zinc-500 mt-1.5 max-w-xl mx-auto">
                Empieza con <strong>14 días de prueba gratis</strong> sin tarjeta. Renueva o cambia de plan cuando quieras desde tu panel por Mercado Pago.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {PLANES_SAAS_GYM.map((plan) => (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-6 border flex flex-col justify-between ${
                    plan.destacado ? 'bg-zinc-900 text-white border-zinc-900 shadow-lg' : 'bg-white text-zinc-900 border-zinc-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-black">{plan.nombre}</h3>
                      {plan.destacado && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white text-zinc-900">
                          Recomendado
                        </span>
                      )}
                    </div>
                    <p className={`text-xs mt-0.5 ${plan.destacado ? 'text-zinc-400' : 'text-zinc-500'}`}>{plan.limite}</p>
                    <p className="text-3xl font-black mt-4">
                      ${plan.precio.toLocaleString('es-CO')} <span className={`text-xs font-semibold ${plan.destacado ? 'text-zinc-400' : 'text-zinc-500'}`}>/ mes</span>
                    </p>
                    <ul className="mt-4 space-y-2 text-xs">
                      {plan.items.map((it) => (
                        <li key={it} className="flex items-start gap-2">
                          <Check size={14} className={`mt-0.5 flex-shrink-0 ${plan.destacado ? 'text-emerald-400' : 'text-emerald-600'}`} />
                          <span className={plan.destacado ? 'text-zinc-200' : 'text-zinc-700'}>{it}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    to={`/gym/registrar?plan=${plan.id}`}
                    className={`mt-6 w-full py-3 rounded-full text-center text-xs font-black tracking-wide transition-colors ${
                      plan.destacado ? 'bg-white text-zinc-950 hover:bg-zinc-200' : 'bg-zinc-900 text-white hover:bg-black'
                    }`}
                  >
                    Probar 14 días gratis · {plan.nombre}
                  </Link>
                </div>
              ))}
            </div>
          </section>

          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center flex-shrink-0">
                <Dumbbell size={18} />
              </div>
              <div>
                <p className="text-xs font-black text-zinc-900">¿Quieres ver cómo aparece tu gimnasio al público?</p>
                <p className="text-[11px] text-zinc-500">Explora el directorio donde los usuarios buscan gimnasios por municipio.</p>
              </div>
            </div>
            <Link to="/gym/gimnasios" className="px-4 py-2 rounded-full border border-zinc-300 bg-white hover:bg-zinc-100 text-xs font-bold text-zinc-800">
              Ver directorio de gimnasios →
            </Link>
          </div>

          <p className="text-center text-xs text-zinc-500 pt-1">
            ¿Administras varias sedes, cadenas o buscas un convenio corporativo? Escríbenos a{' '}
            <a href="mailto:alianzas@inkognito-ecosystem.com?subject=Alianza%20Corporativa%20—%20INKognito%20Gym%20System" className="font-bold text-zinc-800 hover:underline">
              alianzas@inkognito-ecosystem.com
            </a>
          </p>
        </div>
      </main>

      <FooterGym />
      <GymMobileNav active="inicio" />
    </div>
  )
}
