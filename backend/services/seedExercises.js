const Exercise = require('../models/Exercise');
const INITIAL_EXERCISES = require('./exerciseSeed');

const seedExercises = async () => {
    const operations = INITIAL_EXERCISES.map((exercise) => {
        const { nombre, imageUrl, imagenUrl, ...insertFields } = exercise;
        return {
            updateOne: {
                filter: { nombre },
                update: {
                    $set: { imageUrl, imagenUrl },
                    $setOnInsert: insertFields,
                },
                upsert: true,
            },
        };
    });

    const result = await Exercise.bulkWrite(operations, { ordered: false });

    for (const exercise of INITIAL_EXERCISES) {
        const existing = await Exercise.findOne({ nombre: exercise.nombre });
        if (!existing) continue;
        if (!existing.equipamiento) existing.equipamiento = exercise.equipamiento;
        if (!existing.instruccionesPasoAPaso?.length) {
            existing.instruccionesPasoAPaso = exercise.instruccionesPasoAPaso;
        }
        if (!existing.instructions?.length) existing.instructions = exercise.instructions;
        if (!existing.erroresComunes?.length) existing.erroresComunes = exercise.erroresComunes;
        if (!existing.tips?.length) existing.tips = exercise.tips;
        if (!existing.videoUrl) existing.videoUrl = exercise.videoUrl;
        if (existing.isModified()) await existing.save();
    }

    console.log(`Catálogo sincronizado: ${INITIAL_EXERCISES.length} ejercicios; ${result.upsertedCount} nuevos.`);
    return result;
};

module.exports = seedExercises;
