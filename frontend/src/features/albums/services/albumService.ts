import api from '../../../services/api';

export interface Album {
  id: string;
  title: string;
  artist_id: string;
  release_year: number | null;
  genre: string | null;
  cover_url: string | null;
  description: string | null;
  created_at: string;
}

export interface AlbumCreate {
  title: string;
  artist_id: string;
  release_year?: number;
  genre?: string;
  cover_url?: string;
  description?: string;
}

export const albumService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    artist_id?: string;
    genre?: string;
    release_year?: number;
  }) {
    const response = await api.get('/api/v1/albums/', { params });
    return response.data;
  },

  async getById(id: string) {
    const response = await api.get(`/api/v1/albums/${id}`);
    return response.data.data;
  },

  async create(data: AlbumCreate) {
    const response = await api.post('/api/v1/albums/', data);
    return response.data.data;
  },

  async update(id: string, data: Partial<AlbumCreate>) {
    const response = await api.patch(`/api/v1/albums/${id}`, data);
    return response.data.data;
  },

  async delete(id: string) {
    await api.delete(`/api/v1/albums/${id}`);
  },
};
