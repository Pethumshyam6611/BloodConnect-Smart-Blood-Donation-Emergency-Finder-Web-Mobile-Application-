import { Router } from 'express';
import { body } from 'express-validator';
import { DonorController } from '../controllers/donorController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validator';
import { UserRole } from '@prisma/client';

const router = Router();

// All routes require authentication and donor role
router.use(authenticate);

// Create/Update donor profile
router.post(
  '/profile',
  validate([
    body('bloodGroup').notEmpty().withMessage('Blood group is required'),
    body('dateOfBirth').isISO8601().withMessage('Valid date of birth is required'),
    body('gender').notEmpty().withMessage('Gender is required'),
    body('address').notEmpty().withMessage('Address is required'),
    body('city').notEmpty().withMessage('City is required'),
    body('state').notEmpty().withMessage('State is required'),
    body('zipCode').notEmpty().withMessage('Zip code is required'),
  ]),
  DonorController.createProfile
);

// Get donor profile
router.get('/profile', DonorController.getProfile);

// Get donation history
router.get('/history', DonorController.getDonationHistory);

// Get appointments
router.get('/appointments', DonorController.getAppointments);

// Toggle availability
router.patch('/toggle-availability', DonorController.toggleAvailability);

export default router;
