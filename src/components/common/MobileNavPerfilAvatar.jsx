import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { ChevronRight, User } from 'lucide-react'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'
const CACHE_TTL_MS = 10 * 60 * 1000
const MEMORY_CACHE = new Map()
const MODULOS_TODOS = ['ink', 'store', 'supply', 'suple', 'gym']
let _clientHydrated = false
let _prewarmed = false

function buildCacheKey(modulo, candidatos) {
  const firma = candidatos.map((c) => `${c.tipo}:${c.token.slice(0, 12)}`).join('|')
  return `ink_nav_avatar_${modulo}_${firma}`
}

function leerPerfilesSync(modulo) {
  if (typeof window === 'undefined') return []
  const candidatos = obtenerCandidatos(modulo)
  if (!candidatos.length) return []
  const cacheKey = buildCacheKey(modulo, candidatos)
  const mem = MEMORY_CACHE.get(cacheKey)
  if (mem && Date.now() - mem.ts < CACHE_TTL_MS) return mem.items
  try {
    const cached = sessionStorage.getItem(cacheKey)
    if (cached) {
      const parsed = JSON.parse(cached)
      if (parsed?.ts && Date.now() - parsed.ts < CACHE_TTL_MS && Array.isArray(parsed.items)) {
        MEMORY_CACHE.set(cacheKey, parsed)
        return parsed.items
      }
    }
  } catch {}
  return []
}

function precalentarOtrosModulos(moduloActual) {
  if (_prewarmed || typeof window === 'undefined') return
  _prewarmed = true
  for (const mod of MODULOS_TODOS) {
    if (mod === moduloActual) continue
    const cands = obtenerCandidatos(mod)
    if (!cands.length) continue
    const ck = buildCacheKey(mod, cands)
    if (leerPerfilesSync(mod).length > 0) continue
    Promise.all(cands.map(resolverPerfil))
      .then((res) => {
        const validos = res.filter(Boolean)
        const entry = { ts: Date.now(), items: validos }
        MEMORY_CACHE.set(ck, entry)
        try { sessionStorage.setItem(ck, JSON.stringify(entry)) } catch {}
      })
      .catch(() => {})
  }
}

const ACCENT_POR_MODULO = {
  ink: '#B3202F',
  store: '#C9A84C',
  supply: '#2563EB',
  suple: '#3F3F46',
  gym: '#18181B',
}

function leerPrimerTokenConPrefijo(prefix) {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (!k || !k.startsWith(prefix)) continue
      const val = localStorage.getItem(k)
      if (val) return { id: k.slice(prefix.length), token: val }
    }
  } catch {}
  return null
}

function obtenerCandidatos(modulo) {
  const list = []
  try {
    if (modulo === 'ink') {
      const art = localStorage.getItem('artista_edit_token')
      if (art) list.push({ tipo: 'artista', etiqueta: 'Panel Artista', token: art })
      const est = localStorage.getItem('estudio_edit_token')
      if (est) list.push({ tipo: 'estudio', etiqueta: 'Panel Estudio', token: est })
    } else if (modulo === 'store') {
      const tienda = leerPrimerTokenConPrefijo('store_edit_token_')
      if (tienda) list.push({ tipo: 'tienda', etiqueta: 'Mi Tienda', token: tienda.token, idFallback: tienda.id })
      const lastHotel = localStorage.getItem('store_hotel_last')
      const hotelTok = lastHotel ? localStorage.getItem(`store_hotel_token_${lastHotel}`) : null
      if (lastHotel && hotelTok) list.push({ tipo: 'hotel', etiqueta: 'Mi Hotel', token: hotelTok, slugFallback: lastHotel })
    } else if (modulo === 'supply') {
      const sup = leerPrimerTokenConPrefijo('supply_edit_token_')
      if (sup) list.push({ tipo: 'supply', etiqueta: 'Mi Supply', token: sup.token, idFallback: sup.id })
    } else if (modulo === 'suple') {
      const suple = leerPrimerTokenConPrefijo('suple_edit_token_')
      if (suple) list.push({ tipo: 'suple', etiqueta: 'Mi Suple', token: suple.token, idFallback: suple.id })
    } else if (modulo === 'gym') {
      const gym = localStorage.getItem('inkognito_gym_token')
      if (gym) list.push({ tipo: 'gym', etiqueta: 'Mi Gimnasio', token: gym })
      const coach = localStorage.getItem('inkognito_gym_coach_token')
      if (coach) list.push({ tipo: 'gym_coach', etiqueta: 'Mi Perfil Coach', token: coach })
    }
  } catch {}
  return list
}

async function resolverPerfil(c) {
  try {
    if (c.tipo === 'artista') {
      const r = await fetch(`${PANEL_URL}/api/artistas-por-token?token=${encodeURIComponent(c.token)}`)
      if (!r.ok) return null
      const d = await r.json()
      return {
        key: `artista-${d.id}`,
        etiqueta: c.etiqueta,
        nombre: d.nombre || 'Artista',
        foto: d.foto_url || null,
        url: `/tattoo-artist-colombia/mi-perfil?token=${encodeURIComponent(c.token)}`,
      }
    }
    if (c.tipo === 'estudio') {
      const r = await fetch(`${PANEL_URL}/api/estudios-por-token?token=${encodeURIComponent(c.token)}`)
      if (!r.ok) return null
      const d = await r.json()
      return {
        key: `estudio-${d.id}`,
        etiqueta: c.etiqueta,
        nombre: d.nombre || 'Estudio',
        foto: d.logo_url || null,
        url: `/tattoo-artist-colombia/estudio/mi-perfil?token=${encodeURIComponent(c.token)}`,
      }
    }
    if (c.tipo === 'tienda') {
      const r = await fetch(`${PANEL_URL}/api/estudios-por-token?token=${encodeURIComponent(c.token)}`)
      if (!r.ok) return null
      const d = await r.json()
      const ruta = d.slug ? `/store/${d.slug}` : `/store/estudio/${d.id || c.idFallback}`
      return {
        key: `tienda-${d.id}`,
        etiqueta: c.etiqueta,
        nombre: d.nombre_tienda || d.nombre || 'Mi Tienda',
        foto: d.logo_url || null,
        url: `${ruta}?token=${encodeURIComponent(c.token)}`,
      }
    }
    if (c.tipo === 'hotel') {
      const r = await fetch(`${PANEL_URL}/api/hoteles-perfil-por-token?token=${encodeURIComponent(c.token)}`)
      if (!r.ok) return null
      const d = await r.json()
      const slugOrId = d.slug || d.id || c.slugFallback
      return {
        key: `hotel-${d.id || slugOrId}`,
        etiqueta: c.etiqueta,
        nombre: d.nombre || 'Mi Hotel',
        foto: d.logo_url || d.foto_destacada || null,
        url: `/store/hoteles/${encodeURIComponent(slugOrId)}?token=${encodeURIComponent(c.token)}`,
      }
    }
    if (c.tipo === 'supply') {
      const r = await fetch(`${PANEL_URL}/api/estudios-por-token?token=${encodeURIComponent(c.token)}`)
      if (!r.ok) return null
      const d = await r.json()
      const ruta = d.slug ? `/supply/${d.slug}` : `/supply/estudio/${d.id || c.idFallback}`
      return {
        key: `supply-${d.id}`,
        etiqueta: c.etiqueta,
        nombre: d.nombre_supply || d.nombre || 'Mi Supply',
        foto: d.logo_url_supply || d.logo_url || null,
        url: `${ruta}?token=${encodeURIComponent(c.token)}`,
      }
    }
    if (c.tipo === 'suple') {
      const r = await fetch(`${PANEL_URL}/api/estudios-por-token?token=${encodeURIComponent(c.token)}`)
      if (!r.ok) return null
      const d = await r.json()
      const ruta = d.slug ? `/suplementos/${d.slug}` : `/suplementos/estudio/${d.id || c.idFallback}`
      return {
        key: `suple-${d.id}`,
        etiqueta: c.etiqueta,
        nombre: d.nombre_suple || d.nombre || 'Mi Suple',
        foto: d.logo_url || null,
        url: `${ruta}?token=${encodeURIComponent(c.token)}`,
      }
    }
    if (c.tipo === 'gym') {
      const r = await fetch(`${PANEL_URL}/api/gym-panel-por-token?token=${encodeURIComponent(c.token)}`)
      if (!r.ok) return null
      const d = await r.json()
      const g = d.gimnasio || d
      return {
        key: `gym-${g.id || 'panel'}`,
        etiqueta: c.etiqueta,
        nombre: g.nombre || 'Mi Gimnasio',
        foto: g.logo_url || null,
        url: `/gym/panel?token=${encodeURIComponent(c.token)}`,
      }
    }
    if (c.tipo === 'gym_coach') {
      const r = await fetch(`${PANEL_URL}/api/gym-entrenador-panel?token=${encodeURIComponent(c.token)}`)
      if (!r.ok) return null
      const d = await r.json()
      const e = d.entrenador
      if (!e) return null
      return {
        key: `gym-coach-${e.id || 'panel'}`,
        etiqueta: c.etiqueta,
        nombre: e.nombre || 'Mi Perfil Coach',
        foto: e.foto_url || null,
        url: `/gym/entrenador?token=${encodeURIComponent(c.token)}`,
      }
    }
  } catch {}
  return null
}

/**
 * Círculo dinámico de perfil para el centro del navbar inferior móvil.
 * SOLO aparece si el usuario tiene sesión activa en este módulo.
 * - 1 perfil en el módulo: entra directo al panel en 1 toque.
 * - 2+ perfiles en el módulo (ej. Artista + Estudio, o Tienda + Hotel):
 *   muestra un mini selector rápido encima del navbar.
 */
export default function MobileNavPerfilAvatar({ modulo, onBeforeNavigate }) {
  const navigate = useNavigate()
  const [perfiles, setPerfiles] = useState(() => (_clientHydrated ? leerPerfilesSync(modulo) : []))
  const [abierto, setAbierto] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    _clientHydrated = true
    const candidatos = obtenerCandidatos(modulo)
    if (!candidatos.length) {
      setPerfiles([])
      return
    }
    const cacheKey = buildCacheKey(modulo, candidatos)
    const cachedSync = leerPerfilesSync(modulo)
    if (cachedSync.length > 0) {
      setPerfiles(cachedSync)
      precalentarOtrosModulos(modulo)
      return
    }

    let active = true
    Promise.all(candidatos.map(resolverPerfil)).then((res) => {
      if (!active) return
      const validos = res.filter(Boolean)
      const entry = { ts: Date.now(), items: validos }
      MEMORY_CACHE.set(cacheKey, entry)
      setPerfiles(validos)
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify(entry))
      } catch {}
      precalentarOtrosModulos(modulo)
    })
    return () => { active = false }
  }, [modulo])

  useEffect(() => {
    if (!abierto) return
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setAbierto(false)
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [abierto])

  if (!perfiles.length) return null

  const principal = perfiles[0]
  const multiples = perfiles.length > 1
  const accent = ACCENT_POR_MODULO[modulo] || '#18181B'

  const ir = (url) => {
    setAbierto(false)
    onBeforeNavigate?.()
    navigate(url)
  }

  const handleClick = () => {
    if (!multiples) {
      ir(principal.url)
    } else {
      setAbierto((v) => !v)
    }
  }

  return (
    <div ref={wrapRef} className="relative flex flex-col items-center">
      {abierto && multiples && (
        <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-56 rounded-2xl bg-white border border-zinc-200 shadow-2xl p-2 z-[75]">
          <p className="px-2.5 pt-1 pb-1.5 text-[10px] font-black uppercase tracking-wider text-zinc-400">
            Elige tu panel
          </p>
          <div className="space-y-1">
            {perfiles.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => ir(p.url)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-zinc-50 text-left transition-colors cursor-pointer"
              >
                <div
                  className="w-8 h-8 rounded-full overflow-hidden border-2 bg-zinc-100 flex items-center justify-center shrink-0"
                  style={{ borderColor: accent }}
                >
                  {p.foto ? (
                    <img src={p.foto} alt={p.nombre} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs font-black text-zinc-700">{(p.nombre || '?')[0].toUpperCase()}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-black text-zinc-900 truncate">{p.nombre}</p>
                  <p className="text-[10px] font-semibold text-zinc-500">{p.etiqueta}</p>
                </div>
                <ChevronRight size={14} className="text-zinc-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleClick}
        aria-label={multiples ? 'Elegir perfil para gestionar' : `Gestionar ${principal.nombre}`}
        className="relative flex flex-col items-center justify-center -mt-1 cursor-pointer group"
      >
        <div
          className="w-10 h-10 rounded-full p-[2px] shadow-md transition-transform group-active:scale-95"
          style={{ backgroundColor: accent }}
        >
          <div className="w-full h-full rounded-full overflow-hidden bg-white flex items-center justify-center">
            {principal.foto ? (
              <img src={principal.foto} alt={principal.nombre} className="w-full h-full object-cover" />
            ) : (
              <User size={18} className="text-zinc-600" />
            )}
          </div>
        </div>
        {multiples && (
          <span
            className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full text-white text-[9px] font-black flex items-center justify-center border-2 border-white leading-none"
            style={{ backgroundColor: accent }}
          >
            {perfiles.length}
          </span>
        )}
      </button>
    </div>
  )
}
