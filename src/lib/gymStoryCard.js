// Generador en navegador de tarjeta vertical 1080x1920 (Historias de Instagram / Estados WhatsApp)
// para que los alumnos con Pase Digital activo compartan su constancia, Nivel Infinito y Ranking.

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

export async function generarTarjetaStoryBlob({
  alumnoNombre = 'Atleta',
  gymNombre = 'INKognito Gym',
  gymCiudad = '',
  asistenciasMes = 0,
  totalDias = 0,
  nivel = 1,
  rango = 'Hierro',
  rangoColor = '#dc2626',
  rachaSemanas = 0,
  medallaMes = null,
  puestoGym = null,
  puestoNacional = null,
  frasePersonal = '',
}) {
  const W = 1080
  const H = 1920
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')

  // Fondo oscuro editorial con brillo radial sutil del color de rango
  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#09090b')
  bg.addColorStop(0.55, '#111115')
  bg.addColorStop(1, '#050507')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  const glow = ctx.createRadialGradient(W / 2, 740, 40, W / 2, 740, 620)
  glow.addColorStop(0, `${rangoColor}38`)
  glow.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  // Cuadrícula sutil de fondo
  ctx.strokeStyle = 'rgba(255,255,255,0.035)'
  ctx.lineWidth = 1
  for (let x = 0; x <= W; x += 72) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke()
  }
  for (let y = 0; y <= H; y += 72) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
  }

  // Encabezado superior: Gimnasio
  ctx.textAlign = 'center'
  ctx.fillStyle = '#a1a1aa'
  ctx.font = '700 28px system-ui, -apple-system, sans-serif'
  ctx.fillText('INKOGNITO GYM SYSTEM', W / 2, 165)

  ctx.fillStyle = '#ffffff'
  ctx.font = '900 54px system-ui, -apple-system, sans-serif'
  ctx.fillText(String(gymNombre).toUpperCase().slice(0, 26), W / 2, 240)

  if (gymCiudad) {
    ctx.fillStyle = '#71717a'
    ctx.font = '600 28px system-ui, -apple-system, sans-serif'
    ctx.fillText(gymCiudad, W / 2, 286)
  }

  // Pill de Nivel Infinito + Rango
  const badgeText = `NIVEL ${nivel}  ·  ${String(rango).toUpperCase()}`
  ctx.font = '900 34px system-ui, -apple-system, sans-serif'
  const bw = Math.min(760, ctx.measureText(badgeText).width + 96)
  roundRect(ctx, (W - bw) / 2, 375, bw, 84, 42)
  ctx.fillStyle = rangoColor
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.fillText(badgeText, W / 2, 429)

  // Número gigante de asistencias del mes
  ctx.fillStyle = '#ffffff'
  ctx.font = '900 250px system-ui, -apple-system, sans-serif'
  ctx.fillText(String(asistenciasMes), W / 2, 745)

  ctx.fillStyle = '#d4d4d8'
  ctx.font = '800 42px system-ui, -apple-system, sans-serif'
  ctx.fillText(asistenciasMes === 1 ? 'DÍA ENTRENANDO ESTE MES' : 'DÍAS ENTRENANDO ESTE MES', W / 2, 818)

  if (medallaMes) {
    ctx.fillStyle = '#fbbf24'
    ctx.font = '800 32px system-ui, -apple-system, sans-serif'
    ctx.fillText(`MEDALLA DEL MES: ${String(medallaMes).toUpperCase()}`, W / 2, 882)
  }

  // Tarjetas de métricas (Racha · Total · Ranking)
  const cardsY = 980
  const cardW = 290
  const cardH = 210
  const gap = 28
  const startX = (W - (cardW * 3 + gap * 2)) / 2
  const metrics = [
    { label: 'RACHA SEMANAL', value: rachaSemanas > 0 ? `${rachaSemanas} sem` : 'Activa', sub: '3+ días/sem' },
    { label: 'TOTAL HISTÓRICO', value: `${totalDias}`, sub: 'entrenamientos' },
    { label: puestoGym ? 'RANKING GYM' : 'NIVEL ACTIVO', value: puestoGym ? `#${puestoGym}` : `Nv.${nivel}`, sub: puestoNacional ? `#${puestoNacional} Colombia` : rango },
  ]

  metrics.forEach((m, i) => {
    const cx = startX + i * (cardW + gap)
    roundRect(ctx, cx, cardsY, cardW, cardH, 28)
    ctx.fillStyle = 'rgba(255,255,255,0.06)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.fillStyle = '#a1a1aa'
    ctx.font = '700 21px system-ui, -apple-system, sans-serif'
    ctx.fillText(m.label, cx + cardW / 2, cardsY + 56)

    ctx.fillStyle = '#ffffff'
    ctx.font = '900 62px system-ui, -apple-system, sans-serif'
    ctx.fillText(m.value, cx + cardW / 2, cardsY + 132)

    ctx.fillStyle = '#a1a1aa'
    ctx.font = '600 22px system-ui, -apple-system, sans-serif'
    ctx.fillText(m.sub, cx + cardW / 2, cardsY + 178)
  })

  // Primer nombre del atleta
  const primerNombre = String(alumnoNombre || 'Atleta').trim().split(/\s+/)[0]
  ctx.fillStyle = '#ffffff'
  ctx.font = '900 56px system-ui, -apple-system, sans-serif'
  ctx.fillText(primerNombre, W / 2, 1345)

  // Frase personal opcional (máx. 45 caracteres)
  const fraseLimpia = String(frasePersonal || '').trim().slice(0, 45)
  if (fraseLimpia) {
    ctx.fillStyle = '#e4e4e7'
    ctx.font = 'italic 600 38px system-ui, -apple-system, sans-serif'
    ctx.fillText(`“${fraseLimpia}”`, W / 2, 1425)
  }

  // Pie de tarjeta
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'
  ctx.lineWidth = 2
  ctx.beginPath(); ctx.moveTo(220, 1690); ctx.lineTo(W - 220, 1690); ctx.stroke()

  ctx.fillStyle = '#71717a'
  ctx.font = '700 26px system-ui, -apple-system, sans-serif'
  ctx.fillText('inkognito-ecosystem.com/gym', W / 2, 1758)

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95))
}

export async function compartirTarjetaConstancia(datos) {
  const blob = await generarTarjetaStoryBlob(datos)
  if (!blob) return 'error'
  const safeGym = String(datos.gymNombre || 'gym').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)
  const filename = `mi-constancia-${safeGym}.png`
  const file = new File([blob], filename, { type: 'image/png' })

  if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: `Nivel ${datos.nivel} · ${datos.gymNombre}`,
        text: `${datos.asistenciasMes} días entrenando este mes en ${datos.gymNombre}`,
      })
      return 'shared'
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled'
    }
  }

  // Respaldo: descarga directa del PNG 1080x1920 listo para subir a Historias / Estados
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
  return 'downloaded'
}
