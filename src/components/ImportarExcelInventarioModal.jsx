import { useEffect, useMemo, useRef, useState } from 'react'
import { FileSpreadsheet, Upload, Download, X, CheckCircle2, AlertCircle, LoaderCircle, Sparkles, RefreshCw } from 'lucide-react'
import SelectLimpio from './common/SelectLimpio'

const PANEL_URL = import.meta.env.VITE_PANEL_URL || 'https://inkognito-panel-production.up.railway.app'

const norm = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const parseCOP = (raw) => {
  if (typeof raw === 'number' && Number.isFinite(raw)) return Math.round(raw)
  const s = String(raw || '').trim()
  if (!s) return NaN
  // Soporta "$145.000", "145,000", "145000.00", "COP 145.000"
  let clean = s.replace(/[^\d.,]/g, '')
  if (!clean) return NaN
  // Si termina en .00 o ,00 (dos decimales), quitamos los centavos
  clean = clean.replace(/[.,]\d{2}$/, '')
  clean = clean.replace(/[.,]/g, '')
  const n = parseInt(clean, 10)
  return Number.isFinite(n) ? n : NaN
}

const parseStock = (raw) => {
  if (raw === '' || raw === null || raw === undefined) return 1
  if (typeof raw === 'number' && Number.isFinite(raw)) return Math.max(0, Math.round(raw))
  const n = parseInt(String(raw).replace(/[^\d-]/g, ''), 10)
  return Number.isFinite(n) ? Math.max(0, n) : 1
}

// Emparejamiento liviano y preciso contra master_catalog (sin IA ni llamadas por fila)
function matchMaster(productName, masterList) {
  const q = norm(productName)
  if (!q || q.length < 3 || !masterList.length) return null
  // 1. Coincidencia exacta
  for (const m of masterList) {
    if (norm(m.product) === q) return m
  }
  // 2. Inclusión directa o solapamiento de palabras clave (>= 65%)
  const qTokens = q.split(' ').filter((w) => w.length >= 2)
  if (!qTokens.length) return null
  let best = null
  let bestScore = 0
  for (const m of masterList) {
    const mp = norm(m.product)
    if (mp.includes(q) || q.includes(mp)) {
      const score = Math.min(mp.length, q.length) / Math.max(mp.length, q.length) + 0.35
      if (score > bestScore) { bestScore = score; best = m }
      continue
    }
    const mTokens = mp.split(' ').filter((w) => w.length >= 2)
    if (!mTokens.length) continue
    const shared = qTokens.filter((t) => mTokens.some((mt) => mt === t || (t.length >= 4 && mt.startsWith(t)))).length
    const ratio = shared / Math.max(2, Math.min(qTokens.length, mTokens.length))
    if (shared >= 2 && ratio >= 0.65 && ratio > bestScore) {
      bestScore = ratio
      best = m
    }
  }
  return bestScore >= 0.65 ? best : null
}

// Auto-detección de columnas (compatible con App Treinta, Excel en español e inglés)
function detectColumn(headers, candidates) {
  const normHeaders = headers.map((h) => ({ raw: h, n: norm(h) }))
  for (const cand of candidates) {
    const exact = normHeaders.find((h) => h.n === cand)
    if (exact) return exact.raw
  }
  for (const cand of candidates) {
    const partial = normHeaders.find((h) => h.n.includes(cand))
    if (partial) return partial.raw
  }
  return ''
}

const TEMPLATE_EXAMPLES = {
  supply: [
    { Producto: 'Tinta Dynamic Black (BLK)', Variante: '8 oz', Precio: 145000, Stock: 10, Categoria: 'Tintas', Marca: 'Dynamic' },
    { Producto: 'Cartuchos Kwadron Round Liner (RL)', Variante: '1205RL', Precio: 118000, Stock: 15, Categoria: 'Cartuchos', Marca: 'Kwadron' },
    { Producto: 'Proton Stencil Primer', Variante: '100 ml', Precio: 68000, Stock: 8, Categoria: 'Cuidados', Marca: 'Proton' },
  ],
  suplementos: [
    { Producto: 'Optimum Nutrition Gold Standard 100% Whey', Variante: 'Vainilla 2 lb', Precio: 215000, Stock: 6, Categoria: 'Proteínas', Marca: 'Optimum Nutrition' },
    { Producto: 'ProScience Legacy Creatina HCl', Variante: 'Fruit Punch 50 serv', Precio: 125000, Stock: 12, Categoria: 'Creatina', Marca: 'ProScience' },
    { Producto: 'Cellucor C4 Original Pre-Workout', Variante: 'Icy Blue Razz 30 serv', Precio: 135000, Stock: 8, Categoria: 'Pre-entreno', Marca: 'Cellucor' },
  ],
  store: [
    { Producto: 'Tenis Deportivos Runner', Variante: 'Talla 40', Precio: 185000, Stock: 4, Categoria: 'Zapatos Deportivos', Marca: 'Nike' },
    { Producto: 'Camiseta Oversize Algodón', Variante: 'Talla L', Precio: 65000, Stock: 10, Categoria: 'Ropa Caballeros', Marca: '' },
  ],
}

export default function ImportarExcelInventarioModal({
  open,
  onClose,
  token,
  module, // 'supply' | 'suplementos' | 'store'
  productosExistentes = [],
  onImported,
  accentClass = 'bg-zinc-900 hover:bg-zinc-800 text-white',
}) {
  const fileRef = useRef(null)
  const [masterList, setMasterList] = useState([])
  const [cargandoMaster, setCargandoMaster] = useState(false)
  const [archivoNombre, setArchivoNombre] = useState('')
  const [headers, setHeaders] = useState([])
  const [rawRows, setRawRows] = useState([])
  const [colMap, setColMap] = useState({ product: '', variant: '', price: '', stock: '', categoria: '', marca: '', envioGratis: '' })
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)
  const [resultado, setResultado] = useState(null)

  useEffect(() => {
    if (!open) return
    setCargandoMaster(true)
    fetch(`${PANEL_URL}/api/master-catalog/all?module=${encodeURIComponent(module)}`)
      .then((r) => r.json())
      .then((d) => setMasterList(Array.isArray(d.items) ? d.items : []))
      .catch(() => setMasterList([]))
      .finally(() => setCargandoMaster(false))
  }, [open, module])

  const reset = () => {
    setArchivoNombre('')
    setHeaders([])
    setRawRows([])
    setColMap({ product: '', variant: '', price: '', stock: '', categoria: '', marca: '' })
    setError(null)
    setResultado(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleClose = () => {
    reset()
    onClose?.()
  }

  const descargarPlantilla = async () => {
    try {
      const XLSX = await import('xlsx')
      const rows = TEMPLATE_EXAMPLES[module] || TEMPLATE_EXAMPLES.supply
      const ws = XLSX.utils.json_to_sheet(rows)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Inventario')
      XLSX.writeFile(wb, `Plantilla_INKognito_${module}.xlsx`)
    } catch {
      setError('No se pudo generar la plantilla Excel.')
    }
  }

  const leerArchivo = async (file) => {
    if (!file) return
    setError(null)
    setResultado(null)
    try {
      const XLSX = await import('xlsx')
      const buf = await file.arrayBuffer()
      const wb = XLSX.read(buf, { type: 'array' })
      const sheetName = wb.SheetNames[0]
      if (!sheetName) throw new Error('El archivo está vacío.')
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: '' })
      if (!rows.length) throw new Error('No encontramos filas de productos en la primera hoja.')
      const cols = Object.keys(rows[0]).filter((k) => !String(k).startsWith('__EMPTY'))
      setArchivoNombre(file.name)
      setHeaders(cols)
      setRawRows(rows.slice(0, 300))
      setColMap({
        product: detectColumn(cols, ['producto', 'nombre', 'nombre del producto', 'product', 'articulo', 'item', 'referencia', 'descripcion']),
        variant: detectColumn(cols, ['variante', 'variant', 'talla', 'sabor', 'presentacion', 'tamano', 'calibre', 'medida', 'color']),
        price: detectColumn(cols, ['precio de venta', 'precio venta', 'precio', 'valor', 'price', 'pvp', 'valor unitario']),
        stock: detectColumn(cols, ['stock', 'cantidad', 'cantidad disponible', 'inventario', 'disponible', 'existencias', 'qty', 'unidades']),
        categoria: detectColumn(cols, ['categoria', 'category', 'linea', 'grupo', 'departamento']),
        marca: detectColumn(cols, ['marca', 'brand', 'fabricante', 'laboratorio']),
        envioGratis: detectColumn(cols, ['envio gratis', 'envio_gratis', 'envio_gratis_tipo', 'free shipping']),
      })
    } catch (e) {
      setError(e.message || 'No pudimos leer este archivo. Usa formato .xlsx, .xls o .csv.')
    }
  }

  const existingKeys = useMemo(() => {
    const s = new Set()
    for (const p of productosExistentes || []) {
      s.add(`${norm(p.product)}||${norm(p.variant || 'único')}`)
    }
    return s
  }, [productosExistentes])

  const preview = useMemo(() => {
    if (!rawRows.length || !colMap.product || !colMap.price) return []
    return rawRows
      .map((r, idx) => {
        const product = String(r[colMap.product] ?? '').trim()
        const variant = colMap.variant ? (String(r[colMap.variant] ?? '').trim() || 'Único') : 'Único'
        const price = parseCOP(r[colMap.price])
        const stock = colMap.stock ? parseStock(r[colMap.stock]) : 1
        const categoria = colMap.categoria ? String(r[colMap.categoria] ?? '').trim() : ''
        const marca = colMap.marca ? String(r[colMap.marca] ?? '').trim() : ''
        const envioGratis = colMap.envioGratis ? String(r[colMap.envioGratis] ?? '').trim() : ''
        if (!product || !Number.isFinite(price) || price <= 0) return null
        const matched = matchMaster(product, masterList)
        const finalProduct = matched?.product || product
        const isUpdate = existingKeys.has(`${norm(product)}||${norm(variant)}`) || existingKeys.has(`${norm(finalProduct)}||${norm(variant)}`)
        return {
          idx,
          product: finalProduct,
          originalName: product,
          variant,
          price,
          stock,
          categoria: matched?.categoria || categoria,
          marca: matched?.marca || marca,
          envio_gratis_tipo: envioGratis || undefined,
          master_product_id: matched?.id || null,
          image_url: matched?.image_url || null,
          photosCount: [matched?.image_url, matched?.image_url_2, matched?.image_url_3].filter(Boolean).length,
          status: isUpdate ? 'update' : matched ? 'master' : 'new',
        }
      })
      .filter(Boolean)
  }, [rawRows, colMap, masterList, existingKeys])

  const stats = useMemo(() => {
    let conBanco = 0
    let nuevos = 0
    let actualizar = 0
    for (const p of preview) {
      if (p.status === 'update') actualizar++
      else if (p.status === 'master') conBanco++
      else nuevos++
    }
    return { conBanco, nuevos, actualizar, total: preview.length }
  }, [preview])

  const ejecutarImportacion = async () => {
    if (!preview.length) {
      setError('No hay filas válidas (verifica que estén seleccionadas las columnas Nombre y Precio).')
      return
    }
    setEnviando(true)
    setError(null)
    try {
      const res = await fetch(`${PANEL_URL}/api/estudios-inventario-importar-masivo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          module,
          items: preview.map((p) => ({
            product: p.product,
            variant: p.variant,
            price: p.price,
            stock: p.stock,
            categoria: p.categoria,
            marca: p.marca,
            envio_gratis_tipo: p.envio_gratis_tipo,
            master_product_id: p.master_product_id,
          })),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Error importando el archivo')
      setResultado(data)
      onImported?.()
    } catch (e) {
      setError(e.message || 'No pudimos completar la importación.')
    } finally {
      setEnviando(false)
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/65 flex items-end sm:items-center justify-center px-0 sm:px-4"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-zinc-200">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 inline-flex items-center gap-1.5">
              <FileSpreadsheet size={12} /> Importador masivo · Excel / CSV / Treinta
            </p>
            <h3 className="text-base font-black text-zinc-900 mt-0.5">
              Carga o actualiza tu inventario en segundos
            </h3>
          </div>
          <button type="button" onClick={handleClose} aria-label="Cerrar" className="text-zinc-400 hover:text-zinc-700 cursor-pointer">
            <X size={20} />
          </button>
        </div>

        {/* Resultado final */}
        {resultado ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 size={24} />
            </div>
            <h4 className="text-lg font-black text-zinc-900">¡Inventario importado!</h4>
            <p className="text-xs text-zinc-600 max-w-md mx-auto">
              Procesamos tu archivo correctamente: <strong>{resultado.creados}</strong> producto(s) nuevos creados y{' '}
              <strong>{resultado.actualizados}</strong> actualizado(s) en precio y stock
              {resultado.omitidos > 0 ? ` (${resultado.omitidos} fila(s) incompletas omitidas)` : ''}.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleClose}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${accentClass}`}
              >
                Ver mi inventario
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Paso 1: Subir archivo o descargar plantilla */}
            {!rawRows.length ? (
              <>
                <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-6 text-center space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-white border border-zinc-200 text-zinc-700 mx-auto flex items-center justify-center shadow-xs">
                    <Upload size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-900">
                      Sube tu Excel de la app Treinta, Excel propio o archivo CSV
                    </p>
                    <p className="text-xs text-zinc-500 mt-1 max-w-md mx-auto leading-relaxed">
                      Detectamos automáticamente tus columnas, enlazamos las fotos y descripciones del Banco Maestro ({masterList.length} referencias) y actualizamos precio/stock sin duplicar productos.
                    </p>
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    className="hidden"
                    onChange={(e) => leerArchivo(e.target.files?.[0])}
                  />
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      disabled={cargandoMaster}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${accentClass}`}
                    >
                      <Upload size={14} /> Elegir archivo (.xlsx / .csv)
                    </button>
                    <button
                      type="button"
                      onClick={descargarPlantilla}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-zinc-300 bg-white hover:border-zinc-500 text-zinc-800 text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <Download size={14} /> Descargar plantilla Excel
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Paso 2: Mapeo de columnas */}
                <div className="flex items-center justify-between gap-2 bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-900 truncate">{archivoNombre}</p>
                    <p className="text-[11px] text-zinc-500">{rawRows.length} filas leídas · {stats.total} válidas listas para importar</p>
                  </div>
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-600 hover:text-zinc-950 cursor-pointer flex-shrink-0"
                  >
                    <RefreshCw size={12} /> Cambiar archivo
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { key: 'product', label: 'Nombre *' },
                    { key: 'price', label: 'Precio (COP) *' },
                    { key: 'stock', label: 'Stock' },
                    { key: 'variant', label: 'Variante / Talla / Sabor' },
                    { key: 'categoria', label: 'Categoría' },
                    { key: 'marca', label: 'Marca' },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-[10px] font-bold text-zinc-500 mb-1">{field.label}</label>
                      <SelectLimpio
                        value={colMap[field.key]}
                        onChange={(v) => setColMap((m) => ({ ...m, [field.key]: v }))}
                        options={[
                          { value: '', label: '— No usar —' },
                          ...headers.map((h) => ({ value: h, label: h })),
                        ]}
                        className="w-full bg-white border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs text-zinc-900 focus:outline-none focus:border-zinc-600"
                      />
                    </div>
                  ))}
                </div>

                {/* Resumen de emparejamiento */}
                <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <Sparkles size={11} /> {stats.conBanco} con fotos del Banco Maestro
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {stats.actualizar} ya existen (se actualizan solos)
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    {stats.nuevos} nuevos (sin foto aún)
                  </span>
                </div>

                {/* Vista previa compacta */}
                <div className="border border-zinc-200 rounded-xl overflow-hidden max-h-60 overflow-y-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-zinc-50 border-b border-zinc-200 text-[10px] font-bold text-zinc-500 sticky top-0">
                      <tr>
                        <th className="py-2 px-3">Producto</th>
                        <th className="py-2 px-2">Variante</th>
                        <th className="py-2 px-2 text-right">Precio</th>
                        <th className="py-2 px-2 text-right">Stock</th>
                        <th className="py-2 px-3 text-right">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {preview.slice(0, 60).map((p) => (
                        <tr key={p.idx} className="hover:bg-zinc-50/70">
                          <td className="py-2 px-3">
                            <div className="flex items-center gap-2 min-w-0">
                              {p.image_url ? (
                                <img src={p.image_url} alt="" className="w-7 h-7 rounded object-cover border border-zinc-200 flex-shrink-0" />
                              ) : (
                                <div className="w-7 h-7 rounded bg-zinc-100 border border-zinc-200 flex-shrink-0" />
                              )}
                              <div className="min-w-0">
                                <p className="font-semibold text-zinc-900 truncate max-w-[200px]">{p.product}</p>
                                {p.categoria && <p className="text-[10px] text-zinc-400 truncate">{p.categoria}</p>}
                              </div>
                            </div>
                          </td>
                          <td className="py-2 px-2 text-zinc-600">{p.variant}</td>
                          <td className="py-2 px-2 text-right font-semibold text-zinc-900 whitespace-nowrap">
                            ${p.price.toLocaleString('es-CO')}
                          </td>
                          <td className="py-2 px-2 text-right text-zinc-700">{p.stock}</td>
                          <td className="py-2 px-3 text-right whitespace-nowrap">
                            {p.status === 'update' ? (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">Actualizar</span>
                            ) : p.status === 'master' ? (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                                Banco ({p.photosCount} {p.photosCount === 1 ? 'foto' : 'fotos'})
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800">Nuevo</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {preview.length > 60 && (
                    <p className="text-[10px] text-center text-zinc-400 py-2 bg-zinc-50 border-t border-zinc-100">
                      Mostrando 60 de {preview.length} filas válidas — se importarán todas.
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-2.5 rounded-xl border border-zinc-300 text-zinc-700 text-xs font-semibold hover:border-zinc-500 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={ejecutarImportacion}
                    disabled={enviando || !preview.length}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50 transition-colors ${accentClass}`}
                  >
                    {enviando ? <><LoaderCircle size={14} className="animate-spin" /> Importando...</> : `Importar ${stats.total} producto${stats.total === 1 ? '' : 's'}`}
                  </button>
                </div>
              </>
            )}

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
                <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
