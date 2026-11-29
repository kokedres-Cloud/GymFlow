const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: [true, 'El nombre del ejercicio es obligatorio'],
            trim: true,
            maxlength: [100, 'El nombre no puede tener más de 100 caracteres'],
        },
        grupoMuscular: {
            type: String,
            required: [true, 'El grupo muscular es obligatorio'],
            enum: [
                'pecho',
                'espalda',
                'hombros',
                'biceps',
                'triceps',
                'piernas',
                'gluteos',
                'abdominales',
                'cardio',
                'cuerpo completo',
            ],
        },
        descripcion: {
            type: String,
            required: true,
            trim: true,
            maxlength: [500, 'La descripción no puede tener más de 500 caracteres'],
        },
        equipamiento: { type: String, trim: true, maxlength: 150, default: 'Peso corporal' },
        instruccionesPasoAPaso: {
            type: [{ type: String, trim: true, maxlength: 300 }],
            required: true,
            validate: [(steps) => steps.length > 0, 'Agrega al menos un paso de ejecución'],
        },
        instructions: {
            type: [{ type: String, trim: true, maxlength: 300 }],
            default: [],
        },
        erroresComunes: {
            type: [{ type: String, trim: true, maxlength: 300 }],
            default: [],
        },
        tips: {
            type: [{ type: String, trim: true, maxlength: 300 }],
            default: [],
        },
        videoUrl: {
            type: String,
            required: true,
            trim: true,
            validate: {
                validator(value) {
                    try {
                        return new URL(value).protocol === 'https:';
                    } catch {
                        return false;
                    }
                },
                message: 'El video debe usar una URL HTTPS válida.',
            },
        },
        dificultad: {
            type: String,
            enum: ['principiante', 'intermedio', 'avanzado'],
            default: 'intermedio',
        },
        imagenUrl: {
            type: String,
            default: '',
        },
        imageUrl: {
            type: String,
            trim: true,
            default: '',
            validate: {
                validator(value) {
                    if (!value) return true;
                    if (value.startsWith('/exercises/')) return true;
                    try {
                        return new URL(value).protocol === 'https:';
                    } catch {
                        return false;
                    }
                },
                message: 'La imagen debe usar una ruta /exercises/ o una URL HTTPS válida.',
            },
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Exercise', exerciseSchema);

