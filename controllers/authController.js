import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import { registerSchema, loginSchema } from '../validators/authValidator.js';
import { forgotPasswordSchema, resetPasswordSchema } from '../validators/passwordValidator.js';
import { sendActivationEmail, sendResetPasswordEmail } from '../services/nodemailer.js';
import bcrypt from 'bcryptjs';

export const register = async (req, res, next) => {
  try {
    const { error, value } = registerSchema.validate(req.body, { abortEarly: false });
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'validation error',
        details: error.details.map((d) => d.message),
      }
    
    );
    }

    

    const { email } = value;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, error: 'Email already registered' });
    }

    const profilePicture = req.file ? req.file.path : null;

    const user = await User.create({
      ...value,
      profilePicture,
      isActive: false,
    });

    const activationToken = jwt.sign(
      { id: user.id, email: user.email, type: 'activation' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    const activationLink = `http://localhost:3000/api/auth/activate?token=${activationToken}`;

    await sendActivationEmail({
      to: user.email,
      username: user.username,
      activationLink,
    });

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
    });
  } catch (err) {
  next(err);
}
};

export const login = async (req, res, next) => {
  try {
    const { error, value } = loginSchema.validate(req.body, {
      abortEarly: false
    });

    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        details: error.details.map((d) => d.message)
      });
    }

    const { email, password } = value;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const ok = await user.comparePassword(password);
    if (!ok) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    return res.status(200).json({
      success: true,
      message: 'login successful',
      token,
      data: { id: user.id, username: user.username, email: user.email }
    });
  } catch (err) {
    next(err);
  }
};

export const activateAccount = async (req, res, next) => {
  try {
    const { token } = req.query;
    if (!token) return res.status(400).json({ success: false, error: 'missing token' });

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(400).json({ success: false, error: 'invalid or expired token' });
    }

    if (payload.type !== 'activation') {
      return res.status(400).json({ success: false, error: 'invalid token type' });
    }

    const user = await User.findByPk(payload.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    if (user.isActive) {
      return res.status(200).json({ success: true, message: 'Account already activated.' });
    }

    user.isActive = true;
    await user.save();

    return res.status(200).json({ success: true, message: 'Account activated successfully.' });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { error, value } = forgotPasswordSchema.validate(req.body, { abortEarly: false });
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'validation error',
        details: error.details.map((d) => d.message),
      });
    }

    const { email } = value;

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    const resetToken = crypto.randomBytes(12).toString('hex');
    const resetTokenExp = new Date(Date.now() + 1000000);

    user.resetToken = resetToken;
    user.resetTokenExp = resetTokenExp;
    await user.save();

    const resetLink = `http://localhost:3000/api/auth/reset-password?token=${resetToken}`;

    await sendResetPasswordEmail({
      to: user.email,
      username: user.username,
      resetLink,
    });

    return res.status(200).json({
      success: true,
      message: 'password reset link sent to you',
    });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.query;
    if (!token) return res.status(400).json({ success: false, error: 'missing token' });

    const { error, value } = resetPasswordSchema.validate(req.body, { abortEarly: false });
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'validation error',
        details: error.details.map((d) => d.message),
      });
    }

    const user = await User.findOne({ where: { resetToken: token } });
    if (!user || !user.resetTokenExp || user.resetTokenExp < new Date()) {
      return res.status(400).json({ success: false, error: 'Invalid or expired token' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(value.newPassword, salt);

    user.resetToken = null;
    user.resetTokenExp = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'password has been reset successfully.',
    });
  } catch (err) {
    next(err);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: {
        exclude: ['password', 'resetToken', 'resetTokenExp'] 
      }
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

export const updateProfilePicture = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'profilePicture is required' });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    user.profilePicture = req.file.path; 
    await user.save();

   const { password, resetToken, resetTokenExp, ...safeUser } = user.toJSON();

    return res.status(200).json({
      success: true,
      message: 'Profile picture updated successfully',
      data: safeUser,
    });
  } catch (err) {
    next(err);
  }
};