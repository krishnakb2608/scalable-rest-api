const { sendError } = require('../utils/response');

const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return sendError(res, 401, 'Not authenticated.');
        }
        if (!allowedRoles.includes(req.user.role)) {
            return sendError(res, 403, `Access denied. Requires role: ${allowedRoles.join(' or ')}.`);
        }
        next();
    };
};

module.exports = authorize;