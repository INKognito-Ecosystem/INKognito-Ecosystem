import { useMemo, useState } from 'react'
import { Calculator, Ruler, Scissors, Check, X } from 'lucide-react'

const inputCls = 'w-full bg-white border border-zinc-300 rounded-lg px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900'

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n))
}

function calcularMusculoPct({ grasaPct, pesoKg, estaturaCm, edad, sexo }) {
  const masaMagraPct = Math.max(25, 100 - grasaPct)
  const p = Number(pesoKg)
  const e = Number(estaturaCm)
  const ed = Number(edad)
  if (p > 25 && e > 100 && ed >= 14 && ed <= 95) {
    // Lee et al. (2000), Journal of Applied Physiology — masa muscular esquelética (kg)
    const sexFlag = sexo === 'M' ? 1 : 0
    const smmKg = 0.244 * p + 7.8 * (e / 100) + 6.6 * sexFlag - 0.098 * ed - 3.3
    const pct = (smmKg / p) * 100
    const maxCoherente = masaMagraPct * 0.64
    return Number(clamp(pct, 18, Math.min(58, maxCoherente)).toFixed(1))
  }
  const factor = sexo === 'M' ? 0.54 : 0.49
  return Number(clamp(masaMagraPct * factor, 18, 56).toFixed(1))
}

export default function CalculadoraComposicionCard({
  pesoKg = '',
  estaturaCm = '',
  cinturaCm = '',
  caderaCm = '',
  onAplicar,
}) {
  const [abierta, setAbierta] = useState(false)
  const [metodo, setMetodo] = useState('cinta') // 'cinta' | 'plicometro'
  const [sexo, setSexo] = useState('M') // 'M' | 'F'
  const [edad, setEdad] = useState('')

  // Cinta métrica (U.S. Navy)
  const [cuelloCm, setCuelloCm] = useState('')
  const [cinturaLocal, setCinturaLocal] = useState('')
  const [caderaLocal, setCaderaLocal] = useState('')

  // Plicómetro (Jackson-Pollock 3 pliegues en mm)
  const [pliegue1, setPliegue1] = useState('') // Hombre: Pecho | Mujer: Tríceps
  const [pliegue2, setPliegue2] = useState('') // Hombre: Abdomen | Mujer: Suprailíaco
  const [pliegue3, setPliegue3] = useState('') // Ambos: Muslo

  const cinturaEfectiva = cinturaLocal !== '' ? cinturaLocal : cinturaCm
  const caderaEfectiva = caderaLocal !== '' ? caderaLocal : caderaCm

  const resultado = useMemo(() => {
    const est = Number(estaturaCm)
    const cint = Number(cinturaEfectiva)
    const cad = Number(caderaEfectiva)
    const cue = Number(cuelloCm)
    const ed = Number(edad)

    if (metodo === 'cinta') {
      const faltan = []
      if (!(est > 100)) faltan.push('Estatura (arriba, en cm)')
      if (!(cue > 15)) faltan.push('Cuello (cm)')
      if (!(cint > 30)) faltan.push('Cintura (cm)')
      if (sexo === 'F' && !(cad > 40)) faltan.push('Cadera (cm)')
      if (faltan.length > 0) {
        return { error: `Falta completar: ${faltan.join(', ')}.` }
      }
      let grasa = null
      if (sexo === 'M') {
        if (cint <= cue) return { error: 'La cintura debe ser mayor que el cuello.' }
        grasa = 495 / (1.0324 - 0.19077 * Math.log10(cint - cue) + 0.15456 * Math.log10(est)) - 450
      } else {
        if (cint + cad <= cue) return { error: 'Revisa las medidas de cintura, cadera y cuello.' }
        grasa = 495 / (1.29579 - 0.35004 * Math.log10(cint + cad - cue) + 0.22100 * Math.log10(est)) - 450
      }
      if (!Number.isFinite(grasa)) return { error: 'Revisa las medidas ingresadas.' }
      const grasaPct = Number(clamp(grasa, 3, 60).toFixed(1))
      const musculoPct = calcularMusculoPct({ grasaPct, pesoKg, estaturaCm: est, edad: ed, sexo })
      return { grasaPct, musculoPct, metodoLabel: 'Cinta métrica (U.S. Navy)' }
    }

    // Plicómetro — Jackson-Pollock 3 pliegues + Siri
    const p1 = Number(pliegue1)
    const p2 = Number(pliegue2)
    const p3 = Number(pliegue3)
    if (!(p1 > 0) || !(p2 > 0) || !(p3 > 0) || !(ed >= 14 && ed <= 95)) {
      return { error: 'Ingresa edad y los 3 pliegues en milímetros (mm).' }
    }
    const suma = p1 + p2 + p3
    const db = sexo === 'M'
      ? 1.10938 - 0.0008267 * suma + 0.0000016 * suma * suma - 0.0002574 * ed
      : 1.0994921 - 0.0009929 * suma + 0.0000023 * suma * suma - 0.0001392 * ed
    const grasa = 495 / db - 450
    if (!Number.isFinite(grasa)) return { error: 'Revisa los valores de los pliegues.' }
    const grasaPct = Number(clamp(grasa, 3, 60).toFixed(1))
    const musculoPct = calcularMusculoPct({ grasaPct, pesoKg, estaturaCm: est, edad: ed, sexo })
    return { grasaPct, musculoPct, metodoLabel: 'Plicómetro (Jackson-Pollock 3)' }
  }, [metodo, sexo, edad, estaturaCm, cinturaEfectiva, caderaEfectiva, cuelloCm, pliegue1, pliegue2, pliegue3, pesoKg])

  const aplicar = () => {
    if (!resultado || resultado.error) return
    onAplicar?.({
      grasa_pct: String(resultado.grasaPct),
      musculo_pct: String(resultado.musculoPct),
      ...(cinturaEfectiva ? { cintura_cm: String(cinturaEfectiva) } : {}),
      ...(sexo === 'F' && caderaEfectiva ? { cadera_cm: String(caderaEfectiva) } : {}),
      metodoLabel: resultado.metodoLabel,
    })
    setAbierta(false)
  }

  if (!abierta) {
    return (
      <button
        type="button"
        onClick={() => setAbierta(true)}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 bg-zinc-50 hover:bg-zinc-100 text-[11px] font-bold text-zinc-700 transition-colors cursor-pointer"
      >
        <Calculator size={13} className="text-zinc-600" />
        Calcular % Grasa y Músculo (cinta o plicómetro)
      </button>
    )
  }

  return (
    <div className="rounded-xl border border-zinc-300 bg-zinc-50 p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-black text-zinc-900">
          <Calculator size={14} />
          Calculadora antropométrica
        </div>
        <button
          type="button"
          onClick={() => setAbierta(false)}
          aria-label="Cerrar calculadora"
          className="text-zinc-400 hover:text-zinc-800 cursor-pointer"
        >
          <X size={15} />
        </button>
      </div>

      {/* Selector de método */}
      <div className="grid grid-cols-2 gap-1.5 bg-zinc-200/70 p-1 rounded-lg">
        <button
          type="button"
          onClick={() => setMetodo('cinta')}
          className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
            metodo === 'cinta' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
          }`}
        >
          <Ruler size={12} /> Cinta métrica (U.S. Navy)
        </button>
        <button
          type="button"
          onClick={() => setMetodo('plicometro')}
          className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
            metodo === 'plicometro' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
          }`}
        >
          <Scissors size={12} /> Plicómetro (pinza)
        </button>
      </div>

      {/* Sexo + Edad */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] font-bold text-zinc-500 block mb-1">Sexo biológico</label>
          <div className="grid grid-cols-2 gap-1">
            {[
              { id: 'M', label: 'Hombre' },
              { id: 'F', label: 'Mujer' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSexo(s.id)}
                className={`py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                  sexo === s.id ? 'bg-zinc-900 text-white border-zinc-900' : 'bg-white text-zinc-600 border-zinc-300'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-[10px] font-bold text-zinc-500 block mb-1">Edad (años)</label>
          <input
            type="number"
            min="14"
            max="95"
            placeholder="28"
            value={edad}
            onChange={(e) => setEdad(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>

      {metodo === 'cinta' ? (
        <div className="space-y-2">
          <p className="text-[10px] text-zinc-500 leading-relaxed">
            Fórmula oficial <strong>U.S. Navy</strong> (usa Peso <strong>{pesoKg || '—'} kg</strong> y Estatura <strong>{estaturaCm || '—'} cm</strong> de arriba):
          </p>
          <div className={`grid gap-2 ${sexo === 'F' ? 'grid-cols-3' : 'grid-cols-2'}`}>
            <div>
              <label className="text-[10px] font-bold text-zinc-500 block mb-1">Cuello (cm) *</label>
              <input type="number" step="0.1" placeholder="Ej. 38" value={cuelloCm} onChange={(e) => setCuelloCm(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="text-[10px] font-bold text-zinc-500 block mb-1">Cintura (cm) *</label>
              <input type="number" step="0.1" placeholder="Ej. 82" value={cinturaEfectiva} onChange={(e) => setCinturaLocal(e.target.value)} className={inputCls} />
            </div>
            {sexo === 'F' && (
              <div>
                <label className="text-[10px] font-bold text-zinc-500 block mb-1">Cadera (cm) *</label>
                <input type="number" step="0.1" placeholder="Ej. 96" value={caderaEfectiva} onChange={(e) => setCaderaLocal(e.target.value)} className={inputCls} />
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-[10px] text-zinc-500 leading-relaxed">
            Protocolo <strong>Jackson-Pollock 3 pliegues</strong>: ingresa el grosor en <strong>milímetros (mm)</strong> medido con la pinza.
          </p>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] font-bold text-zinc-500 block mb-1">
                {sexo === 'M' ? 'Pecho (mm)' : 'Tríceps (mm)'}
              </label>
              <input type="number" step="0.5" placeholder="12" value={pliegue1} onChange={(e) => setPliegue1(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="text-[10px] font-bold text-zinc-500 block mb-1">
                {sexo === 'M' ? 'Abdomen (mm)' : 'Suprailíaco (mm)'}
              </label>
              <input type="number" step="0.5" placeholder="18" value={pliegue2} onChange={(e) => setPliegue2(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="text-[10px] font-bold text-zinc-500 block mb-1">Muslo (mm)</label>
              <input type="number" step="0.5" placeholder="15" value={pliegue3} onChange={(e) => setPliegue3(e.target.value)} className={inputCls} />
            </div>
          </div>
        </div>
      )}

      {/* Resultado en vivo */}
      {resultado.error ? (
        <p className="text-[11px] text-zinc-500 bg-white border border-dashed border-zinc-300 rounded-lg px-3 py-2">
          {resultado.error}
        </p>
      ) : (
        <div className="rounded-lg bg-white border border-emerald-200 p-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase">% Grasa</p>
              <p className="text-sm font-black text-zinc-900">{resultado.grasaPct}%</p>
            </div>
            <div className="w-px h-7 bg-zinc-200" />
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase">% Músculo est.</p>
              <p className="text-sm font-black text-emerald-700">{resultado.musculoPct}%</p>
            </div>
          </div>
          <button
            type="button"
            onClick={aplicar}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-[11px] font-black cursor-pointer"
          >
            <Check size={12} /> Aplicar resultados
          </button>
        </div>
      )}
    </div>
  )
}
