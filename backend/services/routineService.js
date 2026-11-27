const Routine = require('../models/Routine');

/**
 * Obtener todas las rutinas del usuario autenticado.
 */
const getByUser = async (userId) => {
    return Routine.find({ usuario: userId })
        .populate('ejercicios.ejercicio', 'nombre grupoMuscular dificultad')
        .sort({ createdAt: -1 });
};

/**
 * Obtener una rutina por ID (solo si pertenece al usuario).
 */
const getById = async (id, userId) => {
    const found = await Routine.findOne({ _id: id, usuario: userId }).populate(
        'ejercicios.ejercicio',
        'nombre grupoMuscular dificultad descripcion'
    );
    if (!found) {
        const error = new Error('Rutina no encontrada.');
        error.statusCode = 404;
        throw error;
    }
    return found;
};

/**
 * Crear una nueva rutina vinculada al usuario.
 */
const create = async (data, userId) => {
    return Routine.create({ ...data, usuario: userId });
};

/**
 * Actualizar una rutina (solo si pertenece al usuario).
 */
const update = async (id, data, userId) => {
    const updateData = {};
    for (const field of ['nombre', 'descripcion', 'ejercicios', 'dias']) {
        if (Object.prototype.hasOwnProperty.call(data, field)) updateData[field] = data[field];
    }
    const routine = await Routine.findOneAndUpdate(
        { _id: id, usuario: userId },
        updateData,
        { new: true, runValidators: true }
    ).populate('ejercicios.ejercicio', 'nombre grupoMuscular dificultad');
    if (!routine) {
        const error = new Error('Rutina no encontrada.');
        error.statusCode = 404;
        throw error;
    }
    return routine;
};

/**
 * Eliminar una rutina (solo si pertenece al usuario).
 */
const remove = async (id, userId) => {
    const routine = await Routine.findOneAndDelete({ _id: id, usuario: userId });
    if (!routine) {
        const error = new Error('Rutina no encontrada.');
        error.statusCode = 404;
        throw error;
    }
    return routine;
};

module.exports = { getByUser, getById, create, update, remove };
