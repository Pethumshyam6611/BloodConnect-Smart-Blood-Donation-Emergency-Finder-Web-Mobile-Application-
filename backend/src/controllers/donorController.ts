import { Request, Response } from 'express';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { QRService } from '../services/qrService';
import { generateDonorCardNumber, isDonorEligible, getNextEligibleDate } from '../utils/helpers';

export class DonorController {
  /**
   * Create or update donor profile
   */
  static async createProfile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }

      const {
        bloodGroup,
        dateOfBirth,
        gender,
        address,
        city,
        state,
        zipCode,
        latitude,
        longitude,
        weight,
        medicalHistory,
        nicPassport,
        bankName,
        accountNumber,
        accountHolderName,
        preferredHospitals,
        availabilityRadius,
      } = req.body;

      // Check if profile already exists
      const existing = await prisma.donorProfile.findUnique({
        where: { userId: req.user.id },
      });

      let donorProfile;

      if (existing) {
        // Update existing profile
        donorProfile = await prisma.donorProfile.update({
          where: { userId: req.user.id },
          data: {
            bloodGroup,
            dateOfBirth: new Date(dateOfBirth),
            gender,
            address,
            city,
            state,
            zipCode,
            latitude,
            longitude,
            weight,
            medicalHistory,
            nicPassport,
            bankName,
            accountNumber,
            accountHolderName,
            preferredHospitals,
            availabilityRadius,
          },
        });
      } else {
        // Generate donor card number
        const donorCardNumber = generateDonorCardNumber();

        // Create new profile
        donorProfile = await prisma.donorProfile.create({
          data: {
            userId: req.user.id,
            bloodGroup,
            dateOfBirth: new Date(dateOfBirth),
            gender,
            address,
            city,
            state,
            zipCode,
            latitude,
            longitude,
            weight,
            medicalHistory,
            nicPassport,
            donorCardNumber,
            bankName,
            accountNumber,
            accountHolderName,
            preferredHospitals,
            availabilityRadius: availabilityRadius || 10,
          },
        });

        // Generate QR code
        const user = await prisma.user.findUnique({
          where: { id: req.user.id },
        });

        if (user) {
          const qrCode = await QRService.generateDonorQRCode({
            donorId: donorProfile.id,
            fullName: user.fullName,
            bloodGroup: donorProfile.bloodGroup,
            donorCardNumber: donorProfile.donorCardNumber!,
          });

          // Update profile with QR code
          donorProfile = await prisma.donorProfile.update({
            where: { id: donorProfile.id },
            data: { qrCode },
          });
        }
      }

      res.status(200).json({
        success: true,
        message: existing
          ? 'Donor profile updated successfully'
          : 'Donor profile created successfully',
        data: { donorProfile },
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Failed to create/update donor profile',
        });
      }
    }
  }

  /**
   * Get donor profile
   */
  static async getProfile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }

      const donorProfile = await prisma.donorProfile.findUnique({
        where: { userId: req.user.id },
        include: {
          user: {
            select: {
              fullName: true,
              email: true,
              phoneNumber: true,
              profileImage: true,
            },
          },
        },
      });

      if (!donorProfile) {
        throw new AppError('Donor profile not found', 404);
      }

      // Calculate eligibility
      const isEligible = isDonorEligible(donorProfile.lastDonationDate);
      const nextEligibleDate = donorProfile.lastDonationDate
        ? getNextEligibleDate(donorProfile.lastDonationDate)
        : null;

      res.status(200).json({
        success: true,
        data: {
          donorProfile,
          eligibility: {
            isEligible,
            nextEligibleDate,
          },
        },
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Failed to get donor profile',
        });
      }
    }
  }

  /**
   * Get donation history
   */
  static async getDonationHistory(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }

      const donorProfile = await prisma.donorProfile.findUnique({
        where: { userId: req.user.id },
      });

      if (!donorProfile) {
        throw new AppError('Donor profile not found', 404);
      }

      const history = await prisma.donationHistory.findMany({
        where: { donorId: donorProfile.id },
        orderBy: { donationDate: 'desc' },
      });

      res.status(200).json({
        success: true,
        data: { history },
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Failed to get donation history',
        });
      }
    }
  }

  /**
   * Get upcoming appointments
   */
  static async getAppointments(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }

      const donorProfile = await prisma.donorProfile.findUnique({
        where: { userId: req.user.id },
      });

      if (!donorProfile) {
        throw new AppError('Donor profile not found', 404);
      }

      const appointments = await prisma.donationAppointment.findMany({
        where: {
          donorId: donorProfile.id,
          status: { in: ['SCHEDULED', 'COMPLETED'] },
        },
        include: {
          hospital: {
            include: {
              user: {
                select: {
                  fullName: true,
                },
              },
            },
          },
        },
        orderBy: { appointmentDate: 'desc' },
      });

      res.status(200).json({
        success: true,
        data: { appointments },
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Failed to get appointments',
        });
      }
    }
  }

  /**
   * Toggle donor availability
   */
  static async toggleAvailability(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }

      const donorProfile = await prisma.donorProfile.findUnique({
        where: { userId: req.user.id },
      });

      if (!donorProfile) {
        throw new AppError('Donor profile not found', 404);
      }

      const updated = await prisma.donorProfile.update({
        where: { id: donorProfile.id },
        data: {
          notificationEnabled: !donorProfile.notificationEnabled,
        },
      });

      res.status(200).json({
        success: true,
        message: `Notifications ${updated.notificationEnabled ? 'enabled' : 'disabled'}`,
        data: { notificationEnabled: updated.notificationEnabled },
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Failed to toggle availability',
        });
      }
    }
  }
}
