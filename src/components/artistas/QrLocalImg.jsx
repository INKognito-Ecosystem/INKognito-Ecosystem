import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export default function QrLocalImg({ value, size = 240, alt = 'Código QR', className = 'w-48 h-48 block' }) {
  const [dataUrl, setDataUrl] = useState(null)

  useEffect(() => {
    let cancelado = false
    if (!value) {
      setDataUrl(null)
      return
    }
    QRCode.toDataURL(value, { width: size, margin: 2, errorCorrectionLevel: 'M' })
      .then((url) => { if (!cancelado) setDataUrl(url) })
      .catch(() => { if (!cancelado) setDataUrl(null) })
    return () => { cancelado = true }
  }, [value, size])

  if (!dataUrl) {
    return <div className={`${className} bg-gray-100 rounded-lg animate-pulse`} aria-label={alt} />
  }
  return <img src={dataUrl} alt={alt} className={className} />
}
