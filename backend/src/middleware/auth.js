const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { sendError } = require('../utils/response');

const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return sendError(res, 401, 'Access denied. No token provided.');
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findOne({
            where: { id: decoded.id, isActive: true },
        });

        if (!user) {
            return sendError(res, 401, 'Token invalid or user no longer exists.');
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return sendError(res, 401, 'Token has expired. Please log in again.');
        }
        if (error.name === 'JsonWebTokenError') {
            return sendError(res, 401, 'Invalid token.');
        }
        return sendError(res, 500, 'Authentication error.');
    }
};

module.exports = authenticate;