import api from '../../../services/api';

export const chartsService = {
  async getSongsData() {
    const response = await api.get('/api/v1/songs/', { params: { limit: 100 } });
    return response.data.data;
  },

  async getArtistsData() {
    const response = await api.get('/api/v1/artists/', { params: { limit: 100 } });
    return response.data.data;
  },

  async getAlbumsData() {
    const response = await api.get('/api/v1/albums/', { params: { limit: 100 } });
    return response.data.data;
  },

  // Agrupa canciones por género
  groupByGenre(songs: any[]) {
    const groups: Record<string, number> = {};
    songs.forEach((song) => {
      const genre = song.genre || 'Sin género';
      groups[genre] = (groups[genre] || 0) + 1;
    });
    return Object.entries(groups).map(([name, value]) => ({ name, value }));
  },

  // Top canciones por plays
  topSongsByPlays(songs: any[], limit = 5) {
    return songs
      .sort((a, b) => b.play_count - a.play_count)
      .slice(0, limit)
      .map((song) => ({ name: song.title, plays: song.play_count }));
  },

  // Álbumes por año
  albumsByYear(albums: any[]) {
    const groups: Record<string, number> = {};
    albums.forEach((album) => {
      const year = album.release_year?.toString() || 'Sin año';
      groups[year] = (groups[year] || 0) + 1;
    });
    return Object.entries(groups)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, value]) => ({ name, value }));
  },
};