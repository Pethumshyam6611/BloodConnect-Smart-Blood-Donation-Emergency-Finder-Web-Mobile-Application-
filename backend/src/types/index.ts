import { BloodGroup, RequestUrgency, UserRole } from '@prisma/client';

// Authentication
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  phoneNumber: string;
  role: UserRole;
}

export interface TokenPayload {
  id: string;
  email: string;
  role: UserRole;
}

// Donor Matching
export interface DonorMatchRequest {
  bloodGroup: BloodGroup;
  latitude: number;
  longitude: number;
  radiusKm: number;
  urgency: RequestUrgency;
  unitsRequired: number;
}

export interface DonorMatchResult {
  donorId: string;
  matchScore: number;
  distance: number;
  donorInfo: {
    fullName: string;
    bloodGroup: BloodGroup;
    totalDonations: number;
    lastDonationDate: Date | null;
    phoneNumber: string;
  };
  aiReasoning: string;
}

// Location
export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationData extends Coordinates {
  address: string;
  city: string;
  state: string;
  zipCode: string;
}

// Notifications
export interface NotificationPayload {
  userId: string;
  type: string;
  title: string;
  message: string;
  data?: any;
  priority?: 'HIGH' | 'NORMAL' | 'LOW';
}

export interface PushNotificationData {
  token: string;
  title: string;
  body: string;
  data?: any;
}

// Emergency Broadcast
export interface EmergencyBroadcast {
  requestId: string;
  bloodGroup: BloodGroup;
  urgency: RequestUrgency;
  location: Coordinates;
  radiusKm: number;
  patientName: string;
  hospitalName?: string;
}

// Blood Inventory
export interface InventoryUpdate {
  hospitalId: string;
  bloodGroup: BloodGroup;
  unitsAvailable: number;
  unitsReserved: number;
}

// AI Predictions
export interface ShortagePrediction {
  bloodGroup: BloodGroup;
  hospitalId: string;
  predictedShortageDate: Date;
  currentStock: number;
  averageDailyUsage: number;
  confidence: number;
}

export interface EmergencyPriorityScore {
  requestId: string;
  priorityScore: number;
  reasoning: string;
  recommendedActions: string[];
}
