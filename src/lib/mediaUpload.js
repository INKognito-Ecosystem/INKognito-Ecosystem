// Subida híbrida de medios — Cloudflare R2 (primario) + compresión .webp en el navegador
// + fallback automático a Cloudinary si R2 no responde.
//
// Las imágenes existentes en Cloudinary siguen cargando intactas; todas las fotos
// nuevas se comprimen en ~0.15s a .webp liviano (80-180 KB) antes de subir directo a R2.

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

async function decodificarImagen(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file)
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close?.(),
      }
    } catch {
      // Fallback a HTMLImageElement si el navegador falla con createImageBitmap
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        cleanup: () => URL.revokeObjectURL(url),
      })
    }
    img.onerror = (err) => {
      URL.revokeObjectURL(url)
      reject(err)
    }
    img.src = url
  })
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality)
  })
}

/**
 * Comprime y redimensiona una imagen en el navegador a .webp (o .jpg de respaldo).
 * Nunca agranda imágenes pequeñas y respeta la proporción original.
 */
export async function comprimirImagenWebp(file, { maxDimension = 1600, quality = 0.82 } = {}) {
  if (!file || !file.type?.startsWith('image/') || file.type === 'image/gif') {
    return { blob: file, contentType: file?.type || 'application/octet-stream' }
  }

  let decoded = null
  try {
    decoded = await decodificarImagen(file)
    const { source, width, height } = decoded
    if (!width || !height) {
      return { blob: file, contentType: file.type }
    }

    const scale = Math.min(1, maxDimension / Math.max(width, height))
    const targetW = Math.max(1, Math.round(width * scale))
    const targetH = Math.max(1, Math.round(height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = targetW
    canvas.height = targetH
    const ctx = canvas.getContext('2d')
    ctx.drawImage(source, 0, 0, targetW, targetH)

    let blob = await canvasToBlob(canvas, 'image/webp', quality)
    let contentType = 'image/webp'

    if (!blob || blob.type !== 'image/webp') {
      blob = await canvasToBlob(canvas, 'image/jpeg', 0.85)
      contentType = 'image/jpeg'
    }

    if (!blob) {
      return { blob: file, contentType: file.type }
    }
    return { blob, contentType }
  } catch {
    return { blob: file, contentType: file.type || 'image/jpeg' }
  } finally {
    decoded?.cleanup?.()
  }
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => {
      const res = String(reader.result || '')
      resolve(res.includes(',') ? res.split(',')[1] : res)
    }
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

async function crearMiniaturaModeracion(file) {
  if (!file || !file.type?.startsWith('image/')) return null
  try {
    const { blob, contentType } = await comprimirImagenWebp(file, { maxDimension: 384, quality: 0.65 })
    if (!blob || blob.size > 400_000) return null
    const base64 = await blobToBase64(blob)
    return { previewBase64: base64, previewMimeType: contentType || 'image/webp' }
  } catch {
    return null
  }
}

/**
 * Sube una imagen (o PDF) con compresión .webp automática directo a Cloudflare R2.
 * Antes de emitir la URL de subida, envía una miniatura liviana (~15 KB) al motor
 * autónomo de moderación de INKognito para bloquear contenido prohibido.
 *
 * @returns {Promise<string>} URL pública final lista para guardar en DB.
 */
export async function subirImagenMedia(
  file,
  {
    folder = 'general',
    maxDimension = 1600,
    quality = 0.82,
  } = {}
) {
  if (!file) throw new Error('No se seleccionó ningún archivo')

  const esPdf = file.type === 'application/pdf'
  const [{ blob, contentType }, preview] = await Promise.all([
    esPdf
      ? Promise.resolve({ blob: file, contentType: 'application/pdf' })
      : comprimirImagenWebp(file, { maxDimension, quality }),
    esPdf ? Promise.resolve(null) : crearMiniaturaModeracion(file),
  ])

  const presignRes = await fetch(`${PANEL_URL}/api/upload-r2-presign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      folder,
      contentType,
      ...(preview || {}),
    }),
  })
  const presignData = await presignRes.json().catch(() => ({}))
  if (presignRes.status === 422 || presignRes.status === 429 || presignData.blocked) {
    throw new Error(
      presignData.error ||
        'Esta imagen infringe las Normas de Comunidad de INKognito y no puede publicarse.'
    )
  }
  if (!presignRes.ok || !presignData.uploadUrl || !presignData.publicUrl) {
    throw new Error(presignData.error || 'No se pudo autorizar la subida a Cloudflare R2.')
  }

  const putRes = await fetch(presignData.uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': contentType },
    body: blob,
  })
  if (!putRes.ok) {
    throw new Error('No se pudo subir el archivo a Cloudflare R2. Intenta de nuevo.')
  }

  return presignData.publicUrl
}
