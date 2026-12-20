// Catálogo editorial oficial de estilos de tatuaje — Tattoo Artist Colombia (INK)
// Cada estilo tiene:
//   - nombre oficial (valor usado en SelectLimpio del registro/edición de artistas)
//   - slug limpio para SEO (/tattoo-artist-colombia/estilos/:slug)
//   - historia cercana y profesional, técnica, envejecimiento en piel, zonas ideales y consejos
//   - sinónimos para reconocer estilos escritos a mano en perfiles anteriores

import imgBlackAndGrey from '../assets/artistas/estilos/black-and-grey.webp'
import imgRealismo from '../assets/artistas/estilos/realismo.webp'
import imgMicrorealismo from '../assets/artistas/estilos/microrealismo.webp'
import imgSurrealismo from '../assets/artistas/estilos/surrealismo.webp'
import imgFullColor from '../assets/artistas/estilos/full-color.webp'
import imgFineLine from '../assets/artistas/estilos/fine-line.webp'
import imgMinimalismo from '../assets/artistas/estilos/minimalismo.webp'
import imgBlackwork from '../assets/artistas/estilos/blackwork.webp'
import imgTradicional from '../assets/artistas/estilos/tradicional.webp'
import imgNeotradicional from '../assets/artistas/estilos/neotradicional.webp'
import imgJapones from '../assets/artistas/estilos/japones-irezumi.webp'
import imgPuntillismo from '../assets/artistas/estilos/puntillismo-dotwork.webp'
import imgGeometrico from '../assets/artistas/estilos/geometrico-ornamental.webp'
import imgLettering from '../assets/artistas/estilos/lettering-chicano.webp'
import imgAcuarela from '../assets/artistas/estilos/acuarela-watercolor.webp'
import imgCoverUp from '../assets/artistas/estilos/cover-up-restauracion.webp'

export const ESTILOS_TATUAJE = [
  {
    slug: 'black-and-grey',
    nombre: 'Black & Grey',
    subtitulo: 'Sombras aterciopeladas, contraste atemporal y profundidad sin color.',
    categoria: 'Sombras y volumen',
    imagen: imgBlackAndGrey,
    tiempoLectura: '3 min',
    sinonimos: ['black and grey', 'black & grey', 'black&grey', 'b&g', 'negro y gris', 'sombras', 'black and gray'],
    queryArtistas: 'Black',
    resumen:
      'El Black & Grey trabaja únicamente con tinta negra y diluciones controladas (greywash) para construir volumen, luz y atmósfera directamente sobre la piel.',
    historia: [
      'El Black & Grey nació en los años 70 en los barrios chicanos y cárceles del sur de California, donde los artistas no tenían acceso a tintas de colores y aprendieron a diluir tinta negra con agua para crear degradados suaves con una sola aguja. Figuras pioneras como Jack Rudy y Freddy Negrete llevaron esa técnica de la calle a los estudios profesionales y cambiaron la historia del tatuaje moderno.',
      'Con el paso de las décadas, el estilo evolucionó desde escenas urbanas y religiosas hasta composiciones monumentales inspiradas en escultura clásica, retratos y fotografía cinematográfica. Hoy es uno de los lenguajes más respetados del tatuaje porque no esconde errores: todo depende del control de la mano, la lectura de la luz y el respeto por los espacios negativos de la piel.',
    ],
    tecnica: [
      'Uso de escala de grises (greywash) en distintos porcentajes de dilución más blanco puntual para brillos.',
      'Transiciones suaves sin contornos gruesos: el volumen se define por contraste entre luz y sombra.',
      'Combinación de agujas Magnum curvas para degradados aterciopelados y Round Liner finas para microtexturas.',
    ],
    envejecimiento:
      'Cuando está bien ejecutado con negros sólidos en los puntos de anclaje y suficiente contraste, envejece de maravilla. Con los años los tonos medios se asientan y suavizan, manteniendo la lectura limpia si se protege del sol.',
    zonasIdeales: ['Antebrazo', 'Brazo completo (manga)', 'Muslo', 'Espalda', 'Pecho'],
    consejos: [
      'Busca en el portafolio del artista fotos de tatuajes ya cicatrizados (healed), no solo recién hechos: ahí es donde se ve el verdadero contraste.',
      'Dale buen tamaño a la pieza; los degradados finos necesitan espacio para respirar con el paso de los años.',
    ],
  },
  {
    slug: 'realismo',
    nombre: 'Realismo',
    subtitulo: 'Fidelidad fotográfica, texturas vivas y dominio absoluto de la luz.',
    categoria: 'Sombras y volumen',
    imagen: imgRealismo,
    tiempoLectura: '3 min',
    sinonimos: ['realismo', 'hiperrealismo', 'retrato', 'retratos', 'realism', 'realista'],
    queryArtistas: 'Realismo',
    resumen:
      'El realismo busca trasladar a la piel una imagen —un rostro, un animal, una escultura o una escena— con el nivel de detalle, proporción y volumen de una fotografía.',
    historia: [
      'Aunque los intentos de retratos en piel existen desde mediados del siglo XX, el realismo moderno explotó a partir de los años 90 y 2000 gracias a la evolución de las máquinas rotativas, los cartuchos de precisión y pigmentos más estables. Artistas europeos y latinoamericanos elevaron el estándar hasta niveles que antes solo se veían en pintura al óleo.',
      'Colombia se ha convertido en una potencia mundial en realismo: artistas colombianos ganan cada año convenciones internacionales tanto en realismo en sombras como a color, combinando precisión técnica con composiciones cargadas de emoción.',
    ],
    tecnica: [
      'Ausencia casi total de líneas de contorno tradicionales; los bordes nacen del cambio de tono.',
      'Trabajo por capas progresivas de luces, tonos medios y sombras profundas para simular piel, pelaje, metal o agua.',
      'Requiere sesiones más largas y pausadas para cuidar la saturación sin maltratar la dermis.',
    ],
    envejecimiento:
      'Un buen realismo necesita negros profundos y contraste decidido. Las piezas demasiado pálidas o sin contraste pierden definición rápido; en cambio, una pieza bien contrastada y con buen tamaño se mantiene impresionante por décadas.',
    zonasIdeales: ['Brazo exterior', 'Antebrazo', 'Muslo', 'Gemelo', 'Espalda'],
    consejos: [
      'Lleva referencias fotográficas nítidas y bien iluminadas; una foto borrosa limita el detalle que el artista puede lograr.',
      'Prepárate para sesiones de varias horas (o más de una sesión) y descansa bien la noche anterior.',
    ],
  },
  {
    slug: 'microrealismo',
    nombre: 'Microrealismo',
    subtitulo: 'Detalle realista condensado en piezas íntimas y de formato pequeño.',
    categoria: 'Precisión y detalle',
    imagen: imgMicrorealismo,
    tiempoLectura: '3 min',
    sinonimos: ['microrealismo', 'micro realismo', 'micro-realismo', 'microrealism'],
    queryArtistas: 'Microrealismo',
    resumen:
      'El microrealismo lleva las técnicas del realismo —luces, sombras y proporciones reales— a formatos compactos de entre 5 y 12 centímetros.',
    historia: [
      'Popularizado durante la última década por estudios de Seúl, Los Ángeles y Europa, el microrealismo rompió el mito de que un tatuaje pequeño tenía que ser simple. Con agujas ultrafinas (como 1RL y 3RL) y máquinas de golpe suave, los artistas empezaron a lograr retratos de mascotas, flores botánicas y obras de arte en miniatura.',
      'Es uno de los estilos más solicitados por personas que se tatúan por primera vez y buscan una pieza discreta pero con altísimo nivel artístico.',
    ],
    tecnica: [
      'Agujas de calibre muy fino (0.25 mm o 0.30 mm) para depositar pigmento con mínima expansión.',
      'Control milimétrico de la profundidad: un milímetro de más puede provocar migración de tinta (blowout).',
      'Composiciones limpias que aprovechan el tono natural de la piel como fuente de luz.',
    ],
    envejecimiento:
      'Es más sensible al sol y al paso del tiempo que los estilos de línea gruesa. Por eso es clave elegir un especialista real en microrealismo y respetar el tamaño mínimo que te recomiende para que los detalles no se cierren.',
    zonasIdeales: ['Antebrazo interno', 'Brazo superior', 'Tobillo superior', 'Espalda alta', 'Costado'],
    consejos: [
      'No fuerces un retrato complejo en 3 centímetros: escucha al artista sobre el tamaño mínimo para que envejezca limpio.',
      'Usa bloqueador solar a diario una vez cicatrizado; el sol es el enemigo número uno del microdetalle.',
    ],
  },
  {
    slug: 'surrealismo',
    nombre: 'Surrealismo',
    subtitulo: 'Fusión de realismo e imaginación: lo imposible hecho piel.',
    categoria: 'Arte conceptual',
    imagen: imgSurrealismo,
    tiempoLectura: '3 min',
    sinonimos: ['surrealismo', 'subrealismo', 'surrealism', 'surrealista', 'abstracto realista'],
    queryArtistas: 'Surrealismo',
    resumen:
      'El surrealismo toma la técnica fotográfica del realismo y la rompe con elementos oníricos, metáforas visuales, doble exposición y geometrías inesperadas.',
    historia: [
      'Heredero directo del movimiento artístico de Salvador Dalí, René Magritte y Zdzisław Beksiński, el tatuaje surrealista nació cuando los tatuadores realistas dejaron de copiar fotografías literales y empezaron a crear sus propios fotomontajes y mundos conceptuales.',
      'Hoy es uno de los estilos más personales porque ninguna pieza se repite: cada diseño suele construirse desde cero a partir de una historia, un recuerdo o una emoción del cliente.',
    ],
    tecnica: [
      'Combina texturas hiperrealistas con fracturas geométricas, elementos flotantes, humo o doble exposición.',
      'Trabajo previo de diseño digital (composición y fotomontaje) adaptado a la anatomía muscular del cuerpo.',
      'Se ejecuta tanto en Black & Grey de alto dramatismo como en Full Color cinematográfico.',
    ],
    envejecimiento:
      'Al basarse en piezas medianas o grandes con fuerte contraste y composición orgánica, suele envejecer muy bien y conservar su impacto visual incluso a distancia.',
    zonasIdeales: ['Manga completa', 'Espalda', 'Muslo', 'Pecho y hombro'],
    consejos: [
      'Comparte tu idea o emoción central, no un collage cerrado: el valor del surrealismo está en dejar que el artista componga una pieza única para tu anatomía.',
      'Pide una consulta previa si es un proyecto grande para alinear ritmo, flujo corporal y sesiones.',
    ],
  },
  {
    slug: 'full-color',
    nombre: 'Full Color',
    subtitulo: 'Saturación vibrante, teoría del color y vitalidad en cada trazo.',
    categoria: 'Color y saturación',
    imagen: imgFullColor,
    tiempoLectura: '3 min',
    sinonimos: ['full color', 'color', 'a color', 'realismo a color', 'fullcolor', 'colores'],
    queryArtistas: 'Color',
    resumen:
      'El Full Color utiliza pigmentos sólidos y mezclas cromáticas estratégicas para crear piezas luminosas, expresivas y llenas de vida.',
    historia: [
      'Durante décadas, el tatuaje a color se limitaba a cuatro o cinco pigmentos básicos. A partir de los años 90, la química de tintas profesionales revolucionó la industria con paletas amplias, estables y seguras que permitieron degradados pictóricos antes impensables.',
      'En América Latina, la riqueza natural de la fauna, la flora y la cultura visual impulsó una generación de artistas expertos en color saturado capaces de lograr contrastes increíbles en distintos fototipos de piel.',
    ],
    tecnica: [
      'Empaque sólido de pigmento por capas (de los tonos oscuros a los claros para evitar contaminar colores luminosos).',
      'Dominio de teoría del color: complementarios, temperatura fría/cálida y lectura del subtono natural de la piel.',
      'Uso de negros profundos o tonos muy oscuros como ancla para que el color resalte y no se vea plano.',
    ],
    envejecimiento:
      'Los colores cálidos y oscuros (rojos, azules profundos, verdes, morados) aguantan excelente; los amarillos y pasteles requieren buen cuidado solar. Un buen empaque inicial hace toda la diferencia.',
    zonasIdeales: ['Brazo', 'Antebrazo', 'Muslo', 'Gemelo', 'Espalda'],
    consejos: [
      'Hidrata tu piel los días previos a la sesión: una piel bien hidratada recibe y retiene mucho mejor el pigmento a color.',
      'El bloqueador solar FPS 50+ es indispensable para mantener los colores vivos durante años.',
    ],
  },
  {
    slug: 'fine-line',
    nombre: 'Fine Line',
    subtitulo: 'Líneas precisas, delicadeza botánica y elegancia sutil.',
    categoria: 'Precisión y detalle',
    imagen: imgFineLine,
    tiempoLectura: '3 min',
    sinonimos: ['fine line', 'fineline', 'linea fina', 'línea fina', 'delicado'],
    queryArtistas: 'Fine Line',
    resumen:
      'El Fine Line se caracteriza por trazos sumamente delgados, limpios y ligeros que permiten crear ilustraciones botánicas, constelaciones, palabras y composiciones sutiles.',
    historia: [
      'Sus raíces técnicas vienen del tatuaje con aguja única (single needle) nacido en California en los años 70, pero en los últimos diez años vivió un renacimiento global al mezclarse con la ilustración contemporánea, el diseño editorial y la estética limpia.',
      'Hoy es el estilo favorito de quienes buscan un tatuaje elegante que acompañe el cuerpo sin sentirse pesado visualmente.',
    ],
    tecnica: [
      'Uso de cartuchos 1RL o 3RL con pulso constante, velocidad controlada y tensión exacta de la piel.',
      'Sombreado ligero por arrastre (whip shading) o micro-puntos para dar volumen sin perder ligereza.',
      'Exige máxima concentración: en una línea fina cualquier temblor o cambio de profundidad se nota al instante.',
    ],
    envejecimiento:
      'Todas las líneas se ensanchan ligeramente con los años. Si el trazo está aplicado a la profundidad justa (ni muy superficial para que no se borre, ni muy profundo para que no se riegue), se mantiene limpio y elegante.',
    zonasIdeales: ['Antebrazo', 'Muñeca', 'Clavícula', 'Espalda alta', 'Tobillo', 'Costillas'],
    consejos: [
      'Evita zonas de alto roce (como dedos o bordes de las manos) si quieres que tus líneas finas duren intactas.',
      'Revisa fotos cicatrizadas del artista para asegurarte de que sus líneas no se borran ni se ven temblorosas.',
    ],
  },
  {
    slug: 'minimalismo',
    nombre: 'Minimalismo',
    subtitulo: 'Menos trazos, más significado: pureza visual y espacio negativo.',
    categoria: 'Precisión y detalle',
    imagen: imgMinimalismo,
    tiempoLectura: '2 min',
    sinonimos: ['minimalismo', 'minimalista', 'minimal', 'sencillo', 'pequeño'],
    queryArtistas: 'Minimalismo',
    resumen:
      'El minimalismo reduce una idea a su esencia más pura: siluetas limpias, símbolos discretos, línea continua y mucho respeto por la piel sin tatuar.',
    historia: [
      'Inspirado en el diseño gráfico moderno, la arquitectura minimalista y el arte japonés del espacio vacío (Ma), este estilo cobró fuerza en la última década como respuesta al tatuaje recargado.',
      'Demuestra que no hace falta cubrir una gran superficie para llevar una pieza poderosa, equilibrada y con intención.',
    ],
    tecnica: [
      'Síntesis visual: cada línea cumple una función exacta y sobra cualquier adorno innecesario.',
      'Uso predominante de tinta negra limpia y proporciones cuidadas al milímetro.',
      'Colocación estratégica siguiendo líneas naturales del cuerpo (clavícula, antebrazo, nuca, tobillo).',
    ],
    envejecimiento:
      'Al no tener detalles apiñados ni sombras saturadas que se mezclen entre sí, un diseño minimalista bien proporcionado envejece de manera muy limpia y legible.',
    zonasIdeales: ['Antebrazo', 'Muñeca', 'Nuca', 'Clavícula', 'Tobillo', 'Parte posterior del brazo'],
    consejos: [
      'Aunque el tatuaje sea pequeño, la ejecución requiere un pulso impecable: no lo elijas solo por precio.',
      'Dedica unos minutos a probar el stencil en distintas posiciones frente al espejo hasta que se sienta natural con tu movimiento.',
    ],
  },
  {
    slug: 'blackwork',
    nombre: 'Blackwork',
    subtitulo: 'Tinta negra sólida, carácter gráfico y alto contraste visual.',
    categoria: 'Negro sólido y gráfico',
    imagen: imgBlackwork,
    tiempoLectura: '3 min',
    sinonimos: ['blackwork', 'black work', 'blackout', 'grabado', 'woodcut', 'neotribal'],
    queryArtistas: 'Blackwork',
    resumen:
      'El Blackwork prescinde del color y a menudo de los grises diluidos para trabajar exclusivamente con tinta negra intensa, tramas, grabados y contraste radical.',
    historia: [
      'Es quizá el linaje más antiguo del tatuaje humano: desde los tatuajes tribales de Polinesia y Borneo hasta el grabado medieval europeo (woodcut), el negro puro sobre piel ha sido un símbolo de identidad y fuerza durante milenios.',
      'En su versión contemporánea reúne corrientes muy diversas: ilustración oscura, grabado botánico, geometría pesada, neotribal y blackout sólido.',
    ],
    tecnica: [
      'Saturación uniforme de tinta negra pura sin parches ni claros no deseados.',
      'Contraste fuerte mediante achurados, puntillismo denso o bloques sólidos separados por piel libre.',
      'Líneas firmes que dan lectura instantánea incluso a varios metros de distancia.',
    ],
    envejecimiento:
      'Es uno de los estilos más duraderos que existen. La tinta negra es el pigmento más estable en la piel humana, por lo que el Blackwork conserva su fuerza durante toda la vida.',
    zonasIdeales: ['Brazo completo', 'Antebrazo', 'Pierna', 'Espalda', 'Pecho'],
    consejos: [
      'En zonas de relleno negro sólido la piel trabaja más: sigue al pie de la letra las indicaciones de lavado e hidratación.',
      'Es una excelente alternativa estética si además buscas cubrir tatuajes antiguos.',
    ],
  },
  {
    slug: 'tradicional',
    nombre: 'Tradicional (Old School)',
    subtitulo: 'Línea gruesa, paleta clásica y diseños hechos para durar toda la vida.',
    categoria: 'Clásicos del tatuaje',
    imagen: imgTradicional,
    tiempoLectura: '3 min',
    sinonimos: ['tradicional', 'old school', 'americano', 'tradicional americano', 'traditional'],
    queryArtistas: 'Tradicional',
    resumen:
      'El Tradicional Americano (Old School) es el pilar del tatuaje occidental: contornos negros gruesos, sombras firmes y una paleta directa de rojo, amarillo, verde y negro.',
    historia: [
      'Forjado a comienzos del siglo XX en puertos marítimos por leyendas como Sailor Jerry (Norman Collins), Bert Grimm y Amund Dietzel, nació para marineros que querían recuerdos legibles, simbólicos y resistentes al sol del océano.',
      'Águilas, rosas, golondrinas, dagas, panteras y anclas se convirtieron en íconos universales bajo la regla de oro del oficio: "Bold will hold" (lo sólido perdura).',
    ],
    tecnica: [
      'Líneas de contorno gruesas y consistentes (7RL, 9RL, 11RL o más) en toda la pieza.',
      'Regla clásica de equilibrio visual: un tercio negro sólido, un tercio color saturado y un tercio piel libre.',
      'Iconografía clara y directa sin exceso de microdetalles.',
    ],
    envejecimiento:
      'Es el campeón absoluto de la durabilidad. Un buen tatuaje tradicional se ve increíble recién hecho y sigue siendo 100% legible treinta o cuarenta años después.',
    zonasIdeales: ['Brazo', 'Antebrazo', 'Pierna', 'Pecho', 'Hombro'],
    consejos: [
      'Es ideal para coleccionar piezas individuales (patchwork) que con el tiempo arman una manga llena de historia.',
      'Confía en los "flashes" originales del artista: el tradicional brilla cuando nace directamente de su libreta.',
    ],
  },
  {
    slug: 'neotradicional',
    nombre: 'Neotradicional',
    subtitulo: 'La fuerza del clásico elevada con ilustración, joyas y profundidad.',
    categoria: 'Clásicos del tatuaje',
    imagen: imgNeotradicional,
    tiempoLectura: '3 min',
    sinonimos: ['neotradicional', 'neo tradicional', 'neo-tradicional', 'neotraditional', 'neotradi'],
    queryArtistas: 'Neotradicional',
    resumen:
      'El Neotradicional toma la estructura sólida del Old School y la enriquece con líneas de distintos grosores, volumen ilustrativo, paletas sofisticadas y detalles ornamentales.',
    historia: [
      'Surgió a finales de los años 80 y se consolidó en los 2000 cuando una nueva ola de ilustradores y diseñadores entró al mundo del tatuaje, fusionando la disciplina del tradicional con el Art Nouveau (como Alphonse Mucha), el cómic y la ilustración moderna.',
      'Permite contar historias complejas con animales, rostros expresivos, flores y filigranas sin sacrificar la contundencia visual del tatuaje clásico.',
    ],
    tecnica: [
      'Jerarquía de líneas: contornos exteriores gruesos combinados con líneas interiores más finas para dar volumen.',
      'Paletas ricas en tonos joya (esmeralda, burdeos, ocre, turquesa, magenta) y degradados suaves.',
      'Composiciones enmarcadas con filigranas, hojas, piedras preciosas o elementos decorativos.',
    ],
    envejecimiento:
      'Excelente. Al conservar contornos definidos y negros bien puestos como estructura, mantiene su forma y lectura durante décadas mientras conserva la riqueza de color.',
    zonasIdeales: ['Antebrazo', 'Brazo superior', 'Muslo', 'Gemelo', 'Espalda'],
    consejos: [
      'Dale suficiente espacio para que las líneas internas y los marcos ornamentales luzcan con soltura.',
      'Explora los diseños propios del artista: el neotradicional tiene un sello personal muy marcado en cada tatuador.',
    ],
  },
  {
    slug: 'japones-irezumi',
    nombre: 'Japonés (Irezumi)',
    subtitulo: 'Siglos de tradición oriental, simbolismo profundo y flujo corporal.',
    categoria: 'Clásicos del tatuaje',
    imagen: imgJapones,
    tiempoLectura: '3 min',
    sinonimos: ['japones', 'japonés', 'irezumi', 'oriental', 'tebori', 'japanese'],
    queryArtistas: 'Japonés',
    resumen:
      'El tatuaje japonés (Irezumi o Horimono) es un arte narrativo que viste la anatomía del cuerpo con mitología, naturaleza y movimiento continuo.',
    historia: [
      'Con raíces que se remontan al periodo Edo en Japón (siglos XVII–XIX) y fuertemente ligado a los grabados en madera Ukiyo-e, el Irezumi desarrolló un lenguaje visual codificado donde cada elemento —el pez koi, el dragón, el tigre, las peonías, las olas y el viento— lleva un significado preciso de fuerza, transformación o protección.',
      'Hoy convive tanto en su forma tradicional (incluso aplicado a mano con técnica Tebori) como en el estilo Neojaponés moderno, con mayor contraste y dinamismo.',
    ],
    tecnica: [
      'Fondos envolventes de nubes, barras de viento (mikiri) y olas que unifican toda la extremidad o espalda.',
      'Lectura anatómica impecable: la pieza se diseña para acompañar el movimiento natural de los músculos.',
      'Líneas sólidas, negros profundos y acentos de color rojo, dorado, verde o azul muy controlados.',
    ],
    envejecimiento:
      'Excepcional. Fue concebido históricamente para verse majestuoso a distancia y mantenerse impecable durante toda la vida del portador.',
    zonasIdeales: ['Manga completa o media manga', 'Espalda completa', 'Pierna', 'Pecho conectado a brazo'],
    consejos: [
      'Investiga el simbolismo junto a tu artista (por ejemplo, un koi nadando corriente arriba simboliza perseverancia; las flores combinan por estación).',
      'Piénsalo como un proyecto integral por sesiones: un buen fondo japonés merece paciencia.',
    ],
  },
  {
    slug: 'puntillismo-dotwork',
    nombre: 'Puntillismo (Dotwork)',
    subtitulo: 'Volumen, calma y textura construidos punto por punto.',
    categoria: 'Negro sólido y gráfico',
    imagen: imgPuntillismo,
    tiempoLectura: '3 min',
    sinonimos: ['puntillismo', 'dotwork', 'dot work', 'stippling', 'puntillismo de arrastre'],
    queryArtistas: 'Puntillismo',
    resumen:
      'El puntillismo reemplaza los degradados planos por miles de pequeños puntos de tinta negra cuya densidad crea luz, sombra y una textura inconfundible.',
    historia: [
      'Inspirado en el puntillismo pictórico de Georges Seurat y en técnicas ancestrales de tatuaje manual (handpoke), el Dotwork moderno resurgió con fuerza en Europa en los años 90 junto a la geometría sagrada y la ilustración científica.',
      'Aporta una sensación táctil y orgánica muy distinta al sombreado tradicional: de cerca revela una trama hipnótica y de lejos se lee como un degradado suave.',
    ],
    tecnica: [
      'Construcción de sombras mediante la cercanía o separación de puntos individuales (manual o con máquina de baja velocidad).',
      'Variante de puntillismo de arrastre (whip shading), que genera granulado dinámico y veloz.',
      'Excelente compañero de estilos como Blackwork, botánica, mandalas y geometría.',
    ],
    envejecimiento:
      'Muy bueno cuando los puntos tienen el espaciado adecuado: con los años se suavizan ligeramente sin perder la transición tonal ni la limpieza general.',
    zonasIdeales: ['Antebrazo', 'Brazo', 'Hombro', 'Espalda', 'Pierna'],
    consejos: [
      'Suele ser un proceso más gentil con la piel que el relleno sólido pesado, lo que ayuda a una cicatrización cómoda.',
      'Pide ver trabajos del artista de cerca para comprobar la regularidad y limpieza de su grano.',
    ],
  },
  {
    slug: 'geometrico-ornamental',
    nombre: 'Geométrico & Ornamental',
    subtitulo: 'Simetría sagrada, mandalas y joyería dibujada sobre tu anatomía.',
    categoria: 'Negro sólido y gráfico',
    imagen: imgGeometrico,
    tiempoLectura: '3 min',
    sinonimos: ['geometrico', 'geométrico', 'ornamental', 'mandala', 'mandalas', 'geometria sagrada'],
    queryArtistas: 'Geométrico',
    resumen:
      'El estilo Geométrico y Ornamental combina precisión matemática, patrones repetitivos, mandalas y filigranas que realzan la simetría natural del cuerpo.',
    historia: [
      'Sus raíces beben de la arquitectura islámica, los mandalas tibetanos, los adornos corporales con henna (mehndi) y la geometría sagrada clásica. En el tatuaje contemporáneo se ha consolidado como una disciplina de altísima exigencia técnica.',
      'Al adaptarse a zonas centrales como el esternón, la columna, los hombros o las muñecas, crea un efecto visual similar a llevar joyería permanente hecha a medida.',
    ],
    tecnica: [
      'Trazado de líneas rectas, círculos concéntricos y simetría bilateral donde cada milímetro importa.',
      'Combinación frecuente de líneas limpias, puntillismo fino y acentos en negro sólido.',
      'Colocación cuidadosa del stencil con el cuerpo en postura natural para que las líneas no se deformen al moverse.',
    ],
    envejecimiento:
      'Cuando se respetan los espacios entre líneas paralelas (evitando juntarlas demasiado), la geometría conserva su elegancia y nitidez durante muchos años.',
    zonasIdeales: ['Esternón', 'Columna vertebral', 'Antebrazo', 'Hombro y codo', 'Muslo'],
    consejos: [
      'Tómate el tiempo necesario durante la colocación del stencil: una simetría bien centrada es la mitad del éxito.',
      'Evita diseños con líneas demasiado pegadas entre sí en zonas pequeñas para que respiren bien con el tiempo.',
    ],
  },
  {
    slug: 'lettering-chicano',
    nombre: 'Lettering & Chicano',
    subtitulo: 'Caligrafía personalizada, carácter urbano y trazo con identidad.',
    categoria: 'Caligrafía y urbano',
    imagen: imgLettering,
    tiempoLectura: '3 min',
    sinonimos: ['lettering', 'chicano', 'letras', 'caligrafia', 'caligrafía', 'script', 'gótico'],
    queryArtistas: 'Lettering',
    resumen:
      'El Lettering y el estilo Chicano convierten palabras, nombres y frases en obras caligráficas hechas a mano alzada, con ornamentos, volumen y fuerza visual.',
    historia: [
      'Nacido en la cultura chicana del suroeste de Estados Unidos y México desde los años 60 y 70, el lettering evolucionó desde las letras góticas y cursivas clásicas hasta convertirse en una rama especializada del tatuaje urbano en todo el mundo.',
      'En Latinoamérica tiene una escena gigantesca donde los artistas diseñan tipografías únicas (custom lettering) dibujadas directamente sobre la piel con marcadores antes de tatuar.',
    ],
    tecnica: [
      'Diseño freehand (a mano alzada) para que el ritmo y la curvatura de cada letra sigan la forma del músculo.',
      'Contraste entre trazos gruesos, remates finos, filigranas y sombreado Black & Grey.',
      'Equilibrio cuidadoso entre legibilidad y ornamento.',
    ],
    envejecimiento:
      'Las letras bien espaciadas y con buena proporción envejecen excelente. El error más común es hacer letras demasiado pequeñas y juntas, lo que con los años las cierra.',
    zonasIdeales: ['Antebrazo', 'Pecho', 'Costillas', 'Espalda alta', 'Cuello', 'Gemelo'],
    consejos: [
      'No descargues una fuente genérica de internet: pídele al artista un diseño original creado para tu palabra y tu zona.',
      'Revisa la ortografía tres veces sobre el stencil antes de empezar la sesión.',
    ],
  },
  {
    slug: 'acuarela-watercolor',
    nombre: 'Acuarela (Watercolor)',
    subtitulo: 'Manchas fluidas, salpicaduras pictóricas y libertad artística.',
    categoria: 'Color y saturación',
    imagen: imgAcuarela,
    tiempoLectura: '2 min',
    sinonimos: ['acuarela', 'watercolor', 'water color', 'pictorico', 'pictórico'],
    queryArtistas: 'Acuarela',
    resumen:
      'El estilo Acuarela traslada a la piel la ligereza de la pintura sobre papel húmedo: veladuras transparentes, salpicaduras y transiciones de color sin contornos rígidos.',
    historia: [
      'Surgió a finales de los años 2000 de la mano de artistas con formación en bellas artes que quisieron romper las reglas clásicas de los bordes cerrados en el tatuaje.',
      'Suele combinar un elemento central definido en tinta negra (como un ave, una flor o un trazo caligráfico) con fondos libres de color que aportan movimiento y energía.',
    ],
    tecnica: [
      'Degradados translúcidos y superposición de colores para emular agua y pigmento fluido.',
      'Combinación estratégica con estructura en tinta negra o línea fina para dar anclaje visual.',
      'Composición asimétrica que juega con salpicaduras y bordes suaves.',
    ],
    envejecimiento:
      'Las manchas sin estructura negra tienden a suavizarse más rápido con el sol. Por eso los mejores artistas de acuarela combinan siempre el color fluido con un buen dibujo en tinta negra que sostenga la pieza con los años.',
    zonasIdeales: ['Hombro', 'Brazo', 'Costado', 'Espalda', 'Muslo'],
    consejos: [
      'Incluye siempre un elemento principal en negro o contraste fuerte para que el tatuaje se lea impecable a largo plazo.',
      'Cuídalo del sol directo con protector solar para conservar la luminosidad de los degradados.',
    ],
  },
  {
    slug: 'cover-up-restauracion',
    nombre: 'Cover-Up & Restauración',
    subtitulo: 'Segunda oportunidad para tu piel: cobertura inteligente y rescate de piezas.',
    categoria: 'Especialidad técnica',
    imagen: imgCoverUp,
    tiempoLectura: '3 min',
    sinonimos: ['cover-up', 'cover up', 'coverup', 'cobertura', 'restauracion', 'restauración', 'arreglo'],
    queryArtistas: 'Cover',
    resumen:
      'El Cover-Up y la Restauración son especialidades técnicas enfocadas en transformar un tatuaje antiguo, borroso o no deseado en una pieza nueva y armónica.',
    historia: [
      'Tan antiguo como el tatuaje mismo, el arte del cover-up evolucionó de simplemente "tapar con negro" a una disciplina estratégica que usa la teoría del color, texturas orgánicas y desvío de atención visual para ocultar el diseño previo sin sobrecargar la piel.',
      'Hoy también se complementa en casos extremos con sesiones previas de aclarado láser para abrir más posibilidades de diseño.',
    ],
    tecnica: [
      'Análisis real del pigmento anterior: tono, saturación, profundidad y posibles cicatrices previas.',
      'Uso de texturas densas (plumas, pétalos oscuros, escamas, sombreados orgánicos) y mayor escala para absorber el trazo viejo.',
      'Neutralización cromática para que los tonos oscuros viejos no reaparezcan al cicatrizar.',
    ],
    envejecimiento:
      'Bien planificado, un cover-up se integra de forma definitiva y nadie nota qué había debajo. Intentar cubrir algo oscuro con colores claros sin estrategia es el error que suele fallar.',
    zonasIdeales: ['Cualquier zona con tatuaje previo (requiere valoración presencial o con fotos claras)'],
    consejos: [
      'Envía al artista fotos nítidas del tatuaje actual con buena luz natural antes de elegir un diseño cerrado.',
      'Mantén la mente abierta al tamaño y a la paleta: un cover-up exitoso suele ser más grande y con mayor contraste que la pieza original.',
    ],
  },
]

export const ESTILOS_TATUAJE_OPCIONES = ESTILOS_TATUAJE.map((e) => ({
  value: e.nombre,
  label: e.nombre,
}))

function normalizarTextoEstilo(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function buscarEstiloPorSlug(slug) {
  const s = normalizarTextoEstilo(slug)
  return ESTILOS_TATUAJE.find((e) => e.slug === s) || null
}

// Reconoce uno o varios estilos a partir del campo `artista.estilo` (compatible tanto
// con el nuevo desplegable oficial como con textos libres antiguos tipo "Realismo, Blackwork").
export function resolverEstilosDeTexto(texto) {
  if (!texto) return []
  const partes = String(texto)
    .split(/[,/·|]+/)
    .map((p) => p.trim())
    .filter(Boolean)

  const encontrados = []
  const usados = new Set()

  for (const parte of partes) {
    const norm = normalizarTextoEstilo(parte)
    if (!norm) continue
    let match = ESTILOS_TATUAJE.find(
      (e) =>
        normalizarTextoEstilo(e.nombre) === norm ||
        e.slug === norm ||
        e.sinonimos.some((sin) => normalizarTextoEstilo(sin) === norm)
    )
    if (!match) {
      match = ESTILOS_TATUAJE.find(
        (e) =>
          norm.includes(normalizarTextoEstilo(e.nombre)) ||
          e.sinonimos.some((sin) => norm.includes(normalizarTextoEstilo(sin)))
      )
    }
    if (match && !usados.has(match.slug)) {
      usados.add(match.slug)
      encontrados.push({ label: parte, estilo: match })
    } else if (!match) {
      encontrados.push({ label: parte, estilo: null })
    }
  }
  return encontrados
}
