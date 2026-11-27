/**
 * Middleware centralizado de manejo de errores.
 * Express lo identifica como error handler por tener 4 parámetros.
 */
const errorHandler = (err, req, res, next) => {
    console.error('Error de API:', err.message);

    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || 'Error interno del servidor.';

    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = Object.values(err.errors).map((item) => item.message).join(' ');
    } else if (err.name === 'CastError') {
        statusCode = 400;
        message = 'El identificador o valor enviado no es válido.';
    } else if (err.code === 11000) {
        statusCode = 409;
        message = 'Ya existe un registro con esos datos.';
    }
    if (err.type === 'entity.too.large') {
        statusCode = 413;
        message = 'La solicitud supera el tamaño máximo permitido.';
    } else if (err instanceof SyntaxError && statusCode === 400) {
        message = 'El cuerpo JSON de la solicitud no es válido.';
    }

    if (process.env.NODE_ENV === 'production' && statusCode >= 500) {
        message = 'Error interno del servidor. Inténtalo nuevamente más tarde.';
    }
    res.status(statusCode).json({ error: message });
};

module.exports = errorHandler;

