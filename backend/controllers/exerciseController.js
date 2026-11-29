const exerciseService = require('../services/exerciseService');
/**
 * GET /api/exercises
 * Lista ejercicios con filtros opcionales (grupoMuscular, dificultad).
 * Si la base de datos está vacía, realiza un auto-seed con ejercicios iniciales.
 */
const getAll = async (req, res, next) => {
    try {
        const { grupoMuscular, dificultad, q } = req.query;
        if ([grupoMuscular, dificultad, q].some((value) => value !== undefined && typeof value !== 'string')) {
            return res.status(400).json({ error: 'Los filtros deben ser valores de texto individuales.' });
        }
        if (q && q.length > 100) {
            return res.status(400).json({ error: 'La búsqueda no puede superar los 100 caracteres.' });
        }
        const exercises = await exerciseService.getAll({ grupoMuscular, dificultad, q });
        res.json({
            count: exercises.length,
            exercises,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/exercises/:id
 */
const getById = async (req, res, next) => {
    try {
        const exercise = await exerciseService.getById(req.params.id);
        res.json({ exercise });
    } catch (error) {
        next(error);
    }
};

/**
 * POST /api/exercises
 */
const create = async (req, res, next) => {
    try {
        const {
            nombre, grupoMuscular, dificultad, equipamiento, descripcion,
            instruccionesPasoAPaso, erroresComunes, videoUrl, imageUrl, instructions, tips,
        } = req.body;
        if (!nombre || !grupoMuscular || !descripcion || !Array.isArray(instruccionesPasoAPaso)) {
            return res.status(400).json({
                error: 'Nombre, grupo muscular, descripción e instrucciones son obligatorios.',
            });
        }
        const exercise = await exerciseService.create({
            nombre,
            grupoMuscular,
            dificultad,
            equipamiento,
            descripcion,
            instruccionesPasoAPaso,
            instructions: instructions || instruccionesPasoAPaso,
            erroresComunes,
            tips: tips || erroresComunes || [],
            videoUrl,
            imageUrl,
            imagenUrl: imageUrl,
        });
        res.status(201).json({
            message: 'Ejercicio creado con éxito.',
            exercise,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * PUT /api/exercises/:id
 */
const update = async (req, res, next) => {
    try {
        const exercise = await exerciseService.update(req.params.id, req.body);
        res.json({
            message: 'Ejercicio actualizado con éxito.',
            exercise,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * DELETE /api/exercises/:id
 */
const remove = async (req, res, next) => {
    try {
        await exerciseService.remove(req.params.id);
        res.json({ message: 'Ejercicio eliminado con éxito.' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove,
};

