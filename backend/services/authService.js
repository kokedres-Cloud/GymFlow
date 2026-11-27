const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Genera un JWT firmado con el id del usuario.
 */
const generateToken = (userId) => {
    if (!process.env.JWT_SECRET) {
        const error = new Error('El servidor no tiene configurado JWT_SECRET.');
        error.statusCode = 503;
        throw error;
    }
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });
};

/**
 * Registra un nuevo usuario.
 * @returns {{ user, token }}
 */
const register = async ({ nombre, email, password, rolSolicitado, privacidadAceptadaEn }) => {
    if (!process.env.JWT_SECRET) {
        const error = new Error('El servidor no tiene configurado JWT_SECRET.');
        error.statusCode = 503;
        throw error;
    }
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
        const error = new Error('Ya existe una cuenta con ese email.');
        error.statusCode = 409;
        throw error;
    }

    const user = await User.create({
        nombre,
        email: email.toLowerCase(),
        password,
        rol: 'gymUser',
        rolSolicitado: rolSolicitado === 'gymUser' ? null : rolSolicitado,
        privacidadAceptadaEn,
    });
    const token = generateToken(user._id);
    return {
        user: {
            id: user._id,
            nombre: user.nombre,
            email: user.email,
            rol: user.rol,
            rolSolicitado: user.rolSolicitado,
        },
        token,
    };
};

/**
 * Inicia sesión con email y password.
 * @returns {{ user, token }}
 */
const login = async ({ email, password }) => {
    if (!process.env.JWT_SECRET) {
        const error = new Error('El servidor no tiene configurado JWT_SECRET.');
        error.statusCode = 503;
        throw error;
    }
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
        const error = new Error('Credenciales incorrectas.');
        error.statusCode = 401;
        throw error;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        const error = new Error('Credenciales incorrectas.');
        error.statusCode = 401;
        throw error;
    }

    const token = generateToken(user._id);
    return {
        user: {
            id: user._id,
            nombre: user.nombre,
            email: user.email,
            rol: user.rol,
            rolSolicitado: user.rolSolicitado,
        },
        token,
    };
};

/**
 * Busca un usuario por ID (para el middleware auth).
 */
const findUserById = async (id) => User.findById(id);

module.exports = { register, login, findUserById };
