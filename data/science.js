// Fuentes científicas usadas por la app.
// Criterio de inclusión: metaanálisis, revisiones sistemáticas, posturas oficiales
// (ACSM, ISSN) o ensayos controlados publicados en revistas con revisión por pares.
// Cada enlace abre una búsqueda del título exacto en PubMed (NIH), para que puedas
// verificar la fuente original tú mismo.

const pm = (t) => 'https://pubmed.ncbi.nlm.nih.gov/?term=' + encodeURIComponent(t);

export const REFS = {
  acsm2009: { a: 'American College of Sports Medicine', y: 2009, j: 'Med Sci Sports Exerc', t: 'American College of Sports Medicine position stand. Progression models in resistance training for healthy adults', type: 'Postura oficial' },
  schoenfeld2017vol: { a: 'Schoenfeld BJ, Ogborn D, Krieger JW', y: 2017, j: 'J Sports Sci', t: 'Dose-response relationship between weekly resistance training volume and increases in muscle mass: A systematic review and meta-analysis', type: 'Metaanálisis' },
  bazvalle2022: { a: 'Baz-Valle E, Balsalobre-Fernández C, Alix-Fages C, Santos-Concejero J', y: 2022, j: 'J Hum Kinet', t: 'A Systematic Review of The Effects of Different Resistance Training Volumes on Muscle Hypertrophy', type: 'Revisión sistemática' },
  schoenfeld2016freq: { a: 'Schoenfeld BJ, Ogborn D, Krieger JW', y: 2016, j: 'Sports Med', t: 'Effects of Resistance Training Frequency on Measures of Muscle Hypertrophy: A Systematic Review and Meta-Analysis', type: 'Metaanálisis' },
  schoenfeld2019freq: { a: 'Schoenfeld BJ, Grgic J, Krieger J', y: 2019, j: 'J Sports Sci', t: 'How many times per week should a muscle be trained to maximize muscle hypertrophy? A systematic review and meta-analysis of studies examining the effects of resistance training frequency', type: 'Metaanálisis' },
  schoenfeld2017load: { a: 'Schoenfeld BJ, Grgic J, Ogborn D, Krieger JW', y: 2017, j: 'J Strength Cond Res', t: 'Strength and Hypertrophy Adaptations Between Low- vs. High-Load Resistance Training: A Systematic Review and Meta-analysis', type: 'Metaanálisis' },
  lopez2021: { a: 'Lopez P, Radaelli R, Taaffe DR, et al.', y: 2021, j: 'Med Sci Sports Exerc', t: 'Resistance Training Load Effects on Muscle Hypertrophy and Strength Gain: Systematic Review and Network Meta-analysis', type: 'Metaanálisis en red' },
  refalo2023: { a: 'Refalo MC, Helms ER, Trexler ET, Hamilton DL, Fyfe JJ', y: 2023, j: 'Sports Med', t: 'Influence of Resistance Training Proximity-to-Failure on Skeletal Muscle Hypertrophy: A Systematic Review with Meta-analysis', type: 'Metaanálisis' },
  robinson2024: { a: 'Robinson ZP, Pelland JC, Remmert JF, et al.', y: 2024, j: 'Sports Med', t: 'Exploring the Dose-Response Relationship Between Estimated Resistance Training Proximity to Failure, Strength Gain, and Muscle Hypertrophy: A Series of Meta-Regressions', type: 'Metarregresión' },
  grgic2022fail: { a: 'Grgic J, Schoenfeld BJ, Orazem J, Sabol F', y: 2022, j: 'J Sport Health Sci', t: 'Effects of resistance training performed to repetition failure or non-failure on muscular strength and hypertrophy: A systematic review and meta-analysis', type: 'Metaanálisis' },
  zourdos2016: { a: 'Zourdos MC, Klemp A, Dolan C, et al.', y: 2016, j: 'J Strength Cond Res', t: 'Novel Resistance Training-Specific Rating of Perceived Exertion Scale Measuring Repetitions in Reserve', type: 'Estudio de validación' },
  helms2016: { a: 'Helms ER, Cronin J, Storey A, Zourdos MC', y: 2016, j: 'Strength Cond J', t: 'Application of the Repetitions in Reserve-Based Rating of Perceived Exertion Scale for Resistance Training', type: 'Revisión' },
  halperin2022: { a: 'Halperin I, Malleron T, Har-Nir I, et al.', y: 2022, j: 'Sports Med', t: 'Accuracy in Predicting Repetitions to Task Failure in Resistance Exercise: A Scoping Review and Exploratory Meta-analysis', type: 'Revisión y metaanálisis' },
  schoenfeld2016rest: { a: 'Schoenfeld BJ, Pope ZK, Benik FM, et al.', y: 2016, j: 'J Strength Cond Res', t: 'Longer Interset Rest Periods Enhance Muscle Strength and Hypertrophy in Resistance-Trained Men', type: 'Ensayo controlado' },
  singer2024: { a: 'Singer A, Wolf M, Generoso L, et al.', y: 2024, j: 'Front Sports Act Living', t: 'Give it a rest: a systematic review with Bayesian meta-analysis on the effect of inter-set rest interval duration on muscle hypertrophy', type: 'Metaanálisis bayesiano' },
  grgic2018rest: { a: 'Grgic J, Schoenfeld BJ, Skrepnik M, Davies TB, Mikulic P', y: 2018, j: 'Sports Med', t: 'Effects of Rest Interval Duration in Resistance Training on Measures of Muscular Strength: A Systematic Review', type: 'Revisión sistemática' },
  plotkin2022: { a: 'Plotkin D, Coleman M, Van Every D, et al.', y: 2022, j: 'PeerJ', t: 'Progressive overload without progressing load? The effects of load or repetition progression on muscular adaptations', type: 'Ensayo controlado' },
  pallares2021: { a: 'Pallarés JG, Hernández-Belmonte A, Martínez-Cava A, et al.', y: 2021, j: 'Scand J Med Sci Sports', t: 'Effects of range of motion on resistance training adaptations: A systematic review', type: 'Revisión sistemática' },
  wolf2023rom: { a: 'Wolf M, Androulakis-Korakakis P, Fisher J, Schoenfeld B, Steele J', y: 2023, j: 'Int J Strength Cond', t: 'Partial Vs Full Range of Motion Resistance Training: A Systematic Review and Meta-Analysis', type: 'Metaanálisis' },
  kubo2019: { a: 'Kubo K, Ikebukuro T, Yata H', y: 2019, j: 'Eur J Appl Physiol', t: 'Effects of squat training with different depths on lower limb muscle volumes', type: 'Ensayo controlado' },
  maeo2021ham: { a: 'Maeo S, Huang M, Wu Y, et al.', y: 2021, j: 'Med Sci Sports Exerc', t: 'Greater Hamstrings Muscle Hypertrophy but Similar Damage Protection after Training at Long versus Short Muscle Lengths', type: 'Ensayo controlado' },
  maeo2023tri: { a: 'Maeo S, Wu Y, Huang M, et al.', y: 2023, j: 'Eur J Sport Sci', t: 'Triceps brachii hypertrophy is substantially greater after elbow extension training performed in the overhead versus neutral arm position', type: 'Ensayo controlado' },
  pedrosa2022: { a: 'Pedrosa GF, Lima FV, Schoenfeld BJ, et al.', y: 2022, j: 'Eur J Sport Sci', t: 'Partial range of motion training elicits favorable improvements in muscular adaptations when carried out at long muscle lengths', type: 'Ensayo controlado' },
  kassiano2023calf: { a: 'Kassiano W, Costa B, Kunevaliki G, et al.', y: 2023, j: 'J Strength Cond Res', t: 'Greater Gastrocnemius Muscle Hypertrophy After Partial Range of Motion Training Performed at Long Muscle Lengths', type: 'Ensayo controlado' },
  ema2013: { a: 'Ema R, Wakahara T, Miyamoto N, Kanehisa H, Kawakami Y', y: 2013, j: 'Eur J Appl Physiol', t: 'Inhomogeneous architectural changes of the quadriceps femoris induced by resistance training', type: 'Ensayo controlado' },
  plotkin2023hip: { a: 'Plotkin DL, Rodas MA, Van Every DW, et al.', y: 2023, j: 'eLife', t: 'Hip thrust and back squat training elicit similar gluteus muscle hypertrophy and transfer similarly to the deadlift', type: 'Ensayo controlado' },
  schoenfeld2015tempo: { a: 'Schoenfeld BJ, Ogborn DI, Krieger JW', y: 2015, j: 'Sports Med', t: 'Effect of repetition duration during resistance training on muscle hypertrophy: a systematic review and meta-analysis', type: 'Metaanálisis' },
  kassiano2022var: { a: 'Kassiano W, Nunes JP, Costa B, et al.', y: 2022, j: 'J Strength Cond Res', t: 'Does Varying Resistance Exercises Promote Superior Muscle Hypertrophy and Strength Gains? A Systematic Review', type: 'Revisión sistemática' },
  nunes2021order: { a: 'Nunes JP, Grgic J, Cunha PM, et al.', y: 2021, j: 'Eur J Sport Sci', t: 'What influence does resistance exercise order have on muscular strength gains and muscle hypertrophy? A systematic review and meta-analysis', type: 'Metaanálisis' },
  haugen2023: { a: 'Haugen ME, Vårvik FT, Larsen S, et al.', y: 2023, j: 'BMC Sports Sci Med Rehabil', t: 'Effect of free-weight vs. machine-based strength training on maximal strength, hypertrophy and jump performance - a systematic review and meta-analysis', type: 'Metaanálisis' },
  vigotsky2022: { a: 'Vigotsky AD, Halperin I, Trajano GS, Vieira TM', y: 2022, j: 'Sports Med', t: 'Longing for a Longitudinal Proxy: Acutely Measured Surface EMG Amplitude is not a Validated Predictor of Muscle Hypertrophy', type: 'Revisión crítica' },
  schoenfeld2018focus: { a: 'Schoenfeld BJ, Vigotsky A, Contreras B, et al.', y: 2018, j: 'Eur J Sport Sci', t: 'Differential effects of attentional focus strategies during long-term resistance training', type: 'Ensayo controlado' },
  bell2023deload: { a: 'Bell L, Strafford BW, Coleman M, Androulakis Korakakis P, Nolan D', y: 2023, j: 'Sports Med Open', t: 'Integrating Deloading into Strength and Physique Sports Training Programmes: An International Delphi Consensus Approach', type: 'Consenso Delphi de expertos' },
  coleman2024: { a: 'Coleman M, Burke R, Augustin F, et al.', y: 2024, j: 'PeerJ', t: 'Gaining more from doing less? The effects of a one-week deload period during supervised resistance training on muscular adaptations', type: 'Ensayo controlado' },
  kikuchi2017: { a: 'Kikuchi N, Nakazato K', y: 2017, j: 'J Exerc Sci Fit', t: 'Low-load bench press and push-up induce similar muscle hypertrophy and strength gain', type: 'Ensayo controlado' },
  morton2018: { a: 'Morton RW, Murphy KT, McKellar SR, et al.', y: 2018, j: 'Br J Sports Med', t: 'A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults', type: 'Metaanálisis' },
  jager2017: { a: 'Jäger R, Kerksick CM, Campbell BI, et al.', y: 2017, j: 'J Int Soc Sports Nutr', t: 'International Society of Sports Nutrition Position Stand: protein and exercise', type: 'Postura oficial' },
  kreider2017: { a: 'Kreider RB, Kalman DS, Antonio J, et al.', y: 2017, j: 'J Int Soc Sports Nutr', t: 'International Society of Sports Nutrition position stand: safety and efficacy of creatine supplementation in exercise, sport, and medicine', type: 'Postura oficial' },
  fradkin2010: { a: 'Fradkin AJ, Zazryn TR, Smoliga JM', y: 2010, j: 'J Strength Cond Res', t: 'Effects of warming-up on physical performance: a systematic review with meta-analysis', type: 'Metaanálisis' },
  behm2016: { a: 'Behm DG, Blazevich AJ, Kay AD, McHugh M', y: 2016, j: 'Appl Physiol Nutr Metab', t: 'Acute effects of muscle stretching on physical performance, range of motion, and injury incidence in healthy active individuals: a systematic review', type: 'Revisión sistemática' },
};

export function refUrl(id) { return REFS[id] ? pm(REFS[id].t) : '#'; }
export function refShort(id) {
  const r = REFS[id];
  if (!r) return id;
  const first = r.a.split(',')[0].replace(' et al.', '');
  return `${first} et al., ${r.y}`;
}

// Consejos generales. Cada uno: título, texto, nivel de evidencia y fuentes.
// Nivel: "Alta" = varios metaanálisis concordantes; "Moderada" = metaanálisis con
// pocos estudios o ensayos controlados consistentes; "Limitada" = pocos estudios,
// consenso de expertos o evidencia indirecta.
export const PRINCIPLES = [
  { id: 'overload', icon: 'trend', title: 'Sobrecarga progresiva', ev: 'Alta',
    text: 'Para seguir progresando, el estímulo tiene que aumentar con el tiempo: más peso, más repeticiones con el mismo peso, o más series. Aumentar repeticiones o aumentar carga produjo hipertrofia similar. La ACSM recomienda subir la carga entre un 2 % y un 10 % cuando superas el rango objetivo de repeticiones.',
    refs: ['acsm2009', 'plotkin2022'] },
  { id: 'volume', icon: 'stack', title: 'Volumen semanal por músculo', ev: 'Alta',
    text: 'Más series semanales producen más crecimiento, con rendimientos decrecientes. Hacer 10 o más series efectivas por músculo y semana supera a hacer menos. Entre 12 y 20 series es un rango razonable para la mayoría. Más no siempre es mejor: si no recuperas, baja el volumen.',
    refs: ['schoenfeld2017vol', 'bazvalle2022'] },
  { id: 'freq', icon: 'calendar', title: 'Frecuencia', ev: 'Alta',
    text: 'Entrenar cada músculo al menos 2 veces por semana dio mejores resultados que 1 vez. Con el mismo volumen total, la frecuencia importa poco. Úsala como herramienta para repartir el volumen y que cada sesión tenga calidad.',
    refs: ['schoenfeld2016freq', 'schoenfeld2019freq'] },
  { id: 'failure', icon: 'flame', title: 'Cercanía al fallo (RIR)', ev: 'Moderada',
    text: 'La hipertrofia mejora a medida que las series terminan más cerca del fallo muscular. No hace falta llegar al fallo absoluto: quedarte a 0–3 repeticiones en reserva (RIR) es suficiente y genera menos fatiga. Para la fuerza, la cercanía al fallo importa menos.',
    refs: ['refalo2023', 'robinson2024', 'grgic2022fail'] },
  { id: 'rir', icon: 'gauge', title: 'Aprende a estimar tus RIR', ev: 'Moderada',
    text: 'RIR significa cuántas repeticiones más podrías haber hecho con buena técnica. La gente suele subestimar cuántas le quedan, sobre todo lejos del fallo y en series largas. Llevar alguna serie al fallo de vez en cuando, en ejercicios seguros como máquinas o poleas, calibra tu percepción.',
    refs: ['zourdos2016', 'helms2016', 'halperin2022'] },
  { id: 'load', icon: 'weight', title: 'Rango de repeticiones', ev: 'Alta',
    text: 'Para hipertrofia, las cargas ligeras (más de 15 reps) y pesadas (6 a 12 reps) dan resultados similares si las series se acercan al fallo. Para fuerza máxima, las cargas pesadas son superiores. De 6 a 15 reps suele ser lo más eficiente en tiempo y esfuerzo.',
    refs: ['schoenfeld2017load', 'lopez2021'] },
  { id: 'rest', icon: 'timer', title: 'Descanso entre series', ev: 'Moderada',
    text: 'Descansos de 2 a 3 minutos produjeron más fuerza e hipertrofia que 1 minuto en personas entrenadas. Descansar más de 60–90 segundos parece algo mejor para hipertrofia. Regla práctica: en compuestos pesados, 2–3 min o más; en aislamientos, 1,5–2 min.',
    refs: ['schoenfeld2016rest', 'singer2024', 'grgic2018rest'] },
  { id: 'rom', icon: 'arc', title: 'Rango de movimiento y posición estirada', ev: 'Moderada',
    text: 'Entrenar con el rango completo es igual o mejor que con rangos parciales. Además, cada vez más ensayos muestran ventajas al cargar el músculo en su posición estirada: curl femoral sentado frente a tumbado, extensión de tríceps sobre la cabeza frente a jalón, parciales en estiramiento para gemelos y bíceps. Prioriza la parte baja del movimiento y no la recortes.',
    refs: ['pallares2021', 'wolf2023rom', 'maeo2021ham', 'maeo2023tri', 'kassiano2023calf', 'pedrosa2022'] },
  { id: 'tempo', icon: 'metronome', title: 'Velocidad de la repetición', ev: 'Moderada',
    text: 'Repeticiones de entre 0,5 y 8 segundos producen hipertrofia similar. No hace falta ir lento a propósito: controla la bajada y sube con intención. Las repeticiones muy lentas (más de 10 s) parecen inferiores.',
    refs: ['schoenfeld2015tempo'] },
  { id: 'order', icon: 'list', title: 'Orden de los ejercicios', ev: 'Moderada',
    text: 'La fuerza mejora más en los ejercicios que haces primero en la sesión. Para hipertrofia, el orden importa poco. Pon primero lo que más te interese mejorar.',
    refs: ['nunes2021order'] },
  { id: 'machines', icon: 'gear', title: 'Peso libre o máquinas', ev: 'Moderada',
    text: 'El peso libre y las máquinas producen hipertrofia similar. Elige según comodidad, seguridad para acercarte al fallo y facilidad para progresar. Las máquinas y poleas facilitan llegar cerca del fallo con menos riesgo.',
    refs: ['haugen2023'] },
  { id: 'variation', icon: 'shuffle', title: 'Variar ejercicios', ev: 'Limitada',
    text: 'Variar ejercicios con moderación, sobre todo entre mesociclos, puede favorecer un desarrollo más completo del músculo. Cambiar ejercicios demasiado seguido dificulta medir el progreso. Mantén los principales al menos 6 a 8 semanas.',
    refs: ['kassiano2022var'] },
  { id: 'emg', icon: 'info', title: 'Cuidado con los rankings por EMG', ev: 'Moderada',
    text: 'Muchos rankings de "los mejores ejercicios" se basan en electromiografía, que mide la activación del músculo durante el ejercicio. La EMG no está validada para predecir cuánto crecerá el músculo. Esta app prioriza estudios que midieron el crecimiento real a lo largo de semanas.',
    refs: ['vigotsky2022'] },
  { id: 'focus', icon: 'target', title: 'Conexión mente-músculo', ev: 'Limitada',
    text: 'Concentrarte en el músculo que trabajas (foco interno) produjo más hipertrofia del bíceps que concentrarte solo en mover el peso. Úsalo en aislamientos con cargas moderadas, no en levantamientos máximos.',
    refs: ['schoenfeld2018focus'] },
  { id: 'deload', icon: 'battery', title: 'Descargas (deload)', ev: 'Limitada',
    text: 'Los expertos suelen programar una semana más ligera cada 4 a 8 semanas, o cuando el rendimiento cae, reduciendo sobre todo el volumen o la cercanía al fallo. La evidencia directa es escasa: un ensayo encontró que una semana sin entrenar no mejoró la hipertrofia y redujo algo la fuerza. Úsala cuando la fatiga se acumule, no por calendario rígido.',
    refs: ['bell2023deload', 'coleman2024'] },
  { id: 'warmup', icon: 'sun', title: 'Calentamiento', ev: 'Moderada',
    text: 'Calentar mejora el rendimiento. Lo más útil antes de pesas son las series de aproximación: 2 a 4 series ligeras y progresivas del primer ejercicio. Los estiramientos estáticos breves (menos de 60 s por músculo) apenas afectan al rendimiento, pero los largos pueden reducirlo de forma transitoria.',
    refs: ['fradkin2010', 'behm2016'] },
  { id: 'protein', icon: 'egg', title: 'Proteína', ev: 'Alta',
    text: 'Una ingesta de unos 1,6 g de proteína por kg de peso corporal al día maximizó las ganancias de masa muscular en el metaanálisis. El límite superior del intervalo de confianza llegó a 2,2 g/kg. Repártela en 3 a 5 comidas con 0,25–0,4 g/kg cada una.',
    refs: ['morton2018', 'jager2017'] },
  { id: 'creatine', icon: 'flask', title: 'Creatina monohidrato', ev: 'Alta',
    text: 'Es el suplemento con más evidencia para mejorar fuerza y masa muscular con el entrenamiento. Dosis habitual: 3–5 g al día, sin necesidad de fase de carga. Es segura en personas sanas según la ISSN. Si tienes alguna enfermedad renal, consulta a tu médico.',
    refs: ['kreider2017'] },
];
