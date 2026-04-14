import api from '../../../services/api';

export interface Artist {
  id: string;
  name: string;
  bio: string | null;
  country: string | null;
  genre: string | null;
  formed_year: number | null;
  image_url: string | null;
  created_at: string;
}

export interface ArtistCreate {
  name: string;
  bio?: string;
  country?: string;
  genre?: string;
  formed_year?: number;
  image_url?: string;
}

export const artistService = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    genre?: string;
    country?: string;
  }) {
    const response = await api.get('/api/v1/artists/', { params });
    return response.data;
  },

  async getById(id: string) {
    const response = await api.get(`/api/v1/artists/${id}`);
    return response.data.data;
  },

  async create(data: ArtistCreate) {
    const response = await api.post('/api/v1/artists/', data);
    return response.data.data;
  },

  async update(id: string, data: Partial<ArtistCreate>) {
    const response = await api.patch(`/api/v1/artists/${id}`, data);
    return response.data.data;
  },

  async delete(id: string) {
    await api.delete(`/api/v1/artists/${id}`);
  },
};
// Imagen de placeholder para artistas sin foto
export const getArtistImage = (name: string, imageUrl?: string | null) => {
  if (imageUrl) return imageUrl;
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=400&background=8B5CF6&color=fff&bold=true&format=svg`;
};