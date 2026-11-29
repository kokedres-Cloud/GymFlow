const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const seedExercises = require('./services/seedExercises');
const gymbroRoutes = require('./routes/gymbroRoutes');
const authRoutes = require('./routes/authRoutes');
const exerciseRoutes = require('./routes/exerciseRoutes');
const routineRoutes = require('./routes/routineRoutes');
const progressRoutes = require('./routes/progressRoutes');
const errorHandler = require('./middlewares/errorHandler');
const sanitizeRequest = require('./middlewares/sanitize');

const app = express();
const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

const allowedOrigins = new Set(
    [process.env.FRONTEND_URL, ...(process.env.NODE_ENV !== 'production' ? ['http://localhost:5173'] : [])]
        .filter(Boolean)
        .map((origin) => origin.replace(/\/$/, ''))
);

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin.replace(/\/$/, ''))) return callback(null, true);
        const error = new Error('Origen no permitido por la política CORS.');
        error.statusCode = 403;
        return callback(error);
    },
}));
app.use(express.json({ limit: '100kb' }));
app.use(sanitizeRequest);

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 15,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Demasiados intentos. Espera 15 minutos e inténtalo nuevamente.' },
});
app.get('/api/health', (req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;
    res.status(databaseConnected ? 200 : 503).json({
        status: databaseConnected ? 'ok' : 'degraded',
        server: 'online',
        database: databaseConnected ? 'connected' : 'disconnected',
        uptime: process.uptime(),
    });
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/gymbro', gymbroRoutes);
app.use('/api/exercises', exerciseRoutes);
app.use('/api/routines', routineRoutes);
app.use('/api/progress', progressRoutes);
app.use((req, res) => res.status(404).json({ error: 'Recurso no encontrado.' }));

app.use(errorHandler);

const startServer = async () => {
    try {
        await connectDB();
        await seedExercises();
    } catch (error) {
        console.error('MongoDB no disponible al iniciar:', error.message);
    }
    return app.listen(PORT, () => console.log(`GymFlow API escuchando en el puerto ${PORT}.`));
};

if (require.main === module) startServer();

module.exports = { app, startServer };
