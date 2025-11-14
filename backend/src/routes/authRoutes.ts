import { Router } from 'express';
import { body } from 'express-validator';
import { AuthController } from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validator';

const router = Router();

// Register
router.post(
  '/register',
  validate([
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('fullName').notEmpty().withMessage('Full name is required'),
    body('phoneNumber').notEmpty().withMessage('Phone number is required'),
    body('role').isIn(['DONOR', 'RECIPIENT', 'HOSPITAL_ADMIN']).withMessage('Invalid role'),
  ]),
  AuthController.register
);

// Login
router.post(
  '/login',
  validate([
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ]),
  AuthController.login
);

// Get current user
router.get('/me', authenticate, AuthController.getMe);

// Update profile
router.patch('/profile', authenticate, AuthController.updateProfile);

// Change password
router.post(
  '/change-password',
  authenticate,
  validate([
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters'),
  ]),
  AuthController.changePassword
);

export default router;
