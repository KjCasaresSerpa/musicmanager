import api from '../../../services/api';

export interface Song {
  id: string;
  title: string;
  artist_id: string;
  album_id: string | null;
  duration_seconds: number | null;
  track_number: number | null;
  genre: string | null;
  is_explicit: boolean;
  play_count: number;
  created_at: string;
}

export interface SongCreate {
  title: string;
  artist_id: string;
  album_id?: string;
  duration_seconds?: number;
  track_number?: number;
  genre?: string;
  is_explicit?: boolean;
}

export const songService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    artist_id?: string;
    album_id?: string;
    genre?: string;
    is_explicit?: boolean;
  }) {
    const response = await api.get('/api/v1/songs/', { params });
    return response.data;
  },

  async create(data: SongCreate) {
    const response = await api.post('/api/v1/songs/', data);
    return response.data.data;
  },

  async update(id: string, data: Partial<SongCreate>) {
    const response = await api.patch(`/api/v1/songs/${id}`, data);
    return response.data.data;
  },

  async delete(id: string) {
    await api.delete(`/api/v1/songs/${id}`);
  },

  async play(id: string) {
    await api.post(`/api/v1/songs/${id}/play`);
  },

  formatDuration(seconds: number | null): string {
    if (!seconds) return '—';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  },
};