import { useEffect, useRef, useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import { Search, MapPin, Palette, BadgeCheck, ChevronRight, LoaderCircle, Share2, Sparkles, Check, Building2 } from 'lucide-react'
import NavbarArtistas from './NavbarArtistas'
import FavoritoButton from './FavoritoButton'
import LegalModal from '../legal/LegalModal'
import { municipioDesdeNombreIP, getCoordsMunicipio } from '../../data/colombiaGeo'
import { useDirectorioBusqueda, fetchArtistasPage, RADIO_CERCA_KM, PAGE_SIZE } from '../../hooks/useDirectorio'
import { artistaUrl } from './artistaSlug'
import { cloudinaryFill } from '../../lib/cloudinary'
import { withRouteCache } from '../../lib/routeCache'
// Mismo ícono (el sombrero) que ya usa NavbarArtistas.jsx — reutilizado acá
// como logo recortado del banner del hero (2026-09-15).
import inkognitoLogo from '../../assets/artistas-logo-mark.png'
// Misma imagen que usa el banner de Supply (2026-09-15, Jose: "de momento
// utiliza la misma imagen que tiene el banner de supply") — placeholder
// hasta que exista una propia para INK.
import bannerBg from '../../assets/supply/banner-tattoo-swirl.jpg'
// Arte de letras tipo tattoo subido a Obsidian (2026-09-15) — procesado
// (fondo negro removido, recortado al bounding box real) desde el
// original en INKognito-wiki/ink.jpg, ver script de esta sesión.
import inkognitoInkMark from '../../assets/artistas-ink-mark.png'

// Psicología del color (2026-08-05, decisión final tras probar "todo
// rojo" y "todo gris"): ninguno de los dos extremos — rojo repetido en
// insignias/checkmarks/puntos compite consigo mismo y se lee como alerta,
// no invitación; gris total no le dice al ojo qué es lo importante. ACCENT
// vuelve a ser rojo, pero reservado para UNA sola acción principal por
// pantalla (acá: "Unirme como artista") — el resto de elementos usa clases
// gray-* de Tailwind directamente, ya no depende de esta constante.
const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const ACCENT = '#B3202F'

// Puntitos oscuros y muy sutiles sobre fondo blanco (antes eran claros
// sobre negro) — mismo recurso visual, paleta invertida.
const DOT_PATTERN = {
  backgroundImage: 'radial-gradient(rgba(0,0,0,1) 1px, transparent 1px)',
  backgroundSize: '18px 18px',
}

export async function loader({ request }) {
  // Categoría inicial desde el link del menú (fase 6.5, 2026-08-07, Jose:
  // "búsqueda sectorizada... buscar estudios cerca") — mismo patrón que
  // ?flechas=0 en las páginas de marca: un query param que otro punto del
  // sitio (acá, NavbarArtistas.jsx) usa para aterrizar directo en un
  // estado específico, sin tocar nada del resto de la página.
  // Pestaña "Todos" eliminada (2026-08-11, Jose) — solo quedan Artistas y
  // Estudios; sin parámetro explícito, se aterriza en Artistas por defecto.
  const categoriaParam = new URL(request.url).searchParams.get('categoria')
  const categoriaInicial = categoriaParam === 'estudios' ? 'estudios' : 'artistas'

  // Geolocalización por IP vía el header x-vercel-ip-city que Vercel
  // inyecta en producción. Diagnosticado 2026-08-04: para pueblos chicos
  // (ej. Chigorodó) el proveedor de geolocalización de Vercel/MaxMind no
  // siempre resuelve una IP a nivel de ciudad — llega vacío. Cuando eso
  // pasa, esto degrada solo (el navbar se queda en "Colombia" fijo) y el
  // visitante sigue teniendo el botón "Cerca de ti" (GPS real del
  // navegador), que no depende de esto y siempre funciona si da permiso.
  let ciudadDetectada = null
  try {
    const ipCity = request.headers.get('x-vercel-ip-city')
    if (ipCity) ciudadDetectada = municipioDesdeNombreIP(decodeURIComponent(ipCity))
  } catch {
    ciudadDetectada = null
  }

  // v3 (2026-08-11, Jose: "que tal si cuando recién alguien entra al
  // buscador no ve ningún artista aún... solo si escribe algo o usa
  // cerca de mí aparecen") — ya no se precarga NADA en el servidor, ni
  // por región ni por país completo. La IP (ciudadDetectada) solo se usa
  // para la sugerencia "¿Buscas tatuadores en X?" (ver más abajo en el
  // render) — nunca para decidir qué traer. Esto también resuelve de raíz
  // el caso sin señal (Chigorodó): ya no hay una rama especial que se
  // comporte distinto, todos empiezan igual, vacío, sin importar si su IP
  // resolvió o no. Los datos reales se piden bajo demanda desde el
  // navegador (ver useDirectorioBusqueda en el componente) recién cuando
  // la persona escribe algo o toca "Cerca de ti".
  // Verificamos si existen marcas profesionales activas para mostrar el botón
  // "Marcas" al lado de Supply en el listón de INK (solo si hay al menos una).
  let marcasCount = 0
  try {
    const resMarcas = await fetch(`${PANEL_URL}/api/marcas`, { signal: AbortSignal.timeout(2500) })
    if (resMarcas.ok) {
      const dataMarcas = await resMarcas.json()
      marcasCount = Number(dataMarcas?.total ?? (Array.isArray(dataMarcas?.items) ? dataMarcas.items.length : 0))
    }
  } catch {
    marcasCount = 0
  }

  return { ciudadDetectada, categoriaInicial, marcasCount }
}

export async function clientLoader({ request, serverLoader }) {
  const key = `home:ink:${new URL(request.url).search}`
  return withRouteCache(key, () => serverLoader(), 60_000)
}

export function meta() {
  const title = 'Tattoo Artist Colombia | Directorio de tatuadores — INKognito'
  const description = 'Encuentra tatuadores en toda Colombia. Portafolio, estilo y contacto directo por WhatsApp.'
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { tagName: 'link', rel: 'canonical', href: `${import.meta.env.VITE_SITE_URL}/tattoo-artist-colombia` },
  ]
}

const CERCA_COORDS_KEY = 'kg_cerca_de_mi_coords'

// Resuelve el municipio real de Colombia a partir de coordenadas GPS precisas
// (evita que la IP de operadores móviles en Colombia marque siempre "Bogotá").
async function resolverCiudadDesdeCoords(lat, lng) {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lng)}&localityLanguage=es`,
      { signal: AbortSignal.timeout(5000) }
    )
    if (!res.ok) return null
    const data = await res.json()
    const nombre = data.city || data.locality || data.principalSubdivision || ''
    if (!nombre) return null
    // Primero intenta empatar con el catálogo oficial DIVIPOLA de colombiaGeo.js
    const match = municipioDesdeNombreIP(nombre)
    if (match) return match
    return {
      municipio: nombre,
      departamento: data.principalSubdivision || '',
    }
  } catch {
    return null
  }
}

const DIAS_ARTISTA_NUEVO = 14

function esArtistaNuevo(createdAt) {
  if (!createdAt) return false
  const dias = (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24)
  return dias >= 0 && dias <= DIAS_ARTISTA_NUEVO
}

// Umbral de largo de texto para decidir si "especialidades"/"sobre mí"
// caben en la fila compacta de una card o se vuelven un botón que abre el
// modal inferior (Jose, 2026-08-05: "si las especialidades son varias, y
// no caben en la card, deberán volverse un boton... lo mismo pasara con
// el sobre mi, si el texto es muy largo"). Compartido entre ArtistaCercanoCard
// y ListingRow — sin medir el DOM real, un umbral de caracteres alcanza.
const ESTILO_BOTON_MIN = 18
const BIO_BOTON_MIN = 45

// Card ancha del carrusel "Artistas más cercanos" (2026-08-05, pedido de
// Jose tras ver cómo Tattoodo sugiere artistas cercanos sin que el
// visitante busque nada — "como sugerencias parecido a cuando facebook
// las muestra"). Deliberadamente más grande que ListingRow (fotos de
// trabajo primero, como una vitrina) — ListingRow sigue siendo la fila
// compacta de RESULTADOS DE BÚSQUEDA, esta es la de descubrimiento.
//
// v2 (2026-08-05) — v1 montaba el avatar con margen negativo para que
// "flotara" sobre las fotos de trabajo, estilo portada de Facebook — pero
// con fotos reales (no el placeholder de letra que se usó al verificar
// v1) el avatar quedaba parcialmente tapado por ellas (Jose: "las fotos
// de arriba mocharon el circulo"). Se cambia a un layout más simple y sin
// solapamientos: avatar en línea junto al nombre, como ya hace
// ListingRow — mismo patrón en todo el módulo, cero riesgo de que una
// imagen tape a otra. También se agregan estilo/bio (antes solo mostraba
// municipio+departamento), reusando el mismo botón-que-abre-modal que ya
// existe en ListingRow en vez de duplicar esa lógica.
// full (2026-08-09, Jose: quiere que los resultados de la pestaña
// Artistas se vean con portada como en Todos, no la fila compacta de
// ListingRow — "más estilo redes sociales", scroll vertical, una card
// completa debajo de otra) — mismo componente que ya usaba el carrusel
// "Artistas más cercanos", solo cambia el contenedor: ancho fijo +
// snap-scroll (carrusel horizontal) vs. ancho completo (feed vertical).
function ArtistaCercanoCard({ a, distanciaTexto, onVerInfo, full = false, sesionNuevo = false }) {
  const fotos = [a.foto_trabajo_1, a.foto_trabajo_2].filter(Boolean)
  const nuevo = esArtistaNuevo(a.created_at)
  const abrirInfo = (e) => { e.preventDefault(); e.stopPropagation(); onVerInfo() }

  return (
    <Link
      to={artistaUrl(a)}
      className={`${full ? 'w-full' : 'flex-shrink-0 w-56 snap-start'} rounded-xl border border-gray-200 hover:border-gray-300 bg-white overflow-hidden transition-colors`}
    >
      <div className={`relative bg-gray-100 flex gap-0.5 ${full ? 'h-48 sm:h-56' : 'h-28'}`}>
        {/* El ancho pedido a Cloudinary se reparte entre las fotos que de
            verdad comparten la fila (2026-08-11, bug real: antes se pedía
            el mismo recorte ancho sin importar si había 1 o 2 fotos —
            con 2 lado a lado, cada una es casi cuadrada, no panorámica,
            y el recorte inteligente (g_auto) elegía mal el encuadre). */}
        {fotos.length > 0 ? fotos.map((f, i) => (
          <img key={i} src={cloudinaryFill(f, Math.round((full ? 500 : 250) / fotos.length), full ? 320 : 150)} alt="" className="flex-1 h-full object-cover" loading="lazy" />
        )) : (
          <div className="flex-1 h-full flex items-center justify-center text-gray-300 text-3xl font-black">
            {a.nombre?.[0]?.toUpperCase() || '?'}
          </div>
        )}
        {/* sesionNuevo gana sobre la insignia genérica de "registrado hace
            poco" (2026-09-17, carrusel "Cerca de ti") — es un evento más
            específico: apareció dentro del radio MIENTRAS este visitante
            seguía navegando, no solo que se registró hace unos días.
            Nunca se muestran las dos a la vez. */}
        {sesionNuevo ? (
          <span className="absolute top-2 left-2 flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-full text-white" style={{ backgroundColor: ACCENT }}>
            Nuevo en tu zona
          </span>
        ) : nuevo && (
          <span className="absolute top-2 left-2 flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-full text-white bg-gray-600">
            Nuevo artista
          </span>
        )}
        <FavoritoButton
          tipo="artistas"
          item={{
            id: a.id,
            nombre: a.nombre,
            municipio: a.municipio,
            departamento: a.departamento,
            estilo: a.estilo,
            foto_url: a.foto_url || a.foto_trabajo_1 || null,
            url: artistaUrl(a),
          }}
          size={14}
          className="absolute top-2 right-2 z-10 w-7 h-7"
        />
      </div>
      <div className="p-3">
        <div className="flex items-center gap-2 flex-nowrap">
          <div className="w-7 h-7 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center">
            {a.foto_url
              ? <img src={cloudinaryFill(a.foto_url, 80, 80)} alt={a.nombre} className="w-full h-full object-cover" loading="lazy" />
              : <span className="text-gray-300 text-[10px] font-black">{a.nombre?.[0]?.toUpperCase() || '?'}</span>}
          </div>
          <p className="font-black text-xs leading-tight truncate text-gray-900 min-w-0 flex-1">{a.nombre}</p>
          <BadgeCheck size={13} className="flex-shrink-0 text-gray-600" />
        </div>
        <p className="text-gray-500 text-[11px] mt-1.5 truncate">
          {a.municipio}{a.departamento ? `, ${a.departamento}` : ''}
        </p>
        {(a.nivel_experiencia === 'aprendiz' || a.bioseguridad_verificada) && (
          <div className="flex flex-wrap gap-1 mt-1">
            {a.nivel_experiencia === 'aprendiz' && (
              <span className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[9.5px] font-bold">
                Aprendiz
              </span>
            )}
            {a.bioseguridad_verificada && (
              <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9.5px] font-bold">
                Bioseguridad ✓
              </span>
            )}
          </div>
        )}
        {a.estilo && (
          a.estilo.length > ESTILO_BOTON_MIN ? (
            <button type="button" onClick={abrirInfo} className="text-[11px] font-semibold underline underline-offset-2 mt-1 text-gray-600">
              Especialidades
            </button>
          ) : (
            <p className="text-gray-500 text-[11px] mt-1 truncate">{a.estilo}</p>
          )
        )}
        {a.bio && (
          a.bio.length > BIO_BOTON_MIN ? (
            <button type="button" onClick={abrirInfo} className="block w-full text-left text-gray-400 text-[10px] mt-1 truncate underline underline-offset-2 decoration-gray-300">
              {a.bio}
            </button>
          ) : (
            <p className="text-gray-400 text-[10px] mt-1 truncate">{a.bio}</p>
          )
        )}
        {distanciaTexto && (
          <p className="text-gray-400 text-[10px] mt-1">A {distanciaTexto} km de distancia</p>
        )}
      </div>
    </Link>
  )
}

// Mellizo de ArtistaCercanoCard para estudios (fase 3, 2026-08-06) — sin
// "especialidades" (los estudios no tienen estilo propio, cada artista
// adentro tiene el suyo) y con foto_portada/logo_url en vez de
// foto_trabajo_1/2 + foto_url.
// full — mismo criterio que ArtistaCercanoCard (2026-08-09): resultados de
// la pestaña Estudios con portada completa, feed vertical, en vez de la
// fila compacta de ListingRow.
function EstudioCercanoCard({ e, distanciaTexto, onVerInfo, full = false }) {
  // Descripción con el mismo umbral "ver más" que ya usa ArtistaCercanoCard
  // (2026-08-07, bug real: esta card nunca mostró bio, ni truncada ni
  // completa — Jose lo notó comparando contra la de artistas).
  const abrirInfo = (e_) => { e_.preventDefault(); e_.stopPropagation(); onVerInfo() }
  return (
    <Link
      to={`/tattoo-artist-colombia/estudio/${e.id}`}
      className={`${full ? 'w-full' : 'flex-shrink-0 w-56 snap-start'} rounded-xl border border-gray-200 hover:border-gray-300 bg-white overflow-hidden transition-colors`}
    >
      <div className={`relative bg-gray-100 ${full ? 'h-48 sm:h-56' : 'h-28'}`}>
        {e.foto_portada ? (
          <img src={cloudinaryFill(e.foto_portada, full ? 500 : 250, full ? 320 : 150)} alt="" className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300 text-3xl font-black">{e.nombre?.[0]?.toUpperCase() || '?'}</div>
        )}
        <span className="absolute top-2 left-2 flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-full text-white bg-gray-600">
          Estudio
        </span>
        <FavoritoButton
          tipo="estudios"
          item={{
            id: e.id,
            nombre: e.nombre,
            municipio: e.municipio,
            departamento: e.departamento,
            logo_url: e.logo_url || e.foto_portada || null,
            foto_portada: e.foto_portada || null,
            url: `/tattoo-artist-colombia/estudio/${e.id}`,
          }}
          size={14}
          className="absolute top-2 right-2 z-10 w-7 h-7"
        />
      </div>
      <div className="p-3">
        <div className="flex items-center gap-2 flex-nowrap">
          <div className="w-7 h-7 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center">
            {e.logo_url
              ? <img src={cloudinaryFill(e.logo_url, 80, 80)} alt={e.nombre} className="w-full h-full object-cover" loading="lazy" />
              : <span className="text-gray-300 text-[10px] font-black">{e.nombre?.[0]?.toUpperCase() || '?'}</span>}
          </div>
          <p className="font-black text-xs leading-tight truncate text-gray-900 min-w-0 flex-1">{e.nombre}</p>
        </div>
        <p className="text-gray-500 text-[11px] mt-1.5 truncate">
          {e.municipio}{e.departamento ? `, ${e.departamento}` : ''}
        </p>
        {e.bio && (
          e.bio.length > BIO_BOTON_MIN ? (
            <button type="button" onClick={abrirInfo} className="block w-full text-left text-gray-400 text-[10px] mt-1 truncate underline underline-offset-2 decoration-gray-300">
              {e.bio}
            </button>
          ) : (
            <p className="text-gray-400 text-[10px] mt-1 truncate">{e.bio}</p>
          )
        )}
        {distanciaTexto && (
          <p className="text-gray-400 text-[10px] mt-1">A {distanciaTexto} km de distancia</p>
        )}
      </div>
    </Link>
  )
}

// Insignia sola-ícono en la esquina de la card (2026-08-05, antes era un
// pill con texto "Verificado" en la misma fila que el nombre — Jose pidió
// que vaya "en el estremo de la card" solo con el ícono). Se posiciona
// absoluta sobre la card, que ahora necesita `relative`.
function VerifiedBadge() {
  return (
    <span
      className="absolute top-2 right-2 flex items-center justify-center w-5 h-5 rounded-full flex-shrink-0 bg-gray-600"
      title="Verificado"
    >
      <BadgeCheck size={11} className="text-white" />
    </span>
  )
}

function ListingRow({ to, nombre, municipio, estilo, bio, foto, onVerInfo, kicker }) {
  // Los botones de "ver más" viven DENTRO de un <Link> que navega al
  // perfil completo — sin esto, tocarlos también dispara la navegación.
  const abrirInfo = (e) => { e.preventDefault(); e.stopPropagation(); onVerInfo() }

  return (
    <Link
      to={to}
      className="group relative flex items-center gap-4 p-3 md:p-4 rounded-lg border border-gray-200 hover:border-gray-300 bg-gray-50/60 hover:bg-gray-50 transition-all duration-200"
    >
      <VerifiedBadge />
      {/* Foto/logo más grande (2026-08-07, Jose: "que ocupe espacio... más
          grande, mejor visibilidad, parecido a el perfil") — antes 64-80px
          se veía chico comparado con el avatar real del perfil (~96-128px);
          ahora se acerca a esa escala. */}
      <div className="w-24 h-24 md:w-28 md:h-28 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center">
        {foto
          ? <img src={cloudinaryFill(foto, 250, 250)} alt={nombre} className="w-full h-full object-cover" loading="lazy" />
          : <span className="text-gray-300 text-3xl font-black">{nombre?.[0]?.toUpperCase() || '?'}</span>}
      </div>
      <div className="flex-1 min-w-0 pr-5">
        {/* pr-5 en el contenedor de texto le deja espacio a la insignia de
            la esquina — sin esto el nombre largo quedaba debajo del ícono. */}
        {/* kicker (fase 6.4, 2026-08-07, Jose: "marca profesional debería
            estar debajo o encima del nombre, tal como se muestra cuando
            entro a una marca") — mismo texto que ya vive en la página de
            la marca, ahora también visible acá en el resultado de
            búsqueda, no solo al entrar. */}
        {kicker && <p className="text-gray-400 text-[9px] font-black uppercase tracking-widest leading-tight">{kicker}</p>}
        <p className="font-black text-sm leading-tight truncate text-gray-900">{nombre}</p>
        <div className="flex items-center gap-3 mt-0.5 flex-nowrap min-w-0">
          <span className="flex items-center gap-1 text-gray-500 text-[11.5px] leading-snug flex-shrink-0">
            <MapPin size={11} />
            {municipio}
          </span>
          {estilo && (
            estilo.length > ESTILO_BOTON_MIN ? (
              <button
                type="button"
                onClick={abrirInfo}
                className="flex items-center gap-1 text-[11px] font-bold flex-shrink-0 underline underline-offset-2 text-gray-600"
              >
                <Palette size={11} />
                Especialidades
              </button>
            ) : (
              <span className="flex items-center gap-1 text-gray-500 text-[11.5px] leading-snug min-w-0">
                <Palette size={11} className="flex-shrink-0" />
                <span className="truncate">{estilo}</span>
              </span>
            )
          )}
        </div>
        {bio && (
          bio.length > BIO_BOTON_MIN ? (
            <button
              type="button"
              onClick={abrirInfo}
              className="text-gray-400 text-xs mt-0.5 leading-snug truncate text-left underline underline-offset-2 decoration-gray-300 block w-full"
            >
              {bio}
            </button>
          ) : (
            <p className="text-gray-400 text-xs mt-0.5 leading-snug truncate">{bio}</p>
          )
        )}
      </div>
      <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-500 flex-shrink-0 transition-colors" />
    </Link>
  )
}

// Tarjeta de reclutamiento persuasiva (2026-08-04, pedido de Jose: "muy
// básicas... deberán aparecer siempre debajo en la búsqueda, pero en una
// card, como lo hace tattoodo, con informaciones persuasivas"). Antes
// eran dos bloques de texto plano que solo aparecían con búsqueda activa
// — ahora es una sola card, siempre visible, con puntos de valor + ambos
// CTA (unirse / compartir). El encabezado cambia según el estado de la
// búsqueda, pero la card en sí nunca se oculta.
// `hayResultados` (2026-09-14, paginación real) — antes era un conteo
// exacto (`total`); con paginación por cursor ya no hay un total exacto
// gratis en el cliente (contar de verdad exigiría el mismo recorrido
// completo que la paginación evita) — mismo criterio que "Cargar más" en
// Supply, que tampoco muestra cuántos faltan.
function TarjetaReclutamiento({ query, hayResultados, compartir }) {
  const encabezado = !query
    ? '¿Eres tatuador? Únete gratis'
    : hayResultados
      ? `Ya hay artistas en "${query}"`
      : `Todavía no hay tatuadores para "${query}"`
  const subtitulo = !query
    ? 'Crea tu perfil en minutos y empieza a aparecer en las búsquedas de tu zona.'
    : hayResultados
      ? 'Súmate y aparece junto a ellos.'
      : 'Sé el primero en aparecer aquí.'

  return (
    <div className="mt-6 rounded-xl border-2 border-gray-200 bg-gray-50 p-5 md:p-6">
      {/* El ícono solo ocupa la fila del encabezado — antes envolvía
          también el checklist y los botones, dejando un espacio vacío a
          la izquierda en cada línea de esos bloques (Jose, 2026-08-04).
          Checklist y botones ahora van a todo el ancho de la card. */}
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-gray-600">
          <Sparkles size={18} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-black text-sm text-gray-900 leading-tight">{encabezado}</p>
          <p className="text-gray-500 text-xs mt-0.5">{subtitulo}</p>
        </div>
      </div>

      <ul className="mt-3 space-y-1.5">
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Apareces en las búsquedas de tu municipio
        </li>
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Contacto directo por WhatsApp, sin intermediarios
        </li>
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Vende tus diseños y láminas directo desde tu perfil
        </li>
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Agenda citas y cobra el abono en línea, sin negociar por WhatsApp
        </li>
      </ul>

      <div className="mt-4 flex flex-col sm:flex-row gap-2">
        <Link
          to="/tattoo-artist-colombia/unete"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-white text-xs font-black hover:opacity-90 transition-opacity"
          style={{ backgroundColor: ACCENT }}
        >
          Unirme como artista
        </Link>
        <button
          onClick={compartir}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-gray-300 text-gray-600 text-xs font-bold hover:border-gray-500 transition-colors"
        >
          <Share2 size={13} />
          Compartir
        </button>
      </div>
    </div>
  )
}

// Tarjeta de reclutamiento para ESTUDIOS (2026-08-09, Jose: "cuando estoy
// sobre la pestaña artistas, abajo me muestra una card que invita al
// artista a unirse gratis, pero cuando me paro en estudios no hay una que
// corresponda" — mismo patrón que TarjetaReclutamiento de arriba, pero con
// los beneficios reales que le importan a un ESTUDIO, no a un artista
// individual: roster de su equipo, tienda propia en Supply con Mercado
// Pago (cobra directo, cero retención), autoservicio de catálogo. Pedido
// explícito de Jose: "sumamente profesional... super informativa" — por
// eso 5 puntos en vez de los 3 de la de artistas, no un calco reducido.
function TarjetaReclutamientoEstudio({ query, hayResultados, compartir }) {
  const encabezado = !query
    ? '¿Tienes un estudio de tatuajes? Únete gratis'
    : hayResultados
      ? `Ya hay estudios en "${query}"`
      : `Todavía no hay estudios para "${query}"`
  const subtitulo = !query
    ? 'Crea el perfil de tu estudio, suma a tu equipo de artistas y abre tu propia tienda en INKognito Supply.'
    : hayResultados
      ? 'Súmate y aparece junto a ellos.'
      : 'Sé el primer estudio en aparecer aquí.'

  return (
    <div className="mt-6 rounded-xl border-2 border-gray-200 bg-gray-50 p-5 md:p-6">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-gray-600">
          <Building2 size={18} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-black text-sm text-gray-900 leading-tight">{encabezado}</p>
          <p className="text-gray-500 text-xs mt-0.5">{subtitulo}</p>
        </div>
      </div>

      <ul className="mt-3 space-y-1.5">
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Perfil profesional del estudio, visible en las búsquedas de tu municipio
        </li>
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Suma a los artistas de tu equipo bajo el mismo perfil
        </li>
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Tienda propia en INKognito Supply — cobras directo por Mercado Pago, sin que te retengamos tu dinero
        </li>
        <li className="flex items-center gap-2 text-xs text-gray-600">
          <Check size={13} className="flex-shrink-0 text-gray-500" />
          Subes tu propio catálogo cuando quieras, sin depender de nadie más
        </li>
      </ul>

      <div className="mt-4 flex flex-col sm:flex-row gap-2">
        <Link
          to="/tattoo-artist-colombia/estudio/unete"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-white text-xs font-black hover:opacity-90 transition-opacity"
          style={{ backgroundColor: ACCENT }}
        >
          Registrar mi estudio
        </Link>
        <button
          onClick={compartir}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-gray-300 text-gray-600 text-xs font-bold hover:border-gray-500 transition-colors"
        >
          <Share2 size={13} />
          Compartir
        </button>
      </div>
    </div>
  )
}

// Card informativa para quien BUSCA (no para quien se quiere registrar) —
// 2026-08-11, Jose: "así como mostramos una card que invita a estudios y
// artistas a unirse, creo que también debería haber unas que inviten a los
// usuarios a usar este sitio... sumamente informativas y claras con lo que
// encontrarán, según la pestaña en la que estén". Vive arriba de
// TarjetaReclutamiento/TarjetaReclutamientoEstudio (pedido explícito de
// posición), siempre visible como ellas — pero a propósito NO es un CTA:
// fondo blanco, borde de 1px, ícono en círculo gris claro (no sólido) y sin
// botones, para que se lea como información de confianza y no compita
// visualmente con el único botón rojo de la pantalla (la de reclutamiento).
function TarjetaInfoVisitante({ categoria }) {
  const config = {
    todos: {
      icon: Search,
      titulo: 'Qué vas a encontrar acá',
      texto: 'Un directorio de tatuadores y estudios verificados en toda Colombia. Portafolio real, estilo, disponibilidad y qué tan cerca está cada uno de ti. Compra sus diseños y láminas o agenda tu cita en línea, sin escribir primero — y si prefieres, escríbele directo por WhatsApp.',
    },
    artistas: {
      icon: Palette,
      titulo: 'Qué vas a encontrar en cada perfil de artista',
      texto: 'Portafolio de trabajos reales, estilo, disponibilidad y ubicación exacta — no aproximada. Compra sus diseños y láminas o agenda tu cita en línea directo desde su perfil, con contacto por WhatsApp si lo necesitas.',
    },
    estudios: {
      icon: Building2,
      titulo: 'Qué vas a encontrar en cada perfil de estudio',
      texto: 'El equipo completo de artistas que trabaja ahí, su ubicación, y — si el estudio vende insumos — su propio catálogo de INKognito Supply. Entra al perfil de cada artista para ver sus diseños, láminas y agendar en línea.',
    },
  }
  const { icon: Icon, titulo, texto } = config[categoria] || config.todos

  return (
    <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5 md:p-6">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-gray-100">
          <Icon size={18} className="text-gray-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-black text-sm text-gray-900 leading-tight">{titulo}</p>
          <p className="text-gray-500 text-xs mt-1 leading-relaxed">{texto}</p>
        </div>
      </div>
    </div>
  )
}

// Modal inferior compartido — "Sobre mí" + "Especialidades" completos de
// un artista (2026-08-05, pedido de Jose: cuando el estilo/bio no caben en
// la card compacta de resultados, un botón abre esto en vez de estirar la
// card). Mismo patrón bottom-sheet ya usado en Supply/Store/Suple
// (overlay + panel que sube desde abajo, ver SupplyProductCard.jsx), acá
// en la paleta blanco/rojo/gris del módulo en vez del negro de Supply.
function ModalInfoArtista({ artista, onClose }) {
  if (!artista) return null
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white border-t border-gray-200 rounded-t-2xl p-5 max-h-[75vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-black tracking-wide text-gray-900">{artista.nombre}</h4>
          <button onClick={onClose} aria-label="Cerrar" className="text-gray-400 text-lg leading-none px-1">✕</button>
        </div>
        {artista.bio && (
          <div className="mb-4">
            <p className="text-gray-400 text-[10px] uppercase tracking-widest mb-1">Sobre mí</p>
            <p className="text-gray-700 text-sm leading-relaxed">{artista.bio}</p>
          </div>
        )}
        {artista.estilo && (
          <div>
            <p className="text-gray-400 text-[10px] uppercase tracking-widest mb-1">Especialidades</p>
            <p className="text-gray-700 text-sm leading-relaxed">{artista.estilo}</p>
          </div>
        )}
      </div>
    </div>
  )
}

// Módulo nuevo (2026-08-03), desplegado sin exponer aún — ver plan de
// "Directorio de artistas de tatuaje en Urabá" (nombre original del plan;
// el módulo pasó a llamarse "Tattoo Artist Colombia" el 2026-08-04 con la
// expansión nacional del registro — ver NavbarArtistas.jsx). Tercera vuelta
// de diseño el mismo día: v1 (grid de fotos negro) genérica; v2 (pills
// municipio + pills estilo sobre negro) se sentía a pestañas; ahora Jose
// pidió pasar a paleta blanco/rojo/gris (en vez del negro original) y mover
// el nombre del módulo al navbar propio (NavbarArtistas.jsx) — el eyebrow
// que vivía arriba del H1 alejaba demasiado el título del navbar.
export default function ArtistasColombiaPage() {
  const { ciudadDetectada, categoriaInicial, marcasCount = 0 } = useLoaderData()
  // Nada se precarga desde el servidor (2026-08-11, ver comentario en el
  // loader) — arranca vacío y useDirectorioBusqueda pide bajo demanda, la
  // primera vez que la persona escribe algo o toca "Cerca de ti".
  const [query, setQuery] = useState('')
  const [ubicando, setUbicando] = useState(false)
  const [ubicacionError, setUbicacionError] = useState(null)
  // Tooltips de onboarding, en secuencia (2026-08-11, Jose: "que aparezca
  // como cuando uno entra a una aplicación nueva que indica el por qué de
  // cada botón... solo la primera vez" — primero INK, y al dar "Entendido"
  // ahí recién aparece la de Cerca de ti, nunca las dos a la vez). Ambas
  // arrancan en `false` a propósito — el servidor no tiene localStorage,
  // así que deben coincidir con lo que se renderiza en el HTML inicial
  // (evita un mismatch de hidratación); recién en el useEffect de abajo,
  // ya en el navegador, se decide cuál mostrar.
  const [tooltipInkVisible, setTooltipInkVisible] = useState(false)
  const [tooltipUbicacionVisible, setTooltipUbicacionVisible] = useState(false)
  useEffect(() => {
    try {
      if (!localStorage.getItem('kg_tooltip_ink_visto')) {
        setTooltipInkVisible(true)
      } else if (!localStorage.getItem('kg_tooltip_cerca_de_ti_visto')) {
        setTooltipUbicacionVisible(true)
      }
    } catch {
      // localStorage puede fallar en navegación privada — sin tooltips, no rompe nada
    }
  }, [])
  const cerrarTooltipInk = () => {
    try {
      localStorage.setItem('kg_tooltip_ink_visto', '1')
      setTooltipInkVisible(false)
      // Encadena con la de Cerca de ti — Jose: "cuando yo le dé entendido,
      // entonces aparecerá la de cerca de ti".
      if (!localStorage.getItem('kg_tooltip_cerca_de_ti_visto')) setTooltipUbicacionVisible(true)
    } catch {
      setTooltipInkVisible(false)
    }
  }
  const cerrarTooltipUbicacion = () => {
    try { localStorage.setItem('kg_tooltip_cerca_de_ti_visto', '1') } catch {}
    setTooltipUbicacionVisible(false)
  }
  // Guarda un artista O un estudio (2026-08-07: la fila de estudios
  // reusaba ListingRow y su botón "ver más", pero onVerInfo era un no-op —
  // el botón no hacía nada, aunque se veía igual de clicable que el de un
  // artista). ModalInfoArtista solo lee nombre/bio/estilo, así que un
  // estudio (sin estilo) encaja sin cambios en el modal.
  const [modalArtista, setModalArtista] = useState(null)
  // legalOpen (2026-09-15, Jose: "lo mismo si le doy desde el copyright" —
  // mismo modal blanco a pantalla completa que NavbarArtistas.jsx usa desde
  // su propio menú, ver LegalModal.jsx).
  const [legalOpen, setLegalOpen] = useState(null)
  // "Cerca de ti" ya resuelto (2026-08-11) — a diferencia de escribir un
  // texto, acá se muestra TODO lo cargado ordenado por distancia real, sin
  // filtrar por coincidencia de nombre de municipio (antes un artista en un
  // municipio vecino al tuyo, con nombre distinto, simplemente no aparecía
  // aunque estuviera cerca). Se apaga apenas la persona vuelve a escribir —
  // ver el onChange del buscador más abajo.
  const [cercaDeTiActivo, setCercaDeTiActivo] = useState(false)
  const [categoria, setCategoria] = useState(categoriaInicial) // 'artistas' | 'estudios'
  // Coordenadas reales del visitante — de la geolocalización precisa del
  // navegador si tocó "Cerca de ti", o si no, del centroide de la ciudad
  // detectada por IP (menos preciso, pero mejor que nada). Con esto se
  // ordenan los resultados por cercanía real en vez de solo agrupar por
  // coincidencia de texto — es lo que resuelve el problema de precisión en
  // ciudades grandes (2026-08-04, ver informe de viabilidad): dos
  // artistas que "coinciden en municipio" con Bogotá pueden estar a 30km
  // de distancia entre sí, así que ordenar por distancia real importa más
  // que agruparlos como si fueran igual de cercanos.
  const [ciudadActiva, setCiudadActiva] = useState(ciudadDetectada)
  const [misCoords, setMisCoords] = useState(() =>
    ciudadDetectada ? getCoordsMunicipio(ciudadDetectada.departamento, ciudadDetectada.municipio) : null
  )
  const listadoRef = useRef(null)
  const prevVacioRef = useRef(true)

  // Aplica coordenadas GPS frescas, resuelve el municipio real y persiste en localStorage.
  const aplicarCoordsGPS = async (coords, { activarCerca = true } = {}) => {
    setMisCoords(coords)
    if (activarCerca) setCercaDeTiActivo(true)
    const ciudadGps = await resolverCiudadDesdeCoords(coords.lat, coords.lng)
    if (ciudadGps) setCiudadActiva(ciudadGps)
    try {
      localStorage.setItem(CERCA_COORDS_KEY, JSON.stringify({
        lat: coords.lat,
        lng: coords.lng,
        ciudad: ciudadGps || null,
        ts: Date.now(),
      }))
    } catch {}
  }

  // Restaura la última ubicación guardada (solo si es reciente, <6 horas) Y
  // refresca automáticamente el GPS en segundo plano al abrir la página o al
  // volver a la pestaña tras >5 min (clave cuando el usuario viaja de ciudad,
  // ej. de Quimbaya a Chigorodó). Usa lectura rápida por red/antenas primero
  // (`enableHighAccuracy: false, maximumAge: 0`) con fallback a alta precisión
  // para no fallar por timeout en interiores.
  useEffect(() => {
    let cancelado = false
    const MAX_AGE_CACHE_MS = 6 * 60 * 60 * 1000 // 6 horas
    const STALE_REFRESH_MS = 5 * 60 * 1000 // 5 minutos
    let habiaGuardado = false
    let ultimoTs = 0

    try {
      const guardado = JSON.parse(localStorage.getItem(CERCA_COORDS_KEY) || 'null')
      if (guardado && Number.isFinite(guardado.lat) && Number.isFinite(guardado.lng)) {
        habiaGuardado = true
        ultimoTs = Number(guardado.ts || 0)
        const esReciente = ultimoTs > 0 && (Date.now() - ultimoTs) < MAX_AGE_CACHE_MS
        if (esReciente) {
          setMisCoords({ lat: guardado.lat, lng: guardado.lng })
          setCercaDeTiActivo(true)
          if (guardado.ciudad?.municipio) {
            setCiudadActiva(guardado.ciudad)
          } else {
            resolverCiudadDesdeCoords(guardado.lat, guardado.lng).then((c) => {
              if (!cancelado && c) setCiudadActiva(c)
            })
          }
        }
      }
    } catch {}

    const pedirGpsFresco = () => {
      if (cancelado || typeof navigator === 'undefined' || !navigator.geolocation) return
      const onPos = (pos) => {
        if (cancelado) return
        ultimoTs = Date.now()
        aplicarCoordsGPS(
          { lat: pos.coords.latitude, lng: pos.coords.longitude },
          { activarCerca: true }
        )
      }
      navigator.geolocation.getCurrentPosition(
        onPos,
        () => {
          if (cancelado) return
          navigator.geolocation.getCurrentPosition(
            onPos,
            () => {},
            { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
          )
        },
        { enableHighAccuracy: false, maximumAge: 0, timeout: 8000 }
      )
    }

    const refrescarSiTienePermiso = () => {
      if (cancelado || typeof navigator === 'undefined' || !navigator.geolocation) return
      if (navigator.permissions?.query) {
        navigator.permissions.query({ name: 'geolocation' }).then((perm) => {
          if (cancelado) return
          if (perm.state === 'granted') pedirGpsFresco()
        }).catch(() => {
          if (habiaGuardado) pedirGpsFresco()
        })
      } else if (habiaGuardado) {
        pedirGpsFresco()
      }
    }

    refrescarSiTienePermiso()

    const onVisible = () => {
      if (document.visibilityState === 'visible' && (Date.now() - ultimoTs) > STALE_REFRESH_MS) {
        refrescarSiTienePermiso()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelado = true
      document.removeEventListener('visibilitychange', onVisible)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Carrusel persistente "Cerca de ti" (2026-09-17, pedido de Jose: que los
  // artistas cercanos "se fijen" en una sesión aparte, con scroll lateral,
  // que sobreviva a cambiar de pestaña o escribir una búsqueda nueva — hoy
  // `cercaDeTiActivo` se apaga apenas se escribe texto y esos resultados se
  // pierden del todo). Vive independiente de `filtrados`/`cercaDeTiActivo`:
  // se siembra UNA vez desde el feed normal (ver efecto más abajo) y de ahí
  // en adelante ya no depende de qué esté mostrando el resto de la página.
  // `vistos` guarda los ids ya mostrados en ESTA sesión, para poder
  // distinguir un artista realmente nuevo (se registró mientras el
  // visitante seguía navegando) de uno que ya estaba en el radio desde el
  // principio.
  const [cercaSesion, setCercaSesion] = useState(null)
  const cercaSesionRef = useRef(null)
  useEffect(() => { cercaSesionRef.current = cercaSesion }, [cercaSesion])

  // Búsqueda/orden/paginación real por cursor (2026-09-14) — ya no hay
  // `matches()`/Levenshtein/Haversine en JS: el servidor filtra, ordena
  // (por relevancia de texto o por distancia real) y pagina. El hook trae
  // artistas Y estudios en paralelo siempre que hay búsqueda o "Cerca de
  // ti" activo, así cambiar de pestaña sigue sin disparar un fetch nuevo.
  const {
    artistas: filtrados, hasMoreArtistas, cargandoMasArtistas, cargarMasArtistas,
    estudios: estudiosData, hasMoreEstudios, cargandoMasEstudios, cargarMasEstudios,
    cargando,
  } = useDirectorioBusqueda({ query, misCoords, cercaDeTiActivo })
  const hayBusqueda = query.trim().length >= 2

  // Siembra del carrusel "Cerca de ti" — se toma directo de `filtrados`
  // (el hook ya trae artistas por distancia mientras `cercaDeTiActivo` esté
  // activo y no haya texto de búsqueda), sin disparar un fetch aparte. Si
  // las coords cambian (la persona vuelve a tocar "Cerca de ti" desde otro
  // punto) se trata como sesión nueva: se descarta la anterior y se resiembra
  // desde cero, sin arrastrar ids "vistos" de un radio que ya no aplica.
  useEffect(() => {
    if (!cercaDeTiActivo || hayBusqueda || !misCoords || filtrados.length === 0) return
    setCercaSesion(prev => {
      if (prev && prev.coords.lat === misCoords.lat && prev.coords.lng === misCoords.lng) return prev
      return { coords: misCoords, items: filtrados, vistos: new Set(filtrados.map(a => a.id)) }
    })
  }, [cercaDeTiActivo, hayBusqueda, misCoords, filtrados])

  // Actualización en vivo del carrusel — mientras exista una sesión activa,
  // reconsulta el mismo radio cada 2 minutos directo con `fetchArtistasPage`
  // (sin pasar por el hook de búsqueda, para no interferir con lo que el
  // visitante esté haciendo en ese momento) y compara ids contra `vistos`.
  // Los nuevos se agregan al inicio con `_nuevo: true` (ver insignia "Nuevo
  // en tu zona" en ArtistaCercanoCard). Usa `cercaSesionRef` para leer el
  // estado más reciente dentro del intervalo sin reiniciarlo en cada
  // actualización — el efecto solo se reinicia si cambian las coords (nueva
  // sesión), no en cada resultado nuevo. Se salta la consulta si la pestaña
  // no está visible, para no gastar llamadas de balde.
  useEffect(() => {
    if (!cercaSesion) return
    let detenido = false
    const consultar = async () => {
      if (document.hidden) return
      const actual = cercaSesionRef.current
      if (!actual) return
      const pagina = await fetchArtistasPage({ lat: actual.coords.lat, lng: actual.coords.lng, radioKm: RADIO_CERCA_KM, orden: 'distancia', limit: PAGE_SIZE })
      if (detenido) return
      const nuevos = pagina.items.filter(a => !actual.vistos.has(a.id))
      if (nuevos.length === 0) return
      setCercaSesion(prev => {
        if (!prev) return prev
        const vistos = new Set(prev.vistos)
        nuevos.forEach(a => vistos.add(a.id))
        return { ...prev, items: [...nuevos.map(a => ({ ...a, _nuevo: true })), ...prev.items], vistos }
      })
    }
    const intervalo = setInterval(consultar, 120000)
    return () => { detenido = true; clearInterval(intervalo) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cercaSesion?.coords?.lat, cercaSesion?.coords?.lng])

  // Estudios reales vs. empresas proveedoras patrocinadas (fase 6,
  // 2026-08-07) — ya viene resuelto por el servidor (GET /api/estudios
  // solo incluye tipo='empresa' cuando hay búsqueda activa, "nunca como
  // sugerencia pasiva"); acá solo se separan visualmente porque enlazan a
  // un destino distinto (su catálogo de Supply, no un perfil de tatuaje).
  const estudiosFiltrados = estudiosData.filter(e => e.tipo !== 'empresa')
  const proveedoresFiltrados = estudiosData.filter(e => e.tipo === 'empresa')

  // Contador "X resultados" (2026-09-14) — ya no es un total exacto:
  // contar de verdad en un directorio sin techo exige el mismo recorrido
  // completo que la paginación evita (mismo criterio que "Cargar más" en
  // Supply). Muestra lo cargado hasta ahora, con un "+" cuando se sabe que
  // hay más — honesto sin fingir precisión que no existe.
  const conteoVisible = categoria === 'artistas' ? filtrados.length : estudiosFiltrados.length + proveedoresFiltrados.length
  const hayMasVisible = categoria === 'artistas' ? hasMoreArtistas : hasMoreEstudios
  const hayResultadosVisible = conteoVisible > 0
  const listaActiva = categoria === 'estudios' ? estudiosFiltrados : filtrados
  const hayEnRadio = listaActiva.some(it => it.distancia_km != null && it.distancia_km <= RADIO_CERCA_KM)
  const fueraDeRadio = cercaDeTiActivo && !cargando && conteoVisible > 0 && !hayEnRadio

  // Al iniciar la búsqueda (primera letra escrita) el teclado del celular
  // tapa las cards que aparecen debajo — scroll automático hacia el
  // listado apenas se empieza a escribir (Jose, 2026-08-03).
  useEffect(() => {
    if (prevVacioRef.current && hayBusqueda) {
      listadoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    prevVacioRef.current = !hayBusqueda
  }, [hayBusqueda])

  // v2 (2026-08-11, Jose: "la idea es que si hay un artista lo muestres")
  // — ya no fija el buscador al nombre del municipio más cercano (un
  // artista real en un municipio VECINO con nombre distinto simplemente no
  // aparecía). Ahora "Cerca de ti" activa `cercaDeTiActivo`, que pide al
  // servidor todo dentro del radio real (o los 10 más cercanos del país si
  // nadie cae dentro) — GPS no depende de que la IP haya resuelto tu
  // ciudad, así que esto funciona siempre que el navegador dé permiso.
  const usarMiUbicacion = () => {
    cerrarTooltipUbicacion()
    setUbicacionError(null)
    if (!navigator.geolocation) {
      setUbicacionError('Tu navegador no soporta geolocalización.')
      return
    }
    setUbicando(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setQuery('')
        await aplicarCoordsGPS(coords, { activarCerca: true })
        setUbicando(false)
      },
      () => {
        setUbicacionError('No pudimos acceder a tu ubicación — actívala en el navegador o escribe tu municipio.')
        setUbicando(false)
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
    )
  }

  // Filtro de categoría (fase 6.3) — elegir "Artistas"/"Estudios" solo
  // cambia qué se muestra; ni trae datos ni cambia el estado de búsqueda.
  const cambiarCategoria = (nueva) => {
    setCategoria(nueva)
    listadoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // Web Share API con fallback a WhatsApp — pedido de Jose (2026-08-04):
  // si quien busca NO es tatuador, se le invita a compartir la app en vez
  // de dejarlo sin ninguna acción posible.
  const compartir = () => {
    const texto = 'Encuentra tatuadores en toda Colombia — el buscador que conecta clientes con artistas de tatuaje.'
    const url = 'https://inkognito-ecosystem.com/tattoo-artist-colombia'
    if (navigator.share) {
      navigator.share({ title: 'Tattoo Artist Colombia', text: texto, url }).catch(() => {})
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} ${url}`)}`, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    // flex flex-col + flex-1 en el contenido (2026-08-04): sin esto, en
    // búsquedas con pocos resultados el footer quedaba flotando a media
    // pantalla en vez de pegado abajo — "pongamos el copyright abajo como
    // corresponde" (Jose). NavbarArtistas es fixed, no participa del flex.
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      {/* Buscador arriba en el navbar + listón gris de categorías debajo
          (2026-09-15, Jose: "el buscador lo vamos a situar arriba en el
          navbar, como ya lo hace Supply... en el listón gris que tendrá
          abajo, estarán los botones de buscador de artistas, estudios") —
          query/categoria siguen viviendo en este componente (el navbar
          solo los refleja), mismo criterio que el buscador de
          MobileHomeSupply.jsx. */}
      <NavbarArtistas
        ciudadDetectada={ciudadActiva}
        searchValue={query}
        onSearchChange={(v) => { setQuery(v); setCercaDeTiActivo(false) }}
        searchPlaceholder="Nombre, municipio o estilo..."
        categoria={categoria}
        onCategoriaChange={cambiarCategoria}
        ubicando={ubicando}
        onUbicacion={usarMiUbicacion}
        cercaDeTiActivo={cercaDeTiActivo}
        tooltipUbicacion={tooltipUbicacionVisible}
        onCerrarTooltipUbicacion={cerrarTooltipUbicacion}
        mostrarMarcas={marcasCount > 0}
      />

      {/* Hero fusionado con el navbar (2026-08-05, Jose: "funde el hero...
          para que quede pegado con el navbar" — antes había un hueco
          blanco entre el navbar oscuro y una card gris chica; ahora todo
          el hero ES la card, a todo el ancho de pantalla, sin esquinas
          redondeadas arriba, arrancando justo donde termina el navbar
          (pt-16/pt-20 calza exacto con la altura h-16/h-20 del navbar, ya
          blanco — ver NavbarArtistas.jsx). */}
      {/* overflow-hidden quitado (2026-08-11) — recortaba el tooltip de
          "Cerca de ti" (position: absolute, se extiende debajo del botón,
          cerca del borde inferior de este hero) contra la card de abajo.
          El fondo de puntos (DOT_PATTERN) ya calza exacto vía inset-0, no
          dependía de este overflow para no desbordarse. */}
      {/* pt-[108px]/pt-[124px] (2026-09-15) = altura del navbar (64px/80px)
          + la del listón gris de categorías nuevo (44px, h-11) que ahora
          vive fijo debajo — sin este ajuste el título quedaba tapado por
          el listón. */}
      <section className="relative pt-[108px] md:pt-[124px] pb-8 md:pb-10 px-4 md:px-6 bg-gray-300 border-b border-gray-300">
        {/* pointer-events-none (2026-08-05): este fondo decorativo estaba
            tapando los clics del botón "Ver todo" de SeccionCercanos, que
            vive fuera del div `relative z-10` de más abajo — sin esto,
            cualquier elemento nuevo que se agregue como hermano directo de
            esta sección corre el mismo riesgo de quedar debajo del overlay
            en el orden de pintado. */}
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={DOT_PATTERN} />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <div className="pt-5 md:pt-7">
            {/* Banner (2026-09-15, Jose: "esto literal también será un
                baner, así que deberá ser de las proporciones del banner de
                supply" — corrige la card asimétrica de dos paneles del
                intento anterior, que no era lo pedido). Mismo patrón que el
                BANNER de MobileHomeSupply.jsx: imagen de fondo oscurecida +
                gradiente + texto encima — de momento con la MISMA imagen
                que usa el banner de Supply (Jose: "utiliza la misma imagen
                que tiene el banner de supply"), pendiente una propia de
                INK. El logo (el sombrero) se recorta a la mitad contra el
                borde izquierdo y ocupa todo el alto del banner (Jose: "se
                ve el logo del buscador, pero solo se ve la mitad, y ocupa
                todo el alto del banner") — `-translate-x-1/2` centra el
                logo exactamente sobre el borde, dejando visible solo su
                mitad derecha. Texto (titular + subtítulo) SIN CAMBIOS
                respecto a la versión anterior (Jose: "no tenías que
                cambiar el texto de descripción que habíamos puesto") — solo
                cambió el contenedor visual alrededor, no el copy.
                `overflow-hidden` vive en el banner (recorta imagen + logo
                en las esquinas redondeadas); el tooltip de "INK" se movió
                AFUERA de ese contenedor a un wrapper `relative` sin
                overflow, mismo criterio que ya se corrigió antes en esta
                misma página — si viviera adentro, el recorte del banner se
                lo comería. */}
            {/* Ancho completo en móvil (2026-09-16, Jose: "estíralo hasta
                que pegue con los bordes en móvil... hazlo ocupar el ancho
                de la pantalla, no modifiques la altura vertical, solo
                estíralo") — `-mx-4` cancela el px-4 de la <section> de
                arriba, así el banner llega hasta el borde real de la
                pantalla en vez de quedar centrado con aire a los lados.
                Solo el ANCHO cambia — el padding vertical de adentro
                (py-4/py-6) no se tocó. Todo lo que vive DENTRO del banner
                (logo, degradado, arte de letras, texto) es relative/absolute
                contra esta misma caja, así que se mueve solo junto con
                ella — el sombrero recortado a la mitad ahora queda pegado
                al borde real de la pantalla, no a uno artificial más
                adentro (Jose: "que el logo parecerá que está detrás del
                móvil"). sm: en adelante vuelve al ancho centrado de
                siempre — sin cambios de tablet/desktop para acá. */}
            <div className="relative -mx-4 sm:mx-auto sm:max-w-2xl">
              <div
                className="relative overflow-hidden rounded-none sm:rounded-2xl border border-gray-700/30 px-4 py-4 sm:px-8 sm:py-6 text-left text-white"
                style={{ background: 'linear-gradient(145deg,#1c1c1e,#050505)' }}
              >
                <img src={bannerBg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-35 brightness-50" />
                <img
                  src={inkognitoLogo}
                  alt=""
                  className="absolute left-0 top-0 h-full w-auto -translate-x-1/2 opacity-40 pointer-events-none"
                  style={{ filter: 'brightness(0) invert(1)' }}
                />
                {/* opacity-40 (bajado de 90, subido de 30 — Jose: "quítale
                    un poquito de opacidad para que el logo se vea un
                    tantito más detrás de la imagen que está encima") — con
                    el arte de letras nuevo encima, el sombrero pasa a ser
                    textura de fondo, no el elemento que compite por
                    atención, pero sigue debiendo notarse un poco más que
                    antes. */}
                {/* Degradado sobre el logo (2026-09-15, Jose: "para que dé
                    la sensación que el logo está más atrás que el texto")
                    — se pinta ENCIMA del sombrero pero DEBAJO del arte de
                    letras nuevo (Jose, corrección: "esta nueva imagen sí
                    debe ir por delante del degradado... debe verse
                    totalmente blanca") — por eso este div vive ANTES del
                    arte nuevo en el DOM (solo oscurece al sombrero), no
                    después. Oscurece hacia la izquierda y se disuelve a
                    transparente hacia la derecha, mismo tono que el
                    gradiente de fondo del banner. */}
                {/* Un poco menos oscuro (2026-09-15, Jose: "quítale un
                    poquitico más de opacidad... para que el logo que está
                    en medio se alcance a ver un poquitico más") — bajado de
                    0.85/0.55 a 0.68/0.40. */}
                <div
                  className="absolute inset-0"
                  style={{ background: 'linear-gradient(to right, rgba(5,5,5,0.68) 0%, rgba(5,5,5,0.40) 30%, rgba(5,5,5,0) 65%)' }}
                />
                {/* Arte de letras tipo tattoo, encima del logo del sombrero
                    Y del degradado (2026-09-15, Jose: "subí otra foto a
                    Obsidian... quítale el fondo pues tiene fondo negro, y
                    ponla encima del logo a la izquierda"; corrección: "debe
                    ir por delante del degradado... y debe verse por
                    completo y no la mitad como el logo") — fondo negro
                    removido por luminancia (alpha = luminancia del píxel)
                    vía Playwright+canvas, igual que se hizo con Difuso
                    Galería; recortado al bounding box real del diseño. Sin
                    `-translate-x-1/2` (a diferencia del sombrero) — se ve
                    COMPLETA, no recortada a la mitad contra el borde.
                    `h-full` en vez de un porcentaje con `top-1/2` (Jose:
                    "estirastes el banner de manera vertical, revertelo, o
                    que el banner sea justo del tamaño de la nueva imagen"
                    — el padding vertical del banner también bajó, py-6/9 →
                    py-4/6) — así la imagen queda a ras del alto real del
                    banner, sin dejar aire arriba/abajo que antes empujaba
                    todo a crecer. El texto vive cerca, no lejos (pl-20/24,
                    bajado de pl-24/32). */}
                <img
                  src={inkognitoInkMark}
                  alt=""
                  className="absolute left-2 sm:left-3 top-0 h-full w-auto pointer-events-none"
                />
                <div className="relative z-10 pl-20 sm:pl-24">
                  {/* Una sola línea (2026-09-15, Jose: "deja el texto
                      encuentra tu tatuador en una sola fila") — bajé el
                      tamaño de letra en cada breakpoint (antes envolvía a 2
                      líneas incluso en desktop) y agregué whitespace-nowrap
                      para forzarlo. */}
                  <h1 className="text-sm sm:text-xl md:text-2xl font-black leading-tight whitespace-nowrap">
                    Encuentra tu{' '}
                    <span className="inline-block px-2 sm:px-3 py-0.5 rounded-lg text-white bg-gray-600">
                      tatuador
                    </span>
                  </h1>
                  <p className="text-zinc-300 text-xs sm:text-base leading-relaxed mt-1.5 sm:mt-2 max-w-md">
                    Busca por municipio, nombre o estilo. Revisa portafolios reales y agenda tu cita en línea, sin intermediarios.
                  </p>
                  {/* Señales de confianza, ahora DENTRO del banner
                      (2026-09-15, Jose: "agrega el texto artistas
                      verificados y reserva fácil en este banner, con un
                      texto más pequeño para que el banner no sufra y
                      crezca") — reemplaza la fila que vivía debajo del
                      banner; texto más chico que el original (era
                      text-xs md:text-sm) para no empujar la altura.
                      mt-3.5 (subido de mt-2.5, Jose: "reparte bien los
                      espacios entre título, descripción y los dos puntos")
                      — separa esta fila de cierre del párrafo de arriba más
                      que lo que el párrafo se separa del título, para que
                      se lea como 3 niveles distintos, no 2 bloques
                      pegados. */}
                  <div className="flex items-center gap-3 mt-3.5 sm:mt-4 text-zinc-400 text-[9px] sm:text-[11px] font-bold">
                    <span className="flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full flex-shrink-0 bg-zinc-400" />
                      Artistas verificados
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full flex-shrink-0 bg-zinc-400" />
                      Reserva fácil
                    </span>
                  </div>
                </div>
              </div>

              {/* Tooltip de onboarding sobre la marca INK (2026-08-11) —
                  primero en la secuencia, antes que el de "Cerca de ti" (ver
                  useEffect/cerrarTooltipInk arriba). Anclado left-0 al
                  wrapper del banner (no al logo, que vive recortado y sin
                  espacio propio) — se expande hacia la derecha debajo del
                  banner. `max-w-[calc(100vw-2rem)]` de respaldo en
                  pantallas muy angostas. */}
              {tooltipInkVisible && (
                <div className="absolute z-40 top-full mt-3 left-4 sm:left-0 w-72 max-w-[calc(100vw-2rem)] bg-gray-900 rounded-xl p-4 shadow-xl text-left normal-case font-normal">
                  <span className="absolute -top-1.5 left-8 sm:left-10 w-3 h-3 bg-gray-900 rotate-45" />
                  <p className="text-xs leading-relaxed text-gray-200">
                    Es un buscador inteligente, pensado para resolver algo simple pero importante: encontrarte con el tatuador correcto. Te muestra el trabajo real de cada artista, qué tan cerca está de ti, y te conecta directo con él — sin vueltas.
                  </p>
                  <button
                    onClick={cerrarTooltipInk}
                    className="mt-2.5 text-[10px] font-black uppercase tracking-widest text-white hover:opacity-80 transition-opacity"
                  >
                    Entendido
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Buscador, filtro de categoría y "Cerca de ti" se movieron al
              navbar/listón gris de arriba (2026-09-15, Jose: "agrega el
              botón cerca de ti, al lado de los dos de arriba" — ver
              NavbarArtistas.jsx). El estado (ubicando, tooltip, error)
              sigue viviendo acá; solo el botón cambió de lugar. */}
          {ubicacionError && (
            <p className="text-gray-400 text-xs mt-4 max-w-md mx-auto">{ubicacionError}</p>
          )}
          {/* Sugerencia por geolocalización de IP/GPS — solo aparece antes
              de que la persona busque algo. Si no hay artistas/estudios en
              el radio cercano (50 km), el aviso vive justo debajo en esta
              misma franja gris. */}
          {ciudadActiva && !query && (
            <button
              onClick={() => setQuery(ciudadActiva.municipio)}
              className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-800 transition-colors mt-3"
            >
              <MapPin size={12} />
              ¿Buscas tatuadores en {ciudadActiva.municipio}?
            </button>
          )}
          {fueraDeRadio && (
            <p className="text-[11px] font-semibold text-gray-700 mt-1.5 max-w-md mx-auto leading-snug">
              Aún no hay {categoria === 'estudios' ? 'estudios' : 'artistas'} registrados en {ciudadActiva?.municipio || 'tu zona'} ({RADIO_CERCA_KM} km).
            </p>
          )}
        </div>
      </section>

      <section ref={listadoRef} className="flex-1 px-4 md:px-6 pb-6 max-w-3xl mx-auto scroll-mt-20 w-full">

        {/* CONTADOR — con búsqueda de 2+ caracteres o "Cerca de ti" activo
            (2026-08-11, antes también con `mostrarTodos`, eliminado junto
            con la pestaña Todos). Totales acotados a lo que la categoría
            activa realmente muestra. Con "Cerca de ti" el texto es
            específico por pestaña — "artistas cerca de ti" / "estudios
            cerca de ti" (2026-09-17, Jose: "no resultados cerca de ti para
            los dos como está ahora") — en vez del genérico "resultados". */}
        {(hayBusqueda || cercaDeTiActivo) && (() => {
          const tipoPlural = categoria === 'estudios' ? (conteoVisible !== 1 ? 'estudios' : 'estudio') : (conteoVisible !== 1 ? 'artistas' : 'artista')
          return (
            <p className={cercaDeTiActivo
              ? 'flex items-center gap-1.5 text-gray-500 text-[10px] font-black uppercase tracking-widest mt-4 mb-4'
              : 'text-gray-400 text-xs mt-4 mb-4'
            }>
              {cercaDeTiActivo ? (
                fueraDeRadio ? (
                  <><MapPin size={12} className="flex-shrink-0" />Te mostramos los más cercanos disponibles en Colombia</>
                ) : (
                  <><MapPin size={12} className="flex-shrink-0" />{conteoVisible}{hayMasVisible ? '+' : ''} {tipoPlural} cerca de ti{ciudadActiva?.municipio ? ` (${ciudadActiva.municipio})` : ''}</>
                )
              ) : (
                <>{conteoVisible}{hayMasVisible ? '+' : ''} resultado{conteoVisible !== 1 ? 's' : ''} para <span className="text-gray-600">"{query}"</span></>
              )}
            </p>
          )
        })()}

        {/* PROVEEDORES OFICIALES (fase 6, 2026-08-07) — el producto real
            de "Distribuidor Oficial": aparecer frente a esta misma
            audiencia. v2 (2026-08-07, Jose: "suponía que me abriría el
            perfil de esa marca, y allí ver información útil... pero en
            cambio me manda a la landing premium de una vez") — enlaza a
            SU PROPIO PERFIL (mismo destino que "Estudios" abajo), no
            directo al catálogo. El perfil (EstudioLandingPage.jsx) es
            donde vive el botón "Ver su catálogo" hacia catalogo_url —
            clic en el resultado de búsqueda ya no salta ese paso. Oculto
            bajo el filtro "Artistas" (fase 6.3). */}
        {categoria !== 'artistas' && proveedoresFiltrados.length > 0 && (
          <div className="mb-5">
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2 px-1">Proveedores Oficiales</p>
            <div className="flex flex-col gap-3">
              {proveedoresFiltrados.map(e => (
                <ListingRow
                  key={`proveedor-${e.id}`}
                  to={`/tattoo-artist-colombia/estudio/${e.id}`}
                  nombre={e.nombre}
                  municipio={e.municipio}
                  estilo={null}
                  bio={e.bio}
                  foto={e.logo_url}
                  onVerInfo={() => setModalArtista(e)}
                  kicker="Marca Profesional"
                />
              ))}
            </div>
          </div>
        )}

        {/* ESTUDIOS — bloque propio arriba de los artistas (2026-08-06,
            resultado de que el estudio recién creado no aparecía en
            ninguna búsqueda). Oculto bajo el filtro "Artistas" (fase 6.3).
            v2 (2026-08-09, Jose: "quiero que se vean con portada, como en
            Todos, estilo redes sociales") — con la pestaña "Estudios"
            activa, cada resultado es una EstudioCercanoCard de ancho
            completo (feed vertical) en vez de la fila compacta ListingRow;
            en "Todos" (donde la portada ya la muestra el carrusel de
            arriba) sigue igual que siempre. */}
        {categoria !== 'artistas' && estudiosFiltrados.length > 0 && (
          <div className="mb-5">
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2 px-1">Estudios</p>
            {/* grid de 2 columnas SIEMPRE, incluido celular (2026-09-17,
                Jose: "card de 2x2") — antes quedaba en 1 sola columna hasta
                el breakpoint sm: para que la foto "estilo redes sociales"
                no se achicara; ahora se prioriza la grilla 2x2 pedida
                explícitamente, solo cuando se pintan las cards con portada
                (full); en "Todos" sigue siendo lista vertical de
                ListingRow como siempre. */}
            <div className={categoria === 'estudios' ? 'grid grid-cols-2 gap-3' : 'flex flex-col gap-3'}>
              {estudiosFiltrados.map(e => (
                categoria === 'estudios' ? (() => {
                  // distancia_km ya viene calculada por el servidor
                  // (2026-09-14) cuando se conoce la ubicación del
                  // visitante — antes se calculaba acá con Haversine en JS.
                  const distanciaTexto = e.distancia_km != null ? e.distancia_km.toFixed(1) : null
                  return <EstudioCercanoCard key={`estudio-${e.id}`} e={e} distanciaTexto={distanciaTexto} full onVerInfo={() => setModalArtista(e)} />
                })() : (
                  <ListingRow
                    key={`estudio-${e.id}`}
                    to={`/tattoo-artist-colombia/estudio/${e.id}`}
                    nombre={e.nombre}
                    municipio={e.municipio}
                    estilo={null}
                    bio={e.bio}
                    foto={e.logo_url}
                    onVerInfo={() => setModalArtista(e)}
                  />
                )
              ))}
            </div>
          </div>
        )}

        {/* "Cargar más" de estudios/proveedores — un solo botón para las
            dos secciones de arriba (2026-09-14): ambas vienen del mismo
            fetch paginado (GET /api/estudios), solo se separan en el
            cliente por `tipo`, así que viven fuera de los `.length > 0` de
            cada bloque — si una búsqueda solo trae proveedores, por
            ejemplo, el bloque de Estudios no se monta pero igual puede
            haber más por cargar. */}
        {categoria !== 'artistas' && hasMoreEstudios && (
          <div className="flex justify-center mb-5">
            <button
              onClick={cargarMasEstudios}
              disabled={cargandoMasEstudios}
              className="px-5 py-2 rounded-full border border-gray-400 text-gray-600 text-xs font-bold hover:border-gray-600 transition-colors disabled:opacity-50"
            >
              {cargandoMasEstudios ? 'Cargando…' : 'Cargar más'}
            </button>
          </div>
        )}

        {/* LISTADO — oculto bajo el filtro "Estudios" (fase 6.3). v2
            (2026-08-09): mismo criterio que el bloque de Estudios de
            arriba — con "Artistas" activa, ArtistaCercanoCard de ancho
            completo; en "Todos", ListingRow como siempre. */}
        {categoria !== 'estudios' && (
          <div className={
            categoria === 'artistas'
              ? `grid grid-cols-2 gap-3 ${query ? '' : 'mt-1'}`
              : `flex flex-col gap-3 ${query ? '' : 'mt-1'}`
          }>
            {filtrados.map(a => (
              categoria === 'artistas' ? (() => {
                // distancia_km ya viene calculada por el servidor
                // (2026-09-14) cuando se conoce la ubicación del
                // visitante — antes se calculaba acá con Haversine en JS.
                const distanciaTexto = a.distancia_km != null ? a.distancia_km.toFixed(1) : null
                return <ArtistaCercanoCard key={a.id} a={a} distanciaTexto={distanciaTexto} full onVerInfo={() => setModalArtista(a)} />
              })() : (
                <ListingRow
                  key={a.id}
                  to={artistaUrl(a)}
                  nombre={a.nombre}
                  municipio={a.municipio}
                  estilo={a.estilo}
                  bio={a.bio}
                  foto={a.foto_url}
                  onVerInfo={() => setModalArtista(a)}
                />
              )
            ))}
          </div>
        )}

        {categoria !== 'estudios' && hasMoreArtistas && (
          <div className="flex justify-center mb-5">
            <button
              onClick={cargarMasArtistas}
              disabled={cargandoMasArtistas}
              className="px-5 py-2 rounded-full border border-gray-400 text-gray-600 text-xs font-bold hover:border-gray-600 transition-colors disabled:opacity-50"
            >
              {cargandoMasArtistas ? 'Cargando…' : 'Cargar más'}
            </button>
          </div>
        )}

        {/* Se muestra mientras se trae el directorio la primera vez (ver
            useDirectorioBusqueda) — evita que un "No hay resultados"
            parpadee antes de tiempo. */}
        {cargando && (hayBusqueda || cercaDeTiActivo) && !hayResultadosVisible && (
          <div className="text-center py-6 text-gray-400 text-sm flex items-center justify-center gap-2">
            <LoaderCircle size={14} className="animate-spin" />
            Buscando...
          </div>
        )}

        {!cargando && (hayBusqueda || cercaDeTiActivo) && !hayResultadosVisible && (
          <div className="text-center py-6 text-gray-400 text-sm">
            No hay resultados por ahora.
          </div>
        )}

        {/* Carrusel persistente "Cerca de ti" (2026-09-17, reubicado a
            pedido de Jose: "cuando me pare en estudios, deberán aparecer
            arriba y los cerca de ti deberán aparecer abajo") — va DEBAJO
            del contenido principal de la pestaña activa (estudios o
            artistas), nunca arriba. Se oculta SOLO en el momento en que la
            pestaña Artistas ya está mostrando este mismo contenido a ancho
            completo (justo tras tocar el botón), para no duplicar la misma
            card dos veces seguidas en pantalla. */}
        {cercaSesion && cercaSesion.items.length > 0 && !(categoria === 'artistas' && cercaDeTiActivo && !hayBusqueda) && (
          <div className="mb-5">
            <p className="flex items-center gap-1.5 text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2 px-1">
              <MapPin size={12} />
              {cercaSesion.items.some(a => a.distancia_km != null && a.distancia_km <= RADIO_CERCA_KM)
                ? 'Artistas cerca de ti'
                : 'Artistas más cercanos en Colombia'}
            </p>
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {cercaSesion.items.map(a => {
                const distanciaTexto = a.distancia_km != null ? a.distancia_km.toFixed(1) : null
                return (
                  <ArtistaCercanoCard
                    key={a.id}
                    a={a}
                    distanciaTexto={distanciaTexto}
                    onVerInfo={() => setModalArtista(a)}
                    sesionNuevo={!!a._nuevo}
                  />
                )
              })}
            </div>
          </div>
        )}

        <TarjetaInfoVisitante categoria={categoria} />

        {/* RECLUTAMIENTO — siempre visible debajo de la búsqueda, sea cual
            sea el estado (Jose, 2026-08-04: "deberán aparecer siempre
            debajo en la búsqueda, pero en una card... con informaciones
            persuasivas"). Antes solo aparecía con búsqueda activa. Oculto
            bajo el filtro "Estudios" (fase 6.3) — es una card de
            reclutamiento de ARTISTAS, no aplica mientras se navega solo
            estudios. */}
        {categoria !== 'estudios' && (
          <TarjetaReclutamiento query={query} hayResultados={filtrados.length > 0} compartir={compartir} />
        )}

        {/* RECLUTAMIENTO DE ESTUDIOS (2026-08-09) — solo en la pestaña
            "Estudios", exclusiva con la de artistas de arriba (nunca se
            muestran las dos a la vez, cada una tiene su propio botón
            rojo — "una sola acción principal por pantalla"). */}
        {categoria === 'estudios' && (
          <TarjetaReclutamientoEstudio query={query} hayResultados={estudiosFiltrados.length > 0} compartir={compartir} />
        )}
      </section>

      <footer className="border-t border-gray-200 py-3.5 px-4">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:justify-between items-center text-gray-400 text-[12px] gap-1.5 sm:gap-3">
          <p className="text-[9.5px] sm:text-[12px] whitespace-nowrap">© {new Date().getFullYear()} Tattoo Artist Colombia — Todos los derechos reservados.</p>
          <div className="flex items-center gap-4">
            {/* Botones, no Links (2026-09-15) — abren el modal en vez de
                navegar a /tattoo-artist-colombia/terminos //privacidad. */}
            <button type="button" onClick={() => setLegalOpen('terminos')} className="text-gray-400 hover:text-gray-700 transition-colors">Términos</button>
            <button type="button" onClick={() => setLegalOpen('privacidad')} className="text-gray-400 hover:text-gray-700 transition-colors">Privacidad</button>
            <span className="text-gray-300">Desarrollado por INKognito</span>
          </div>
        </div>
      </footer>

      <ModalInfoArtista artista={modalArtista} onClose={() => setModalArtista(null)} />
      <LegalModal type={legalOpen} variant="artistas" onClose={() => setLegalOpen(null)} />
    </div>
  )
}
