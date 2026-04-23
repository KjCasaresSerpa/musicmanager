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
  const c = colors;

  const dashboard = { label: t('nav.dashboard'), href: '/dashboard' };
  const discover = { label: lang === 'es' ? '🎵 Descubrir' : '🎵 Discover', href: '/discover' };
  const artists = { label: t('nav.artists'), href: '/artists' };
  const albums = { label: t('nav.albums'), href: '/albums' };
  const songs = { label: t('nav.songs'), href: '/songs' };
  const users = { label: t('nav.users'), href: '/users' };
  const links = [dashboard, discover, artists, albums, songs, users];

  const linkStyle = (href: string) => ({
    color: currentPath === href ? '#8B5CF6' : c.textSub,
    fontSize: 13,
    fontWeight: currentPath === href ? 600 : 400,
    textDecoration: 'none',
    padding: '6px 12px',
    borderRadius: 8,
    background: currentPath === href ? 'rgba(139,92,246,0.1)' : 'transparent',
  });

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ position: 'sticky', top: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 28px', borderBottom: '1px solid ' + c.border, background: c.bgNav, backdropFilter: 'blur(20px)' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Music style={{ width: 16, height: 16, color: '#fff' }} />
        </div>
        <span style={{ color: c.text, fontWeight: 700, fontSize: 16 }}>Vibetrack</span>
      </div>

      <div style={{ display: 'flex', gap: 4 }}>
        <a href={dashboard.href} style={linkStyle(dashboard.href)}>{dashboard.label}</a>
        <a href={discover.href} style={linkStyle(discover.href)}>{discover.label}</a>
        <a href={artists.href} style={linkStyle(artists.href)}>{artists.label}</a>
        <a href={albums.href} style={linkStyle(albums.href)}>{albums.label}</a>
        <a href={songs.href} style={linkStyle(songs.href)}>{songs.label}</a>
        <a href={users.href} style={linkStyle(users.href)}>{users.label}</a>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={toggleLang}
          style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 8, padding: '6px 10px', color: '#8B5CF6', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
          {lang === 'es' ? 'EN' : 'ES'}
        </motion.button>

        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={toggleTheme}
          style={{ width: 34, height: 34, background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          {theme === 'dark'
            ? <Sun style={{ width: 16, height: 16, color: '#F59E0B' }} />
            : <Moon style={{ width: 16, height: 16, color: '#8B5CF6' }} />}
        </motion.button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 8px', background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 10 }}>
          <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 12 }}>{user?.full_name?.[0]}</span>
          </div>
          <div>
            <p style={{ color: c.text, fontSize: 12, fontWeight: 600 }}>{user?.full_name}</p>
            <p style={{ color: c.textMuted, fontSize: 10, textTransform: 'capitalize' }}>{user?.role}</p>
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
