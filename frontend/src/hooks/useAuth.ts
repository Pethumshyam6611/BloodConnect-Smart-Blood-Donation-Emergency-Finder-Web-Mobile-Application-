import { create } from 'zustand';
import { User, DonorProfile, HospitalProfile } from '@/types';
import api from '@/services/api';
import { socketService } from '@/services/socket';

interface AuthState {
  user: User | null;
  donorProfile: DonorProfile | null;
  hospitalProfile: HospitalProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  updateUser: (data: Partial<User>) => Promise<void>;
}

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  donorProfile: null,
  hospitalProfile: null,
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.login(email, password);
      const { token, user } = response.data;

      localStorage.setItem('token', token);
      set({ user, isAuthenticated: true, isLoading: false });

      // Connect to socket
      socketService.connect(user.id);
    } catch (error: any) {
      set({ error: error.message || 'Login failed', isLoading: false });
      throw error;
    }
  },

  register: async (data: any) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.register(data);
      const { token, user } = response.data;

      localStorage.setItem('token', token);
      set({ user, isAuthenticated: true, isLoading: false });

      socketService.connect(user.id);
    } catch (error: any) {
      set({ error: error.message || 'Registration failed', isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    socketService.disconnect();
    set({ user: null, isAuthenticated: false, donorProfile: null, hospitalProfile: null });
  },

  fetchUser: async () => {
    if (!localStorage.getItem('token')) {
      set({ isAuthenticated: false });
      return;
    }

    set({ isLoading: true });
    try {
      const response = await api.getMe();
      const { user } = response.data;

      set({
        user,
        donorProfile: user.donorProfile || null,
        hospitalProfile: user.hospitalProfile || null,
        isAuthenticated: true,
        isLoading: false,
      });

      if (!socketService.isConnected()) {
        socketService.connect(user.id);
      }
    } catch (error) {
      localStorage.removeItem('token');
      set({ isAuthenticated: false, isLoading: false });
    }
  },

  updateUser: async (data: Partial<User>) => {
    try {
      const response = await api.updateProfile(data);
      set({ user: response.data.user });
    } catch (error: any) {
      throw error;
    }
  },
}));
