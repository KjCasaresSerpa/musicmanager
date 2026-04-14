import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Disc3, Plus, Search, Edit2, Trash2, X, Loader2 } from 'lucide-react';
import { albumService, type Album, type AlbumCreate } from '../services/albumService';
import { artistService, type Artist } from '../../artists/services/artistService';
import { AuthProvider, useAuth } from '../../../context/AuthContext';
import { ThemeProvider, useTheme, getColors } from '../../../context/ThemeContext';
import { LangProvider, useLang } from '../../../context/LangContext';
import { Navbar } from '../../../components/common/Navbar';
import { playSound } from '../../../utils/sounds';

const AlbumsPageInner = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLang();
  const c = getColors(theme);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<Album | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState<AlbumCreate>({
    title: '', artist_id: '', release_year: undefined, genre: '', description: '', cover_url: '',
  });

  const fetchAlbums = async () => {
    setIsLoading(true);
    try {
      const data = await albumService.getAll({ search: search || undefined });
      setAlbums(data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchArtists = async () => {
    try {
      const data = await artistService.getAll();
      setArtists(data.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchAlbums();
    fetchArtists();
  }, [search]);

  const openCreate = () => {
    playSound('click');
    setEditingAlbum(null);
    setForm({ title: '', artist_id: '', release_year: undefined, genre: '', description: '', cover_url: '' });
    setShowModal(true);
  };

  const openEdit = (album: Album) => {
    playSound('click');
    setEditingAlbum(album);
    setForm({
      title: album.title,
      artist_id: album.artist_id,
      release_year: album.release_year || undefined,
      genre: album.genre || '',
      description: album.description || '',
      cover_url: album.cover_url || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingAlbum) {
        await albumService.update(editingAlbum.id, form);
      } else {
        await albumService.create(form);
      }
      playSound('success');
      setShowModal(false);
      fetchAlbums();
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
    await albumService.delete(id);
    fetchAlbums();
  };

  const getArtistName = (artist_id: string) =>
    artists.find(a => a.id === artist_id)?.name || '—';

  const getAlbumCover = (album: Album) => {
    if (album.cover_url) return album.cover_url;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(album.title)}&size=300&background=3B82F6&color=fff&bold=true`;
  };

  return (
    <div style={{ minHeight: '100vh', background: c.bg }}>
      <Navbar
        currentPath="/albums"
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
            <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Disc3 style={{ width: 22, height: 22, color: '#fff' }} />
            </div>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 700, color: c.text }}>{t('albums.title')}</h1>
              <p style={{ color: c.textMuted, fontSize: 13 }}>{albums.length} {t('albums.title').toLowerCase()}</p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={openCreate}
            style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', border: 'none', borderRadius: 10, padding: '10px 18px', color: '#fff', fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
          >
            <Plus style={{ width: 16, height: 16 }} />
            {t('albums.new')}
          </motion.button>
        </motion.div>

        {/* Búsqueda */}
        <div style={{ position: 'relative', marginBottom: 24 }}>
          <Search style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: c.textMuted, width: 16, height: 16 }} />
          <input
            type="text"
            placeholder={t('albums.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 10, padding: '12px 14px 12px 42px', color: c.text, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
          />
        </div>

        {/* Grid de álbumes */}
        {isLoading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
            {[...Array(8)].map((_, i) => (
              <div key={i} style={{ background: c.bgCard, borderRadius: 16, height: 220 }} />
            ))}
          </div>
        ) : albums.length === 0 ? (
          <div style={{ textAlign: 'center', color: c.textMuted, padding: 48 }}>{t('albums.empty')}</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
            {albums.map((album, i) => (
              <motion.div
                key={album.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4 }}
                style={{ background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 16, overflow: 'hidden', cursor: 'pointer' }}
              >
                {/* Portada */}
                <div style={{ position: 'relative', paddingTop: '100%' }}>
                  <img
                    src={getAlbumCover(album)}
                    alt={album.title}
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                  >
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => openEdit(album)}
                      style={{ width: 36, height: 36, background: 'rgba(59,130,246,0.8)', border: 'none', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      <Edit2 style={{ width: 16, height: 16, color: '#fff' }} />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDelete(album.id)}
                      style={{ width: 36, height: 36, background: 'rgba(239,68,68,0.8)', border: 'none', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      <Trash2 style={{ width: 16, height: 16, color: '#fff' }} />
                    </motion.button>
                  </motion.div>
                </div>

                {/* Info */}
                <div style={{ padding: '12px 14px' }}>
                  <p style={{ color: c.text, fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{album.title}</p>
                  <p style={{ color: c.textMuted, fontSize: 12, marginBottom: 6 }}>{getArtistName(album.artist_id)}</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    {album.genre && (
                      <span style={{ fontSize: 11, background: 'rgba(59,130,246,0.15)', color: '#3B82F6', padding: '2px 8px', borderRadius: 99, fontWeight: 500 }}>
                        {album.genre}
                      </span>
                    )}
                    {album.release_year && (
                      <span style={{ fontSize: 11, color: c.textMuted }}>{album.release_year}</span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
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
                  {editingAlbum ? t('albums.save') : t('albums.new')}
                </h2>
                <button onClick={() => { playSound('click'); setShowModal(false); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: c.textMuted }}>
                  <X style={{ width: 20, height: 20 }} />
                </button>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ color: c.textSub, fontSize: 12, marginBottom: 5, display: 'block' }}>Título *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    style={{ width: '100%', background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 8, padding: '10px 14px', color: c.text, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ color: c.textSub, fontSize: 12, marginBottom: 5, display: 'block' }}>{t('albums.artist')} *</label>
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

                {[
                  { label: t('albums.description'), key: 'genre', type: 'text', placeholder: 'Rock, Pop...' },
                  { label: t('albums.year'), key: 'release_year', type: 'number' },
                  { label: t('albums.coverUrl'), key: 'cover_url', type: 'text' },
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

                <div>
                  <label style={{ color: c.textSub, fontSize: 12, marginBottom: 5, display: 'block' }}>{t('albums.description')}</label>
                  <textarea
                    value={form.description || ''}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows={3}
                    style={{ width: '100%', background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 8, padding: '10px 14px', color: c.text, fontSize: 13, outline: 'none', resize: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isSubmitting}
                  style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', border: 'none', borderRadius: 10, padding: '12px', color: '#fff', fontWeight: 600, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: isSubmitting ? 0.7 : 1 }}
                >
                  {isSubmitting ? <Loader2 style={{ width: 18, height: 18 }} className="animate-spin" /> : (editingAlbum ? t('albums.save') : t('albums.create'))}
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const AlbumsPage = () => (
  <AuthProvider>
    <ThemeProvider>
      <LangProvider>
        <AlbumsPageInner />
      </LangProvider>
    </ThemeProvider>
  </AuthProvider>
);