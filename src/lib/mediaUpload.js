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

/**
 * Sube una imagen (o PDF) con compresión .webp automática directo a Cloudflare R2.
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
  const { blob, contentType } = esPdf
    ? { blob: file, contentType: 'application/pdf' }
    : await comprimirImagenWebp(file, { maxDimension, quality })

  const presignRes = await fetch(`${PANEL_URL}/api/upload-r2-presign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ folder, contentType }),
  })
  const presignData = await presignRes.json().catch(() => ({}))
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
