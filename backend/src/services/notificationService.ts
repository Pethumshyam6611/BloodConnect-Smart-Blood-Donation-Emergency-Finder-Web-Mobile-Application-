import { Expo, ExpoPushMessage } from 'expo-server-sdk';
import prisma from '../config/database';
import { NotificationPayload } from '../types';

const expo = new Expo();

export class NotificationService {
  /**
   * Create a notification record in database
   */
  static async createNotification(payload: NotificationPayload): Promise<void> {
    try {
      await prisma.notification.create({
        data: {
          userId: payload.userId,
          type: payload.type,
          title: payload.title,
          message: payload.message,
          data: payload.data || {},
          priority: payload.priority || 'NORMAL',
        },
      });
    } catch (error) {
      console.error('Failed to create notification:', error);
    }
  }

  /**
   * Send push notification to a user
   */
  static async sendPushNotification(
    userId: string,
    title: string,
    body: string,
    data?: any
  ): Promise<void> {
    try {
      // Get user's device tokens
      const deviceTokens = await prisma.deviceToken.findMany({
        where: {
          userId,
          isActive: true,
        },
      });

      if (deviceTokens.length === 0) {
        console.log(`No active device tokens for user ${userId}`);
        return;
      }

      const messages: ExpoPushMessage[] = [];

      for (const device of deviceTokens) {
        // Check if token is valid Expo push token
        if (!Expo.isExpoPushToken(device.token)) {
          console.error(`Invalid Expo push token: ${device.token}`);
          continue;
        }

        messages.push({
          to: device.token,
          sound: 'default',
          title,
          body,
          data: data || {},
          priority: 'high',
        });
      }

      // Send notifications in batches
      const chunks = expo.chunkPushNotifications(messages);
      const tickets = [];

      for (const chunk of chunks) {
        try {
          const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
          tickets.push(...ticketChunk);
        } catch (error) {
          console.error('Error sending push notification chunk:', error);
        }
      }

      // Mark as sent
      await prisma.notification.updateMany({
        where: {
          userId,
          isSent: false,
        },
        data: {
          isSent: true,
        },
      });
    } catch (error) {
      console.error('Failed to send push notification:', error);
    }
  }

  /**
   * Broadcast emergency notification to multiple users
   */
  static async broadcastEmergency(
    userIds: string[],
    title: string,
    message: string,
    data?: any
  ): Promise<void> {
    try {
      // Create notifications for all users
      const notifications = userIds.map((userId) => ({
        userId,
        type: 'EMERGENCY_REQUEST',
        title,
        message,
        data: data || {},
        priority: 'HIGH' as const,
      }));

      await prisma.notification.createMany({
        data: notifications,
      });

      // Send push notifications to all users
      const promises = userIds.map((userId) =>
        this.sendPushNotification(userId, title, message, data)
      );

      await Promise.all(promises);
    } catch (error) {
      console.error('Failed to broadcast emergency:', error);
    }
  }

  /**
   * Get user notifications
   */
  static async getUserNotifications(
    userId: string,
    limit: number = 50,
    offset: number = 0
  ) {
    try {
      const [notifications, total] = await Promise.all([
        prisma.notification.findMany({
          where: { userId },
          orderBy: { createdAt: 'desc' },
          take: limit,
          skip: offset,
        }),
        prisma.notification.count({
          where: { userId },
        }),
      ]);

      return {
        notifications,
        total,
        unread: notifications.filter((n) => !n.isRead).length,
      };
    } catch (error) {
      console.error('Failed to get notifications:', error);
      throw new Error('Failed to retrieve notifications');
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string, userId: string): Promise<void> {
    try {
      await prisma.notification.updateMany({
        where: {
          id: notificationId,
          userId,
        },
        data: {
          isRead: true,
          readAt: new Date(),
        },
      });
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  }

  /**
   * Mark all notifications as read
   */
  static async markAllAsRead(userId: string): Promise<void> {
    try {
      await prisma.notification.updateMany({
        where: {
          userId,
          isRead: false,
        },
        data: {
          isRead: true,
          readAt: new Date(),
        },
      });
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  }

  /**
   * Register device token
   */
  static async registerDeviceToken(
    userId: string,
    token: string,
    platform: string,
    deviceInfo?: any
  ): Promise<void> {
    try {
      // Check if token already exists
      const existing = await prisma.deviceToken.findUnique({
        where: { token },
      });

      if (existing) {
        // Update existing token
        await prisma.deviceToken.update({
          where: { token },
          data: {
            userId,
            platform,
            deviceInfo,
            isActive: true,
          },
        });
      } else {
        // Create new token
        await prisma.deviceToken.create({
          data: {
            userId,
            token,
            platform,
            deviceInfo,
          },
        });
      }
    } catch (error) {
      console.error('Failed to register device token:', error);
    }
  }

  /**
   * Unregister device token
   */
  static async unregisterDeviceToken(token: string): Promise<void> {
    try {
      await prisma.deviceToken.update({
        where: { token },
        data: {
          isActive: false,
        },
      });
    } catch (error) {
      console.error('Failed to unregister device token:', error);
    }
  }

  /**
   * Send email notification (placeholder)
   */
  static async sendEmail(
    to: string,
    subject: string,
    body: string
  ): Promise<void> {
    // This would integrate with your email service (e.g., SendGrid, AWS SES)
    console.log(`Email to ${to}: ${subject}`);
  }
}
