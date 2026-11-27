require('dotenv').config();
const mongoose = require('mongoose');
const Exercise = require('./models/Exercise');
const INITIAL_EXERCISES = require('./services/exerciseSeed');

const seedExercises = async () => {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI no está configurado.');
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
    const count = await Exercise.countDocuments();
    if (count === 0) {
        await Exercise.insertMany(INITIAL_EXERCISES);
        console.log(`Catálogo inicial creado con ${INITIAL_EXERCISES.length} ejercicios.`);
    } else {
        console.log(`El catálogo ya contiene ${count} ejercicios; no se modificó.`);
    }
};

seedExercises()
    .catch((error) => {
        console.error('Error al cargar ejercicios:', error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
