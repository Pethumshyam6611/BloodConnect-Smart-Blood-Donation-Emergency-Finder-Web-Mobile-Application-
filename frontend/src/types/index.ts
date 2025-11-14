// User & Authentication
export enum UserRole {
  DONOR = 'DONOR',
  RECIPIENT = 'RECIPIENT',
  HOSPITAL_ADMIN = 'HOSPITAL_ADMIN',
  ADMIN = 'ADMIN',
}

export enum BloodGroup {
  A_POSITIVE = 'A_POSITIVE',
  A_NEGATIVE = 'A_NEGATIVE',
  B_POSITIVE = 'B_POSITIVE',
  B_NEGATIVE = 'B_NEGATIVE',
  O_POSITIVE = 'O_POSITIVE',
  O_NEGATIVE = 'O_NEGATIVE',
  AB_POSITIVE = 'AB_POSITIVE',
  AB_NEGATIVE = 'AB_NEGATIVE',
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  role: UserRole;
  profileImage?: string;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DonorProfile {
  id: string;
  userId: string;
  bloodGroup: BloodGroup;
  dateOfBirth: string;
  gender: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
  weight?: number;
  lastDonationDate?: string;
  totalDonations: number;
  isEligible: boolean;
  donorCardNumber?: string;
  qrCode?: string;
  notificationEnabled: boolean;
  availabilityRadius: number;
}

export interface HospitalProfile {
  id: string;
  userId: string;
  hospitalName: string;
  registrationNumber: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
  contactNumber: string;
  emergencyNumber: string;
  email: string;
  website?: string;
  hasBloodBank: boolean;
  isVerified: boolean;
}

// Blood Request
export enum RequestStatus {
  PENDING = 'PENDING',
  FULFILLED = 'FULFILLED',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED',
}

export enum RequestUrgency {
  CRITICAL = 'CRITICAL',
  URGENT = 'URGENT',
  NORMAL = 'NORMAL',
}

export interface BloodRequest {
  id: string;
  recipientId: string;
  hospitalId?: string;
  bloodGroup: BloodGroup;
  unitsRequired: number;
  urgency: RequestUrgency;
  status: RequestStatus;
  requestLocation: string;
  latitude: number;
  longitude: number;
  searchRadius: number;
  patientName: string;
  patientAge: number;
  diagnosis?: string;
  additionalNotes?: string;
  matchedDonors?: string[];
  requestedAt: string;
  requiredBy?: string;
  fulfilledAt?: string;
  expiresAt?: string;
}

// Notifications
export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  priority: string;
  createdAt: string;
  readAt?: string;
}

// API Response
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// Form Data
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  email: string;
  password: string;
  fullName: string;
  phoneNumber: string;
  role: UserRole;
}

export interface BloodRequestFormData {
  bloodGroup: BloodGroup;
  unitsRequired: number;
  urgency: RequestUrgency;
  requestLocation: string;
  latitude: number;
  longitude: number;
  searchRadius?: number;
  patientName: string;
  patientAge: number;
  diagnosis?: string;
  additionalNotes?: string;
  hospitalId?: string;
}

export interface DonorProfileFormData {
  bloodGroup: BloodGroup;
  dateOfBirth: string;
  gender: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
  weight?: number;
  medicalHistory?: string;
  nicPassport?: string;
  availabilityRadius?: number;
}
