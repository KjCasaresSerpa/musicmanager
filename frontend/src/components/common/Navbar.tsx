import { motion } from 'framer-motion';
import { Music, Sun, Moon, LogOut } from 'lucide-react';

type Colors = {
  bg: string;
  bgCard: string;
  bgNav: string;
  border: string;
  text: string;
  textMuted: string;
  textSub: string;
};

type Props = {
  currentPath?: string;
  theme: string;
  toggleTheme: () => void;
  lang: string;
  toggleLang: () => void;
  t: (key: string) => string;
  user: any;
  logout: () => void;
  colors: Colors;
};

export function Navbar(props: Props) {
  const { currentPath, theme, toggleTheme, lang, toggleLang, t, user, logout, colors } = props;

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 28px',
        borderBottom: '1px solid ' + colors.border,
        background: colors.bgNav,
        backdropFilter: 'blur(20px)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Music style={{ width: 16, height: 16, color: '#fff' }} />
        </div>
        <span style={{ color: colors.text, fontWeight: 700, fontSize: 16 }}>MusicManager</span>
      </div>

      <div style={{ display: 'flex', gap: 4 }}>
        <a href="/dashboard" style={{ color: currentPath === '/dashboard' ? '#8B5CF6' : colors.textSub, fontSize: 13, textDecoration: 'none', padding: '6px 12px', borderRadius: 8 }}>{t('nav.dashboard')}</a>
        <a href="/artists" style={{ color: currentPath === '/artists' ? '#8B5CF6' : colors.textSub, fontSize: 13, textDecoration: 'none', padding: '6px 12px', borderRadius: 8 }}>{t('nav.artists')}</a>
        <a href="/albums" style={{ color: currentPath === '/albums' ? '#8B5CF6' : colors.textSub, fontSize: 13, textDecoration: 'none', padding: '6px 12px', borderRadius: 8 }}>{t('nav.albums')}</a>
        <a href="/songs" style={{ color: currentPath === '/songs' ? '#8B5CF6' : colors.textSub, fontSize: 13, textDecoration: 'none', padding: '6px 12px', borderRadius: 8 }}>{t('nav.songs')}</a>
        <a href="/users" style={{ color: currentPath === '/users' ? '#8B5CF6' : colors.textSub, fontSize: 13, textDecoration: 'none', padding: '6px 12px', borderRadius: 8 }}>{t('nav.users')}</a>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={toggleLang}
          style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 8, padding: '6px 10px', color: '#8B5CF6', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
          {lang === 'es' ? 'EN' : 'ES'}
        </motion.button>

        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={toggleTheme}
          style={{ width: 34, height: 34, background: colors.bgCard, border: '1px solid ' + colors.border, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          {theme === 'dark'
            ? <Sun style={{ width: 16, height: 16, color: '#F59E0B' }} />
            : <Moon style={{ width: 16, height: 16, color: '#8B5CF6' }} />}
        </motion.button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 8px', background: colors.bgCard, border: '1px solid ' + colors.border, borderRadius: 10 }}>
          <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 12 }}>{user?.full_name?.[0]}</span>
          </div>
          <div>
            <p style={{ color: colors.text, fontSize: 12, fontWeight: 600 }}>{user?.full_name}</p>
            <p style={{ color: colors.textMuted, fontSize: 10, textTransform: 'capitalize' }}>{user?.role}</p>
          </div>
          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={logout}
            style={{ width: 26, height: 26, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', marginLeft: 4 }}>
            <LogOut style={{ width: 12, height: 12, color: '#EF4444' }} />
          </motion.button>
        </div>
      </div>
    </motion.nav>
  );
}