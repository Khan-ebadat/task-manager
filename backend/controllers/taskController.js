import mongoose from 'mongoose';
import Task, { STATUSES, PRIORITIES } from '../models/Task.js';
import { AppError } from '../middleware/errorMiddleware.js';

const parseDueDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date;
};

const buildFilters = (query, userId) => {
  const filter = { user: userId };

  if (query.status) {
    if (!STATUSES.includes(query.status)) {
      throw new AppError('Invalid status filter', 400, [
        `Status must be one of: ${STATUSES.join(', ')}`,
      ]);
    }
    filter.status = query.status;
  }

  if (query.priority) {
    if (!PRIORITIES.includes(query.priority)) {
      throw new AppError('Invalid priority filter', 400, [
        `Priority must be one of: ${PRIORITIES.join(', ')}`,
      ]);
    }
    filter.priority = query.priority;
  }

  if (query.search) {
    const term = String(query.search).trim();
    if (term) {
      filter.title = { $regex: term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    }
  }

  return filter;
};

export const getTasks = async (req, res, next) => {
  try {
    const filter = buildFilters(req.query, req.user._id);

    const sortBy = req.query.sortBy === 'createdAt' ? 'createdAt' : 'dueDate';
    const sortOrder = req.query.sortOrder === 'desc' ? -1 : 1;
    const sort = { [sortBy]: sortOrder, createdAt: -1 };

    // Optional pagination
    const page = req.query.page ? parseInt(req.query.page, 10) : null;
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : null;
    const usePagination = Number.isInteger(page) && page > 0 && Number.isInteger(limit) && limit > 0;

    const total = await Task.countDocuments(filter);
    let queryBuilder = Task.find(filter).sort(sort);

    if (usePagination) {
      queryBuilder = queryBuilder.skip((page - 1) * limit).limit(limit);
    }

    const tasks = await queryBuilder;

    res.json({
      success: true,
      count: tasks.length,
      total,
      page: usePagination ? page : 1,
      pages: usePagination ? Math.ceil(total / limit) : 1,
      data: tasks,
    });
  } catch (err) {
    next(err);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Invalid task ID format', 400);
    }

    const task = await Task.findOne({ _id: id, user: req.user._id });
    if (!task) {
      throw new AppError('Task not found', 404);
    }

    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

const validateTaskPayload = (payload, { partial = false } = {}) => {
  const errors = [];
  const data = {};

  const has = (key) => Object.prototype.hasOwnProperty.call(payload, key);

  if (!partial || has('title')) {
    const title = payload.title;
    if (typeof title !== 'string' || !title.trim()) {
      errors.push('Task title is required');
    } else if (title.trim().length > 120) {
      errors.push('Task title cannot exceed 120 characters');
    } else {
      data.title = title.trim();
    }
  }

  if (has('description')) {
    if (payload.description !== undefined && payload.description !== null && typeof payload.description !== 'string') {
      errors.push('Description must be a string');
    } else if (typeof payload.description === 'string' && payload.description.length > 2000) {
      errors.push('Description cannot exceed 2000 characters');
    } else {
      data.description = (payload.description || '').trim();
    }
  } else if (!partial) {
    data.description = '';
  }

  if (!partial || has('status')) {
    const status = payload.status ?? 'Pending';
    if (!STATUSES.includes(status)) {
      errors.push(`Status must be one of: ${STATUSES.join(', ')}`);
    } else {
      data.status = status;
    }
  }

  if (!partial || has('priority')) {
    const priority = payload.priority ?? 'Medium';
    if (!PRIORITIES.includes(priority)) {
      errors.push(`Priority must be one of: ${PRIORITIES.join(', ')}`);
    } else {
      data.priority = priority;
    }
  }

  if (!partial || has('dueDate')) {
    if (!payload.dueDate) {
      errors.push('Due date is required');
    } else {
      const dueDate = parseDueDate(payload.dueDate);
      if (!dueDate) {
        errors.push('Due date must be a valid date');
      } else {
        data.dueDate = dueDate;
      }
    }
  }

  return { errors, data };
};

export const createTask = async (req, res, next) => {
  try {
    const { errors, data } = validateTaskPayload(req.body || {}, { partial: false });
    if (errors.length > 0) {
      throw new AppError('Validation failed', 400, errors);
    }

    const task = await Task.create({ ...data, user: req.user._id });
    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task,
    });
  } catch (err) {
    next(err);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Invalid task ID format', 400);
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      throw new AppError('No update data provided', 400);
    }

    const { errors, data } = validateTaskPayload(req.body, { partial: true });
    if (errors.length > 0) {
      throw new AppError('Validation failed', 400, errors);
    }

    const task = await Task.findOneAndUpdate({ _id: id, user: req.user._id }, data, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    res.json({
      success: true,
      message: 'Task updated successfully',
      data: task,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Invalid task ID format', 400);
    }

    const task = await Task.findOneAndDelete({ _id: id, user: req.user._id });
    if (!task) {
      throw new AppError('Task not found', 404);
    }

    res.json({
      success: true,
      message: 'Task deleted successfully',
      data: { id },
    });
  } catch (err) {
    next(err);
  }
};

export const getTaskStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [total, pending, inProgress, completed, overdue] = await Promise.all([
      Task.countDocuments({ user: userId }),
      Task.countDocuments({ user: userId, status: 'Pending' }),
      Task.countDocuments({ user: userId, status: 'In Progress' }),
      Task.countDocuments({ user: userId, status: 'Completed' }),
      Task.countDocuments({
        user: userId,
        status: { $ne: 'Completed' },
        dueDate: { $lt: new Date() },
      }),
    ]);

    res.json({
      success: true,
      data: { total, pending, inProgress, completed, overdue },
    });
  } catch (err) {
    next(err);
  }
};
