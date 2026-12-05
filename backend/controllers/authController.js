import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { isEmailConfigured, sendEmail } from '../utils/sendEmail.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESET_TOKEN_TTL_MINUTES = 15;

const getPasswordError = (password) => {
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters';
  if (password.length > 72) return 'Password cannot exceed 72 characters';
  return null;
};

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      }[char])
  );

const validateRegisterPayload = (payload) => {
  const errors = [];

  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const password = typeof payload.password === 'string' ? payload.password : '';

  if (!name) {
    errors.push('Name is required');
  } else if (name.length < 2) {
    errors.push('Name must be at least 2 characters');
  } else if (name.length > 60) {
    errors.push('Name cannot exceed 60 characters');
  }

  if (!email) {
    errors.push('Email is required');
  } else if (!EMAIL_REGEX.test(email)) {
    errors.push('Please provide a valid email address');
  }

  const passwordError = getPasswordError(password);
  if (passwordError) errors.push(passwordError);

  return { errors, data: { name, email, password } };
};

export const register = async (req, res, next) => {
  try {
    const { errors, data } = validateRegisterPayload(req.body || {});
    if (errors.length > 0) {
      throw new AppError('Validation failed', 400, errors);
    }

    const existing = await User.findOne({ email: data.email });
    if (existing) {
      throw new AppError('An account with that email already exists', 409);
    }

    const user = await User.create(data);
    const token = signToken(user._id.toString());

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: { user, token },
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = signToken(user._id.toString());
    user.password = undefined;

    res.json({
      success: true,
      message: 'Logged in successfully',
      data: { user, token },
    });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res, next) => {
  try {
    res.json({ success: true, data: { user: req.user } });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';

    if (!email) {
      throw new AppError('Email is required', 400);
    }
    if (!EMAIL_REGEX.test(email)) {
      throw new AppError('Please provide a valid email address', 400);
    }

    // Always return the same response so the endpoint cannot be used to discover accounts
    const genericMessage =
      'If an account exists for that email, a password reset link has been sent.';
    const payload = { success: true, message: genericMessage };

    const user = await User.findOne({ email });

    if (user) {
      const resetToken = user.createPasswordResetToken();
      await user.save({ validateBeforeSave: false });

      const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');
      const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

      const text = [
        `Hi ${user.name},`,
        '',
        'We received a request to reset your TaskFlow password.',
        `Open this link to choose a new password (valid for ${RESET_TOKEN_TTL_MINUTES} minutes):`,
        '',
        resetUrl,
        '',
        "If you didn't request this, you can safely ignore this email.",
      ].join('\n');

      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1e293b;">
          <h2 style="color: #4f46e5;">Reset your TaskFlow password</h2>
          <p>Hi ${escapeHtml(user.name)},</p>
          <p>We received a request to reset your password. Click the button below to choose a new one.</p>
          <p style="margin: 28px 0;">
            <a href="${resetUrl}" style="background: #4f46e5; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">Reset password</a>
          </p>
          <p style="font-size: 13px; color: #64748b;">This link is valid for ${RESET_TOKEN_TTL_MINUTES} minutes. If the button doesn't work, copy this link into your browser:<br />${resetUrl}</p>
          <p style="font-size: 13px; color: #64748b;">If you didn't request this, you can safely ignore this email.</p>
        </div>
      `;

      try {
        await sendEmail({
          to: user.email,
          subject: 'Reset your TaskFlow password',
          text,
          html,
        });
      } catch (err) {
        // Never leave a usable token behind if delivery failed
        user.clearPasswordResetToken();
        await user.save({ validateBeforeSave: false });
        throw new AppError('Could not send the reset email. Please try again later.', 500);
      }

      // If SMTP is not configured, expose the link outside production so the flow is testable
      if (process.env.NODE_ENV !== 'production' && !isEmailConfigured()) {
        payload.message = `${genericMessage} (Development mode: email is not configured, use the link below.)`;
        payload.data = { resetToken, resetUrl };
      }
    }

    res.json(payload);
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    if (!token) {
      throw new AppError('Reset token is required', 400);
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const passwordError = getPasswordError(password);
    if (passwordError) {
      throw new AppError('Validation failed', 400, [passwordError]);
    }

    const user = await User.findOne({
      resetPasswordToken: User.hashResetToken(token),
      resetPasswordExpire: { $gt: new Date() },
    });

    if (!user) {
      throw new AppError('This reset link is invalid or has expired', 400);
    }

    user.password = password;
    user.clearPasswordResetToken();
    await user.save();

    // Log the user in right away after a successful reset
    const sessionToken = signToken(user._id.toString());

    res.json({
      success: true,
      message: 'Password reset successfully',
      data: { user, token: sessionToken },
    });
  } catch (err) {
    next(err);
  }
};
