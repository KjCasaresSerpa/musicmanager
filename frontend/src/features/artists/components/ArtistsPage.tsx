import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic2, Plus, Search, Edit2, Trash2, X, Loader2 } from 'lucide-react';
import { artistService, type Artist, type ArtistCreate } from '../services/artistService';
import { AuthProvider, useAuth } from '../../../context/AuthContext';
import { ThemeProvider, useTheme, getColors } from '../../../context/ThemeContext';
import { LangProvider, useLang } from '../../../context/LangContext';
import { Navbar } from '../../../components/common/Navbar';
import { playSound } from '../../../utils/sounds';

const ArtistsPageInner = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLang();
  const c = getColors(theme);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingArtist, setEditingArtist] = useState<Artist | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState<ArtistCreate>({
    name: '', bio: '', country: '', genre: '', formed_year: undefined, image_url: '',
  });

  const fetchArtists = async () => {
    setIsLoading(true);
    try {
      const data = await artistService.getAll({ search: search || undefined });
      setArtists(data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchArtists(); }, [search]);

  const openCreate = () => {
    playSound('click');
    setEditingArtist(null);
    setForm({ name: '', bio: '', country: '', genre: '', formed_year: undefined, image_url: '' });
    setShowModal(true);
  };

  const openEdit = (artist: Artist) => {
    playSound('click');
    setEditingArtist(artist);
    setForm({
      name: artist.name,
      bio: artist.bio || '',
      country: artist.country || '',
      genre: artist.genre || '',
      formed_year: artist.formed_year || undefined,
      image_url: artist.image_url || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingArtist) {
        await artistService.update(editingArtist.id, form);
      } else {
        await artistService.create(form);
      }
      playSound('success');
      setShowModal(false);
      fetchArtists();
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
    await artistService.delete(id);
    fetchArtists();
  };

  const getArtistImage = (artist: Artist) => {
    if (artist.image_url) return artist.image_url;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(artist.name)}&size=200&background=8B5CF6&color=fff&bold=true`;
  };

  return (
    <div style={{ minHeight: '100vh', background: c.bg }}>
      <Navbar
        currentPath="/artists"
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
            <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mic2 style={{ width: 22, height: 22, color: '#fff' }} />
            </div>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 700, color: c.text }}>{t('artists.title')}</h1>
              <p style={{ color: c.textMuted, fontSize: 13 }}>{artists.length} {t('artists.title').toLowerCase()}</p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={openCreate}
            style={{ background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', border: 'none', borderRadius: 10, padding: '10px 18px', color: '#fff', fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
          >
            <Plus style={{ width: 16, height: 16 }} />
            {t('artists.new')}
          </motion.button>
        </motion.div>

        {/* Búsqueda */}
        <div style={{ position: 'relative', marginBottom: 24 }}>
          <Search style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: c.textMuted, width: 16, height: 16 }} />
          <input
            type="text"
            placeholder={t('artists.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 10, padding: '12px 14px 12px 42px', color: c.text, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
          />
        </div>

        {/* Grid de artistas */}
        {isLoading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
            {[...Array(8)].map((_, i) => (
              <div key={i} style={{ background: c.bgCard, borderRadius: 16, height: 240 }} />
            ))}
          </div>
        ) : artists.length === 0 ? (
          <div style={{ textAlign: 'center', color: c.textMuted, padding: 48 }}>{t('artists.empty')}</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
            {artists.map((artist, i) => (
              <motion.div
                key={artist.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4 }}
                style={{ background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 16, overflow: 'hidden', cursor: 'pointer' }}
              >
                {/* Imagen */}
                <div style={{ position: 'relative', paddingTop: '100%' }}>
                  <img
                    src={getArtistImage(artist)}
                    alt={artist.name}
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  {/* Overlay con acciones */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                  >
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => openEdit(artist)}
                      style={{ width: 36, height: 36, background: 'rgba(139,92,246,0.8)', border: 'none', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      <Edit2 style={{ width: 16, height: 16, color: '#fff' }} />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDelete(artist.id)}
                      style={{ width: 36, height: 36, background: 'rgba(239,68,68,0.8)', border: 'none', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      <Trash2 style={{ width: 16, height: 16, color: '#fff' }} />
                    </motion.button>
                  </motion.div>
                </div>

                {/* Info */}
                <div style={{ padding: '12px 14px' }}>
                  <p style={{ color: c.text, fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{artist.name}</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    {artist.genre && (
                      <span style={{ fontSize: 11, background: 'rgba(139,92,246,0.15)', color: '#8B5CF6', padding: '2px 8px', borderRadius: 99, fontWeight: 500 }}>
                        {artist.genre}
                      </span>
                    )}
                    {artist.formed_year && (
                      <span style={{ fontSize: 11, color: c.textMuted }}>{artist.formed_year}</span>
                    )}
                  </div>
                  {artist.country && (
                    <p style={{ color: c.textMuted, fontSize: 11, marginTop: 4 }}>🌍 {artist.country}</p>
                  )}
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
                  {editingArtist ? t('artists.edit') : t('artists.new')}
                </h2>
                <button onClick={() => { playSound('click'); setShowModal(false); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: c.textMuted }}>
                  <X style={{ width: 20, height: 20 }} />
                </button>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { label: t('artists.name') + ' *', key: 'name', type: 'text', required: true },
                  { label: t('artists.genre'), key: 'genre', type: 'text' },
                  { label: t('artists.country'), key: 'country', type: 'text' },
                  { label: t('artists.year'), key: 'formed_year', type: 'number' },
                  { label: t('artists.imageUrl'), key: 'image_url', type: 'text' },
                ].map((field) => (
                  <div key={field.key}>
                    <label style={{ color: c.textSub, fontSize: 12, marginBottom: 5, display: 'block' }}>{field.label}</label>
                    <input
                      type={field.type}
                      required={field.required}
                      value={(form as any)[field.key] || ''}
                      onChange={(e) => setForm({ ...form, [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value })}
                      style={{ width: '100%', background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 8, padding: '10px 14px', color: c.text, fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>
                ))}

                <div>
                  <label style={{ color: c.textSub, fontSize: 12, marginBottom: 5, display: 'block' }}>{t('artists.bio')}</label>
                  <textarea
                    value={form.bio || ''}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    rows={3}
                    style={{ width: '100%', background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 8, padding: '10px 14px', color: c.text, fontSize: 13, outline: 'none', resize: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isSubmitting}
                  style={{ background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', border: 'none', borderRadius: 10, padding: '12px', color: '#fff', fontWeight: 600, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: isSubmitting ? 0.7 : 1 }}
                >
                  {isSubmitting ? <Loader2 style={{ width: 18, height: 18 }} className="animate-spin" /> : (editingArtist ? t('artists.save') : t('artists.create'))}
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const ArtistsPage = () => (
  <AuthProvider>
    <ThemeProvider>
      <LangProvider>
        <ArtistsPageInner />
      </LangProvider>
    </ThemeProvider>
  </AuthProvider>
);