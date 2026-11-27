const sanitizeObject = (value) => {
    if (!value || typeof value !== 'object') return;

    if (Array.isArray(value)) {
        value.forEach(sanitizeObject);
        return;
    }

    for (const key of Object.keys(value)) {
        if (key.startsWith('$') || key.includes('.')) {
            delete value[key];
        } else {
            sanitizeObject(value[key]);
        }
    }
};

const sanitizeRequest = (req, res, next) => {
    sanitizeObject(req.body);
    const query = req.query;
    sanitizeObject(query);
    Object.defineProperty(req, 'query', {
        configurable: true,
        enumerable: true,
        writable: true,
        value: query,
    });
    sanitizeObject(req.params);
    next();
};

module.exports = sanitizeRequest;
