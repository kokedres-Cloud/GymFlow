const mongoose = require('mongoose');

// Desactivar buffer para que las operaciones no se queden colgadas si MongoDB Atlas está desconectado o bloqueado por IP
mongoose.set('bufferCommands', false);

const connectDB = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI no está configurado.');
        }
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 4000, // Timeout de 4s para verificar conectividad
        });
        console.log(`✅ MongoDB conectado exitosamente: ${conn.connection.host}`);
        return conn;
    } catch (error) {
        console.error(`Error conectando a MongoDB: ${error.message}`);
        throw error;
    }
};

module.exports = connectDB;
