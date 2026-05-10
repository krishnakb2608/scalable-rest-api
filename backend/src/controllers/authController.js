const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { sendSuccess, sendError } = require('../utils/response');

const signToken = (id, role) =>
    jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });

const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        const existing = await User.findOne({ where: { email } });
        if (existing) {
            return sendError(res, 409, 'Email already in use.');
        }

        const user = await User.create({ name, email, password, role: 'user' });
        const token = signToken(user.id, user.role);

        return sendSuccess(res, 201, 'Registration successful.', { user, token });
    } catch (err) {
        next(err);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ where: { email, isActive: true } });
        if (!user) {
            return sendError(res, 401, 'Invalid email or password.');
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return sendError(res, 401, 'Invalid email or password.');
        }

        const token = signToken(user.id, user.role);
        return sendSuccess(res, 200, 'Login successful.', { user, token });
    } catch (err) {
        next(err);
    }
};

const getMe = async (req, res, next) => {
    try {
        return sendSuccess(res, 200, 'Profile fetched.', { user: req.user });
    } catch (err) {
        next(err);
    }
};

const getAllUsers = async (req, res, next) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password'] },
            order: [['createdAt', 'DESC']],
        });
        return sendSuccess(res, 200, 'Users fetched.', { users, count: users.length });
    } catch (err) {
        next(err);
    }
};

module.exports = { register, login, getMe, getAllUsers };