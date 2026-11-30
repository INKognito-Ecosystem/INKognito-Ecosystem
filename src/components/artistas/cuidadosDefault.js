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
