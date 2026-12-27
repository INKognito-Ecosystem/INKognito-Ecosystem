import { useRef, useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import { BedDouble, Camera, CheckCircle2, LoaderCircle, ShieldCheck, ArrowLeft, ImagePlus, X } from 'lucide-react'
import NavbarCategoryStore from '../NavbarCategoryStore'
import StoreMobileNav from '../StoreMobileNav'
import FooterStore from '../FooterStore'
import ComboboxBuscable from '../../artistas/ComboboxBuscable'
import SelectLimpio from '../../common/SelectLimpio'
import TurnstileWidget, { tieneTurnstileKey } from '../../common/TurnstileWidget'
import GoogleRegistroGate, { GoogleVerificadoPill } from '../../common/GoogleRegistroGate'
import { SelectorPinMapa } from '../../common/MapaUbicacion'
import { subirImagenMedia } from '../../../lib/mediaUpload'
import { DEPARTAMENTOS, MUNICIPIOS_POR_DEPARTAMENTO } from '../../../data/colombiaGeo'
import { AMENIDADES_HOTEL, TIPOS_ALOJAMIENTO, POLITICAS_CANCELACION, TEXTO_ESCNNA } from '../../../lib/storeHotel'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

export async function loader() {
  try {
    const res = await fetch(`${PANEL_URL}/api/upload-config`)
    if (!res.ok) return { cloud_name: null, upload_preset: null }
    return await res.json()
  } catch {
    return { cloud_name: null, upload_preset: null }
  }
}

export function meta() {
  return [
    { title: 'Registrar mi Hotel | INKognito Store' },
    { name: 'description', content: 'Registra tu hotel, hostal o cabaña en INKognito Store y recibe reservas online directas con Mercado Pago.' },
  ]
}

export default function HotelRegistroPage() {
  const { cloud_name, upload_preset, turnstile_site_key } = useLoaderData() || {}
  const usaTurnstile = tieneTurnstileKey(turnstile_site_key)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const [captchaA] = useState(() => Math.floor(Math.random() * 8) + 2)
  const [captchaB] = useState(() => Math.floor(Math.random() * 7) + 2)
  const [captchaRespuesta, setCaptchaRespuesta] = useState('')
  const [form, setForm] = useState({
    nombre: '',
    tipo_alojamiento: 'hotel',
    rnt_numero: '',
    departamento: 'Antioquia',
    municipio: '',
    direccion: '',
    lat: null,
    lng: null,
    whatsapp: '',
    email: '',
    bio: '',
    foto_portada: '',
    logo_url: '',
    amenidades: ['ac', 'wifi'],
    checkin_hora: '15:00',
    checkout_hora: '12:00',
    politica_cancelacion: 'moderada',
    modalidad_cobro: 'ambas',
    porcentaje_anticipo: 30,
    sitio_web: '',
  })
  const [aceptaDeclaracion, setAceptaDeclaracion] = useState(false)
  const [subiendoCampo, setSubiendoCampo] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [panelUrlGoogle, setPanelUrlGoogle] = useState(null)
  const [pasoFormulario, setPasoFormulario] = useState(false)
  const [error, setError] = useState(null)
  const portadaRef = useRef(null)
  const logoRef = useRef(null)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const municipiosDisponibles = form.departamento ? (MUNICIPIOS_POR_DEPARTAMENTO[form.departamento] || []) : []

  const toggleAmenidad = (key) => {
    setForm((f) => ({
      ...f,
      amenidades: f.amenidades.includes(key)
        ? f.amenidades.filter((x) => x !== key)
        : [...f.amenidades, key],
    }))
  }

  const subirFoto = async (file, campo = 'foto_portada') => {
    if (!file) return
    setSubiendoCampo(campo)
    setError(null)
    try {
      const url = await subirImagenMedia(file, {
        folder: 'inkognito-hoteles',
        cloud_name,
        upload_preset,
        maxDimension: campo === 'logo_url' ? 800 : 1600,
      })
      setForm((f) => ({ ...f, [campo]: url }))
    } catch {
      setError('No pudimos subir la imagen — intenta de nuevo.')
    } finally {
      setSubiendoCampo(null)
    }
  }

  const enviar = async (e) => {
    e.preventDefault()
    setError(null)
    if (!form.nombre.trim() || !form.rnt_numero.trim() || !form.municipio || !form.whatsapp.trim() || !form.email.trim()) {
      setError('Nombre, RNT, municipio, WhatsApp y correo son obligatorios.')
      return
    }
    if (!aceptaDeclaracion) {
      setError('Debes aceptar la declaración legal de RNT, TRA/SIRE y prevención ESCNNA.')
      return
    }
    if (usaTurnstile) {
      if (!turnstileToken) {
        setError('Completa la verificación de seguridad antes de enviar.')
        return
      }
    } else if (Number(captchaRespuesta) !== captchaA + captchaB) {
      setError('La respuesta de verificación matemática no es correcta.')
      return
    }
    setEnviando(true)
    try {
      const res = await fetch(`${PANEL_URL}/api/estudios-solicitud`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          tipo: 'hotel',
          turnstile_token: turnstileToken || undefined,
          captcha_a: captchaA,
          captcha_b: captchaB,
          captcha_respuesta: captchaRespuesta,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No pudimos enviar el registro.')
      if (data.verificado_google && data.panel_url) setPanelUrlGoogle(data.panel_url)
      setEnviado(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setError(err.message || 'No pudimos completar el registro.')
      setTurnstileResetKey((k) => k + 1)
    } finally {
      setEnviando(false)
    }
  }

  const inputClass = 'w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#C9A84C] transition-colors'
  const labelClass = 'block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1.5'

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
      <NavbarCategoryStore pageName="Registrar mi hotel" hideMobileActions logoOnly showShare />

      <main className="flex-1 pt-20 md:pt-24 pb-8 md:pb-10 px-4 max-w-2xl mx-auto w-full">
        <Link
          to="/store/hoteles"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 mb-4"
        >
          <ArrowLeft size={14} /> Volver a Hoteles
        </Link>

        {enviado ? (
          <div className="-mx-4 md:mx-0 rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-zinc-50 px-4 py-7 md:p-7 text-center">
            <CheckCircle2 size={46} className="mx-auto mb-3 text-emerald-600" />
            <h1 className="text-xl font-black text-zinc-900 mb-2">
              {panelUrlGoogle ? '¡Hotel registrado y verificado!' : '¡Revisa tu correo!'}
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed max-w-md mx-auto">
              {panelUrlGoogle ? (
                <>
                  Tu correo <strong>{form.email}</strong> quedó verificado con Google al instante. Ya puedes entrar a tu panel para cargar habitaciones y conectar Mercado Pago mientras validamos tu <strong>RNT ({form.rnt_numero})</strong>.
                </>
              ) : (
                <>
                  Enviamos un enlace de confirmación a <strong>{form.email}</strong>. Al confirmarlo entrarás directo a tu panel para cargar tus habitaciones y conectar Mercado Pago mientras validamos tu <strong>RNT ({form.rnt_numero})</strong>.
                </>
              )}
            </p>
            {panelUrlGoogle && (
              <div className="mt-5">
                <Link
                  to={panelUrlGoogle}
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-zinc-900 hover:bg-black text-[#E6C767] text-xs font-black transition-colors"
                >
                  Entrar a mi panel de hotel →
                </Link>
              </div>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/store/hoteles" className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-bold">
                Ir a Hoteles
              </Link>
              <Link to="/store/hoteles/mi-hotel" className="px-5 py-2.5 rounded-full border border-zinc-300 text-zinc-700 text-xs font-bold">
                Entrar a Mi Hotel
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A7B2C]">
                INKognito Store · Hoteles y Hospedaje
              </p>
              <h1 className="text-xl sm:text-2xl font-black text-zinc-900 flex items-center gap-2 mt-1">
                <BedDouble size={22} className="text-[#9A7B2C]" />
                Registra tu hotel o hospedaje
              </h1>
              <p className="text-xs sm:text-sm text-zinc-500 mt-1.5 leading-relaxed">
                Recibe reservas directas con pago online (anticipo o 100%) mediante Mercado Pago Split. Tarifa fija de servicio: $3.000 COP por reserva confirmada.
              </p>
              <p className="text-xs text-zinc-500 mt-2">
                ¿Ya tienes cuenta?{' '}
                <Link to="/store/hoteles/mi-hotel" className="font-bold text-[#9A7B2C] hover:underline">
                  Entrar a Mi Hotel →
                </Link>
              </p>
            </div>

            {!pasoFormulario ? (
              <GoogleRegistroGate
                titulo="Registra tu hotel o hospedaje"
                subtitulo="Verifica tu correo con Google en un toque para continuar al formulario."
                accentColor="#9A7B2C"
                onGoogleSuccess={({ email, google_credential }) => {
                  setForm((f) => ({ ...f, email: email || f.email, google_credential: google_credential || '' }))
                  setPasoFormulario(true)
                }}
                onManualContinue={() => setPasoFormulario(true)}
              />
            ) : (
            <form onSubmit={enviar} className="space-y-5">
              <GoogleVerificadoPill email={form.google_credential ? form.email : ''} />
              {/* Honeypot anti-bots */}
              <input type="text" value={form.sitio_web} onChange={set('sitio_web')} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

              {/* BLOQUE 1: Identidad y RNT */}
              <section className="-mx-4 md:mx-0 rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-zinc-50/70 px-4 py-5 sm:p-5 space-y-4">
                <p className="text-[11px] font-black text-zinc-800">1. Datos del establecimiento y respaldo legal</p>
                <div className="grid sm:grid-cols-2 gap-3 items-end">
                  <div>
                    <label className={labelClass}>Nombre del alojamiento *</label>
                    <input required value={form.nombre} onChange={set('nombre')} placeholder="Ej. Hotel Brisas del Golfo" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Tipo de alojamiento *</label>
                    <SelectLimpio
                      value={form.tipo_alojamiento}
                      onChange={(v) => setForm((f) => ({ ...f, tipo_alojamiento: v }))}
                      options={TIPOS_ALOJAMIENTO}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 items-end">
                  <div>
                    <label className={labelClass}>Número de RNT (obligatorio Colombia) *</label>
                    <input required value={form.rnt_numero} onChange={set('rnt_numero')} placeholder="Ej. 123456" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>WhatsApp de recepción *</label>
                    <input required value={form.whatsapp} onChange={set('whatsapp')} placeholder="Ej. 300 000 0000" className={inputClass} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 items-end">
                  <div>
                    <label className={labelClass}>Departamento *</label>
                    <ComboboxBuscable
                      value={form.departamento}
                      onChange={(v) => setForm((f) => ({ ...f, departamento: v, municipio: '' }))}
                      options={DEPARTAMENTOS}
                      placeholder="Buscar..."
                      inputClassName={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Municipio *</label>
                    <ComboboxBuscable
                      value={form.municipio}
                      onChange={(v) => setForm((f) => ({ ...f, municipio: v }))}
                      options={municipiosDisponibles}
                      disabled={!form.departamento}
                      placeholder="Buscar..."
                      inputClassName={inputClass}
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 items-end">
                  <div>
                    <label className={labelClass}>Dirección y referencia</label>
                    <input value={form.direccion} onChange={set('direccion')} placeholder="Ej. Calle 98 #102-15, cerca al parque" className={inputClass} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Ubicación exacta en el mapa (para recorrido guiado)</label>
                    <SelectorPinMapa
                      lat={form.lat}
                      lng={form.lng}
                      departamento={form.departamento}
                      municipio={form.municipio}
                      accentColor="#9A7B2C"
                      onChange={({ lat, lng }) => setForm((f) => ({ ...f, lat, lng }))}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Correo de administración *</label>
                    <input required type="email" value={form.email} onChange={set('email')} placeholder="reservas@tuhotel.com" className={inputClass} />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Descripción corta del hotel</label>
                  <textarea rows={3} value={form.bio} onChange={set('bio')} placeholder="Ubicación, ambiente, servicios incluidos y qué hace especial tu alojamiento..." className={`${inputClass} resize-none`} />
                </div>

                {/* Logo del hotel (opcional) */}
                <div>
                  <label className={labelClass}>Logo del hotel (opcional)</label>
                  <input
                    ref={logoRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => subirFoto(e.target.files?.[0], 'logo_url')}
                  />
                  <div className="flex items-center gap-3.5 rounded-xl border border-zinc-200 bg-white p-3">
                    {form.logo_url ? (
                      <div className="relative flex-shrink-0">
                        <img
                          src={form.logo_url}
                          alt="Logo del hotel"
                          className="w-16 h-16 rounded-xl object-cover border border-zinc-200 bg-zinc-50"
                        />
                        <button
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, logo_url: '' }))}
                          aria-label="Quitar logo"
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={subiendoCampo === 'logo_url'}
                        onClick={() => logoRef.current?.click()}
                        className="w-16 h-16 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 hover:border-[#C9A84C] flex flex-col items-center justify-center gap-1 text-zinc-500 flex-shrink-0 cursor-pointer"
                      >
                        {subiendoCampo === 'logo_url' ? (
                          <LoaderCircle size={16} className="animate-spin text-[#9A7B2C]" />
                        ) : (
                          <ImagePlus size={18} className="text-[#9A7B2C]" />
                        )}
                      </button>
                    )}
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        disabled={subiendoCampo === 'logo_url'}
                        onClick={() => logoRef.current?.click()}
                        className="text-xs font-bold text-zinc-900 hover:text-[#9A7B2C] cursor-pointer"
                      >
                        {subiendoCampo === 'logo_url'
                          ? 'Subiendo logo...'
                          : form.logo_url
                            ? 'Cambiar logo del hotel'
                            : 'Subir logo del hotel'}
                      </button>
                      <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">
                        Identifica tu alojamiento en tu panel administrativo y en tu ficha pública. Recomendado formato cuadrado.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Foto portada */}
                <div>
                  <label className={labelClass}>Foto principal (fachada o zona destacada)</label>
                  <input ref={portadaRef} type="file" accept="image/*" className="hidden" onChange={(e) => subirFoto(e.target.files?.[0], 'foto_portada')} />
                  {form.foto_portada ? (
                    <div className="relative rounded-xl overflow-hidden border border-zinc-200 max-h-44">
                      <img src={form.foto_portada} alt="Portada" className="w-full h-40 object-cover" />
                      <button type="button" onClick={() => portadaRef.current?.click()} className="absolute bottom-2 right-2 px-3 py-1 rounded-lg bg-black/75 text-white text-xs font-semibold cursor-pointer">
                        Cambiar foto
                      </button>
                    </div>
                  ) : (
                    <button type="button" disabled={subiendoCampo === 'foto_portada'} onClick={() => portadaRef.current?.click()} className="w-full py-3 rounded-xl border border-dashed border-zinc-300 bg-white text-xs font-semibold text-zinc-600 flex items-center justify-center gap-2 hover:border-[#C9A84C] cursor-pointer">
                      {subiendoCampo === 'foto_portada' ? <LoaderCircle size={15} className="animate-spin" /> : <Camera size={15} />}
                      {subiendoCampo === 'foto_portada' ? 'Subiendo foto...' : 'Subir foto principal'}
                    </button>
                  )}
                  <p className="text-[11px] text-zinc-400 mt-1.5">
                    Después de confirmar tu correo podrás agregar tus habitaciones con sus propias fotos y tarifas.
                  </p>
                </div>
              </section>

              {/* BLOQUE 2: Amenidades y Reglas */}
              <section className="-mx-4 md:mx-0 rounded-none md:rounded-2xl border-y md:border border-zinc-200 bg-zinc-50/70 px-4 py-5 sm:p-5 space-y-4">
                <p className="text-[11px] font-black text-zinc-800">2. Amenidades y reglas de cobro</p>

                <div>
                  <label className={labelClass}>Amenidades principales</label>
                  <div className="flex flex-wrap gap-2">
                    {AMENIDADES_HOTEL.map((a) => {
                      const active = form.amenidades.includes(a.key)
                      return (
                        <button
                          key={a.key}
                          type="button"
                          onClick={() => toggleAmenidad(a.key)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                            active ? 'bg-zinc-900 text-[#E6C767] border-zinc-900' : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
                          }`}
                        >
                          {a.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 items-end">
                  <div>
                    <label className={labelClass}>Hora de entrada</label>
                    <input type="time" value={form.checkin_hora} onChange={set('checkin_hora')} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Hora de salida</label>
                    <input type="time" value={form.checkout_hora} onChange={set('checkout_hora')} className={inputClass} />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 items-end">
                  <div>
                    <label className={labelClass}>Modalidad de cobro online</label>
                    <SelectLimpio
                      value={form.modalidad_cobro}
                      onChange={(v) => setForm((f) => ({ ...f, modalidad_cobro: v }))}
                      options={[
                        { value: 'ambas', label: 'Anticipo + saldo en recepción o Pago 100%' },
                        { value: 'anticipo', label: 'Solo Anticipo online + saldo en recepción' },
                        { value: 'total', label: 'Solo Pago total (100% online)' },
                      ]}
                      className={inputClass}
                    />
                  </div>
                  {form.modalidad_cobro !== 'total' && (
                    <div>
                      <label className={labelClass}>Porcentaje de anticipo (%)</label>
                      <SelectLimpio
                        value={form.porcentaje_anticipo}
                        onChange={(v) => setForm((f) => ({ ...f, porcentaje_anticipo: Number(v) }))}
                        options={[20, 30, 40, 50, 60, 70].map((p) => ({ value: p, label: `${p}% online · ${100 - p}% en recepción` }))}
                        className={inputClass}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Política de cancelación</label>
                  <SelectLimpio
                    value={form.politica_cancelacion}
                    onChange={(v) => setForm((f) => ({ ...f, politica_cancelacion: v }))}
                    options={POLITICAS_CANCELACION}
                    className={inputClass}
                  />
                </div>
              </section>

              {/* BLOQUE 3: Cumplimiento legal Colombia */}
              <section className="-mx-4 md:mx-0 rounded-none md:rounded-2xl border-y md:border border-amber-200 bg-amber-50/60 px-4 py-4 md:p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck size={18} className="text-[#9A7B2C] flex-shrink-0 mt-0.5" />
                  <p className="text-[11px] text-zinc-700 leading-relaxed">{TEXTO_ESCNNA}</p>
                </div>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input type="checkbox" checked={aceptaDeclaracion} onChange={(e) => setAceptaDeclaracion(e.target.checked)} className="mt-0.5 accent-zinc-900" />
                  <span className="text-xs text-zinc-700 leading-relaxed">
                    Declaro que mi establecimiento cuenta con <strong>RNT vigente</strong>, asumo la responsabilidad exclusiva del reporte de huéspedes en <strong>TRA (MinCIT) y SIRE (Migración Colombia)</strong>, y cumplo la normativa ESCNNA y Ley 1480 de 2011.
                  </span>
                </label>

                <div className="pt-2 border-t border-amber-200/80">
                  <TurnstileWidget
                    siteKey={turnstile_site_key}
                    onToken={setTurnstileToken}
                    resetKey={turnstileResetKey}
                    captchaA={captchaA}
                    captchaB={captchaB}
                    captchaRespuesta={captchaRespuesta}
                    onCaptchaRespuestaChange={setCaptchaRespuesta}
                    labelClass="text-xs font-bold text-zinc-700 mb-1.5 block"
                    inputClass="w-28 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-center"
                  />
                </div>
              </section>

              {error && (
                <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={enviando || !!subiendoCampo}
                className="w-full py-3.5 rounded-full bg-zinc-900 hover:bg-black text-[#E6C767] text-xs font-black transition-colors disabled:opacity-50 cursor-pointer"
              >
                {enviando ? 'Registrando alojamiento...' : 'Registrar mi hotel en INKognito Store'}
              </button>
            </form>
            )}
          </>
        )}
      </main>

      <FooterStore />
      <StoreMobileNav active="inicio" />
    </div>
  )
}
