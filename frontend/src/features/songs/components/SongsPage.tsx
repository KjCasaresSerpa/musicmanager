import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music, Plus, Search, Edit2, Trash2, X, Loader2, Play } from 'lucide-react';
import { songService, type Song, type SongCreate } from '../services/songService';
import { artistService, type Artist } from '../../artists/services/artistService';
import { albumService, type Album } from '../../albums/services/albumService';
import { AuthProvider, useAuth } from '../../../context/AuthContext';
import { ThemeProvider, useTheme, getColors } from '../../../context/ThemeContext';
import { LangProvider, useLang } from '../../../context/LangContext';
import { Navbar } from '../../../components/common/Navbar';
import { playSound } from '../../../utils/sounds';

const SongsPageInner = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLang();
  const c = getColors(theme);
  const [songs, setSongs] = useState<Song[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSong, setEditingSong] = useState<Song | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState<SongCreate>({
    title: '', artist_id: '', album_id: '', duration_seconds: undefined,
    track_number: undefined, genre: '', is_explicit: false,
  });

  const fetchSongs = async () => {
    setIsLoading(true);
    try {
      const data = await songService.getAll({ search: search || undefined });
      setSongs(data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRelated = async () => {
    try {
      const [artistData, albumData] = await Promise.all([
        artistService.getAll(),
        albumService.getAll(),
      ]);
      setArtists(artistData.data);
      setAlbums(albumData.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchSongs();
    fetchRelated();
  }, [search]);

  const openCreate = () => {
    playSound('click');
    setEditingSong(null);
    setForm({ title: '', artist_id: '', album_id: '', duration_seconds: undefined, track_number: undefined, genre: '', is_explicit: false });
    setShowModal(true);
  };

  const openEdit = (song: Song) => {
    playSound('click');
    setEditingSong(song);
    setForm({
      title: song.title,
      artist_id: song.artist_id,
      album_id: song.album_id || '',
      duration_seconds: song.duration_seconds || undefined,
      track_number: song.track_number || undefined,
      genre: song.genre || '',
      is_explicit: song.is_explicit,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = { ...form, album_id: form.album_id || undefined };
      if (editingSong) {
        await songService.update(editingSong.id, payload);
      } else {
        await songService.create(payload);
      }
      playSound('success');
      setShowModal(false);
      fetchSongs();
    } catch (error) {
      playSound('error');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('common.confirm'))) return;
    playSound('delete');
    await songService.delete(id);
    fetchSongs();
  };

  const handlePlay = async (id: string) => {
    playSound('play');
    await songService.play(id);
    fetchSongs();
  };

  const getName = (list: any[], id: string) =>
    list.find(i => i.id === id)?.name || list.find(i => i.id === id)?.title || '—';

  const getAlbumCover = (albumId: string | null) => {
    if (!albumId) return null;
    const album = albums.find(a => a.id === albumId);
    if (album?.cover_url) return album.cover_url;
    return null;
  };

  return (
    <div style={{ minHeight: '100vh', background: c.bg }}>
      <Navbar
        currentPath="/songs"
        theme={theme}
        toggleTheme={toggleTheme}
        lang={lang}
        toggleLang={toggleLang}
        t={t}
        user={user}
        logout={logout}
        colors={c}
      />

      <div style={{ padding: '24px 28px' }}>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg, #EC4899, #F43F5E)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Music style={{ width: 22, height: 22, color: '#fff' }} />
            </div>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 700, color: c.text }}>{t('songs.title')}</h1>
              <p style={{ color: c.textMuted, fontSize: 13 }}>{songs.length} {t('songs.title').toLowerCase()}</p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={openCreate}
            style={{ background: 'linear-gradient(135deg, #EC4899, #F43F5E)', border: 'none', borderRadius: 10, padding: '10px 18px', color: '#fff', fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
          >
            <Plus style={{ width: 16, height: 16 }} />
            {t('songs.new')}
          </motion.button>
        </motion.div>

        {/* Búsqueda */}
        <div style={{ position: 'relative', marginBottom: 24 }}>
          <Search style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: c.textMuted, width: 16, height: 16 }} />
          <input
            type="text"
            placeholder={t('songs.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 10, padding: '12px 14px 12px 42px', color: c.text, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
          />
        </div>

        {/* Lista de canciones estilo Spotify */}
        <div style={{ background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 16, overflow: 'hidden' }}>

          {/* Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr 200px 150px 100px 80px 100px', padding: '12px 20px', borderBottom: '1px solid ' + c.border, background: theme === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}>
            {['#', t('songs.title'), t('songs.artist'), t('songs.album'), t('songs.genre'), t('songs.duration'), t('songs.plays')].map((h) => (
              <span key={h} style={{ color: c.textMuted, fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>{h}</span>
            ))}
          </div>

          {isLoading ? (
            <div style={{ padding: 48, display: 'flex', justifyContent: 'center' }}>
              <Loader2 style={{ width: 28, height: 28, color: '#EC4899', animation: 'spin 1s linear infinite' }} />
            </div>
          ) : songs.length === 0 ? (
            <div style={{ padding: 48, textAlign: 'center', color: c.textMuted }}>{t('songs.empty')}</div>
          ) : (
            songs.map((song, i) => {
              const cover = getAlbumCover(song.album_id);
              return (
                <motion.div
                  key={song.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  whileHover={{ background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}
                  style={{ display: 'grid', gridTemplateColumns: '40px 1fr 200px 150px 100px 80px 100px', padding: '10px 20px', borderBottom: '1px solid ' + c.border, alignItems: 'center', transition: 'background 0.15s' }}
                >
                  {/* Número / Play */}
                  <div style={{ position: 'relative', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ color: c.textMuted, fontSize: 13 }}>{i + 1}</span>
                    <motion.button
                      initial={{ opacity: 0 }}
                      whileHover={{ opacity: 1 }}
                      onClick={() => handlePlay(song.id)}
                      style={{ position: 'absolute', inset: 0, background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Play style={{ width: 14, height: 14, color: '#EC4899' }} />
                    </motion.button>
                  </div>

                  {/* Título */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {cover ? (
                      <img src={cover} alt="" style={{ width: 36, height: 36, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }} />
                    ) : (
                      <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #EC4899, #F43F5E)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Music style={{ width: 16, height: 16, color: '#fff' }} />
                      </div>
                    )}
                    <div>
                      <p style={{ color: c.text, fontWeight: 500, fontSize: 14 }}>{song.title}</p>
                      {song.is_explicit && (
                        <span style={{ fontSize: 9, background: 'rgba(239,68,68,0.2)', color: '#FCA5A5', padding: '1px 5px', borderRadius: 3, fontWeight: 600 }}>E</span>
                      )}
                    </div>
                  </div>

                  <span style={{ color: c.textSub, fontSize: 13 }}>{getName(artists, song.artist_id)}</span>
                  <span style={{ color: c.textSub, fontSize: 13 }}>{song.album_id ? getName(albums, song.album_id) : '—'}</span>
                  <span style={{ color: c.textSub, fontSize: 13 }}>{song.genre || '—'}</span>
                  <span style={{ color: c.textSub, fontSize: 13 }}>{songService.formatDuration(song.duration_seconds)}</span>

                  {/* Plays + acciones */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ color: c.textMuted, fontSize: 13, minWidth: 24 }}>{song.play_count}</span>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => openEdit(song)}
                      style={{ width: 26, height: 26, background: 'rgba(236,72,153,0.15)', border: 'none', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      <Edit2 style={{ width: 12, height: 12, color: '#EC4899' }} />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDelete(song.id)}
                      style={{ width: 26, height: 26, background: 'rgba(239,68,68,0.15)', border: 'none', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      <Trash2 style={{ width: 12, height: 12, color: '#EF4444' }} />
                    </motion.button>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              style={{ background: theme === 'dark' ? '#111' : '#fff', border: '1px solid ' + c.border, borderRadius: 20, padding: 28, width: '100%', maxWidth: 460, maxHeight: '90vh', overflowY: 'auto' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <h2 style={{ color: c.text, fontSize: 18, fontWeight: 700 }}>
                  {editingSong ? t('songs.save') : t('songs.new')}
                </h2>
                <button onClick={() => { playSound('click'); setShowModal(false); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: c.textMuted }}>
                  <X style={{ width: 20, height: 20 }} />
                </button>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ color: c.textSub, fontSize: 12, marginBottom: 5, display: 'block' }}>{t('songs.title')} *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    style={{ width: '100%', background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 8, padding: '10px 14px', color: c.text, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ color: c.textSub, fontSize: 12, marginBottom: 5, display: 'block' }}>{t('songs.artist')} *</label>
                  <select
                    required
                    value={form.artist_id}
                    onChange={(e) => setForm({ ...form, artist_id: e.target.value })}
                    style={{ width: '100%', background: theme === 'dark' ? '#1a1a1a' : '#f5f5f5', border: '1px solid ' + c.border, borderRadius: 8, padding: '10px 14px', color: c.text, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                  >
                    <option value="">Seleccionar...</option>
                    {artists.map((a) => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ color: c.textSub, fontSize: 12, marginBottom: 5, display: 'block' }}>{t('songs.album')}</label>
                  <select
                    value={form.album_id || ''}
                    onChange={(e) => setForm({ ...form, album_id: e.target.value })}
                    style={{ width: '100%', background: theme === 'dark' ? '#1a1a1a' : '#f5f5f5', border: '1px solid ' + c.border, borderRadius: 8, padding: '10px 14px', color: c.text, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                  >
                    <option value="">{t('songs.noAlbum')}</option>
                    {albums.map((a) => (
                      <option key={a.id} value={a.id}>{a.title}</option>
                    ))}
                  </select>
                </div>

                {[
                  { label: t('songs.genre'), key: 'genre', type: 'text' },
                  { label: t('songs.durationSeconds'), key: 'duration_seconds', type: 'number' },
                  { label: t('songs.trackNumber'), key: 'track_number', type: 'number' },
                ].map((field) => (
                  <div key={field.key}>
                    <label style={{ color: c.textSub, fontSize: 12, marginBottom: 5, display: 'block' }}>{field.label}</label>
                    <input
                      type={field.type}
                      value={(form as any)[field.key] || ''}
                      onChange={(e) => setForm({ ...form, [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value })}
                      style={{ width: '100%', background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 8, padding: '10px 14px', color: c.text, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>
                ))}

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input
                    type="checkbox"
                    id="explicit"
                    checked={form.is_explicit}
                    onChange={(e) => setForm({ ...form, is_explicit: e.target.checked })}
                    style={{ width: 16, height: 16, cursor: 'pointer' }}
                  />
                  <label htmlFor="explicit" style={{ color: c.textSub, fontSize: 13, cursor: 'pointer' }}>{t('songs.explicit')}</label>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isSubmitting}
                  style={{ background: 'linear-gradient(135deg, #EC4899, #F43F5E)', border: 'none', borderRadius: 10, padding: '12px', color: '#fff', fontWeight: 600, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: isSubmitting ? 0.7 : 1 }}
                >
                  {isSubmitting ? <Loader2 style={{ width: 18, height: 18 }} className="animate-spin" /> : (editingSong ? t('songs.save') : t('songs.create'))}
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const SongsPage = () => (
  <AuthProvider>
    <ThemeProvider>
      <LangProvider>
        <SongsPageInner />
      </LangProvider>
    </ThemeProvider>
  </AuthProvider>
);