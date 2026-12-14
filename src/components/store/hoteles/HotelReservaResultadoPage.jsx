import { Link, useLoaderData } from 'react-router'
import { CheckCircle2, Clock, MapPin, ShieldCheck, ExternalLink, BedDouble } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import NavbarCategoryStore from '../NavbarCategoryStore'
import StoreMobileNav from '../StoreMobileNav'
import FooterStore from '../FooterStore'
import QrLocalImg from '../../artistas/QrLocalImg'
import { TEXTO_ESCNNA } from '../../../lib/storeHotel'
import { safeHttpUrl } from '../../../utils/safeUrl'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export async function loader({ request }) {
  const url = new URL(request.url)
  const reserva = url.searchParams.get('reserva')
  const t = url.searchParams.get('t')
  if (!reserva || !t) return { reserva: null }
  try {
    const res = await fetch(`${PANEL_URL}/api/hoteles-reserva-consulta?reserva=${encodeURIComponent(reserva)}&t=${encodeURIComponent(t)}`)
    if (!res.ok) return { reserva: null }
    return await res.json()
  } catch {
    return { reserva: null }
  }
}

export function meta() {
  return [{ title: 'Voucher de Reserva | Hoteles INKognito Store' }]
}

export default function HotelReservaResultadoPage() {
  const { reserva } = useLoaderData() || {}

  if (!reserva) {
    return (
      <div className="min-h-screen bg-white text-zinc-900 flex flex-col items-center justify-center p-6 text-center">
        <BedDouble size={40} className="text-zinc-300 mb-3" />
        <h1 className="text-lg font-black mb-1">No encontramos esta reserva</h1>
        <p className="text-xs text-zinc-500 mb-5">Verifica el enlace enviado a tu correo electrónico.</p>
        <Link to="/store/hoteles" className="px-5 py-2.5 rounded-full bg-zinc-900 text-[#E6C767] text-xs font-bold">
          Volver a Hoteles
        </Link>
      </div>
    )
  }

  const aprobada = reserva.estado === 'aprobado' || reserva.estado === 'checkin' || reserva.estado === 'completado'
  const ci = String(reserva.fecha_checkin).slice(0, 10)
  const co = String(reserva.fecha_checkout).slice(0, 10)
  const waMsg = encodeURIComponent(`Hola ${reserva.hotel_nombre}, acabo de reservar en INKognito Store con el código ${reserva.codigo_corto} (${reserva.habitacion_nombre}, del ${ci} al ${co}).`)
  const qrValue = `INKOGNITO-HOTEL|${reserva.codigo_corto}|${reserva.hotel_nombre}|${ci}|${co}`

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
      <NavbarCategoryStore pageName="Voucher de reserva" hideMobileActions logoOnly showShare />

      <main className="flex-1 pt-20 md:pt-24 pb-8 md:pb-10 px-4 max-w-md mx-auto w-full">
        <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
          <div className={`p-5 text-center ${aprobada ? 'bg-emerald-50 border-b border-emerald-200' : 'bg-amber-50 border-b border-amber-200'}`}>
            {aprobada ? <CheckCircle2 size={40} className="mx-auto text-emerald-600 mb-2" /> : <Clock size={40} className="mx-auto text-amber-600 mb-2" />}
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Código de reserva</p>
            <h1 className="text-2xl font-black text-zinc-900 tracking-tight">{reserva.codigo_corto}</h1>
            <p className="text-xs font-semibold text-zinc-700 mt-1">
              {aprobada ? '¡Tu estadía está confirmada!' : 'Estamos validando tu pago en Mercado Pago...'}
            </p>
          </div>

          <div className="p-5 space-y-4">
            {/* QR local para presentar en recepción */}
            <div className="flex flex-col items-center">
              <QrLocalImg value={qrValue} size={150} alt={`QR reserva ${reserva.codigo_corto}`} className="rounded-xl border border-zinc-200 p-2 bg-white" />
              <p className="text-[10px] text-zinc-400 mt-1.5">Presenta este código QR en recepción al momento de ingresar</p>
            </div>

            <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3.5 text-xs space-y-1.5">
              <p className="font-black text-sm text-zinc-900">{reserva.hotel_nombre}</p>
              <p className="text-zinc-600 font-semibold">{reserva.habitacion_nombre} · {reserva.huespedes} huésped(es)</p>
              <p className="text-zinc-600">Entrada: <strong>{ci}</strong> ({reserva.checkin_hora || '15:00'}) · Salida: <strong>{co}</strong> ({reserva.checkout_hora || '12:00'})</p>
              {reserva.hotel_direccion && (
                <p className="text-zinc-500 flex items-center gap-1">
                  <MapPin size={12} /> {reserva.hotel_direccion}, {reserva.hotel_municipio}
                </p>
              )}
              {reserva.rnt_numero && (
                <p className="text-emerald-700 font-semibold flex items-center gap-1">
                  <ShieldCheck size={12} /> RNT #{reserva.rnt_numero}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-zinc-200 p-3.5 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-zinc-500">Pagado online</span>
                <span className="font-bold text-zinc-900">${Number(reserva.total_pagado).toLocaleString('es-CO')} COP</span>
              </div>
              {reserva.saldo_en_sitio > 0 && (
                <div className="flex justify-between text-amber-800 font-bold">
                  <span>Saldo a pagar en recepción</span>
                  <span>${Number(reserva.saldo_en_sitio).toLocaleString('es-CO')} COP</span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {reserva.hotel_whatsapp && (
                <a
                  href={`https://wa.me/${reserva.hotel_whatsapp}?text=${waMsg}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <FaWhatsapp size={16} /> Escribir al hotel por WhatsApp
                </a>
              )}
              {safeHttpUrl(reserva.google_maps_url) && (
                <a
                  href={safeHttpUrl(reserva.google_maps_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-full border border-zinc-300 text-zinc-700 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  Cómo llegar <ExternalLink size={12} />
                </a>
              )}
            </div>

            <p className="text-[10px] text-zinc-400 leading-relaxed pt-2 border-t border-zinc-100">
              {TEXTO_ESCNNA}
            </p>
          </div>
        </div>
      </main>

      <FooterStore />
      <StoreMobileNav active="inicio" />
    </div>
  )
}
