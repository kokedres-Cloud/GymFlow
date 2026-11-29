const {
  generateGymBroResponse,
  sanitizeGymBroHistory,
  sanitizeGymBroMessage,
} = require('../services/gymbroService');

const ask = async (req, res, next) => {
  const body = req.body || {};
  const rawMessage = body.message ?? body.prompt ?? body.mensaje;

  try {
    const message = sanitizeGymBroMessage(rawMessage);
    if (Array.isArray(body.history) && body.history.some((item) => item?.role === 'system')) {
      return res.status(400).json({
        success: false,
        message: 'El historial contiene un rol no permitido.',
      });
    }

    const history = sanitizeGymBroHistory(body.history);
    const { reply, provider } = await generateGymBroResponse(message, history);

    return res.status(200).json({
      success: true,
      reply,
      response: reply,
      provider,
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, message: error.message });
    }
    return next(error);
  }
};

module.exports = { ask };
