// Biblioteca principal en español.
// Campos: id, nombre, alias (para reconocer tu rutina escrita), músculo principal,
// secundarios, equipo, mecánica (comp = compuesto, ais = aislamiento),
// imagen (id de Free Exercise DB, dominio público), nivel (A/B/C), nota de evidencia,
// fuentes y claves de técnica.
//
// Niveles (qué tan recomendable es para hipertrofia y fuerza):
//  A: respaldo directo de ensayos longitudinales, o cumple los criterios con mejor
//     evidencia (carga alta en posición estirada, estable, fácil de progresar y de
//     acercar al fallo con seguridad).
//  B: muy buena opción, sin evidencia directa de superioridad.
//  C: funcional, pero con limitaciones (poca tensión en estiramiento, difícil de
//     progresar o mayor exigencia técnica para el mismo estímulo).
// Las diferencias entre ejercicios suelen ser modestas: el esfuerzo, el volumen y
// la constancia importan más que el ejercicio exacto.

export const MUSCLES = {
  pecho: 'Pecho', dorsales: 'Dorsales', espalda_alta: 'Espalda alta', trapecio: 'Trapecio',
  hombro_ant: 'Hombro frontal', hombro_lat: 'Hombro lateral', hombro_post: 'Hombro posterior',
  biceps: 'Bíceps', triceps: 'Tríceps', antebrazo: 'Antebrazo',
  cuadriceps: 'Cuádriceps', isquios: 'Isquiotibiales', gluteos: 'Glúteos',
  aductores: 'Aductores', abductores: 'Abductores', gemelos: 'Gemelos',
  abdomen: 'Abdomen', lumbar: 'Lumbar', cuello: 'Cuello',
};

export const MUSCLE_GROUPS = [
  ['Torso', ['pecho', 'dorsales', 'espalda_alta', 'trapecio', 'lumbar']],
  ['Hombros', ['hombro_ant', 'hombro_lat', 'hombro_post']],
  ['Brazos', ['biceps', 'triceps', 'antebrazo']],
  ['Piernas', ['cuadriceps', 'isquios', 'gluteos', 'aductores', 'abductores', 'gemelos']],
  ['Core y cuello', ['abdomen', 'cuello']],
];

export const EQUIP = {
  barra: 'Barra', mancuerna: 'Mancuernas', polea: 'Polea', maquina: 'Máquina', smith: 'Multipower (Smith)',
  corporal: 'Peso corporal', kettlebell: 'Kettlebell', banda: 'Banda elástica', ez: 'Barra Z', otro: 'Otro',
};

// Incremento mínimo sugerido por equipo (kg). Editable por ejercicio en la app.
export const DEFAULT_INC = { barra: 2.5, ez: 2.5, smith: 2.5, mancuerna: 2, polea: 2.5, maquina: 5, kettlebell: 4, corporal: 2.5, banda: 0, otro: 2.5 };

const L = []; // lista
function x(id, n, a, m, s, eq, mech, img, tier, note, refs, cues) {
  L.push({ id, n, a, m, s, eq, mech, img, tier, note, refs, cues });
}

const ST = 'Trabaja el músculo en posición estirada, una característica con evidencia creciente a favor de la hipertrofia.';
const STAB = 'Muy estable: permite acercarse al fallo con seguridad y progresar fácilmente.';

// ───────────── PECHO ─────────────
x('press_banca', 'Press de banca con barra', ['press banca', 'press plano', 'banca plana', 'press de pecho con barra', 'bench press', 'press banco plano', 'press de banca plano'], 'pecho', ['triceps', 'hombro_ant'], 'barra', 'comp', 'Barbell_Bench_Press_-_Medium_Grip', 'A',
  'Compuesto básico, muy progresable y con gran rango de movimiento. Referente para fuerza de empuje.', ['pallares2021'],
  ['Escápulas juntas y hacia abajo; mantenlas así toda la serie.', 'Agarre algo más ancho que los hombros; antebrazos verticales abajo.', 'Baja controlado hasta tocar la parte baja del pecho, sin rebotar.', 'Pies firmes en el suelo y glúteos apoyados en el banco.', 'Usa topes de seguridad o un compañero si vas cerca del fallo.']);
x('press_inclinado_barra', 'Press inclinado con barra', ['press inclinado', 'press inclinado barra', 'incline bench', 'banca inclinada', 'press inclinado con barra'], 'pecho', ['hombro_ant', 'triceps'], 'barra', 'comp', 'Barbell_Incline_Bench_Press_-_Medium_Grip', 'A',
  'Enfatiza la porción clavicular (superior) del pecho. Inclinación de 30–45°.', [],
  ['Banco a 30–45°; más inclinación desplaza el trabajo al hombro.', 'Baja la barra a la parte alta del pecho.', 'Mantén las escápulas retraídas.', 'Codos a unos 45–70° del torso, no totalmente abiertos.']);
x('press_declinado_barra', 'Press declinado con barra', ['press declinado', 'banca declinada', 'decline bench'], 'pecho', ['triceps'], 'barra', 'comp', 'Decline_Barbell_Bench_Press', 'B',
  'Enfatiza la porción esternal inferior. Rango de movimiento algo menor que el plano.', [],
  ['Asegura bien las piernas en el soporte.', 'Baja a la parte baja del pecho.', 'Pide ayuda para sacar y dejar la barra.']);
x('press_mancuernas', 'Press de banca con mancuernas', ['press con mancuernas', 'press plano mancuernas', 'press de pecho mancuernas', 'dumbbell press', 'press mancuerna plano'], 'pecho', ['triceps', 'hombro_ant'], 'mancuerna', 'comp', 'Dumbbell_Bench_Press', 'A',
  'Permite un estiramiento mayor que la barra y que cada lado trabaje por separado. ' + ST, ['pallares2021'],
  ['Baja hasta sentir el estiramiento del pecho, con codos algo por debajo del banco.', 'Muñecas firmes y alineadas sobre los codos.', 'Sube juntando ligeramente las mancuernas, sin chocarlas.', 'Para empezar, sube las mancuernas apoyándolas en las rodillas.']);
x('press_inclinado_mancuernas', 'Press inclinado con mancuernas', ['press inclinado mancuernas', 'inclinado con mancuernas', 'incline dumbbell press', 'press inclinado con mancuerna'], 'pecho', ['hombro_ant', 'triceps'], 'mancuerna', 'comp', 'Incline_Dumbbell_Press', 'A',
  'Gran rango de movimiento para la porción superior del pecho. ' + ST, [],
  ['Banco a 30–45°.', 'Baja profundo, hasta la altura del pecho alto.', 'Escápulas atrás y abajo.', 'Controla la bajada en 2–3 s.']);
x('press_maquina_pecho', 'Press de pecho en máquina', ['press en maquina', 'chest press', 'press pecho maquina', 'maquina de pecho', 'press convergente'], 'pecho', ['triceps', 'hombro_ant'], 'maquina', 'comp', 'Leverage_Chest_Press', 'A',
  STAB + ' El peso libre y las máquinas producen hipertrofia similar.', ['haugen2023'],
  ['Ajusta el asiento para que los agarres queden a la altura del pecho medio.', 'Busca el máximo estiramiento atrás sin dolor en el hombro.', 'No despegues la espalda del respaldo.']);
x('press_inclinado_maquina', 'Press inclinado en máquina', ['press inclinado maquina', 'incline chest press'], 'pecho', ['hombro_ant', 'triceps'], 'maquina', 'comp', 'Leverage_Incline_Chest_Press', 'A',
  STAB, ['haugen2023'], ['Ajusta el asiento para que el empuje vaya hacia arriba y adelante.', 'Escápulas pegadas al respaldo.', 'Rango completo con bajada controlada.']);
x('press_smith', 'Press de banca en multipower', ['press smith', 'press en multipower', 'smith bench'], 'pecho', ['triceps', 'hombro_ant'], 'smith', 'comp', 'Smith_Machine_Bench_Press', 'B',
  'Estable y seguro para ir cerca del fallo con los topes puestos.', [], ['Coloca el banco para que la barra baje a la parte baja del pecho.', 'Pon los topes de seguridad a la altura del pecho.', 'Escápulas retraídas.']);
x('press_inclinado_smith', 'Press inclinado en multipower', ['inclinado smith', 'press inclinado multipower'], 'pecho', ['hombro_ant', 'triceps'], 'smith', 'comp', 'Smith_Machine_Incline_Bench_Press', 'B',
  'Variante estable para la porción superior del pecho.', [], ['Banco a 30–45°.', 'La barra debe bajar a la parte alta del pecho.', 'Topes de seguridad puestos.']);
x('aperturas_mancuernas', 'Aperturas con mancuernas', ['aperturas', 'flyes', 'aperturas planas', 'dumbbell fly', 'aperturas con mancuerna'], 'pecho', ['hombro_ant'], 'mancuerna', 'ais', 'Dumbbell_Flyes', 'B',
  'Máxima tensión en el estiramiento; arriba la tensión casi desaparece.', [],
  ['Codos ligeramente flexionados y fijos.', 'Baja hasta sentir el estiramiento, sin dolor en el hombro.', 'Piensa en "abrazar un árbol".', 'Usa pesos moderados: el hombro queda muy expuesto abajo.']);
x('aperturas_inclinadas', 'Aperturas inclinadas con mancuernas', ['aperturas inclinadas', 'incline fly'], 'pecho', ['hombro_ant'], 'mancuerna', 'ais', 'Incline_Dumbbell_Flyes', 'B',
  'Igual que las aperturas planas pero con énfasis en la porción superior.', [], ['Banco a 30°.', 'Codos semiflexionados.', 'Estiramiento controlado abajo.']);
x('pec_deck', 'Contractor de pecho (pec deck)', ['pec deck', 'peck deck', 'contractor', 'mariposa', 'butterfly', 'aperturas en maquina', 'maquina de aperturas'], 'pecho', ['hombro_ant'], 'maquina', 'ais', 'Butterfly', 'A',
  STAB + ' Mantiene tensión en todo el recorrido.', [],
  ['Ajusta el asiento para que los brazos queden a la altura del pecho.', 'Lleva los agarres atrás hasta un buen estiramiento.', 'Mantén el pecho alto y los hombros abajo.']);
x('cruce_poleas', 'Cruce de poleas', ['cruce de poleas', 'crossover', 'cable crossover', 'aperturas en polea', 'cruces en polea', 'cruce polea alta', 'cruces', 'crossover en polea'], 'pecho', ['hombro_ant'], 'polea', 'ais', 'Cable_Crossover', 'A',
  'La polea mantiene tensión constante, incluso en el estiramiento. ' + STAB, [],
  ['Da un paso al frente para tener tensión desde el inicio.', 'Codos ligeramente flexionados y fijos.', 'Junta las manos frente al pecho o un poco más abajo.', 'Controla la vuelta, sintiendo el estiramiento.']);
x('cruce_poleas_bajo', 'Cruce de poleas de abajo hacia arriba', ['cruce polea baja', 'low cable fly', 'aperturas polea baja', 'cruce de poleas bajo'], 'pecho', ['hombro_ant'], 'polea', 'ais', 'Low_Cable_Crossover', 'B',
  'Enfatiza la porción superior del pecho con tensión constante.', [], ['Poleas en la posición más baja.', 'Sube las manos hacia la altura de la barbilla.', 'Codos semiflexionados y fijos.']);
x('aperturas_polea_banco', 'Aperturas en polea sobre banco', ['aperturas polea banco', 'cable fly banco'], 'pecho', [], 'polea', 'ais', 'Flat_Bench_Cable_Flyes', 'B',
  'Tensión constante con el torso estable.', [], ['Banco entre dos poleas bajas.', 'Codos semiflexionados.', 'Busca estirar bien abajo.']);
x('fondos_pecho', 'Fondos en paralelas (pecho)', ['fondos', 'fondos pecho', 'dips', 'fondos en paralelas', 'paralelas', 'fondos con peso', 'fondos lastrados'], 'pecho', ['triceps', 'hombro_ant'], 'corporal', 'comp', 'Dips_-_Chest_Version', 'B',
  'Gran estiramiento del pecho bajo. Progresa añadiendo lastre. Puede molestar los hombros si bajas demasiado.', [],
  ['Inclina el torso hacia delante para enfocar el pecho.', 'Baja hasta que los hombros queden a la altura de los codos, o un poco más si no hay molestia.', 'Añade lastre cuando superes el rango de repeticiones.']);
x('flexiones', 'Flexiones de pecho', ['flexiones', 'lagartijas', 'push ups', 'pushups', 'planchas', 'push-ups'], 'pecho', ['triceps', 'hombro_ant'], 'corporal', 'comp', 'Pushups', 'B',
  'Con un esfuerzo comparable, las flexiones produjeron hipertrofia y fuerza similares al press de banca en un ensayo con jóvenes desentrenados.', ['kikuchi2017'],
  ['Cuerpo en línea recta, glúteos y abdomen firmes.', 'Manos algo más anchas que los hombros.', 'Baja hasta que el pecho casi toque el suelo.', 'Para progresar: lastre, pies elevados o más repeticiones.']);
x('flexiones_declinadas', 'Flexiones con pies elevados', ['flexiones declinadas', 'flexiones pies elevados', 'decline push up'], 'pecho', ['hombro_ant', 'triceps'], 'corporal', 'comp', 'Decline_Push-Up', 'B',
  'Mayor carga relativa que la flexión normal; más énfasis en la parte superior.', [], ['Pies sobre un banco.', 'Cuerpo recto.', 'Baja controlado.']);
x('pullover_mancuerna', 'Pullover con mancuerna', ['pullover', 'pull over', 'pullover mancuerna'], 'pecho', ['dorsales', 'triceps'], 'mancuerna', 'ais', 'Straight-Arm_Dumbbell_Pullover', 'C',
  'Trabaja pecho y dorsal en posición estirada, aunque con poca tensión arriba.', [], ['Codos ligeramente flexionados y fijos.', 'Baja detrás de la cabeza hasta un estiramiento cómodo.', 'Caderas bajas.']);

// ───────────── ESPALDA (DORSALES) ─────────────
x('dominadas', 'Dominadas pronas', ['dominadas', 'pull ups', 'pullups', 'dominada', 'dominadas pronas', 'pull-ups'], 'dorsales', ['biceps', 'espalda_alta'], 'corporal', 'comp', 'Pullups', 'A',
  'Gran rango de movimiento con alta carga en el estiramiento. Progresa con lastre o con asistencia decreciente.', [],
  ['Empieza colgado con los brazos completamente extendidos.', 'Inicia bajando las escápulas y luego tira con los codos hacia las costillas.', 'Sube hasta que la barbilla pase la barra.', 'Si no llegas a 5 reps, usa banda o máquina asistida, o haz jalón.']);
x('dominadas_supinas', 'Dominadas supinas (chin-ups)', ['dominadas supinas', 'chin ups', 'chinups', 'dominadas agarre supino', 'chin-up'], 'dorsales', ['biceps'], 'corporal', 'comp', 'Chin-Up', 'A',
  'Más implicación del bíceps que la versión prona. Igual de válida para dorsales.', [],
  ['Agarre a la anchura de los hombros con las palmas hacia ti.', 'Extensión completa abajo.', 'Pecho hacia la barra.']);
x('dominadas_lastradas', 'Dominadas lastradas', ['dominadas lastradas', 'dominadas con peso', 'weighted pull ups', 'dominadas con lastre'], 'dorsales', ['biceps', 'espalda_alta'], 'otro', 'comp', 'Weighted_Pull_Ups', 'A',
  'Permite progresar la carga de forma precisa cuando ya haces más de 10–12 dominadas.', [], ['Cinturón de lastre o mancuerna entre los pies.', 'Rango completo, sin balanceo.', 'Registra solo el lastre como peso.']);
x('dominadas_asistidas', 'Dominadas asistidas (máquina)', ['dominadas asistidas', 'maquina asistida', 'assisted pull up', 'dominadas con banda'], 'dorsales', ['biceps'], 'maquina', 'comp', 'Band_Assisted_Pull-Up', 'B',
  'Útil mientras construyes fuerza. Progresas reduciendo la asistencia.', [], ['Registra el contrapeso como peso; bajarlo es progresar.', 'Rango completo.', 'Controla la bajada.']);
x('jalon_pecho', 'Jalón al pecho', ['jalon al pecho', 'jalon', 'polea al pecho', 'lat pulldown', 'jalon dorsal', 'jalones', 'jalon abierto', 'pulldown', 'polea alta', 'jalon agarre ancho', 'jalon tras nuca', 'jalon trasnuca', 'jalon frontal', 'jalon polea alta', 'jalon en polea'], 'dorsales', ['biceps', 'espalda_alta'], 'polea', 'comp', 'Wide-Grip_Lat_Pulldown', 'A',
  'Alternativa a las dominadas fácil de progresar y llevar cerca del fallo. ' + ST, [],
  ['Ajusta el soporte de rodillas para no levantarte.', 'Estira completamente arriba, dejando subir los hombros.', 'Tira llevando los codos hacia abajo y atrás, al pecho alto.', 'Evita inclinarte demasiado atrás.']);
x('jalon_neutro', 'Jalón con agarre neutro/estrecho', ['jalon neutro', 'jalon agarre estrecho', 'jalon triangulo', 'v bar pulldown', 'jalon cerrado', 'jalon con triangulo', 'jalon al pecho agarre neutro', 'jalon agarre neutro', 'jalon al pecho neutro'], 'dorsales', ['biceps', 'espalda_alta'], 'polea', 'comp', 'V-Bar_Pulldown', 'A',
  'Agarre cómodo para muchos hombros y gran rango de movimiento.', [], ['Estira completamente arriba.', 'Lleva el agarre hacia el esternón.', 'Codos pegados al cuerpo.']);
x('jalon_supino', 'Jalón con agarre supino', ['jalon supino', 'underhand pulldown', 'jalon agarre invertido'], 'dorsales', ['biceps'], 'polea', 'comp', 'Underhand_Cable_Pulldowns', 'A',
  'Más implicación del bíceps; gran rango para el dorsal.', [], ['Agarre a la anchura de los hombros.', 'Estiramiento completo arriba.', 'Codos hacia las costillas.']);
x('jalon_unilateral', 'Jalón a una mano', ['jalon a una mano', 'jalon unilateral', 'one arm pulldown'], 'dorsales', [], 'polea', 'comp', 'One_Arm_Lat_Pulldown', 'A',
  'Permite mayor rango y estiramiento del dorsal; trabaja cada lado por separado.', [], ['Deja que el brazo suba y se estire por completo.', 'Tira con el codo hacia la cadera.', 'Torso ligeramente inclinado hacia el lado que trabaja.']);
x('pullover_polea', 'Pullover en polea (brazos rectos)', ['pullover polea', 'pull over en polea', 'straight arm pulldown', 'jalon brazos rectos', 'pullover con cuerda'], 'dorsales', [], 'polea', 'ais', 'Straight-Arm_Pulldown', 'B',
  'Aísla el dorsal sin implicar el bíceps. Útil como complemento.', [], ['Torso inclinado ligeramente hacia delante.', 'Brazos casi rectos.', 'Lleva el agarre hasta los muslos.', 'Estira bien arriba.']);
x('remo_barra', 'Remo con barra', ['remo con barra', 'remo inclinado', 'barbell row', 'remo barra', 'remo pendlay', 'remo inclinado con barra', 'remo', 'remo con barra libre'], 'espalda_alta', ['dorsales', 'biceps', 'lumbar'], 'barra', 'comp', 'Bent_Over_Barbell_Row', 'B',
  'Compuesto potente para toda la espalda, pero exige mucho a la zona lumbar.', [],
  ['Inclina el torso a unos 30–45° desde la horizontal, con la espalda neutra.', 'Tira hacia el ombligo.', 'No uses impulso con la cadera.', 'Si la lumbar limita, cámbialo por un remo con apoyo en el pecho.']);
x('remo_mancuerna', 'Remo con mancuerna a una mano', ['remo con mancuerna', 'remo unilateral', 'remo a una mano', 'one arm row', 'dumbbell row', 'serrucho'], 'dorsales', ['espalda_alta', 'biceps'], 'mancuerna', 'comp', 'One-Arm_Dumbbell_Row', 'A',
  'Gran rango de movimiento y estabilidad con apoyo en el banco.', [],
  ['Apoya la mano y la rodilla en el banco, con la espalda plana.', 'Deja que la mancuerna baje hasta estirar bien.', 'Tira con el codo hacia la cadera para el dorsal, o más abierto para la espalda alta.']);
x('remo_pecho_apoyado', 'Remo con apoyo en el pecho', ['remo con pecho apoyado', 'remo en banco inclinado', 'chest supported row', 'remo apoyado', 'remo inclinado mancuernas'], 'espalda_alta', ['dorsales', 'biceps', 'hombro_post'], 'mancuerna', 'comp', 'Dumbbell_Incline_Row', 'A',
  'Elimina la carga lumbar y el impulso. ' + STAB, [],
  ['Banco a 30–45°, con el pecho apoyado.', 'Deja que los brazos cuelguen y se estiren.', 'Junta las escápulas al subir.']);
x('remo_polea', 'Remo en polea baja sentado', ['remo en polea', 'remo sentado', 'remo polea baja', 'seated cable row', 'remo gironda', 'remo con triangulo', 'remo bajo', 'remo en polea baja', 'remo sentado en polea', 'remo polea', 'remo agarre v', 'remo con agarre v', 'remo agarre en v', 'remo con agarre en v', 'remo pegado al pecho', 'remo pegado al pecho con agarre v', 'remo en polea con agarre v', 'remo agarre cerrado', 'remo en v'], 'espalda_alta', ['dorsales', 'biceps'], 'polea', 'comp', 'Seated_Cable_Rows', 'A',
  'Tensión constante y fácil de progresar. ' + STAB, [],
  ['Espalda neutra; permite una ligera inclinación adelante en el estiramiento.', 'Tira al abdomen y junta las escápulas.', 'Evita balancear el torso para mover más peso.']);
x('remo_polea_unilateral', 'Remo en polea a una mano', ['remo polea una mano', 'remo unilateral en polea'], 'dorsales', ['espalda_alta'], 'polea', 'comp', 'Seated_One-arm_Cable_Pulley_Rows', 'A',
  'Mayor rango por lado y tensión constante.', [], ['Gira ligeramente el torso para estirar más.', 'Codo hacia la cadera.', 'Controla la vuelta.']);
x('remo_maquina', 'Remo en máquina', ['remo en maquina', 'machine row', 'remo hammer', 'remo articulado', 'iso row', 'remo sentado en maquina', 'remo sentado maquina', 'remo maquina'], 'espalda_alta', ['dorsales', 'biceps'], 'maquina', 'comp', 'Leverage_Iso_Row', 'A',
  STAB, ['haugen2023'], ['Ajusta el pecho contra el apoyo.', 'Estira los brazos por completo.', 'Lleva los codos atrás.']);
x('remo_t', 'Remo en T', ['remo en t', 't bar row', 'remo t', 'remo landmine', 'remo con barra t', 'remo en barra t'], 'espalda_alta', ['dorsales', 'biceps', 'lumbar'], 'barra', 'comp', 'T-Bar_Row_with_Handle', 'B',
  'Permite cargar mucho peso. Las versiones con apoyo en el pecho reducen la carga lumbar.', [], ['Espalda neutra.', 'Tira hacia el abdomen.', 'Rango completo.']);
x('remo_t_apoyado', 'Remo en T con apoyo (máquina)', ['remo t apoyado', 'lying t bar row', 'remo t maquina'], 'espalda_alta', ['dorsales', 'biceps'], 'maquina', 'comp', 'Lying_T-Bar_Row', 'A',
  'Sin carga lumbar y muy estable.', [], ['Pecho apoyado.', 'Estira completamente.', 'Junta las escápulas arriba.']);
x('remo_smith', 'Remo en multipower', ['remo smith', 'remo multipower'], 'espalda_alta', ['dorsales', 'biceps'], 'smith', 'comp', 'Smith_Machine_Bent_Over_Row', 'B',
  'Más estable que el remo con barra libre, aunque sigue cargando la zona lumbar.', [], ['Torso inclinado con la espalda neutra.', 'Tira hacia el ombligo.', 'Sin impulso.']);
x('remo_invertido', 'Remo invertido', ['remo invertido', 'inverted row', 'remo australiano', 'australian pull up'], 'espalda_alta', ['biceps', 'dorsales'], 'corporal', 'comp', 'Inverted_Row', 'B',
  'Buena opción con peso corporal. Progresa bajando la barra o elevando los pies.', [], ['Cuerpo recto.', 'Pecho hacia la barra.', 'Junta las escápulas.']);
x('remo_menton', 'Remo al mentón', ['remo al menton', 'remo vertical', 'upright row', 'remo al cuello'], 'hombro_lat', ['trapecio'], 'barra', 'comp', 'Upright_Barbell_Row', 'C',
  'Trabaja hombro lateral y trapecio. Con agarre estrecho y codos muy altos puede molestar el hombro.', [], ['Agarre a la anchura de los hombros o más ancho.', 'Sube los codos solo hasta la altura de los hombros.', 'Para si hay pinzamiento o dolor.']);
x('remo_menton_polea', 'Remo al mentón en polea', ['remo al menton polea', 'upright row polea'], 'hombro_lat', ['trapecio'], 'polea', 'comp', 'Upright_Cable_Row', 'C',
  'Igual que con barra, pero con tensión más constante.', [], ['Agarre ancho.', 'Codos a la altura de los hombros.', 'Sin molestias en el hombro.']);

// ───────────── TRAPECIO / LUMBAR ─────────────
x('encogimientos_barra', 'Encogimientos con barra', ['encogimientos', 'shrugs', 'encogimientos de hombros', 'encogimiento con barra', 'encogimientos en smith', 'encogimientos smith', 'encogimientos en multipower'], 'trapecio', [], 'barra', 'ais', 'Barbell_Shrug', 'B',
  'Trabajo directo del trapecio superior.', [], ['Brazos rectos.', 'Sube los hombros hacia las orejas, sin rotarlos.', 'Pausa breve arriba y baja estirando.']);
x('encogimientos_mancuernas', 'Encogimientos con mancuernas', ['encogimientos mancuernas', 'dumbbell shrug', 'encogimientos con mancuerna'], 'trapecio', [], 'mancuerna', 'ais', 'Dumbbell_Shrug', 'B',
  'Mayor libertad de movimiento que con barra.', [], ['Brazos a los lados.', 'Sube y baja por completo.', 'Sin rotar los hombros.']);
x('encogimientos_maquina', 'Encogimientos en máquina', ['encogimientos maquina', 'machine shrug'], 'trapecio', [], 'maquina', 'ais', 'Leverage_Shrug', 'B', STAB, [], ['Rango completo.', 'Pausa arriba.', 'Baja hasta estirar.']);
x('hiperextensiones', 'Hiperextensiones (extensión lumbar 45°)', ['hiperextensiones', 'extensiones lumbares', 'back extension', 'banco romano', 'extension de espalda', 'hiperextension'], 'lumbar', ['gluteos', 'isquios'], 'otro', 'comp', 'Hyperextensions_Back_Extensions', 'B',
  'Si redondeas la espalda trabajas más la lumbar; si haces bisagra de cadera, glúteos e isquios.', [],
  ['Ajusta el apoyo justo debajo de la cadera para la versión de glúteos.', 'Sube hasta alinear el cuerpo, sin hiperextender.', 'Añade un disco cuando superes el rango.']);
x('peso_muerto', 'Peso muerto convencional', ['peso muerto', 'deadlift', 'peso muerto convencional', 'muerto'], 'gluteos', ['isquios', 'lumbar', 'trapecio', 'cuadriceps', 'antebrazo'], 'barra', 'comp', 'Barbell_Deadlift', 'B',
  'Excelente para fuerza de toda la cadena posterior. Genera mucha fatiga por serie; dosifica el volumen cerca del fallo.', [],
  ['Barra sobre el medio del pie, pegada a las espinillas.', 'Espalda neutra y pecho alto antes de tirar.', 'Empuja el suelo con las piernas y luego extiende la cadera.', 'Baja controlado, con la barra pegada al cuerpo.', 'Evita ir al fallo absoluto: la técnica se degrada.']);
x('peso_muerto_sumo', 'Peso muerto sumo', ['peso muerto sumo', 'sumo deadlift', 'sumo'], 'gluteos', ['aductores', 'cuadriceps', 'isquios', 'lumbar'], 'barra', 'comp', 'Sumo_Deadlift', 'B',
  'Torso más vertical y más implicación de aductores y cuádriceps.', [], ['Pies abiertos con las puntas hacia fuera.', 'Rodillas en la dirección de los pies.', 'Barra pegada al cuerpo.']);
x('peso_muerto_hexagonal', 'Peso muerto con barra hexagonal', ['barra hexagonal', 'trap bar', 'hex bar', 'peso muerto trap bar'], 'cuadriceps', ['gluteos', 'isquios', 'trapecio'], 'otro', 'comp', 'Trap_Bar_Deadlift', 'B',
  'Menor carga lumbar que el convencional; técnica más sencilla.', [], ['Colócate en el centro de la barra.', 'Espalda neutra.', 'Empuja el suelo.']);
x('rack_pull', 'Peso muerto desde bloques (rack pull)', ['rack pull', 'rack pulls', 'peso muerto parcial', 'peso muerto desde rack'], 'espalda_alta', ['trapecio', 'gluteos', 'lumbar'], 'barra', 'comp', 'Rack_Pulls', 'C',
  'Rango parcial; útil para fuerza de bloqueo, pero no carga la musculatura en estiramiento.', [], ['Barra a la altura de las rodillas.', 'Espalda neutra.', 'Extiende la cadera por completo.']);

// ───────────── HOMBROS ─────────────
x('press_militar', 'Press militar con barra (de pie)', ['press militar', 'overhead press', 'ohp', 'press de hombros con barra', 'military press', 'press militar de pie', 'press de hombro con barra', 'press hombro barra'], 'hombro_ant', ['triceps', 'hombro_lat'], 'barra', 'comp', 'Standing_Military_Press', 'A',
  'Compuesto principal de empuje vertical; trabaja mucho el hombro frontal.', [],
  ['Agarre algo más ancho que los hombros.', 'Glúteos y abdomen firmes, sin arquear la lumbar.', 'Saca la cabeza atrás y luego métela bajo la barra al pasar.', 'Termina con la barra sobre la mitad del pie.']);
x('press_militar_sentado', 'Press militar sentado con barra', ['press militar sentado', 'seated military press', 'press tras nuca'], 'hombro_ant', ['triceps', 'hombro_lat'], 'barra', 'comp', 'Seated_Barbell_Military_Press', 'A',
  'Más estable que la versión de pie.', [], ['Respaldo casi vertical.', 'Baja a la barbilla o la clavícula.', 'Evita el tras nuca si te molesta el hombro.']);
x('press_hombro_mancuernas', 'Press de hombros con mancuernas', ['press de hombros', 'press hombro mancuernas', 'press militar mancuernas', 'dumbbell shoulder press', 'press sentado mancuernas', 'press de hombro'], 'hombro_ant', ['triceps', 'hombro_lat'], 'mancuerna', 'comp', 'Seated_Dumbbell_Press', 'A',
  'Gran rango de movimiento; cada brazo trabaja por separado.', [],
  ['Respaldo a 75–90°.', 'Baja hasta que las mancuernas queden a la altura de las orejas o un poco más.', 'Antebrazos verticales.']);
x('press_arnold', 'Press Arnold', ['press arnold', 'arnold press'], 'hombro_ant', ['hombro_lat', 'triceps'], 'mancuerna', 'comp', 'Arnold_Dumbbell_Press', 'B',
  'Variante del press con rotación. Sin evidencia de superioridad sobre el press normal.', [], ['Empieza con las palmas hacia ti.', 'Rota mientras subes.', 'Controla la bajada.']);
x('press_hombro_maquina', 'Press de hombros en máquina', ['press hombro maquina', 'shoulder press machine', 'press militar maquina'], 'hombro_ant', ['triceps', 'hombro_lat'], 'maquina', 'comp', 'Leverage_Shoulder_Press', 'A',
  STAB, ['haugen2023'], ['Ajusta el asiento para que los agarres queden a la altura de los hombros.', 'Rango completo.', 'Espalda pegada al respaldo.']);
x('press_hombro_smith', 'Press de hombros en multipower', ['press hombro smith', 'press militar smith', 'press militar multipower'], 'hombro_ant', ['triceps'], 'smith', 'comp', 'Smith_Machine_Overhead_Shoulder_Press', 'B',
  'Estable y seguro cerca del fallo.', [], ['Banco vertical.', 'Baja a la barbilla.', 'Topes de seguridad puestos.']);
x('elevaciones_laterales', 'Elevaciones laterales con mancuernas', ['elevaciones laterales', 'laterales', 'vuelos laterales', 'lateral raise', 'elevacion lateral', 'aperturas laterales', 'pajaros laterales'], 'hombro_lat', ['trapecio'], 'mancuerna', 'ais', 'Side_Lateral_Raise', 'A',
  'Ejercicio clave para el deltoide lateral, que apenas trabaja en los presses. Progresar la carga es difícil: usa también repeticiones.', [],
  ['Inclina el torso ligeramente hacia delante.', 'Sube con los codos ligeramente flexionados hasta la altura de los hombros.', 'Lleva los codos, no las manos.', 'Controla la bajada; evita el balanceo.', 'Rango de 10 a 20+ reps: aquí funcionan bien las repeticiones altas.']);
x('elevaciones_laterales_polea', 'Elevaciones laterales en polea', ['elevaciones laterales polea', 'laterales en polea', 'cable lateral raise', 'elevacion lateral polea'], 'hombro_lat', [], 'polea', 'ais', 'Standing_Low-Pulley_Deltoid_Raise', 'A',
  'Mantiene tensión en la parte baja del movimiento, donde la mancuerna apenas carga.', [],
  ['Polea baja; pasa el cable por detrás o por delante del cuerpo.', 'Sube hasta la altura del hombro.', 'Controla la bajada sin dejar que el peso descanse.']);
x('elevaciones_laterales_maquina', 'Elevaciones laterales en máquina', ['laterales maquina', 'lateral raise machine', 'maquina de laterales'], 'hombro_lat', [], 'maquina', 'ais', 'Cable_Seated_Lateral_Raise', 'A',
  STAB, [], ['Alinea el eje de la máquina con el hombro.', 'Sube hasta la horizontal.', 'Bajada controlada.']);
x('elevaciones_frontales', 'Elevaciones frontales', ['elevaciones frontales', 'front raise', 'elevacion frontal', 'frontales', 'frontales con disco', 'elevaciones frontales con disco', 'elevacion frontal con disco', 'frontal con disco'], 'hombro_ant', [], 'mancuerna', 'ais', 'Front_Dumbbell_Raise', 'C',
  'El hombro frontal ya recibe mucho trabajo en los presses de pecho y hombro. Suele ser prescindible.', [], ['Sube hasta la altura de los hombros.', 'Sin balanceo.', 'Controla la bajada.']);
x('pajaros', 'Pájaros (elevaciones posteriores)', ['pajaros', 'pajaro', 'elevaciones posteriores', 'rear delt fly', 'reverse fly', 'vuelos posteriores', 'aperturas invertidas'], 'hombro_post', ['espalda_alta'], 'mancuerna', 'ais', 'Seated_Bent-Over_Rear_Delt_Raise', 'B',
  'Trabajo directo del deltoide posterior.', [], ['Torso inclinado casi paralelo al suelo.', 'Brazos abiertos hacia los lados, codos ligeramente flexionados.', 'Sin balanceo.']);
x('pec_deck_inverso', 'Contractor inverso (pec deck posterior)', ['pec deck inverso', 'contractor inverso', 'reverse pec deck', 'aperturas invertidas maquina', 'reverse machine fly', 'deltoide posterior maquina'], 'hombro_post', ['espalda_alta'], 'maquina', 'ais', 'Reverse_Machine_Flyes', 'A',
  STAB + ' Ideal para el deltoide posterior.', [], ['Pecho contra el respaldo.', 'Abre los brazos manteniéndolos a la altura de los hombros.', 'Controla la vuelta.']);
x('pajaros_polea', 'Pájaros en polea (cruce inverso)', ['pajaros polea', 'cruce inverso', 'cable rear delt fly', 'aperturas posteriores en polea'], 'hombro_post', [], 'polea', 'ais', 'Cable_Rear_Delt_Fly', 'A',
  'Tensión constante para el deltoide posterior.', [], ['Poleas a la altura de los hombros, cables cruzados.', 'Abre los brazos hacia atrás.', 'Sin juntar demasiado las escápulas.']);
x('face_pull', 'Face pull', ['face pull', 'face pulls', 'jalon a la cara', 'tiron a la cara', 'jalon a la cara con cuerda', 'jalon cuerda a la cara', 'jalon con cuerda a la cara'], 'hombro_post', ['espalda_alta', 'trapecio'], 'polea', 'ais', 'Face_Pull', 'B',
  'Deltoide posterior y rotadores externos. Útil para equilibrar el trabajo de empuje.', [],
  ['Polea a la altura de la cara, con cuerda.', 'Tira hacia la frente separando las manos.', 'Termina con los codos altos y rotación externa.']);
x('rotacion_externa', 'Rotación externa de hombro', ['rotacion externa', 'rotaciones externas', 'external rotation', 'manguito rotador'], 'hombro_post', [], 'polea', 'ais', 'External_Rotation_with_Cable', 'C',
  'Fortalece el manguito rotador. Útil en calentamiento o prevención, con poco impacto en hipertrofia.', [], ['Codo pegado al costado, a 90°.', 'Rota hacia fuera de forma controlada.', 'Carga ligera.']);

// ───────────── BÍCEPS ─────────────
x('curl_barra', 'Curl de bíceps con barra', ['curl con barra', 'curl barra', 'barbell curl', 'curl de biceps con barra', 'curl biceps barra', 'curl', 'curl 21', 'curl 21s', 'veintiunos', 'curl de biceps barra recta'], 'biceps', ['antebrazo'], 'barra', 'ais', 'Barbell_Curl', 'B',
  'Básico y fácil de progresar.', [], ['Codos fijos a los costados.', 'Sube sin balancear el torso.', 'Baja hasta extender por completo.']);
x('curl_ez', 'Curl con barra Z', ['curl barra z', 'curl ez', 'ez curl', 'curl con barra z'], 'biceps', ['antebrazo'], 'ez', 'ais', 'EZ-Bar_Curl', 'B',
  'Más cómodo para las muñecas que la barra recta.', [], ['Codos fijos.', 'Extensión completa abajo.', 'Controla la bajada.']);
x('curl_mancuernas', 'Curl con mancuernas', ['curl con mancuernas', 'curl mancuerna', 'curl alterno', 'dumbbell curl', 'curl de biceps', 'curl biceps', 'curl de biceps con mancuernas', 'curl alternado', 'curl biceps mancuernas'], 'biceps', ['antebrazo'], 'mancuerna', 'ais', 'Dumbbell_Bicep_Curl', 'B',
  'Permite supinar la muñeca durante la subida.', [], ['Codos fijos.', 'Gira la palma hacia arriba al subir.', 'Extensión completa abajo.']);
x('curl_inclinado', 'Curl inclinado con mancuernas', ['curl inclinado', 'incline curl', 'curl en banco inclinado'], 'biceps', [], 'mancuerna', 'ais', 'Incline_Dumbbell_Curl', 'A',
  'Con el brazo detrás del torso, el bíceps se carga en posición estirada. ' + ST, ['pedrosa2022'],
  ['Banco a 45–60°.', 'Deja que los brazos cuelguen detrás del cuerpo.', 'Sube sin adelantar los codos.', 'Extensión completa abajo.']);
x('curl_predicador', 'Curl predicador (banco Scott)', ['curl predicador', 'curl scott', 'preacher curl', 'banco scott', 'curl en banco scott'], 'biceps', [], 'ez', 'ais', 'Preacher_Curl', 'A',
  'Máxima tensión cerca de la extensión completa. Un ensayo halló más hipertrofia con parciales en esta zona estirada que con parciales en la zona acortada.', ['pedrosa2022'],
  ['Axila apoyada en el borde del banco.', 'Baja hasta casi extender el codo, de forma controlada.', 'No rebotes abajo.']);
x('curl_predicador_maquina', 'Curl predicador en máquina', ['curl maquina', 'curl predicador maquina', 'machine preacher curl', 'curl en maquina'], 'biceps', [], 'maquina', 'ais', 'Machine_Preacher_Curls', 'A',
  STAB + ' Carga el bíceps en la zona estirada.', ['pedrosa2022'], ['Alinea el codo con el eje de la máquina.', 'Extensión casi completa.', 'Controla la bajada.']);
x('curl_polea', 'Curl de bíceps en polea', ['curl en polea', 'curl polea', 'cable curl', 'curl en polea baja'], 'biceps', [], 'polea', 'ais', 'Standing_Biceps_Cable_Curl', 'B',
  'Tensión más constante que con peso libre.', [], ['Codos fijos.', 'Extensión completa.', 'Sin balanceo.']);
x('curl_bayesiano', 'Curl bayesiano (polea por detrás)', ['curl bayesiano', 'bayesian curl', 'curl polea detras', 'curl de espaldas a la polea'], 'biceps', [], 'polea', 'ais', 'Standing_One-Arm_Cable_Curl', 'A',
  'De espaldas a la polea, con el brazo detrás del torso: carga el bíceps estirado, como el curl inclinado.', ['pedrosa2022'],
  ['De espaldas a una polea baja, da un paso al frente.', 'Brazo ligeramente detrás del cuerpo.', 'Sube sin adelantar el codo.']);
x('curl_martillo', 'Curl martillo', ['curl martillo', 'hammer curl', 'martillo', 'curl martillo mancuernas'], 'antebrazo', ['biceps'], 'mancuerna', 'ais', 'Hammer_Curls', 'B',
  'Enfatiza el braquiorradial y el braquial; complemento del curl supino.', [], ['Palmas enfrentadas durante todo el movimiento.', 'Codos fijos.', 'Controla la bajada.']);
x('curl_martillo_cuerda', 'Curl martillo en polea con cuerda', ['curl cuerda', 'curl martillo polea', 'rope hammer curl'], 'antebrazo', ['biceps'], 'polea', 'ais', 'Cable_Hammer_Curls_-_Rope_Attachment', 'B', 'Versión de polea del curl martillo.', [], ['Codos fijos.', 'Agarre neutro.', 'Rango completo.']);
x('curl_concentrado', 'Curl concentrado', ['curl concentrado', 'concentration curl', 'curl concentracion'], 'biceps', [], 'mancuerna', 'ais', 'Concentration_Curls', 'B',
  'Muy estricto. Tensión baja en el estiramiento.', [], ['Codo apoyado en el interior del muslo.', 'Extensión completa.', 'Sube sin girar el torso.']);
x('curl_arana', 'Curl araña', ['curl arana', 'spider curl', 'curl spider'], 'biceps', [], 'ez', 'ais', 'Spider_Curl', 'C',
  'Máxima tensión en la parte acortada; menos en el estiramiento.', [], ['Pecho apoyado en un banco inclinado.', 'Brazos colgando verticales.', 'Contrae arriba.']);
x('curl_inverso', 'Curl inverso', ['curl inverso', 'reverse curl', 'curl agarre prono', 'curl invertido'], 'antebrazo', ['biceps'], 'barra', 'ais', 'Reverse_Barbell_Curl', 'B', 'Trabaja el braquiorradial y los extensores del antebrazo.', [], ['Agarre prono.', 'Codos fijos.', 'Carga moderada.']);

// ───────────── TRÍCEPS ─────────────
x('extension_triceps_cabeza_polea', 'Extensión de tríceps sobre la cabeza en polea', ['extension sobre la cabeza', 'extension tras nuca polea', 'overhead extension', 'extension de triceps con cuerda sobre la cabeza', 'triceps sobre la cabeza', 'extension overhead', 'copa en polea'], 'triceps', [], 'polea', 'ais', 'Cable_Rope_Overhead_Triceps_Extension', 'A',
  'Un ensayo encontró un 40 % más de hipertrofia total del tríceps con extensiones sobre la cabeza que con el mismo ejercicio con el brazo pegado al cuerpo, que es la posición del jalón. ' + ST, ['maeo2023tri'],
  ['De espaldas a la polea, con los brazos sobre la cabeza.', 'Baja las manos detrás de la cabeza hasta un estiramiento profundo.', 'Codos apuntando hacia delante y arriba.', 'Extiende por completo.']);
x('extension_triceps_cabeza_mancuerna', 'Extensión de tríceps sobre la cabeza con mancuerna', ['copa', 'extension tras nuca', 'press frances de pie', 'triceps copa', 'extension con mancuerna sobre la cabeza', 'overhead dumbbell extension', 'nuca con mancuerna', 'extension de triceps con mancuerna', 'triceps trasnuca', 'triceps tras nuca', 'copa con mancuerna', 'copa mancuerna', 'extension tras nuca con mancuerna'], 'triceps', [], 'mancuerna', 'ais', 'Standing_Dumbbell_Triceps_Extension', 'A',
  'Carga la cabeza larga del tríceps en estiramiento. ' + ST, ['maeo2023tri'],
  ['Sujeta la mancuerna con ambas manos.', 'Baja detrás de la cabeza hasta estirar bien.', 'Codos cerca de la cabeza.', 'Puedes hacerlo sentado con respaldo para más estabilidad.']);
x('press_frances', 'Press francés (rompecráneos)', ['press frances', 'rompecraneos', 'skull crusher', 'skullcrusher', 'extension de triceps tumbado', 'press frances barra z'], 'triceps', [], 'ez', 'ais', 'EZ-Bar_Skullcrusher', 'A',
  'Si bajas la barra por detrás de la cabeza, el hombro queda flexionado y la cabeza larga se estira más.', ['maeo2023tri'],
  ['Tumbado, con los brazos algo inclinados hacia atrás.', 'Baja la barra hacia la frente o por detrás de la cabeza.', 'Mueve solo el codo.', 'Usa barra Z para cuidar las muñecas.']);
x('press_frances_mancuernas', 'Extensión de tríceps tumbado con mancuernas', ['press frances mancuernas', 'lying dumbbell extension', 'extension tumbado mancuernas'], 'triceps', [], 'mancuerna', 'ais', 'Lying_Dumbbell_Tricep_Extension', 'B', 'Similar al press francés, con más libertad para las muñecas.', [], ['Codos apuntando al techo.', 'Baja junto a la cabeza.', 'Extensión completa.']);
x('jalon_triceps', 'Extensión de tríceps en polea (jalón)', ['extension de triceps en polea', 'jalon de triceps', 'pushdown', 'triceps polea', 'triceps en polea', 'extension triceps polea', 'push down', 'jalones de triceps', 'polea triceps', 'triceps con barra', 'triceps en polea alta', 'extension de triceps', 'tricep polea'], 'triceps', [], 'polea', 'ais', 'Triceps_Pushdown', 'B',
  'Muy cómodo y progresable, pero con el brazo pegado al cuerpo la cabeza larga se estira menos. En un ensayo produjo menos hipertrofia que la extensión sobre la cabeza.', ['maeo2023tri'],
  ['Codos pegados a los costados y fijos.', 'Extiende por completo y controla la subida.', 'Inclínate ligeramente hacia delante.']);
x('jalon_triceps_cuerda', 'Extensión de tríceps en polea con cuerda', ['triceps cuerda', 'jalon cuerda', 'rope pushdown', 'triceps con cuerda', 'extension con cuerda'], 'triceps', [], 'polea', 'ais', 'Triceps_Pushdown_-_Rope_Attachment', 'B',
  'Igual que el jalón con barra; la cuerda permite separar las manos abajo.', ['maeo2023tri'], ['Codos fijos.', 'Separa las manos al final.', 'Controla la subida.']);
x('fondos_triceps', 'Fondos para tríceps', ['fondos triceps', 'fondos de triceps', 'triceps dips', 'fondos verticales'], 'triceps', ['pecho', 'hombro_ant'], 'corporal', 'comp', 'Dips_-_Triceps_Version', 'B',
  'Compuesto que permite mucha carga. Progresa con lastre.', [], ['Torso vertical.', 'Codos atrás, no abiertos.', 'Baja hasta unos 90° en el codo.']);
x('fondos_banco', 'Fondos en banco', ['fondos en banco', 'bench dips', 'fondos entre bancos'], 'triceps', ['hombro_ant'], 'corporal', 'comp', 'Bench_Dips', 'C',
  'Coloca el hombro en extensión forzada y es difícil de progresar. Hay mejores opciones.', [], ['No bajes más de 90° en el codo.', 'Espalda cerca del banco.', 'Detente si molesta el hombro.']);
x('press_cerrado', 'Press de banca agarre cerrado', ['press cerrado', 'press de banca cerrado', 'close grip bench', 'press agarre estrecho', 'press banca agarre cerrado'], 'triceps', ['pecho', 'hombro_ant'], 'barra', 'comp', 'Close-Grip_Barbell_Bench_Press', 'A',
  'Compuesto muy progresable para tríceps y fuerza de empuje.', [], ['Agarre a la anchura de los hombros, no más estrecho.', 'Codos cerca del torso.', 'Baja a la parte baja del pecho.']);
x('patada_triceps', 'Patada de tríceps', ['patada de triceps', 'kickback', 'patadas de triceps', 'tricep kickback'], 'triceps', [], 'mancuerna', 'ais', 'Tricep_Dumbbell_Kickback', 'C',
  'La tensión es mínima excepto al final del movimiento. La versión en polea es mejor.', [], ['Torso paralelo al suelo.', 'Brazo fijo pegado al cuerpo.', 'Extiende por completo.']);
x('extension_triceps_maquina', 'Extensión de tríceps en máquina', ['triceps maquina', 'extension triceps maquina', 'machine triceps'], 'triceps', [], 'maquina', 'ais', 'Machine_Triceps_Extension', 'B', STAB, [], ['Alinea el codo con el eje.', 'Rango completo.', 'Controla la vuelta.']);
x('fondos_maquina', 'Fondos en máquina', ['fondos maquina', 'dip machine'], 'triceps', ['pecho'], 'maquina', 'comp', 'Dip_Machine', 'B', STAB, [], ['Torso erguido.', 'Rango completo.', 'Codos atrás.']);

// ───────────── ANTEBRAZO ─────────────
x('curl_muneca', 'Curl de muñeca', ['curl de muneca', 'curl muneca', 'wrist curl', 'flexion de muneca'], 'antebrazo', [], 'barra', 'ais', 'Palms-Up_Barbell_Wrist_Curl_Over_A_Bench', 'B', 'Trabajo directo de los flexores del antebrazo.', [], ['Antebrazos apoyados sobre el banco.', 'Deja rodar la barra hasta los dedos.', 'Flexiona la muñeca por completo.']);
x('curl_muneca_inverso', 'Extensión de muñeca', ['extension de muneca', 'curl muneca inverso', 'reverse wrist curl'], 'antebrazo', [], 'barra', 'ais', 'Palms-Down_Wrist_Curl_Over_A_Bench', 'B', 'Trabaja los extensores del antebrazo.', [], ['Agarre prono.', 'Rango completo.', 'Carga ligera.']);
x('paseo_granjero', 'Paseo del granjero', ['paseo del granjero', 'farmer walk', 'farmers walk', 'caminata del granjero'], 'antebrazo', ['trapecio', 'abdomen'], 'otro', 'comp', 'Farmers_Walk', 'B', 'Fuerza de agarre y estabilidad del tronco.', [], ['Torso erguido.', 'Pasos cortos y controlados.', 'Registra distancia o tiempo en las notas.']);

// ───────────── CUÁDRICEPS ─────────────
x('sentadilla', 'Sentadilla con barra', ['sentadilla', 'sentadillas', 'squat', 'back squat', 'sentadilla trasera', 'sentadilla libre', 'sentadilla con barra'], 'cuadriceps', ['gluteos', 'aductores', 'lumbar'], 'barra', 'comp', 'Barbell_Squat', 'A',
  'Bajar profundo (sentadilla completa) produjo más hipertrofia de glúteos y aductores que la media sentadilla, con ganancias similares de cuádriceps.', ['kubo2019'],
  ['Barra sobre los trapecios, con agarre firme.', 'Pies a la anchura de los hombros, puntas algo abiertas.', 'Baja hasta que la cadera pase la rodilla, o lo más profundo que mantengas la espalda neutra.', 'Rodillas en la dirección de las puntas de los pies.', 'Usa barras de seguridad en el rack.']);
x('sentadilla_frontal', 'Sentadilla frontal', ['sentadilla frontal', 'front squat', 'sentadilla delantera'], 'cuadriceps', ['gluteos', 'abdomen'], 'barra', 'comp', 'Front_Barbell_Squat', 'A',
  'Torso más vertical y más énfasis en el cuádriceps, con menos carga lumbar.', [], ['Barra sobre los deltoides frontales, con los codos altos.', 'Torso erguido.', 'Baja profundo.']);
x('sentadilla_hack', 'Sentadilla hack (máquina)', ['hack squat', 'sentadilla hack', 'hack', 'maquina hack', 'jaca'], 'cuadriceps', ['gluteos'], 'maquina', 'comp', 'Hack_Squat', 'A',
  STAB + ' Permite bajar profundo con mucha carga en el cuádriceps.', [],
  ['Pies en la mitad baja de la plataforma para más cuádriceps.', 'Baja tanto como puedas con la espalda apoyada.', 'No bloquees las rodillas de golpe arriba.']);
x('prensa', 'Prensa de piernas', ['prensa', 'leg press', 'prensa de piernas', 'prensa 45', 'prensa inclinada', 'prensa horizontal', 'press de pierna', 'prensa unilateral', 'prensa de pierna'], 'cuadriceps', ['gluteos', 'aductores'], 'maquina', 'comp', 'Leg_Press', 'A',
  STAB + ' Busca profundidad: el rango completo es igual o mejor que el parcial.', ['pallares2021'],
  ['Pies a la anchura de los hombros en el centro de la plataforma.', 'Baja hasta donde puedas sin despegar la cadera del respaldo.', 'No bloquees las rodillas arriba.', 'Pies más bajos = más cuádriceps; más altos = más glúteo e isquios.']);
x('sentadilla_smith', 'Sentadilla en multipower', ['sentadilla smith', 'sentadilla en multipower', 'smith squat', 'sentadilla multipower', 'sentadilla asistida', 'sentadilla en barra asistida', 'sentadilla con barra asistida', 'sentadilla en barra guiada', 'sentadilla guiada', 'sentadilla en maquina smith', 'sentadilla en barra fija'], 'cuadriceps', ['gluteos'], 'smith', 'comp', 'Smith_Machine_Squat', 'B',
  'Estable y seguro para acercarse al fallo.', [], ['Pies un poco adelantados.', 'Baja profundo.', 'Topes de seguridad puestos.']);
x('sentadilla_goblet', 'Sentadilla goblet', ['sentadilla goblet', 'goblet squat', 'sentadilla copa'], 'cuadriceps', ['gluteos'], 'mancuerna', 'comp', 'Goblet_Squat', 'B',
  'Excelente para aprender la técnica; difícil de cargar mucho.', [], ['Sujeta la mancuerna o kettlebell contra el pecho.', 'Baja entre las piernas con el torso erguido.', 'Codos por dentro de las rodillas.']);
x('sentadilla_sumo', 'Sentadilla sumo con mancuerna', ['sentadilla sumo', 'sumo squat', 'sentadilla sumo con mancuerna', 'sentadilla sumo con kettlebell', 'plie', 'sentadilla plie', 'sentadilla abierta'], 'cuadriceps', ['aductores', 'gluteos'], 'mancuerna', 'comp', 'Goblet_Squat', 'B',
  'La postura abierta reparte más trabajo hacia los aductores y glúteos que la sentadilla normal. Fácil de aprender; el límite es el peso de la mancuerna.', [], ['Pies más abiertos que los hombros, puntas hacia fuera.', 'Rodillas siguiendo la dirección de los pies.', 'Baja controlado hasta donde mantengas la espalda neutra.']);
x('sentadilla_pendulo', 'Sentadilla péndulo (máquina)', ['sentadilla pendulo', 'pendulum squat', 'pendulo', 'maquina pendulo', 'sentadilla en pendulo'], 'cuadriceps', ['gluteos'], 'maquina', 'comp', 'Hack_Squat', 'A',
  'Máquina muy estable que permite llegar a mucha flexión de rodilla: mucha tensión del cuádriceps en posición estirada y poca demanda de equilibrio.', ['pedrosa2022'], ['Espalda bien apoyada.', 'Baja hasta la máxima flexión que controles.', 'Empuja con todo el pie.']);
x('extension_cuadriceps', 'Extensión de cuádriceps (máquina)', ['extension de cuadriceps', 'extensiones de cuadriceps', 'leg extension', 'extensiones', 'extension de piernas', 'maquina de cuadriceps', 'cuadriceps maquina', 'sillon de cuadriceps'], 'cuadriceps', [], 'maquina', 'ais', 'Leg_Extensions', 'A',
  'En ensayos, la sentadilla apenas hizo crecer el recto femoral, mientras que la extensión de rodilla sí lo desarrolla. Por eso complementa bien a los compuestos.', ['ema2013', 'kubo2019'],
  ['Alinea la rodilla con el eje de la máquina.', 'Inclina el respaldo hacia atrás si puedes: estira más el recto femoral.', 'Extiende por completo y baja controlado.', 'Agárrate a los mangos para no levantarte.']);
x('zancadas', 'Zancadas con mancuernas', ['zancadas', 'estocadas', 'lunges', 'desplantes', 'zancada', 'estocada', 'zancadas caminando', 'lunge'], 'cuadriceps', ['gluteos', 'aductores'], 'mancuerna', 'comp', 'Dumbbell_Lunges', 'B',
  'Unilateral con gran estiramiento del glúteo. Exige equilibrio.', [], ['Paso largo.', 'La rodilla trasera baja casi hasta el suelo.', 'Torso erguido para más cuádriceps; inclinado para más glúteo.']);
x('zancadas_barra', 'Zancadas con barra', ['zancadas con barra', 'barbell lunge', 'estocadas con barra'], 'cuadriceps', ['gluteos', 'aductores'], 'barra', 'comp', 'Barbell_Lunge', 'B', 'Permite más carga que con mancuernas, pero es menos estable.', [], ['Barra sobre los trapecios.', 'Paso largo y controlado.', 'Rodilla trasera cerca del suelo.']);
x('bulgara', 'Sentadilla búlgara', ['bulgara', 'sentadilla bulgara', 'split squat', 'bulgarian split squat', 'zancada bulgara', 'bulgaras', 'sentadilla dividida'], 'cuadriceps', ['gluteos', 'aductores'], 'mancuerna', 'comp', 'Split_Squat_with_Dumbbells', 'A',
  'Gran rango y carga en el estiramiento de glúteo y cuádriceps; permite carga alta por pierna con poca carga lumbar.', [],
  ['Pie trasero apoyado en un banco.', 'Baja hasta que el muslo delantero quede paralelo o más abajo.', 'Torso erguido para más cuádriceps; inclinado para más glúteo.', 'Empieza por tu pierna más débil.']);
x('step_up', 'Subidas al cajón (step-up)', ['step up', 'subidas al cajon', 'subida al banco', 'step ups'], 'cuadriceps', ['gluteos'], 'mancuerna', 'comp', 'Dumbbell_Step_Ups', 'C', 'Útil, aunque difícil de progresar y estandarizar.', [], ['Cajón a la altura de la rodilla.', 'Empuja con la pierna de arriba, sin impulsarte con la de abajo.', 'Baja controlado.']);
x('sissy_squat', 'Sissy squat', ['sissy squat', 'sentadilla sissy'], 'cuadriceps', [], 'corporal', 'ais', 'Weighted_Sissy_Squat', 'B', 'Estira el recto femoral bajo carga. Exige tolerancia en la rodilla.', [], ['Sujétate a un soporte.', 'Lleva las rodillas hacia delante mientras inclinas el torso atrás.', 'Progresa poco a poco.']);
x('sentadilla_peso_corporal', 'Sentadilla con peso corporal', ['sentadilla sin peso', 'air squat', 'sentadilla peso corporal'], 'cuadriceps', ['gluteos'], 'corporal', 'comp', 'Bodyweight_Squat', 'C', 'Útil para calentar o para principiantes absolutos.', [], ['Baja profundo.', 'Torso erguido.', 'Rodillas en la dirección de los pies.']);

// ───────────── ISQUIOTIBIALES ─────────────
x('peso_muerto_rumano', 'Peso muerto rumano', ['peso muerto rumano', 'rumano', 'rdl', 'romanian deadlift', 'peso muerto piernas semirrigidas', 'rumanos'], 'isquios', ['gluteos', 'lumbar'], 'barra', 'comp', 'Romanian_Deadlift', 'A',
  'Carga los isquiotibiales en gran estiramiento (flexión de cadera). Complementa al curl femoral.', [],
  ['Rodillas ligeramente flexionadas y fijas.', 'Lleva la cadera atrás manteniendo la espalda neutra.', 'Baja hasta sentir un estiramiento fuerte, normalmente a media espinilla.', 'Barra pegada a las piernas.']);
x('peso_muerto_rumano_mancuernas', 'Peso muerto rumano con mancuernas', ['rumano con mancuernas', 'rdl mancuernas', 'peso muerto rumano mancuernas', 'peso muerto con mancuernas'], 'isquios', ['gluteos', 'lumbar'], 'mancuerna', 'comp', 'Stiff-Legged_Dumbbell_Deadlift', 'A', 'Igual que con barra; más fácil de colocar.', [], ['Cadera atrás.', 'Espalda neutra.', 'Estiramiento profundo.']);
x('peso_muerto_piernas_rigidas', 'Peso muerto con piernas rígidas', ['piernas rigidas', 'stiff leg deadlift', 'peso muerto piernas rectas'], 'isquios', ['gluteos', 'lumbar'], 'barra', 'comp', 'Stiff-Legged_Barbell_Deadlift', 'B', 'Similar al rumano, con las rodillas más rectas y la barra bajando más.', [], ['Rodillas casi rectas.', 'Espalda neutra.', 'Para si no puedes mantener la espalda neutra.']);
x('curl_femoral_sentado', 'Curl femoral sentado', ['curl femoral sentado', 'seated leg curl', 'femoral sentado', 'curl de isquios sentado', 'curl femoral en maquina sentado'], 'isquios', [], 'maquina', 'ais', 'Seated_Leg_Curl', 'A',
  'Sentado, la cadera flexionada estira los isquiotibiales. En un ensayo produjo más hipertrofia que el curl tumbado.', ['maeo2021ham'],
  ['Ajusta el respaldo para que la rodilla quede alineada con el eje.', 'Inclina el torso hacia delante para estirar más.', 'Flexiona por completo y vuelve controlado hasta estirar.']);
x('curl_femoral_tumbado', 'Curl femoral tumbado', ['curl femoral', 'curl femoral tumbado', 'lying leg curl', 'femoral tumbado', 'curl de piernas', 'leg curl', 'femorales', 'curl femoral acostado', 'curl isquios'], 'isquios', ['gemelos'], 'maquina', 'ais', 'Lying_Leg_Curls', 'B',
  'Válido, pero en un ensayo produjo menos hipertrofia que el curl sentado. Si puedes elegir, prefiere el sentado.', ['maeo2021ham'],
  ['Cadera pegada al banco.', 'Flexiona por completo.', 'Controla la bajada hasta estirar.']);
x('curl_femoral_pie', 'Curl femoral de pie (unilateral)', ['curl femoral de pie', 'standing leg curl'], 'isquios', [], 'maquina', 'ais', 'Standing_Leg_Curl', 'B', 'Unilateral; tensión similar al tumbado.', [], ['Cadera estable.', 'Rango completo.', 'Bajada controlada.']);
x('nordico', 'Curl nórdico', ['nordico', 'curl nordico', 'nordic curl', 'nordicos', 'nordic hamstring'], 'isquios', [], 'corporal', 'ais', 'Natural_Glute_Ham_Raise', 'B',
  'Excéntrico muy intenso para los isquiotibiales. Muy exigente: empieza con pocas repeticiones.', [], ['Fija los tobillos.', 'Desciende lo más lento posible con la cadera extendida.', 'Ayúdate con las manos para volver.']);
x('glute_ham', 'Elevación glúteo-isquio (GHR)', ['ghr', 'glute ham raise', 'elevacion gluteo isquio'], 'isquios', ['gluteos'], 'maquina', 'ais', 'Glute_Ham_Raise', 'B', 'Combina extensión de cadera y flexión de rodilla.', [], ['Rodillas detrás del cojín.', 'Desciende controlado.', 'Sube flexionando las rodillas.']);
x('buenos_dias', 'Buenos días', ['buenos dias', 'good morning', 'good mornings'], 'isquios', ['lumbar', 'gluteos'], 'barra', 'comp', 'Good_Morning', 'C', 'Carga mucho la zona lumbar; el peso muerto rumano suele ser preferible.', [], ['Barra sobre los trapecios.', 'Bisagra de cadera con la espalda neutra.', 'Carga moderada.']);

// ───────────── GLÚTEOS ─────────────
x('hip_thrust', 'Hip thrust con barra', ['hip thrust', 'empuje de cadera', 'puente de gluteo con barra', 'hip thrusts', 'elevacion de cadera'], 'gluteos', ['isquios'], 'barra', 'comp', 'Barbell_Hip_Thrust', 'A',
  'Produjo hipertrofia de glúteo similar a la sentadilla en un ensayo de 9 semanas. Útil para añadir volumen de glúteo con poca fatiga sistémica.', ['plotkin2023hip'],
  ['Espalda alta apoyada en un banco, a la altura de las escápulas.', 'Pies a una distancia que deje las espinillas verticales arriba.', 'Mete la pelvis (retroversión) y aprieta los glúteos arriba.', 'Mentón recogido; mira al frente arriba.']);
x('hip_thrust_maquina', 'Hip thrust en máquina', ['hip thrust maquina', 'maquina de hip thrust', 'glute drive'], 'gluteos', [], 'maquina', 'comp', 'Barbell_Hip_Thrust', 'A', STAB, ['plotkin2023hip'], ['Ajusta el cinturón sobre la cadera.', 'Extiende la cadera por completo.', 'Pausa arriba.']);
x('puente_gluteo', 'Puente de glúteo', ['puente de gluteo', 'glute bridge', 'puente gluteo', 'puente'], 'gluteos', ['isquios'], 'barra', 'comp', 'Barbell_Glute_Bridge', 'B', 'Versión desde el suelo; menor rango que el hip thrust.', [], ['Espalda en el suelo.', 'Aprieta los glúteos arriba.', 'Pausa de 1 s.']);
x('patada_gluteo_polea', 'Patada de glúteo en polea', ['patada de gluteo', 'patada gluteo polea', 'glute kickback', 'kickback gluteo', 'patada trasera', 'patada de burro', 'patada de gluteo en maquina', 'patadas de gluteo', 'patada gluteo'], 'gluteos', [], 'polea', 'ais', 'One-Legged_Cable_Kickback', 'B', 'Aislamiento útil; difícil de estandarizar entre sesiones.', [], ['Torso ligeramente inclinado.', 'Extiende la cadera sin arquear la lumbar.', 'Controla la vuelta.']);
x('pull_through', 'Pull-through en polea', ['pull through', 'tiron entre piernas'], 'gluteos', ['isquios'], 'polea', 'comp', 'Pull_Through', 'B', 'Bisagra de cadera con poca carga lumbar.', [], ['De espaldas a una polea baja.', 'Cadera atrás.', 'Extiende apretando los glúteos.']);
x('abductores_maquina', 'Abducción de cadera en máquina', ['abductores', 'maquina de abductores', 'abduccion de cadera', 'hip abduction', 'abductor', 'abduccion', 'abductor en maquina', 'gluteo medio maquina'], 'abductores', ['gluteos'], 'maquina', 'ais', 'Thigh_Abductor', 'B',
  'Trabaja el glúteo medio y menor. Inclinar el torso hacia delante aumenta el rango.', [], ['Rango completo.', 'Controla la vuelta.', 'Prueba a inclinar el torso adelante.']);

// ───────────── ADUCTORES ─────────────
x('aductores_maquina', 'Aducción de cadera en máquina', ['aductores', 'maquina de aductores', 'aduccion de cadera', 'hip adduction', 'aductor'], 'aductores', [], 'maquina', 'ais', 'Thigh_Adductor', 'B',
  'Trabajo directo de aductores. La sentadilla profunda también los trabaja mucho.', ['kubo2019'], ['Abre las piernas hasta un estiramiento cómodo.', 'Cierra controlado.', 'Rango completo.']);
x('aductores_polea', 'Aducción en polea', ['aduccion polea', 'cable adduction'], 'aductores', [], 'polea', 'ais', 'Cable_Hip_Adduction', 'B', 'Alternativa unilateral a la máquina.', [], ['Polea baja en el tobillo.', 'Cruza la pierna por delante.', 'Torso estable.']);

// ───────────── GEMELOS ─────────────
x('gemelos_pie', 'Elevación de gemelos de pie', ['gemelos', 'pantorrillas', 'elevacion de talones', 'calf raise', 'gemelo de pie', 'elevaciones de gemelos', 'pantorrilla de pie', 'gemelos de pie', 'pantorrilla', 'pantorrilla en maquina', 'elevacion de talones de pie', 'elevaciones de talones', 'talones', 'gemelos en maquina', 'extension de pantorrilla', 'extension de pantorrillas', 'extensiones de pantorrilla'], 'gemelos', [], 'maquina', 'ais', 'Standing_Calf_Raises', 'A',
  'Rodilla extendida: trabaja el gastrocnemio. Un ensayo halló más hipertrofia con parciales en la zona estirada (talón abajo) que con parciales en la zona acortada.', ['kassiano2023calf'],
  ['Baja el talón al máximo y haz una pausa de 1–2 s abajo.', 'Sube con control, sin rebotar.', 'Rodillas rectas pero no bloqueadas.', 'Prioriza la mitad baja del recorrido si tienes que recortar.']);
x('gemelos_sentado', 'Elevación de gemelos sentado', ['gemelos sentado', 'seated calf raise', 'soleo', 'pantorrilla sentado', 'gemelo sentado', 'elevacion de talones sentado', 'talones sentado', 'pantorrilla sentado en maquina'], 'gemelos', [], 'maquina', 'ais', 'Seated_Calf_Raise', 'B',
  'Con la rodilla flexionada se enfatiza el sóleo.', [], ['Pausa abajo en el estiramiento.', 'Rango completo.', 'Sin rebote.']);
x('gemelos_prensa', 'Gemelos en prensa', ['gemelos en prensa', 'calf press', 'pantorrilla en prensa'], 'gemelos', [], 'maquina', 'ais', 'Calf_Press_On_The_Leg_Press_Machine', 'A', 'Estable; permite un estiramiento profundo con mucha carga.', ['kassiano2023calf'], ['Solo las puntas en el borde de la plataforma.', 'Estira al máximo abajo.', 'Rodillas casi rectas.']);
x('gemelos_smith', 'Gemelos en multipower', ['gemelos smith', 'smith calf raise'], 'gemelos', [], 'smith', 'ais', 'Smith_Machine_Calf_Raise', 'B', 'Estable; usa un escalón para ganar rango.', [], ['Puntas sobre un escalón.', 'Pausa abajo.', 'Rango completo.']);
x('gemelos_mancuerna', 'Gemelos con mancuerna a una pierna', ['gemelo unilateral', 'calf raise mancuerna'], 'gemelos', [], 'mancuerna', 'ais', 'Calf_Raise_On_A_Dumbbell', 'B', 'Unilateral y fácil de hacer en cualquier sitio.', [], ['Sobre un escalón.', 'Estira abajo.', 'Sujétate para mantener el equilibrio.']);

// ───────────── ABDOMEN ─────────────
x('crunch_polea', 'Crunch en polea', ['crunch en polea', 'cable crunch', 'abdominales en polea', 'crunch polea', 'rezo', 'crunch de rodillas'], 'abdomen', [], 'polea', 'ais', 'Cable_Crunch', 'A',
  'Permite progresar la carga como cualquier otro músculo. ' + STAB, [],
  ['De rodillas, con la cuerda junto a la cabeza.', 'Flexiona la columna llevando las costillas hacia la pelvis.', 'No te sientes sobre los talones: la cadera queda fija.']);
x('crunch_maquina', 'Crunch en máquina', ['abdominales maquina', 'crunch maquina', 'ab crunch machine'], 'abdomen', [], 'maquina', 'ais', 'Ab_Crunch_Machine', 'A', STAB, [], ['Flexiona la columna.', 'Rango completo.', 'Controla la vuelta.']);
x('elevacion_piernas', 'Elevación de piernas colgado', ['elevacion de piernas', 'elevaciones de piernas', 'hanging leg raise', 'colgado piernas', 'elevacion de piernas colgado', 'leg raises', 'elevacion de piernas acostado', 'elevaciones de piernas acostado'], 'abdomen', [], 'corporal', 'ais', 'Hanging_Leg_Raise', 'A',
  'Gran rango para el abdomen si enrollas la pelvis al final.', [], ['Cuélgate sin balancearte.', 'Sube las piernas y enrolla la pelvis hacia arriba.', 'Baja controlado.']);
x('elevacion_rodillas', 'Elevación de rodillas en paralelas', ['elevacion de rodillas', 'knee raise', 'capitan', 'silla romana'], 'abdomen', [], 'corporal', 'ais', 'Knee_Hip_Raise_On_Parallel_Bars', 'B', 'Versión más fácil de la elevación de piernas.', [], ['Espalda contra el respaldo.', 'Enrolla la pelvis.', 'Sin balanceo.']);
x('crunch', 'Crunch abdominal', ['crunch', 'crunches', 'abdominales', 'abdominal', 'encogimientos abdominales', 'abs', 'abdomen', 'crunch bicicleta', 'bicicleta abdominal'], 'abdomen', [], 'corporal', 'ais', 'Crunches', 'B', 'Eficaz si se lleva cerca del fallo; añade carga cuando sea fácil.', [], ['Flexiona la columna, no tires del cuello.', 'Exhala al subir.', 'Añade un disco para progresar.']);
x('crunch_declinado', 'Crunch declinado', ['crunch declinado', 'decline crunch', 'abdominales declinados'], 'abdomen', [], 'corporal', 'ais', 'Decline_Crunch', 'B', 'Más difícil que el crunch normal; permite añadir carga.', [], ['Pies fijos.', 'Flexiona la columna.', 'Controla la bajada.']);
x('rueda_abdominal', 'Rueda abdominal', ['rueda abdominal', 'ab wheel', 'ab roller', 'rueda'], 'abdomen', [], 'otro', 'ais', 'Ab_Roller', 'B', 'Antiextensión muy exigente.', [], ['Empieza de rodillas.', 'Mantén la pelvis metida.', 'Avanza solo hasta donde controles la lumbar.']);
x('plancha', 'Plancha abdominal', ['plancha', 'plank', 'plancha frontal', 'plancha abdominal'], 'abdomen', [], 'corporal', 'ais', 'Plank', 'C', 'Útil para estabilidad, pero poco eficiente para hipertrofia. Registra los segundos como repeticiones.', [], ['Cuerpo recto.', 'Aprieta glúteos y abdomen.', 'Mejor más tensión que más tiempo.']);
x('plancha_lateral', 'Plancha lateral', ['plancha lateral', 'side plank', 'side bridge'], 'abdomen', [], 'corporal', 'ais', 'Side_Bridge', 'C', 'Estabilidad lateral del tronco. Registra los segundos como repeticiones.', [], ['Cuerpo en línea recta.', 'Cadera alta.', 'Codo bajo el hombro.']);
x('pallof', 'Press Pallof', ['pallof', 'press pallof', 'antirotacion'], 'abdomen', [], 'polea', 'ais', 'Pallof_Press', 'C', 'Antirrotación para estabilidad; bajo estímulo de hipertrofia.', [], ['De lado a la polea.', 'Empuja al frente sin rotar.', 'Pausa con los brazos extendidos.']);
x('lenador', 'Leñador en polea', ['lenador', 'wood chop', 'woodchopper'], 'abdomen', [], 'polea', 'ais', 'Standing_Cable_Wood_Chop', 'C', 'Trabajo rotacional de oblicuos.', [], ['Rota desde el torso.', 'Brazos casi rectos.', 'Controla la vuelta.']);
x('russian_twist', 'Giros rusos', ['giros rusos', 'russian twist', 'russian twists'], 'abdomen', [], 'corporal', 'ais', 'Russian_Twist', 'C', 'Bajo estímulo y difícil de progresar.', [], ['Torso inclinado.', 'Rota desde el tronco.', 'Movimiento controlado.']);
x('dead_bug', 'Dead bug', ['dead bug', 'bicho muerto'], 'abdomen', [], 'corporal', 'ais', 'Dead_Bug', 'C', 'Control lumbopélvico; útil en calentamiento.', [], ['Lumbar pegada al suelo.', 'Extiende el brazo y la pierna contrarios.', 'Lento y controlado.']);

// ───────────── CUELLO ─────────────
x('cuello_disco', 'Flexión/extensión de cuello con disco', ['cuello', 'neck curl', 'ejercicio de cuello'], 'cuello', [], 'otro', 'ais', 'Lying_Face_Up_Plate_Neck_Resistance', 'C', 'Trabajo directo del cuello. Empieza muy ligero.', [], ['Carga ligera.', 'Movimiento lento.', 'Rango cómodo y sin dolor.']);

// ───────────── HALTEROFILIA / POTENCIA ─────────────
x('cargada_potencia', 'Cargada de potencia (power clean)', ['cargada', 'power clean', 'cargada de potencia', 'clean'], 'cuadriceps', ['gluteos', 'trapecio', 'isquios'], 'barra', 'comp', 'Power_Clean', 'C', 'Desarrolla potencia. Requiere técnica avanzada y no es eficiente para hipertrofia.', [], ['Aprende con un entrenador.', 'Carga baja hasta dominar la técnica.', 'Series cortas de 1 a 5 reps.']);
x('arrancada', 'Arrancada (snatch)', ['arrancada', 'snatch'], 'cuadriceps', ['gluteos', 'trapecio', 'hombro_ant'], 'barra', 'comp', 'Snatch', 'C', 'Potencia y técnica. No es eficiente para hipertrofia.', [], ['Aprende con un entrenador.', 'Carga baja.', 'Series cortas.']);
x('push_press', 'Push press', ['push press', 'press con impulso'], 'hombro_ant', ['triceps', 'cuadriceps'], 'barra', 'comp', 'Push_Press', 'C', 'Permite mover más peso que el press estricto usando las piernas.', [], ['Flexión corta de rodillas.', 'Impulsa y termina con los brazos.', 'Tronco firme.']);
x('swing_kettlebell', 'Swing con kettlebell', ['swing', 'kettlebell swing', 'swings', 'balanceo kettlebell'], 'gluteos', ['isquios', 'lumbar'], 'kettlebell', 'comp', 'One-Arm_Kettlebell_Swings', 'C', 'Potencia de cadera y acondicionamiento.', [], ['Bisagra de cadera, no sentadilla.', 'Explosivo desde la cadera.', 'Brazos relajados.']);
x('salto_cajon', 'Salto al cajón', ['salto al cajon', 'box jump', 'box jumps'], 'cuadriceps', ['gluteos', 'gemelos'], 'corporal', 'comp', 'Front_Box_Jump', 'C', 'Pliometría para potencia.', [], ['Aterriza suave.', 'Baja caminando.', 'Pocas reps de calidad.']);

export const EXERCISES = L;
export const EX_BY_ID = Object.fromEntries(L.map((e) => [e.id, e]));
