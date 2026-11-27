const ProgressLog = require('../models/ProgressLog');
const Routine = require('../models/Routine');
const Exercise = require('../models/Exercise');

const getAll = async (req, res, next) => {
    try {
        const logs = await ProgressLog.find({ usuario: req.user._id })
            .populate('rutina', 'nombre')
            .populate('ejercicio', 'nombre')
            .sort({ fecha: -1 });
        res.json({ count: logs.length, logs });
    } catch (error) {
        next(error);
    }
};

const create = async (req, res, next) => {
    try {
        const { fecha, rutina, ejercicio, ejercicioNombre, pesoMaximoKg, repeticiones, rpe, notas } = req.body;
        if (!rutina && !ejercicio && !ejercicioNombre) {
            return res.status(400).json({ error: 'Indica la rutina o el ejercicio realizado.' });
        }
        if (rutina) {
            const ownedRoutine = await Routine.exists({ _id: rutina, usuario: req.user._id });
            if (!ownedRoutine) return res.status(404).json({ error: 'Rutina no encontrada.' });
        }
        if (ejercicio && !(await Exercise.exists({ _id: ejercicio }))) {
            return res.status(404).json({ error: 'Ejercicio no encontrado.' });
        }
        const log = await ProgressLog.create({
            usuario: req.user._id,
            fecha,
            rutina: rutina || null,
            ejercicio: ejercicio || null,
            ejercicioNombre: ejercicioNombre || '',
            pesoMaximoKg,
            repeticiones,
            rpe,
            notas,
        });
        res.status(201).json({ message: 'Progreso registrado.', log });
    } catch (error) {
        next(error);
    }
};

const remove = async (req, res, next) => {
    try {
        const log = await ProgressLog.findOneAndDelete({ _id: req.params.id, usuario: req.user._id });
        if (!log) return res.status(404).json({ error: 'Registro de progreso no encontrado.' });
        res.json({ message: 'Registro de progreso eliminado.' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, create, remove };
