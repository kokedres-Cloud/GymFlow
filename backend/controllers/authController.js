const authService = require('../services/authService');

/**
 * POST /api/auth/register
 * Registra un nuevo usuario en GymFlow.
 */
const register = async (req, res, next) => {
    try {
        const { nombre, email, password, rol, aceptaPrivacidad } = req.body;

        if (typeof nombre !== 'string' || typeof email !== 'string' || typeof password !== 'string' || !nombre.trim() || !email.trim() || !password) {
            return res.status(400).json({
                error: 'Todos los campos (nombre, email, contraseña) son obligatorios.',
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                error: 'La contraseña debe tener al menos 8 caracteres.',
            });
        }

        if (!['gymUser', 'entrenador', 'gymEspacio'].includes(rol || 'gymUser')) {
            return res.status(400).json({ error: 'El perfil seleccionado no es válido.' });
        }
        if (aceptaPrivacidad !== true) {
            return res.status(400).json({ error: 'Debes aceptar la política de privacidad y uso responsable.' });
        }

        const data = await authService.register({
            nombre: nombre.trim(),
            email: email.trim(),
            password,
            rolSolicitado: rol || 'gymUser',
            privacidadAceptadaEn: new Date(),
        });
        res.status(201).json({
            message: '¡Usuario registrado exitosamente en GymFlow!',
            ...data,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * POST /api/auth/login
 * Inicia sesión y retorna token JWT.
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
            return res.status(400).json({
                error: 'Email y contraseña son obligatorios.',
            });
        }

        const data = await authService.login({ email, password });
        res.json({
            message: 'Inicio de sesión exitoso.',
            ...data,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/auth/me
 * Retorna el perfil del usuario autenticado actual.
 */
const getMe = async (req, res, next) => {
    try {
        res.json({
            user: {
                id: req.user._id,
                nombre: req.user.nombre,
                email: req.user.email,
                rol: req.user.rol,
                rolSolicitado: req.user.rolSolicitado,
            },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    getMe,
};

