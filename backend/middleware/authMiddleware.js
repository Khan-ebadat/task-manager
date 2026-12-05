import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from './errorMiddleware.js';

export const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new AppError('Not authorized, please log in', 401);
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      throw new AppError('Session expired or invalid, please log in again', 401);
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      throw new AppError('The account for this session no longer exists', 401);
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};
