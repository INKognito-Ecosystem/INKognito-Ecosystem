export const CUIDADOS_DEFAULT_INTRO =
  'El 50% del resultado final de tu tatuaje depende de cómo lo cuides durante los primeros 15 días. Sigue esta rutina paso a paso:'

export const CUIDADOS_DEFAULT_ETAPAS = [
  {
    dia: 'Día 1 · Primeras 24 horas',
    titulo: 'Limpieza inicial y protección',
    puntos: [
      'Mantén el vendaje o parche dérmico el tiempo exacto que te indicó tu tatuador.',
      'Lávate siempre las manos antes de tocar el tatuaje.',
      'Lava suavemente con agua tibia y jabón neutro líquido sin perfume; seca dando toques con toalla de papel limpia (no toalla de tela).',
    ],
  },
  {
    dia: 'Días 2 a 5',
    titulo: 'Hidratación ligera controlada',
    puntos: [
      'Lava la zona 2 a 3 veces al día y aplica una capa muy delgada de crema cicatrizante especializada.',
      'Evita saturar la piel con exceso de crema: el tatuaje necesita respirar para cicatrizar bien.',
      'Usa ropa limpia, suave y holgada sobre la zona tatuada.',
    ],
  },
  {
    dia: 'Días 6 a 15',
    titulo: 'Descamación y cuidados críticos',
    puntos: [
      'Es normal que aparezca picazón leve y piel fina desprendiéndose. Nunca rasques, frotes ni arranques las costras.',
      'Evita piscinas, mar, jacuzzis, saunas, sol directo y ejercicio intenso con sudoración o roce directo.',
    ],
  },
  {
    dia: 'Día 30 · Cicatrizado',
    titulo: 'Conservación a largo plazo',
    puntos: [
      'Tu piel ya recuperó su textura natural. Aplica protector solar FPS 50+ siempre que expongas el tatuaje al sol.',
      'Envíale a tu artista una foto cicatrizada para revisión y seguimiento de tu pieza.',
    ],
  },
]

export function clonarEtapasDefault() {
  return CUIDADOS_DEFAULT_ETAPAS.map((e) => ({ ...e, puntos: [...e.puntos] }))
}

export const CUIDADOS_ANTES_DEFAULT_INTRO =
  'Preparar bien tu cuerpo y tu piel antes de la cita hace la sesión más cómoda, reduce el sangrado y mejora el resultado final de tu tatuaje:'

export const CUIDADOS_ANTES_DEFAULT_ETAPAS = [
  {
    dia: '24 a 48 horas antes',
    titulo: 'Hidratación y cero alcohol',
    puntos: [
      'No consumas alcohol ni sustancias psicoactivas al menos 24 horas antes: diluyen la sangre y dificultan la fijación del pigmento.',
      'Evita tomar aspirina o anticoagulantes sin indicación médica.',
      'Toma suficiente agua e hidrata suavemente la zona a tatuar los días previos (sin aplicar crema justo antes de entrar a sesión).',
    ],
  },
  {
    dia: 'La noche anterior',
    titulo: 'Descanso y cuidado de la piel',
    puntos: [
      'Duerme al menos 7–8 horas: un cuerpo descansado tolera mucho mejor el dolor y sesiones largas.',
      'Evita quemaduras solares, depilación agresiva o irritaciones en la zona donde irá el tatuaje.',
      'No rasures la zona en casa si no te lo pidió tu artista; en el estudio se prepara con material estéril.',
    ],
  },
  {
    dia: 'El día de tu cita',
    titulo: 'Alimentación, ropa cómoda y puntualidad',
    puntos: [
      'Come una comida completa 1 a 2 horas antes de llegar (nunca vengas en ayunas para evitar bajones de presión o azúcar).',
      'Usa ropa cómoda, limpia y holgada que permita fácil acceso a la zona a tatuar sin manchar prendas delicadas.',
      'Llega puntual, trae tu documento de identidad y una bebida hidratante o snack ligero si tu sesión es larga.',
    ],
  },
]

export function clonarEtapasAntesDefault() {
  return CUIDADOS_ANTES_DEFAULT_ETAPAS.map((e) => ({ ...e, puntos: [...e.puntos] }))
}
