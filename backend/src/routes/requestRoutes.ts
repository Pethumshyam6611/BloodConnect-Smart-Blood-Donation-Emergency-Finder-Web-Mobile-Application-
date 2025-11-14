import { Router } from 'express';
import { body } from 'express-validator';
import { RequestController } from '../controllers/requestController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validator';

const router = Router();

// Create blood request
router.post(
  '/',
  authenticate,
  validate([
    body('bloodGroup').notEmpty().withMessage('Blood group is required'),
    body('unitsRequired').isInt({ min: 1 }).withMessage('Units required must be at least 1'),
    body('urgency').isIn(['CRITICAL', 'URGENT', 'NORMAL']).withMessage('Invalid urgency level'),
    body('requestLocation').notEmpty().withMessage('Request location is required'),
    body('latitude').isFloat().withMessage('Valid latitude is required'),
    body('longitude').isFloat().withMessage('Valid longitude is required'),
    body('patientName').notEmpty().withMessage('Patient name is required'),
    body('patientAge').isInt({ min: 0, max: 150 }).withMessage('Valid patient age is required'),
  ]),
  RequestController.createRequest
);

// Get all blood requests
router.get('/', RequestController.getRequests);

// Get single blood request
router.get('/:id', RequestController.getRequest);

// Update request status
router.patch('/:id/status', authenticate, RequestController.updateStatus);

// Donor responds to request
router.post('/:id/respond', authenticate, RequestController.respondToRequest);

export default router;
