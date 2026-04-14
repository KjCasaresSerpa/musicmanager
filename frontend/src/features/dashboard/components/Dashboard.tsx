import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Music, Mic2, Disc3, Users, Play, AlertTriangle } from 'lucide-react';
import { dashboardService, type DashboardStats } from '../services/dashboardService';
import { useAuth, AuthProvider } from '../../../context/AuthContext';
import { ThemeProvider, useTheme, getColors } from '../../../context/ThemeContext';
import { LangProvider, useLang } from '../../../context/LangContext';
import { Navbar } from '../../../components/common/Navbar';
import { Charts } from './Charts';

const DashboardInner = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLang();
  const c = getColors(theme);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardService.getStats();
        setStats(data);
      } catch (error) {
        console.error('Error cargando stats:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  const cards = stats
    ? [
        { title: t('dashboard.songs'), value: stats.total_songs, icon: <Music style={{ width: 18, height: 18, color: '#fff' }} />, gradient: 'linear-gradient(135deg, #8B5CF6, #EC4899)', href: '/songs' },
        { title: t('dashboard.artists'), value: stats.total_artists, icon: <Mic2 style={{ width: 18, height: 18, color: '#fff' }} />, gradient: 'linear-gradient(135deg, #EC4899, #F43F5E)', href: '/artists' },
        { title: t('dashboard.albums'), value: stats.total_albums, icon: <Disc3 style={{ width: 18, height: 18, color: '#fff' }} />, gradient: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', href: '/albums' },
        { title: t('dashboard.users'), value: stats.total_users, icon: <Users style={{ width: 18, height: 18, color: '#fff' }} />, gradient: 'linear-gradient(135deg, #10B981, #3B82F6)', href: '/users' },
        { title: t('dashboard.plays'), value: stats.total_plays, icon: <Play style={{ width: 18, height: 18, color: '#fff' }} />, gradient: 'linear-gradient(135deg, #F59E0B, #EF4444)', href: '/songs' },
        { title: t('dashboard.explicit'), value: stats.explicit_songs, icon: <AlertTriangle style={{ width: 18, height: 18, color: '#fff' }} />, gradient: 'linear-gradient(135deg, #EF4444, #EC4899)', href: '/songs' },
      ]
    : [];

  return (
    <div style={{ minHeight: '100vh', background: c.bg }}>

      <Navbar
        currentPath="/dashboard"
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

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: 24 }}
        >
          <h1 style={{ fontSize: 24, fontWeight: 700, color: c.text, marginBottom: 4 }}>
            {t('dashboard.welcome')}, {user?.full_name?.split(' ')[0]} 👋
          </h1>
          <p style={{ color: c.textMuted, fontSize: 13 }}>{t('dashboard.subtitle')}</p>
        </motion.div>

        {isLoading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10 }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} style={{ background: c.bgCard, borderRadius: 12, height: 90 }} />
            ))}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10 }}>
            {cards.map((card, i) => (
              <motion.a
                key={card.title}
                href={card.href}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ scale: 1.04, y: -3 }}
                style={{ background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 12, padding: '14px', cursor: 'pointer', textDecoration: 'none', position: 'relative', overflow: 'hidden' }}
              >
                <div style={{ position: 'absolute', top: -20, right: -20, width: 70, height: 70, background: card.gradient, borderRadius: '50%', opacity: 0.25, filter: 'blur(20px)' }} />
                <div style={{ width: 30, height: 30, background: card.gradient, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                  {card.icon}
                </div>
                <p style={{ fontSize: 22, fontWeight: 700, color: c.text, marginBottom: 2 }}>{card.value}</p>
                <p style={{ fontSize: 11, color: c.textMuted, fontWeight: 500 }}>{card.title}</p>
              </motion.a>
            ))}
          </div>
        )}

        <Charts theme={theme} />
      </div>
    </div>
  );
};

export const Dashboard = () => {
  return (
    <AuthProvider>
      <ThemeProvider>
        <LangProvider>
          <DashboardInner />
        </LangProvider>
      </ThemeProvider>
    </AuthProvider>
  );
};