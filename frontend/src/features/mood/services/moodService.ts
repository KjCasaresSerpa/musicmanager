import api from '../../../services/api';

export type MoodType = 'relaxed' | 'energetic' | 'melancholic' | 'happy' | 'focused';

export interface MoodConfig {
  id: MoodType;
  label: string;
  labelEn: string;
  emoji: string;
  color: string;
  gradient: string;
  description: string;
  descriptionEn: string;
}

export const MOODS: MoodConfig[] = [
  {
    id: 'relaxed',
    label: 'Relajado',
    labelEn: 'Relaxed',
    emoji: '😌',
    color: '#3B82F6',
    gradient: 'linear-gradient(135deg, #3B82F6, #06B6D4)',
    description: 'Jazz, Ambient, Lo-fi',
    descriptionEn: 'Jazz, Ambient, Lo-fi',
  },
  {
    id: 'energetic',
    label: 'Energético',
    labelEn: 'Energetic',
    emoji: '🔥',
    color: '#EF4444',
    gradient: 'linear-gradient(135deg, #EF4444, #F97316)',
    description: 'Rock, Electrónica, Trap',
    descriptionEn: 'Rock, Electronic, Trap',
  },
  {
    id: 'melancholic',
    label: 'Melancólico',
    labelEn: 'Melancholic',
    emoji: '🌧️',
    color: '#8B5CF6',
    gradient: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
    description: 'Indie, Soul, Blues',
    descriptionEn: 'Indie, Soul, Blues',
  },
  {
    id: 'happy',
    label: 'Feliz',
    labelEn: 'Happy',
    emoji: '🎉',
    color: '#F59E0B',
    gradient: 'linear-gradient(135deg, #F59E0B, #10B981)',
    description: 'Pop, Funk, Reggaeton',
    descriptionEn: 'Pop, Funk, Reggaeton',
  },
  {
    id: 'focused',
    label: 'Concentrado',
    labelEn: 'Focused',
    emoji: '🧠',
    color: '#10B981',
    gradient: 'linear-gradient(135deg, #10B981, #3B82F6)',
    description: 'Clásica, Instrumental',
    descriptionEn: 'Classical, Instrumental',
  },
];

export const moodService = {
  async getRecommendations(mood: MoodType) {
    const response = await api.get(`/api/v1/songs/mood/${mood}`);
    return response.data.data;
  },
};