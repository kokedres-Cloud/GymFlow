const { getModel } = require('../config/gemini');

const SYSTEM_PROMPT = `Eres GymBro, el asistente virtual de entrenamiento de GymFlow. Responde en español, con tono motivador, respetuoso y práctico. Ofrece orientación general sobre técnica, programación de ejercicio y hábitos saludables; adapta las sugerencias al nivel indicado y prioriza progresión gradual, calentamiento y ejecución controlada. No diagnostiques, no prescribas tratamientos, dietas clínicas ni dosis de suplementos, y no reemplaces a un profesional de salud. Ante dolor, lesión, embarazo, enfermedad o síntomas, recomienda detenerse y consultar a un médico, kinesiólogo o entrenador certificado.`;

const getFallbackResponse = (pregunta) => {
    const p = pregunta.toLowerCase();

    if (/\b(dolor|lesion|lesión|mareo|desmayo|embarazo|enfermedad)\b/.test(p)) {
        return 'Por seguridad, detén el ejercicio si tienes dolor o síntomas y consulta a un médico o kinesiólogo. No puedo evaluar lesiones ni diagnosticar por chat. Cuando tengas autorización profesional, un entrenador certificado puede ayudarte a adaptar el movimiento.';
    }
    if (p.includes('pecho') || p.includes('press') || p.includes('pectoral')) {
        return 'Para trabajar pecho, prueba un empuje horizontal con una carga que puedas controlar: apoya los pies, estabiliza los hombros y baja lentamente dentro de un rango cómodo. Empieza con pocas series y aumenta gradualmente si mantienes buena técnica. Si aparece dolor, detente.';
    }
    if (p.includes('pierna') || p.includes('sentadilla') || p.includes('cuadriceps') || p.includes('gluteo')) {
        return 'Para sentadillas, usa una postura estable y una profundidad que puedas controlar sin dolor; mantén las rodillas siguiendo la dirección de los pies y el tronco firme. Practica primero sin carga y aumenta el esfuerzo de forma gradual.';
    }
    if (p.includes('espalda') || p.includes('dominada') || p.includes('remo')) {
        return 'En remos y jalones, mantén el torso estable y mueve los codos de forma controlada, sin balancearte. Elige una resistencia que permita completar todo el recorrido con buena postura; sube la carga solo cuando controles el movimiento.';
    }
    if (p.includes('brazo') || p.includes('biceps') || p.includes('triceps')) {
        return 'Para brazos, alterna flexiones y extensiones de codo con un volumen que puedas recuperar. Evita balancear el cuerpo y controla también la bajada; no hace falta entrenar hasta el fallo en cada serie.';
    }
    if (p.includes('dieta') || p.includes('comer') || p.includes('proteina') || p.includes('caloria') || p.includes('nutricion')) {
        return 'Como orientación general, prioriza comidas variadas, hidratación según tu actividad y descanso suficiente. Las necesidades de alimentación cambian entre personas; para un plan individual o una condición de salud, consulta a un nutricionista o profesional sanitario.';
    }
    if (p.includes('creatina') || p.includes('suplemento')) {
        return 'Los suplementos no son necesarios para todas las personas y pueden tener contraindicaciones o interacciones. Revisa la seguridad y calidad del producto con un profesional de salud, especialmente si tienes una condición médica o tomas medicamentos.';
    }
    if (p.includes('rutina') || p.includes('dia') || p.includes('empezar') || p.includes('principiante')) {
        return 'Si estás empezando, organiza sesiones de cuerpo completo en días no consecutivos y elige pocos movimientos sencillos. Aprende la técnica con cargas ligeras, deja tiempo para recuperarte y aumenta gradualmente según cómo te sientas.';
    }

    return `Buena pregunta: "${pregunta}". Como pauta general, prioriza una técnica controlada, progresión gradual y recuperación suficiente. Si compartes tu experiencia y objetivo de entrenamiento, puedo darte una orientación general más concreta.`;
};

/**
 * Envía una pregunta a Gemini y retorna la respuesta de texto.
 * Si la API falla, utiliza el motor fallback de GymBro para garantizar 100% de disponibilidad.
 * @param {string} pregunta - La consulta del usuario.
 * @returns {Promise<string>} La respuesta generada por la IA o fallback.
 */
const ask = async (pregunta) => {
    try {
        const model = getModel();
        const prompt = `${SYSTEM_PROMPT}\n\nConsulta del usuario: ${pregunta}`;
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.warn('GymBro usó respuestas de contingencia:', error.message);

        return getFallbackResponse(pregunta);
    }
};

module.exports = { ask };
