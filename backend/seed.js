require('dotenv').config();
const mongoose = require('mongoose');
const syncExercises = require('./services/seedExercises');

const seedExercises = async () => {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI no está configurado.');
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
    await syncExercises();
};

seedExercises()
    .catch((error) => {
        console.error('Error al cargar ejercicios:', error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
