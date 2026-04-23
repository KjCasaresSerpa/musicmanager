import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music, Mic2, Disc3, ArrowLeft, Loader2 } from 'lucide-react';
import { MOODS, moodService, type MoodType, type MoodConfig } from '../services/moodService';
import { AuthProvider, useAuth } from '../../../context/AuthContext';
import { ThemeProvider, useTheme, getColors } from '../../../context/ThemeContext';
import { LangProvider, useLang } from '../../../context/LangContext';
import { Navbar } from '../../../components/common/Navbar';

const MoodSelectorInner = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLang();
  const c = getColors(theme);
  const [selectedMood, setSelectedMood] = useState<MoodConfig | null>(null);
  const [recommendations, setRecommendations] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleMoodSelect = async (mood: MoodConfig) => {
    setSelectedMood(mood);
    setIsLoading(true);
    try {
      const data = await moodService.getRecommendations(mood.id as MoodType);
      setRecommendations(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getArtistImage = (artist: any) => {
    if (artist.image_url) return artist.image_url;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(artist.name)}&size=200&background=8B5CF6&color=fff&bold=true`;
  };

  const getAlbumCover = (album: any) => {
    if (album.cover_url) return album.cover_url;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(album.title)}&size=200&background=3B82F6&color=fff&bold=true`;
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return '—';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{ minHeight: '100vh', background: c.bg }}>
      <Navbar
        currentPath="/discover"
        theme={theme}
        toggleTheme={toggleTheme}
        lang={lang}
        toggleLang={toggleLang}
        t={t}
        user={user}
        logout={logout}
        colors={c}
      />

      <div style={{ padding: '32px 28px' }}>
        <AnimatePresence mode="wait">
          {!selectedMood ? (
            <motion.div
              key="selector"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Header */}
              <div style={{ textAlign: 'center', marginBottom: 48 }}>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                  style={{ fontSize: 64, marginBottom: 16 }}
                >
                  🎵
                </motion.div>
                <h1 style={{ fontSize: 36, fontWeight: 800, color: c.text, marginBottom: 12 }}>
                  {lang === 'es' ? '¿Cómo te sientes hoy?' : 'How are you feeling today?'}
                </h1>
                <p style={{ color: c.textMuted, fontSize: 16 }}>
                  {lang === 'es'
                    ? 'Elige tu estado de ánimo y descubre música perfecta para ti'
                    : 'Choose your mood and discover perfect music for you'}
                </p>
              </div>

              {/* Mood Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, maxWidth: 1000, margin: '0 auto' }}>
                {MOODS.map((mood, i) => (
                  <motion.button
                    key={mood.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    whileHover={{ scale: 1.05, y: -8 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleMoodSelect(mood)}
                    style={{
                      background: mood.gradient,
                      border: 'none',
                      borderRadius: 20,
                      padding: '32px 24px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 12,
                      boxShadow: `0 8px 32px ${mood.color}40`,
                    }}
                  >
                    <span style={{ fontSize: 48 }}>{mood.emoji}</span>
                    <span style={{ color: '#fff', fontWeight: 700, fontSize: 18 }}>
                      {lang === 'es' ? mood.label : mood.labelEn}
                    </span>
                    <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>
                      {lang === 'es' ? mood.description : mood.descriptionEn}
                    </span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Header resultados */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { setSelectedMood(null); setRecommendations(null); }}
                  style={{ background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 10, padding: '8px 14px', color: c.text, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}
                >
                  <ArrowLeft style={{ width: 16, height: 16 }} />
                  {lang === 'es' ? 'Cambiar mood' : 'Change mood'}
                </motion.button>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 48, height: 48, background: selectedMood.gradient, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
                    {selectedMood.emoji}
                  </div>
                  <div>
                    <h1 style={{ fontSize: 24, fontWeight: 700, color: c.text }}>
                      {lang === 'es' ? `Música para cuando estás ${selectedMood.label.toLowerCase()}` : `Music for when you're ${selectedMood.labelEn.toLowerCase()}`}
                    </h1>
                    <p style={{ color: c.textMuted, fontSize: 13 }}>
                      {lang === 'es' ? selectedMood.description : selectedMood.descriptionEn}
                    </p>
                  </div>
                </div>
              </div>

              {isLoading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
                  <Loader2 style={{ width: 40, height: 40, color: selectedMood.color, animation: 'spin 1s linear infinite' }} />
                </div>
              ) : recommendations && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>

                  {/* Artistas */}
                  {recommendations.artists?.length > 0 && (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                        <Mic2 style={{ width: 18, height: 18, color: selectedMood.color }} />
                        <h2 style={{ fontSize: 18, fontWeight: 700, color: c.text }}>
                          {lang === 'es' ? 'Artistas recomendados' : 'Recommended artists'}
                        </h2>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 }}>
                        {recommendations.artists.map((artist: any, i: number) => (
                          <motion.div
                            key={artist.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            whileHover={{ y: -4 }}
                            style={{ background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 14, overflow: 'hidden' }}
                          >
                            <img
                              src={getArtistImage(artist)}
                              alt={artist.name}
                              style={{ width: '100%', aspectRatio: '1', objectFit: 'cover' }}
                            />
                            <div style={{ padding: '10px 12px' }}>
                              <p style={{ color: c.text, fontWeight: 600, fontSize: 13 }}>{artist.name}</p>
                              {artist.genre && (
                                <span style={{ fontSize: 11, background: selectedMood.color + '20', color: selectedMood.color, padding: '2px 8px', borderRadius: 99, fontWeight: 500 }}>
                                  {artist.genre}
                                </span>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Álbumes */}
                  {recommendations.albums?.length > 0 && (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                        <Disc3 style={{ width: 18, height: 18, color: selectedMood.color }} />
                        <h2 style={{ fontSize: 18, fontWeight: 700, color: c.text }}>
                          {lang === 'es' ? 'Álbumes para este mood' : 'Albums for this mood'}
                        </h2>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 }}>
                        {recommendations.albums.map((album: any, i: number) => (
                          <motion.div
                            key={album.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            whileHover={{ y: -4 }}
                            style={{ background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 14, overflow: 'hidden' }}
                          >
                            <img
                              src={getAlbumCover(album)}
                              alt={album.title}
                              style={{ width: '100%', aspectRatio: '1', objectFit: 'cover' }}
                            />
                            <div style={{ padding: '10px 12px' }}>
                              <p style={{ color: c.text, fontWeight: 600, fontSize: 13 }}>{album.title}</p>
                              {album.release_year && (
                                <p style={{ color: c.textMuted, fontSize: 11 }}>{album.release_year}</p>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Canciones */}
                  {recommendations.songs?.length > 0 && (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                        <Music style={{ width: 18, height: 18, color: selectedMood.color }} />
                        <h2 style={{ fontSize: 18, fontWeight: 700, color: c.text }}>
                          {lang === 'es' ? 'Canciones perfectas' : 'Perfect songs'}
                        </h2>
                      </div>
                      <div style={{ background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 14, overflow: 'hidden' }}>
                        {recommendations.songs.map((song: any, i: number) => (
                          <motion.div
                            key={song.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: i * 0.04 }}
                            whileHover={{ background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}
                            style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', borderBottom: i < recommendations.songs.length - 1 ? '1px solid ' + c.border : 'none', transition: 'background 0.15s' }}
                          >
                            <span style={{ color: c.textMuted, fontSize: 13, width: 20, textAlign: 'center' }}>{i + 1}</span>
                            <div style={{ width: 40, height: 40, background: selectedMood.gradient, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                              <Music style={{ width: 18, height: 18, color: '#fff' }} />
                            </div>
                            <div style={{ flex: 1 }}>
                              <p style={{ color: c.text, fontWeight: 500, fontSize: 14 }}>{song.title}</p>
                              <p style={{ color: c.textMuted, fontSize: 12 }}>{song.genre}</p>
                            </div>
                            <span style={{ color: c.textMuted, fontSize: 13 }}>{formatDuration(song.duration_seconds)}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sin resultados */}
                  {recommendations.artists?.length === 0 && recommendations.albums?.length === 0 && recommendations.songs?.length === 0 && (
                    <div style={{ textAlign: 'center', padding: 60 }}>
                      <p style={{ fontSize: 48, marginBottom: 16 }}>🎵</p>
                      <p style={{ color: c.text, fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
                        {lang === 'es' ? 'Sin resultados aún' : 'No results yet'}
                      </p>
                      <p style={{ color: c.textMuted, fontSize: 14 }}>
                        {lang === 'es'
                          ? 'Agrega canciones con géneros como ' + selectedMood.description
                          : 'Add songs with genres like ' + selectedMood.descriptionEn}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export const MoodSelector = () => (
  <AuthProvider>
    <ThemeProvider>
      <LangProvider>
        <MoodSelectorInner />
      </LangProvider>
    </ThemeProvider>
  </AuthProvider>
);