const { sendError } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
    console.error(`[ERROR] ${err.message}`, err.stack);

    if (err.name === 'SequelizeValidationError') {
        const messages = err.errors.map((e) => e.message);
        return sendError(res, 400, 'Validation error.', messages);
    }

    if (err.name === 'SequelizeUniqueConstraintError') {
        return sendError(res, 409, 'A record with that value already exists.');
    }

    if (err.name === 'SequelizeForeignKeyConstraintError') {
        return sendError(res, 400, 'Referenced record does not exist.');
    }

    if (err.name === 'JsonWebTokenError') {
        return sendError(res, 401, 'Invalid token.');
    }

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    return sendError(res, statusCode, message);
};

module.exports = errorHandler;