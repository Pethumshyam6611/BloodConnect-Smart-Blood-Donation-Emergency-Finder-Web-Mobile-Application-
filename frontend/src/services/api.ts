import axios, { AxiosInstance, AxiosError } from 'axios';
import { ApiResponse } from '@/types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiService {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response) => response.data,
      (error: AxiosError<ApiResponse>) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error.response?.data || { success: false, message: 'Network error' });
      }
    );
  }

  // Auth
  async login(email: string, password: string) {
    return this.axiosInstance.post('/auth/login', { email, password });
  }

  async register(data: any) {
    return this.axiosInstance.post('/auth/register', data);
  }

  async getMe() {
    return this.axiosInstance.get('/auth/me');
  }

  async updateProfile(data: any) {
    return this.axiosInstance.patch('/auth/profile', data);
  }

  async changePassword(currentPassword: string, newPassword: string) {
    return this.axiosInstance.post('/auth/change-password', {
      currentPassword,
      newPassword,
    });
  }

  // Donor
  async createDonorProfile(data: any) {
    return this.axiosInstance.post('/donors/profile', data);
  }

  async getDonorProfile() {
    return this.axiosInstance.get('/donors/profile');
  }

  async getDonationHistory() {
    return this.axiosInstance.get('/donors/history');
  }

  async getDonorAppointments() {
    return this.axiosInstance.get('/donors/appointments');
  }

  async toggleDonorAvailability() {
    return this.axiosInstance.patch('/donors/toggle-availability');
  }

  // Blood Requests
  async createBloodRequest(data: any) {
    return this.axiosInstance.post('/requests', data);
  }

  async getBloodRequests(params?: any) {
    return this.axiosInstance.get('/requests', { params });
  }

  async getBloodRequest(id: string) {
    return this.axiosInstance.get(`/requests/${id}`);
  }

  async updateRequestStatus(id: string, status: string) {
    return this.axiosInstance.patch(`/requests/${id}/status`, { status });
  }

  async respondToRequest(id: string, willing: boolean, message?: string) {
    return this.axiosInstance.post(`/requests/${id}/respond`, { willing, message });
  }

  // Notifications
  async getNotifications(limit = 50, offset = 0) {
    return this.axiosInstance.get('/notifications', { params: { limit, offset } });
  }

  async markNotificationAsRead(id: string) {
    return this.axiosInstance.patch(`/notifications/${id}/read`);
  }

  async markAllNotificationsAsRead() {
    return this.axiosInstance.patch('/notifications/read-all');
  }

  async registerDeviceToken(token: string, platform: string) {
    return this.axiosInstance.post('/notifications/device-token', { token, platform });
  }
}

export const api = new ApiService();
export default api;
