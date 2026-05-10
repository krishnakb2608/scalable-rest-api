const { Task, User } = require('../models');
const { sendSuccess, sendError } = require('../utils/response');

const createTask = async (req, res, next) => {
    try {
        const { title, description, status, priority } = req.body;

        const task = await Task.create({
            title,
            description,
            status,
            priority,
            userId: req.user.id,
        });

        return sendSuccess(res, 201, 'Task created.', { task });
    } catch (err) {
        next(err);
    }
};

const getAllTasks = async (req, res, next) => {
    try {
        const { status, priority, page = 1, limit = 10 } = req.query;

        const where = {};
        if (req.user.role !== 'admin') where.userId = req.user.id;
        if (status) where.status = status;
        if (priority) where.priority = priority;

        const offset = (parseInt(page) - 1) * parseInt(limit);

        const { count, rows: tasks } = await Task.findAndCountAll({
            where,
            include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }],
            order: [['createdAt', 'DESC']],
            limit: parseInt(limit),
            offset,
        });

        return sendSuccess(res, 200, 'Tasks fetched.', { tasks }, {
            total: count,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(count / parseInt(limit)),
        });
    } catch (err) {
        next(err);
    }
};

const getTaskById = async (req, res, next) => {
    try {
        const where = { id: req.params.id };
        if (req.user.role !== 'admin') where.userId = req.user.id;

        const task = await Task.findOne({
            where,
            include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }],
        });

        if (!task) return sendError(res, 404, 'Task not found.');
        return sendSuccess(res, 200, 'Task fetched.', { task });
    } catch (err) {
        next(err);
    }
};

const updateTask = async (req, res, next) => {
    try {
        const where = { id: req.params.id };
        if (req.user.role !== 'admin') where.userId = req.user.id;

        const task = await Task.findOne({ where });
        if (!task) return sendError(res, 404, 'Task not found.');

        const { title, description, status, priority } = req.body;
        await task.update({ title, description, status, priority });

        return sendSuccess(res, 200, 'Task updated.', { task });
    } catch (err) {
        next(err);
    }
};

const deleteTask = async (req, res, next) => {
    try {
        const where = { id: req.params.id };
        if (req.user.role !== 'admin') where.userId = req.user.id;

        const task = await Task.findOne({ where });
        if (!task) return sendError(res, 404, 'Task not found.');

        await task.destroy();
        return sendSuccess(res, 200, 'Task deleted.');
    } catch (err) {
        next(err);
    }
};

module.exports = { createTask, getAllTasks, getTaskById, updateTask, deleteTask };