const mongoose = require('mongoose');

const progressLogSchema = new mongoose.Schema(
    {
        usuario: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        fecha: { type: Date, default: Date.now, required: true },
        rutina: { type: mongoose.Schema.Types.ObjectId, ref: 'Routine', default: null },
        ejercicio: { type: mongoose.Schema.Types.ObjectId, ref: 'Exercise', default: null },
        ejercicioNombre: { type: String, trim: true, maxlength: 100, default: '' },
        pesoMaximoKg: { type: Number, min: 0, max: 1000, default: null },
        repeticiones: { type: Number, min: 0, max: 1000, default: null },
        rpe: { type: Number, min: 1, max: 10, default: null },
        notas: { type: String, trim: true, maxlength: 1000, default: '' },
    },
    { timestamps: true }
);

module.exports = mongoose.model('ProgressLog', progressLogSchema);
