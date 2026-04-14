import api from '../../../services/api';

export interface DashboardStats {
  total_songs: number;
  total_artists: number;
  total_albums: number;
  total_users: number;
  total_plays: number;
  explicit_songs: number;
}

export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    const response = await api.get('/api/v1/users/dashboard/stats');
    return response.data.data;
  },
};