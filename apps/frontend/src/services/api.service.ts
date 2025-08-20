import axios, { AxiosInstance, AxiosError } from 'axios';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.api.interceptors.request.use(
      (config) => {
        // Add auth token if exists
        const token = localStorage.getItem('auth_token');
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
    this.api.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response) {
          // Server responded with error
          console.error('API Error:', error.response.data);
          
          // Handle specific error codes
          switch (error.response.status) {
            case 401:
              // Unauthorized - redirect to login
              localStorage.removeItem('auth_token');
              window.location.href = '/';
              break;
            case 403:
              // Forbidden
              console.error('Access forbidden');
              break;
            case 404:
              // Not found
              console.error('Resource not found');
              break;
            case 500:
              // Server error
              console.error('Server error');
              break;
          }
        } else if (error.request) {
          // Request made but no response
          console.error('Network error:', error.message);
        } else {
          // Something else happened
          console.error('Error:', error.message);
        }
        
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(nickname: string) {
    const response = await this.api.post('/auth/login', { nickname });
    return response.data;
  }

  async logout() {
    const response = await this.api.post('/auth/logout');
    return response.data;
  }

  async validateSession() {
    const response = await this.api.get('/auth/validate');
    return response.data;
  }

  // Room endpoints
  async getRooms() {
    const response = await this.api.get('/rooms');
    return response.data;
  }

  async getRoom(roomId: string) {
    const response = await this.api.get(`/rooms/${roomId}`);
    return response.data;
  }

  async createRoom(data: {
    title: string;
    maxPlayers: number;
    isPrivate: boolean;
    password?: string;
  }) {
    const response = await this.api.post('/rooms', data);
    return response.data;
  }

  async joinRoom(roomId: string, password?: string) {
    const response = await this.api.post(`/rooms/${roomId}/join`, { password });
    return response.data;
  }

  async leaveRoom(roomId: string) {
    const response = await this.api.post(`/rooms/${roomId}/leave`);
    return response.data;
  }

  // Game endpoints
  async getGameState(roomId: string) {
    const response = await this.api.get(`/games/${roomId}/state`);
    return response.data;
  }

  async submitMission(roomId: string, missionId: string, result: any) {
    const response = await this.api.post(`/games/${roomId}/missions/${missionId}`, { result });
    return response.data;
  }

  async vote(roomId: string, targetUserId: string) {
    const response = await this.api.post(`/games/${roomId}/vote`, { targetUserId });
    return response.data;
  }

  // Stats endpoints
  async getUserStats(userId: string) {
    const response = await this.api.get(`/stats/users/${userId}`);
    return response.data;
  }

  async getLeaderboard() {
    const response = await this.api.get('/stats/leaderboard');
    return response.data;
  }
}

export default new ApiService();