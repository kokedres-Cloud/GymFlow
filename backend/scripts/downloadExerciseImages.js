const fs = require('node:fs/promises');
const path = require('node:path');
const exercises = require('../services/exerciseSeed');

const CATALOG_URL = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';
const EXERCISE_IMAGE_BASE_URL = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';
const OUTPUT_DIRECTORY = path.resolve(__dirname, '../../frontend/public/exercises');

const DATASET_NAMES = new Map([
    ['Press de banca', 'Barbell Bench Press - Medium Grip'],
    ['Flexiones', 'Pushups'],
    ['Press inclinado con mancuernas', 'Incline Dumbbell Press'],
    ['Aperturas con mancuernas', 'Dumbbell Flyes'],
    ['Contractora de pecho (Pec Deck)', 'Butterfly'],
    ['Cruce de poleas altas', 'Cable Crossover'],
    ['Dominadas (Pull-ups)', 'Pullups'],
    ['Remo sentado en máquina/polea baja', 'Seated Cable Rows'],
    ['Remo con mancuerna', 'One-Arm Dumbbell Row'],
    ['Elevaciones frontales con mancuernas', 'Front Dumbbell Raise'],
    ['Press Arnold', 'Arnold Dumbbell Press'],
    ['Curl martillo', 'Hammer Curls'],
    ['Fondos en paralelas', 'Dips - Triceps Version'],
    ['Zancadas (lunges) con mancuernas', 'Dumbbell Lunges'],
    ['Prensa de piernas 45° (máquina)', 'Leg Press'],
    ['Extensión de cuádriceps en máquina', 'Leg Extensions'],
    ['Curl femoral tumbado en máquina', 'Lying Leg Curls'],
    ['Sentadilla goblet', 'Goblet Squat'],
    ['Hip Thrust con barra', 'Barbell Hip Thrust'],
    ['Puente de glúteo', 'Barbell Glute Bridge'],
    ['Patada de glúteo en polea', 'Glute Kickback'],
    ['Crunch en polea alta', 'Cable Crunch'],
    ['Elevación de piernas colgado', 'Hanging Leg Raise'],
    ['Salto de cuerda (Comba)', 'Rope Jumping'],
    ['Sentadilla trasera', 'Barbell Full Squat'],
    ['Peso muerto rumano', 'Romanian Deadlift'],
    ['Jalón al pecho', 'Wide-Grip Lat Pulldown'],
    ['Press militar', 'Standing Military Press'],
    ['Curl de bíceps', 'Dumbbell Bicep Curl'],
    ['Extensión de tríceps en polea', 'Triceps Pushdown - Rope Attachment'],
    ['Plancha frontal', 'Plank'],
    ['Elevación lateral', 'Side Lateral Raise'],
]);

const SVG_ILLUSTRATIONS = new Map([
    ['Burpees', {
        target: 'CUERPO COMPLETO',
        artwork: `
          <g stroke="#cbd5e1" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none">
            <circle cx="185" cy="210" r="18" fill="#cbd5e1" stroke="none"/>
            <path d="M185 230l-14 54m-2-26l-39 15m39-15l31 23m-30 3l-30 35m30-35l25 38"/>
            <path d="M290 313h94" stroke="#10b981" stroke-width="6"/>
            <circle cx="338" cy="205" r="18" fill="#cbd5e1" stroke="none"/>
            <path d="M338 226l-25 46m-2-24l-42 12m42-12l39 14m-39 10l-31 31m31-31l43 28"/>
            <path d="M452 184l-18 65m-5-31l-35 5m35-5l30 19m-38 12l-33 42m33-42l44 34" stroke="#00b4d8"/>
            <circle cx="452" cy="164" r="18" fill="#00b4d8" stroke="none"/>
          </g>
          <text x="128" y="365" fill="#94a3b8" font-size="13" font-weight="700">1 · BAJA</text>
          <text x="289" y="365" fill="#94a3b8" font-size="13" font-weight="700">2 · PLANCHA</text>
          <text x="423" y="365" fill="#94a3b8" font-size="13" font-weight="700">3 · SALTA</text>`,
    }],
    ['Thrusters con mancuernas', {
        target: 'PIERNAS · HOMBROS',
        artwork: `
          <g stroke-linecap="round" stroke-linejoin="round">
            <circle cx="325" cy="145" r="23" fill="#cbd5e1"/>
            <path d="M325 174l-5 76m-2-51l-67 5-24-36m93 31l70-9 24-37" fill="none" stroke="#cbd5e1" stroke-width="12"/>
            <path d="M320 248l-45 54-49 14m94-68l40 56 50 12" fill="none" stroke="#10b981" stroke-width="15"/>
            <path d="M250 204l-17-25m177-12l16-25" stroke="#00b4d8" stroke-width="8"/>
            <rect x="216" y="166" width="38" height="12" rx="4" fill="#00b4d8"/>
            <rect x="424" y="154" width="38" height="12" rx="4" fill="#00b4d8"/>
            <path d="M274 315h174" stroke="#64748b" stroke-width="5"/>
            <path d="M210 155v-37m252 0v37" stroke="#10b981" stroke-width="4" stroke-dasharray="7 8"/>
          </g>
          <text x="222" y="349" fill="#94a3b8" font-size="13" font-weight="700">SENTADILLA + EMPUJE VERTICAL</text>`,
    }],
    ['Caminadora inclinada (Cinta de correr / Treadmill)', {
        target: 'CARDIO · PIERNAS',
        artwork: `
          <g stroke-linecap="round" stroke-linejoin="round" fill="none">
            <path d="M130 326l276-54 44 31-278 57z" fill="#1e293b" stroke="#00b4d8" stroke-width="7"/>
            <path d="M164 322l250-49m-225 68l251-49" stroke="#64748b" stroke-width="4" stroke-dasharray="10 13"/>
            <path d="M190 312l-20 67m242-112l28 66m-11-183l42 3v74m-42-77l-62 103m-2-165v75" stroke="#cbd5e1" stroke-width="9"/>
            <rect x="374" y="96" width="70" height="36" rx="8" fill="#10b981" stroke="none"/>
            <circle cx="294" cy="164" r="18" fill="#cbd5e1" stroke="none"/>
            <path d="M286 185l-26 57 33 31m-17-68l53 17 20-29m-56 80l-39 46m39-46l44 39" stroke="#10b981" stroke-width="11"/>
            <path d="M116 387h368" stroke="#334155" stroke-width="3"/>
          </g>
          <text x="160" y="423" fill="#94a3b8" font-size="13" font-weight="700">SUPERFICIE INCLINADA · PASO CONTROLADO</text>`,
    }],
    ['Escaladora eléctrica (StairMaster)', {
        target: 'CARDIO · PIERNAS',
        artwork: `
          <g stroke-linecap="round" stroke-linejoin="round">
            <path d="M150 345h75v-45h70v-45h70v-45h70v-45h65" fill="none" stroke="#00b4d8" stroke-width="11"/>
            <path d="M160 358h75m-5-58h75m-5-58h75m-5-58h75" stroke="#64748b" stroke-width="5"/>
            <path d="M224 339v-139l35-39m-35 39l-29-34m29 34l41 2m25 39l-22 49m22-49l40 7m-40 42l-12 60m12-60l48 48" fill="none" stroke="#10b981" stroke-width="12"/>
            <circle cx="224" cy="140" r="19" fill="#cbd5e1"/>
            <path d="M390 152v-71h83v22h-55" fill="none" stroke="#cbd5e1" stroke-width="8"/>
            <rect x="405" y="68" width="63" height="27" rx="5" fill="#10b981"/>
          </g>
          <text x="155" y="405" fill="#94a3b8" font-size="13" font-weight="700">ESCALONES MÓVILES · SUBIDA RÍTMICA</text>`,
    }],
    ['Bicicleta estática / Spinning', {
        target: 'CARDIO · PIERNAS',
        artwork: `
          <g stroke-linecap="round" stroke-linejoin="round" fill="none">
            <circle cx="205" cy="300" r="68" stroke="#00b4d8" stroke-width="8"/>
            <circle cx="430" cy="300" r="68" stroke="#00b4d8" stroke-width="8"/>
            <circle cx="205" cy="300" r="10" fill="#10b981" stroke="none"/>
            <circle cx="430" cy="300" r="10" fill="#10b981" stroke="none"/>
            <path d="M205 300l89-92 136 92H205l70-105h71m-55 13l-21-26h-42m118 18l26-29h46m-225 129h-49m244 0h45" stroke="#cbd5e1" stroke-width="9"/>
            <path d="M333 245l31 51-65 6m14-8l-24 47m-62-41l-39 31" stroke="#10b981" stroke-width="8"/>
            <circle cx="304" cy="142" r="18" fill="#cbd5e1" stroke="none"/>
            <path d="M304 164l-10 48m-1-26l-42 21m42-21l43 8m-43 18l-37 31m37-31l45 21" stroke="#10b981" stroke-width="10"/>
            <path d="M259 113h-55m193 0h48" stroke="#00b4d8" stroke-width="8"/>
          </g>
          <text x="180" y="405" fill="#94a3b8" font-size="13" font-weight="700">CADENCIA CONSTANTE · RESISTENCIA AJUSTABLE</text>`,
    }],
    ['Remo ergómetro (Concept2)', {
        target: 'CARDIO · ESPALDA · PIERNAS',
        artwork: `
          <g stroke-linecap="round" stroke-linejoin="round" fill="none">
            <circle cx="175" cy="290" r="74" stroke="#00b4d8" stroke-width="9"/>
            <circle cx="175" cy="290" r="17" stroke="#64748b" stroke-width="5"/>
            <path d="M176 290l82-37m-71 48l72-36m-65 52l65-32" stroke="#64748b" stroke-width="4"/>
            <path d="M235 351h315m-296 0l-24 25m276-25l21 25" stroke="#cbd5e1" stroke-width="7"/>
            <rect x="336" y="284" width="61" height="26" rx="8" fill="#10b981" stroke="none"/>
            <path d="M363 283l44-78m-42 78l-79-36m79 36l-29-61m29 61l80-40m-80 40l76 35" stroke="#cbd5e1" stroke-width="11"/>
            <circle cx="406" cy="182" r="19" fill="#cbd5e1" stroke="none"/>
            <path d="M482 242l-76-60-45 13m-98 9l-51-25" stroke="#10b981" stroke-width="7"/>
            <path d="M483 242l-27-9m-256 12l-37-15" stroke="#00b4d8" stroke-width="5"/>
          </g>
          <text x="260" y="405" fill="#94a3b8" font-size="13" font-weight="700">PIERNAS → TRONCO → BRAZOS</text>`,
    }],
]);

function slugify(value) {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function createIllustrationSvg(nombre, illustration) {
    const title = `${nombre} - ${illustration.target}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450" role="img" aria-labelledby="title description">
  <title id="title">${title}</title>
  <desc id="description">Ilustración vectorial de ${nombre}; grupo trabajado: ${illustration.target}.</desc>
  <defs>
    <linearGradient id="panel" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#17243a"/><stop offset="1" stop-color="#0f172a"/></linearGradient>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#334155" stroke-opacity=".28" stroke-width="1"/></pattern>
    <linearGradient id="accent" x1="0" x2="1"><stop stop-color="#10b981"/><stop offset="1" stop-color="#00b4d8"/></linearGradient>
  </defs>
  <rect width="800" height="450" rx="24" fill="#0f172a"/>
  <rect x="18" y="18" width="764" height="414" rx="20" fill="url(#panel)" stroke="#26364c" stroke-width="2"/>
  <rect x="32" y="32" width="736" height="386" rx="14" fill="url(#grid)"/>
  <path d="M56 96h92" stroke="url(#accent)" stroke-width="5" stroke-linecap="round"/>
  <text x="56" y="68" fill="#6ee7b7" font-family="Arial,sans-serif" font-size="13" font-weight="700" letter-spacing="2">GYMFLOW · GUÍA VISUAL</text>
  <text x="56" y="125" fill="#f8fafc" font-family="Arial,sans-serif" font-size="25" font-weight="800">${nombre}</text>
  <g>${illustration.artwork}</g>
  <rect x="565" y="174" width="165" height="127" rx="18" fill="#0b1422" stroke="#334155" stroke-width="2"/>
  <circle cx="598" cy="210" r="9" fill="#10b981"/>
  <text x="617" y="215" fill="#6ee7b7" font-family="Arial,sans-serif" font-size="11" font-weight="700">GRUPO TRABAJADO</text>
  <text x="586" y="249" fill="#f8fafc" font-family="Arial,sans-serif" font-size="14" font-weight="800">${illustration.target}</text>
  <path d="M586 270h120" stroke="#334155" stroke-width="2"/>
  <text x="586" y="289" fill="#94a3b8" font-family="Arial,sans-serif" font-size="11">Movimiento específico</text>
  <text x="56" y="397" fill="#64748b" font-family="Arial,sans-serif" font-size="11" font-weight="700" letter-spacing="1">TÉCNICA CONTROLADA · PROGRESIÓN GRADUAL</text>
</svg>`;
}

async function fetchOk(url, description) {
    const response = await fetch(url);
    if (response.status !== 200) {
        throw new Error(`${description} falló: HTTP ${response.status} (${url})`);
    }
    return response;
}

async function downloadExerciseImages() {
    const response = await fetchOk(CATALOG_URL, 'Descarga del catálogo de ejercicios');
    const catalog = await response.json();
    if (!Array.isArray(catalog)) throw new Error('El catálogo descargado no contiene una lista de ejercicios.');

    await fs.mkdir(OUTPUT_DIRECTORY, { recursive: true });
    const catalogByName = new Map(catalog.map((item) => [item.name, item]));
    const outputPaths = new Set();
    let downloaded = 0;
    let illustrated = 0;

    for (const exercise of exercises) {
        const slug = slugify(exercise.nombre);
        const datasetName = DATASET_NAMES.get(exercise.nombre);
        const illustration = SVG_ILLUSTRATIONS.get(exercise.nombre);

        if (Boolean(datasetName) === Boolean(illustration)) {
            throw new Error(`El ejercicio "${exercise.nombre}" debe tener exactamente una fuente de imagen configurada.`);
        }

        if (datasetName) {
            const datasetExercise = catalogByName.get(datasetName);
            if (!datasetExercise) throw new Error(`No se encontró "${datasetName}" para "${exercise.nombre}" en el catálogo.`);
            const imagePath = `${datasetExercise.id}/0.jpg`;
            if (!datasetExercise.images?.includes(imagePath)) {
                throw new Error(`El catálogo no ofrece la imagen 0.jpg para "${datasetName}".`);
            }

            const imageUrl = `${EXERCISE_IMAGE_BASE_URL}/${encodeURIComponent(datasetExercise.id)}/0.jpg`;
            const imageResponse = await fetchOk(imageUrl, `Descarga de la imagen para "${exercise.nombre}"`);
            const image = Buffer.from(await imageResponse.arrayBuffer());
            if (image.length <= 1024 || image[0] !== 0xff || image[1] !== 0xd8) {
                throw new Error(`La imagen descargada para "${exercise.nombre}" no parece ser un JPEG válido de más de 1 KB.`);
            }

            const outputPath = path.join(OUTPUT_DIRECTORY, `${slug}.jpg`);
            if (outputPaths.has(outputPath)) throw new Error(`Nombre de archivo duplicado: ${outputPath}`);
            await fs.writeFile(outputPath, image);
            outputPaths.add(outputPath);
            downloaded += 1;
            console.log(`JPEG ${datasetName} -> ${path.basename(outputPath)} (${image.length} bytes)`);
        } else {
            const outputPath = path.join(OUTPUT_DIRECTORY, `${slug}.svg`);
            if (outputPaths.has(outputPath)) throw new Error(`Nombre de archivo duplicado: ${outputPath}`);
            const svg = createIllustrationSvg(exercise.nombre, illustration);
            const image = Buffer.from(svg, 'utf8');
            if (image.length <= 1024) throw new Error(`La ilustración SVG para "${exercise.nombre}" debe superar 1 KB.`);
            await fs.writeFile(outputPath, image);
            outputPaths.add(outputPath);
            illustrated += 1;
            console.log(`SVG ${path.basename(outputPath)} (${image.length} bytes)`);
        }
    }

    if (outputPaths.size !== exercises.length) {
        throw new Error(`Se generaron ${outputPaths.size} archivos para ${exercises.length} ejercicios.`);
    }
    console.log(`Catálogo visual listo: ${downloaded} fotografías JPEG y ${illustrated} ilustraciones SVG.`);
}

downloadExerciseImages().catch((error) => {
    console.error(`No se pudieron preparar las imágenes de ejercicios: ${error.message}`);
    process.exitCode = 1;
});
