import { Request, Response } from 'express';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { AIService } from '../services/aiService';
import { NotificationService } from '../services/notificationService';
import { getCompatibleDonors } from '../utils/helpers';

export class RequestController {
  /**
   * Create emergency blood request
   */
  static async createRequest(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }

      const {
        bloodGroup,
        unitsRequired,
        urgency,
        requestLocation,
        latitude,
        longitude,
        searchRadius,
        patientName,
        patientAge,
        diagnosis,
        additionalNotes,
        hospitalId,
      } = req.body;

      // Get or create recipient profile
      let recipientProfile = await prisma.recipientProfile.findUnique({
        where: { userId: req.user.id },
      });

      if (!recipientProfile) {
        // Create basic recipient profile
        recipientProfile = await prisma.recipientProfile.create({
          data: {
            userId: req.user.id,
            address: requestLocation,
            city: '',
            state: '',
            zipCode: '',
            latitude,
            longitude,
            emergencyContact: req.user.email,
          },
        });
      }

      // Create blood request
      const bloodRequest = await prisma.bloodRequest.create({
        data: {
          recipientId: recipientProfile.id,
          hospitalId,
          bloodGroup,
          unitsRequired,
          urgency,
          requestLocation,
          latitude,
          longitude,
          searchRadius: searchRadius || 25,
          patientName,
          patientAge,
          diagnosis,
          additionalNotes,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        },
      });

      // Use AI to match donors
      const matchedDonors = await AIService.matchDonors(
        bloodGroup,
        latitude,
        longitude,
        searchRadius || 25,
        urgency,
        unitsRequired
      );

      // Save AI match history
      const matchRecords = matchedDonors.slice(0, 20).map((match) => ({
        requestId: bloodRequest.id,
        donorId: match.donorId,
        matchScore: match.matchScore,
        distanceKm: match.distance,
        compatibilityScore: 100,
        availabilityScore: 100,
        historyScore: 80,
        aiReasoning: match.aiReasoning,
      }));

      await prisma.aIMatchHistory.createMany({
        data: matchRecords,
      });

      // Update request with matched donor IDs
      await prisma.bloodRequest.update({
        where: { id: bloodRequest.id },
        data: {
          matchedDonors: matchedDonors.map((m) => m.donorId),
        },
      });

      // Get AI priority score
      const priorityScore = await AIService.prioritizeEmergency(
        bloodRequest.id,
        urgency,
        patientAge,
        diagnosis,
        unitsRequired
      );

      // Broadcast to top matched donors
      const topDonors = matchedDonors.slice(0, 10);
      const donorUserIds = await prisma.donorProfile.findMany({
        where: {
          id: { in: topDonors.map((d) => d.donorId) },
        },
        select: { userId: true },
      });

      // Generate emergency message
      const emergencyMessage = await AIService.generateEmergencyMessage(
        bloodGroup,
        requestLocation,
        urgency,
        hospitalId
          ? (await prisma.hospitalProfile.findUnique({
              where: { id: hospitalId },
              select: { hospitalName: true },
            }))?.hospitalName
          : undefined
      );

      // Send notifications
      await NotificationService.broadcastEmergency(
        donorUserIds.map((d) => d.userId),
        `🆘 ${urgency} Blood Request`,
        emergencyMessage,
        {
          requestId: bloodRequest.id,
          bloodGroup,
          location: requestLocation,
        }
      );

      res.status(201).json({
        success: true,
        message: 'Blood request created and donors notified',
        data: {
          request: bloodRequest,
          matchedDonors: topDonors,
          priorityScore,
          notifiedCount: donorUserIds.length,
        },
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      } else {
        console.error('Create request error:', error);
        res.status(500).json({
          success: false,
          message: 'Failed to create blood request',
        });
      }
    }
  }

  /**
   * Get all blood requests (with filters)
   */
  static async getRequests(req: Request, res: Response): Promise<void> {
    try {
      const { status, urgency, bloodGroup, limit = 20, offset = 0 } = req.query;

      const requests = await prisma.bloodRequest.findMany({
        where: {
          ...(status && { status: status as any }),
          ...(urgency && { urgency: urgency as any }),
          ...(bloodGroup && { bloodGroup: bloodGroup as any }),
          expiresAt: { gte: new Date() },
        },
        include: {
          recipient: {
            include: {
              user: {
                select: {
                  fullName: true,
                  phoneNumber: true,
                },
              },
            },
          },
          hospital: {
            select: {
              hospitalName: true,
              address: true,
            },
          },
        },
        orderBy: [{ urgency: 'desc' }, { requestedAt: 'desc' }],
        take: Number(limit),
        skip: Number(offset),
      });

      const total = await prisma.bloodRequest.count({
        where: {
          ...(status && { status: status as any }),
          ...(urgency && { urgency: urgency as any }),
          ...(bloodGroup && { bloodGroup: bloodGroup as any }),
          expiresAt: { gte: new Date() },
        },
      });

      res.status(200).json({
        success: true,
        data: {
          requests,
          total,
          limit: Number(limit),
          offset: Number(offset),
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to get blood requests',
      });
    }
  }

  /**
   * Get single blood request
   */
  static async getRequest(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const request = await prisma.bloodRequest.findUnique({
        where: { id },
        include: {
          recipient: {
            include: {
              user: {
                select: {
                  fullName: true,
                  phoneNumber: true,
                  email: true,
                },
              },
            },
          },
          hospital: true,
          aiMatches: {
            include: {
              donor: {
                include: {
                  user: {
                    select: {
                      fullName: true,
                      phoneNumber: true,
                    },
                  },
                },
              },
            },
            orderBy: { matchScore: 'desc' },
            take: 10,
          },
        },
      });

      if (!request) {
        throw new AppError('Blood request not found', 404);
      }

      res.status(200).json({
        success: true,
        data: { request },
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
          message: 'Failed to get blood request',
        });
      }
    }
  }

  /**
   * Update request status
   */
  static async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const request = await prisma.bloodRequest.update({
        where: { id },
        data: {
          status,
          ...(status === 'FULFILLED' && { fulfilledAt: new Date() }),
        },
      });

      res.status(200).json({
        success: true,
        message: 'Request status updated',
        data: { request },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update request status',
      });
    }
  }

  /**
   * Donor responds to blood request
   */
  static async respondToRequest(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }

      const { id } = req.params;
      const { willing, message } = req.body;

      const donorProfile = await prisma.donorProfile.findUnique({
        where: { userId: req.user.id },
      });

      if (!donorProfile) {
        throw new AppError('Donor profile not found', 404);
      }

      const request = await prisma.bloodRequest.findUnique({
        where: { id },
        include: {
          recipient: {
            include: { user: true },
          },
        },
      });

      if (!request) {
        throw new AppError('Blood request not found', 404);
      }

      // Update AI match history
      await prisma.aIMatchHistory.updateMany({
        where: {
          requestId: id,
          donorId: donorProfile.id,
        },
        data: {
          didRespond: true,
        },
      });

      // Notify recipient
      await NotificationService.createNotification({
        userId: request.recipient.userId,
        type: 'DONOR_RESPONSE',
        title: 'Donor Response',
        message: willing
          ? `${req.user.email} is willing to donate!`
          : `A donor has declined your request`,
        data: {
          requestId: id,
          donorId: donorProfile.id,
          willing,
          message,
        },
      });

      res.status(200).json({
        success: true,
        message: 'Response recorded',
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
          message: 'Failed to respond to request',
        });
      }
    }
  }
}
