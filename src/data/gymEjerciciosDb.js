// Catálogo completo de 1.323 ejercicios con GIFs animados en español
// Fuente: JahelCuadrado/ExerciseGymGifsDB@v1.1.0 (CDN jsDelivr gratuito, sin API key)
// + Mapeo anatómico para MapaMuscularSvg (músculo primario en rojo, secundarios en naranja)
// + Motor Generador Automático de Rutinas

export const EXERCISE_DB_CDN = 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0'
export const EXERCISE_DB_ES_URL = `${EXERCISE_DB_CDN}/api/es/exercises.json`

export const MUSCULO_LABELS = {
  pecho: 'Pecho',
  espalda: 'Espalda',
  hombros: 'Hombros',
  trapecio: 'Trapecio',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  antebrazos: 'Antebrazos',
  abdomen: 'Abdomen',
  cuadriceps: 'Cuádriceps',
  isquiotibiales: 'Isquiotibiales',
  gluteos: 'Glúteos',
  pantorrillas: 'Pantorrillas',
  cardio: 'Cardio',
}

export const API_MUSCLE_TO_MAP = {
  pectorals: 'pecho',
  lats: 'espalda',
  'upper-back': 'espalda',
  spine: 'espalda',
  delts: 'hombros',
  traps: 'trapecio',
  'levator-scapulae': 'trapecio',
  biceps: 'biceps',
  triceps: 'triceps',
  forearms: 'antebrazos',
  abs: 'abdomen',
  'serratus-anterior': 'abdomen',
  quads: 'cuadriceps',
  adductors: 'cuadriceps',
  hamstrings: 'isquiotibiales',
  glutes: 'gluteos',
  abductors: 'gluteos',
  calves: 'pantorrillas',
  cardio: 'cardio',
}

export const EQUIPMENT_LABELS = {
  barbell: 'Barra',
  dumbbell: 'Mancuernas',
  cable: 'Polea',
  lever: 'Máquina',
  smith: 'Máquina Smith',
  bodyweight: 'Peso corporal',
  band: 'Banda elástica',
  kettlebell: 'Pesa rusa',
  weighted: 'Con lastre',
  assisted: 'Asistido',
  'ez-barbell': 'Barra Z',
  'olympic-barbell': 'Barra olímpica',
}

export const GRUPOS_FILTRO = [
  { id: 'todos', label: 'Todos (1.323)' },
  { id: 'pecho', label: 'Pecho' },
  { id: 'espalda', label: 'Espalda' },
  { id: 'hombros', label: 'Hombros' },
  { id: 'biceps', label: 'Bíceps' },
  { id: 'triceps', label: 'Tríceps' },
  { id: 'cuadriceps', label: 'Cuádriceps' },
  { id: 'isquiotibiales', label: 'Isquiotibiales' },
  { id: 'gluteos', label: 'Glúteos' },
  { id: 'pantorrillas', label: 'Pantorrillas' },
  { id: 'abdomen', label: 'Abdomen' },
  { id: 'cardio', label: 'Cardio' },
]

export const ENFOQUES_RUTINA = [
  { id: 'full_body', label: 'Full Body (Cuerpo completo)' },
  { id: 'superior_inferior', label: 'Tren Superior / Tren Inferior' },
  { id: 'ppl', label: 'Empuje · Tirón · Pierna (PPL)' },
  { id: 'tren_superior', label: 'Enfoque Tren Superior' },
  { id: 'tren_inferior', label: 'Enfoque Tren Inferior' },
  { id: 'pecho_triceps', label: 'Pecho y Tríceps' },
  { id: 'espalda_biceps', label: 'Espalda y Bíceps' },
  { id: 'gluteo_pierna', label: 'Glúteo y Pierna' },
  { id: 'hombro_abdomen', label: 'Hombros y Abdomen' },
  { id: 'aislado_pecho', label: 'Músculo aislado · Pecho' },
  { id: 'aislado_espalda', label: 'Músculo aislado · Espalda' },
  { id: 'aislado_gluteos', label: 'Músculo aislado · Glúteos' },
  { id: 'aislado_hombros', label: 'Músculo aislado · Hombros' },
  { id: 'aislado_brazos', label: 'Músculo aislado · Brazos (Bíceps + Tríceps)' },
]

export const NIVELES_RUTINA = [
  { id: 'principiante', label: 'Principiante', series: 3, repsComp: '12-15', repsAisl: '15', descanso: 75 },
  { id: 'intermedio', label: 'Intermedio', series: 4, repsComp: '8-12', repsAisl: '12-15', descanso: 90 },
  { id: 'avanzado', label: 'Avanzado', series: 4, repsComp: '6-10', repsAisl: '10-12', descanso: 105 },
]

export const LUGARES_ENTRENO = [
  { id: 'gimnasio', label: 'En gimnasio (completo)' },
  { id: 'casa', label: 'En casa (peso corporal / bandas)' },
  { id: 'casa_mancuernas', label: 'En casa (con mancuernas)' },
]

export const OBJETIVOS_RUTINA = [
  {
    id: 'hipertrofia',
    label: 'Ganar masa muscular',
    repsComp: '8-10',
    repsAisl: '10-12',
    descanso: 90,
    extraCardio: 0,
    nota: 'Enfoque en hipertrofia: controla la bajada y busca sobrecarga progresiva.',
  },
  {
    id: 'perdida_grasa',
    label: 'Bajar porcentaje de grasa',
    repsComp: '12-15',
    repsAisl: '15',
    descanso: 50,
    extraCardio: 1,
    nota: 'Enfoque en pérdida de grasa: ritmo dinámico, descansos cortos y cierre metabólico.',
  },
  {
    id: 'recomposicion',
    label: 'Recomposición corporal',
    repsComp: '10-12',
    repsAisl: '12-15',
    descanso: 75,
    extraCardio: 0,
    nota: 'Enfoque en recomposición: equilibrio entre fuerza muscular y gasto calórico.',
  },
  {
    id: 'salud',
    label: 'Salud y condición física',
    repsComp: '12-15',
    repsAisl: '12-15',
    descanso: 70,
    extraCardio: 0,
    nota: 'Enfoque en salud: prioriza buena postura, técnica segura y constancia.',
  },
]

const EQUIPO_CASA_PURO = new Set(['Peso corporal', 'Banda elástica'])
const EQUIPO_CASA_MANCUERNAS = new Set(['Peso corporal', 'Banda elástica', 'Mancuernas', 'Pesa rusa'])

export function ejercicioAptoParaLugar(ej, lugar = 'gimnasio') {
  if (lugar === 'casa') return EQUIPO_CASA_PURO.has(ej.equipo)
  if (lugar === 'casa_mancuernas') return EQUIPO_CASA_MANCUERNAS.has(ej.equipo)
  return true
}

let _cachedCatalog = null
let _inflightPromise = null

function normalizeExercise(raw) {
  const primario = API_MUSCLE_TO_MAP[raw.muscle] || 'pecho'
  const secSet = new Set()
  if (Array.isArray(raw.secondaryMuscles)) {
    for (const sm of raw.secondaryMuscles) {
      const mapped = API_MUSCLE_TO_MAP[sm]
      if (mapped && mapped !== primario) secSet.add(mapped)
    }
  }
  const eq = String(raw.equipment || '').toLowerCase()
  const isCompuesto = ['barbell', 'dumbbell', 'lever', 'smith', 'bodyweight'].includes(eq) &&
    ['pecho', 'espalda', 'cuadriceps', 'isquiotibiales', 'gluteos', 'hombros'].includes(primario)

  return {
    key: raw.id || raw.slug,
    nombre: raw.name || raw.slug,
    musculo_primario: primario,
    musculos_secundarios: [...secSet],
    equipo: EQUIPMENT_LABELS[eq] || raw.equipment || 'Gimnasio',
    patron: isCompuesto ? 'compuesto' : 'aislado',
    gif_url: raw.gifUrl || (raw.file ? `${EXERCISE_DB_CDN}/${raw.file}` : ''),
    instruccion: Array.isArray(raw.instructions) && raw.instructions.length
      ? raw.instructions.slice(0, 2).join(' ')
      : '',
  }
}

/**
 * Descarga y cachea en memoria los 1.323 ejercicios con GIF animado en español.
 */
export async function fetchEjerciciosCatalogo() {
  if (_cachedCatalog) return _cachedCatalog
  if (_inflightPromise) return _inflightPromise

  _inflightPromise = fetch(EXERCISE_DB_ES_URL)
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return r.json()
    })
    .then((data) => {
      const list = Array.isArray(data?.exercises) ? data.exercises : []
      _cachedCatalog = list.map(normalizeExercise)
      return _cachedCatalog
    })
    .finally(() => {
      _inflightPromise = null
    })

  return _inflightPromise
}

function pickByMuscleFromCatalog(catalogo, muscle, count, usedKeys, lugar = 'gimnasio') {
  const poolLugar = catalogo.filter((e) => e.musculo_primario === muscle && !usedKeys.has(e.key) && ejercicioAptoParaLugar(e, lugar))
  const pool = poolLugar.length >= count
    ? poolLugar
    : catalogo.filter((e) => e.musculo_primario === muscle && !usedKeys.has(e.key) && (lugar === 'gimnasio' ? true : EQUIPO_CASA_MANCUERNAS.has(e.equipo)))
  // Priorizar equipos reales de gimnasio o casa según modalidad y compuestos primero
  const gymEquip = new Set(['Barra', 'Mancuernas', 'Polea', 'Máquina', 'Máquina Smith', 'Peso corporal'])
  const scored = pool.map((e) => ({
    e,
    score: (lugar === 'gimnasio' && gymEquip.has(e.equipo) ? 2 : 0) + (e.patron === 'compuesto' ? 1 : 0) + Math.random() * 0.85,
  }))
  scored.sort((a, b) => b.score - a.score)
  const picked = scored.slice(0, count).map((x) => x.e)
  picked.forEach((e) => usedKeys.add(e.key))
  return picked
}

/**
 * Generador automático inteligente sobre el catálogo completo de 1.323 ejercicios con GIF.
 */
export function generarRutinaAutomatica({ enfoque = 'full_body', nivel = 'intermedio', dias = 4, lugar = 'gimnasio', objetivo = 'recomposicion', catalogo = [] } = {}) {
  const source = Array.isArray(catalogo) && catalogo.length ? catalogo : (_cachedCatalog || [])
  const cfg = NIVELES_RUTINA.find((n) => n.id === nivel) || NIVELES_RUTINA[1]
  const objCfg = OBJETIVOS_RUTINA.find((o) => o.id === objetivo) || OBJETIVOS_RUTINA[2]
  const numDias = Math.max(1, Math.min(6, Number(dias) || 3))

  const PLANES_DIAS = {
    full_body: [
      { titulo: 'Día 1 · Full Body A', cuotas: [['cuadriceps', 2], ['pecho', 2], ['espalda', 1], ['hombros', 1], ['abdomen', 1]] },
      { titulo: 'Día 2 · Full Body B', cuotas: [['isquiotibiales', 1], ['gluteos', 1], ['espalda', 2], ['pecho', 1], ['biceps', 1], ['triceps', 1]] },
      { titulo: 'Día 3 · Full Body C', cuotas: [['cuadriceps', 1], ['gluteos', 1], ['hombros', 2], ['espalda', 1], ['pantorrillas', 1], ['abdomen', 1]] },
    ],
    superior_inferior: [
      { titulo: 'Día 1 · Tren Superior A', cuotas: [['pecho', 2], ['espalda', 2], ['hombros', 1], ['biceps', 1], ['triceps', 1]] },
      { titulo: 'Día 2 · Tren Inferior A', cuotas: [['cuadriceps', 2], ['isquiotibiales', 2], ['gluteos', 1], ['pantorrillas', 1], ['abdomen', 1]] },
      { titulo: 'Día 3 · Tren Superior B', cuotas: [['espalda', 2], ['pecho', 2], ['hombros', 2], ['biceps', 1], ['triceps', 1]] },
      { titulo: 'Día 4 · Tren Inferior B', cuotas: [['gluteos', 2], ['cuadriceps', 2], ['isquiotibiales', 1], ['pantorrillas', 1], ['abdomen', 1]] },
    ],
    ppl: [
      { titulo: 'Día 1 · Empuje (Pecho · Hombro · Tríceps)', cuotas: [['pecho', 3], ['hombros', 2], ['triceps', 2]] },
      { titulo: 'Día 2 · Tirón (Espalda · Bíceps)', cuotas: [['espalda', 3], ['hombros', 1], ['biceps', 2], ['trapecio', 1]] },
      { titulo: 'Día 3 · Pierna y Glúteo', cuotas: [['cuadriceps', 2], ['isquiotibiales', 2], ['gluteos', 2], ['pantorrillas', 1], ['abdomen', 1]] },
    ],
    tren_superior: [
      { titulo: 'Día 1 · Pecho y Tríceps', cuotas: [['pecho', 3], ['triceps', 2], ['abdomen', 1]] },
      { titulo: 'Día 2 · Espalda y Bíceps', cuotas: [['espalda', 3], ['biceps', 2], ['trapecio', 1]] },
      { titulo: 'Día 3 · Hombros y Brazos', cuotas: [['hombros', 3], ['biceps', 2], ['triceps', 2]] },
    ],
    tren_inferior: [
      { titulo: 'Día 1 · Cuádriceps y Pantorrillas', cuotas: [['cuadriceps', 4], ['pantorrillas', 2], ['abdomen', 1]] },
      { titulo: 'Día 2 · Glúteo e Isquiotibiales', cuotas: [['gluteos', 3], ['isquiotibiales', 3], ['abdomen', 1]] },
    ],
    pecho_triceps: [{ titulo: 'Día 1 · Pecho y Tríceps', cuotas: [['pecho', 4], ['triceps', 3]] }],
    espalda_biceps: [{ titulo: 'Día 1 · Espalda y Bíceps', cuotas: [['espalda', 4], ['biceps', 3]] }],
    gluteo_pierna: [{ titulo: 'Día 1 · Glúteo y Pierna', cuotas: [['gluteos', 3], ['cuadriceps', 2], ['isquiotibiales', 2], ['pantorrillas', 1]] }],
    hombro_abdomen: [{ titulo: 'Día 1 · Hombros y Abdomen', cuotas: [['hombros', 4], ['trapecio', 1], ['abdomen', 3]] }],
    aislado_pecho: [{ titulo: 'Día 1 · Especialidad Pecho', cuotas: [['pecho', 5]] }],
    aislado_espalda: [{ titulo: 'Día 1 · Especialidad Espalda', cuotas: [['espalda', 5]] }],
    aislado_gluteos: [{ titulo: 'Día 1 · Especialidad Glúteos', cuotas: [['gluteos', 3], ['isquiotibiales', 2]] }],
    aislado_hombros: [{ titulo: 'Día 1 · Especialidad Hombros', cuotas: [['hombros', 4], ['trapecio', 1]] }],
    aislado_brazos: [{ titulo: 'Día 1 · Especialidad Brazos', cuotas: [['biceps', 3], ['triceps', 3]] }],
  }

  const plantillaBase = PLANES_DIAS[enfoque] || PLANES_DIAS.full_body
  const resultado = []

  for (let d = 0; d < numDias; d++) {
    const templateDia = plantillaBase[d % plantillaBase.length]
    const usedInDay = new Set()
    const diaNumero = d + 1
    const diaTitulo = d < plantillaBase.length
      ? templateDia.titulo
      : `Día ${diaNumero} · ${templateDia.titulo.replace(/^Día \d+\s*·\s*/, '')}`
    let orden = 0

    for (const [musculo, qty] of templateDia.cuotas) {
      const elegidos = pickByMuscleFromCatalog(source, musculo, qty, usedInDay, lugar)
      for (const ej of elegidos) {
        resultado.push({
          dia_numero: diaNumero,
          dia_titulo: diaTitulo,
          ejercicio_key: ej.key,
          nombre: ej.nombre,
          musculo_primario: ej.musculo_primario,
          musculos_secundarios: ej.musculos_secundarios || [],
          gif_url: ej.gif_url,
          series: cfg.series,
          repeticiones: ej.patron === 'compuesto' ? objCfg.repsComp : objCfg.repsAisl,
          descanso_seg: ej.patron === 'compuesto' ? objCfg.descanso : Math.max(40, objCfg.descanso - 15),
          notas: ej.instruccion,
          orden: orden++,
        })
      }
    }

    if (objCfg.extraCardio > 0) {
      const cardioPick = pickByMuscleFromCatalog(source, 'cardio', objCfg.extraCardio, usedInDay, lugar)
      for (const ej of cardioPick) {
        resultado.push({
          dia_numero: diaNumero,
          dia_titulo: diaTitulo,
          ejercicio_key: ej.key,
          nombre: ej.nombre,
          musculo_primario: ej.musculo_primario,
          musculos_secundarios: ej.musculos_secundarios || [],
          gif_url: ej.gif_url,
          series: 3,
          repeticiones: '45 seg',
          descanso_seg: 30,
          notas: ej.instruccion || 'Cierre metabólico para potenciar la pérdida de grasa.',
          orden: orden++,
        })
      }
    }
  }

  return resultado
}
