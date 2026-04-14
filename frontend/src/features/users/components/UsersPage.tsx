import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from '../../../context/AuthContext';
import { ThemeProvider, useTheme, getColors } from '../../../context/ThemeContext';
import { LangProvider, useLang } from '../../../context/LangContext';
import { Navbar } from '../../../components/common/Navbar';
import api from '../../../services/api';

interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

const UsersPageInner = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLang();
  const c = getColors(theme);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get('/api/v1/users/');
        setUsers(response.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsers();
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: c.bg }}>
      <Navbar
        currentPath="/users"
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
          style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}
        >
          <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg, #10B981, #3B82F6)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users style={{ width: 22, height: 22, color: '#fff' }} />
          </div>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: c.text }}>{t('nav.users')}</h1>
            <p style={{ color: c.textMuted, fontSize: 13 }}>{users.length} {t('nav.users').toLowerCase()}</p>
          </div>
        </motion.div>

        {/* Grid de usuarios */}
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
            <Loader2 style={{ width: 28, height: 28, color: '#10B981', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {users.map((u, i) => (
              <motion.div
                key={u.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                style={{ background: c.bgCard, border: '1px solid ' + c.border, borderRadius: 16, padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}
              >
                {/* Avatar */}
                <div style={{ width: 56, height: 56, background: u.role === 'admin' ? 'linear-gradient(135deg, #8B5CF6, #EC4899)' : 'linear-gradient(135deg, #10B981, #3B82F6)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ color: '#fff', fontWeight: 700, fontSize: 20 }}>{u.full_name[0]}</span>
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ color: c.text, fontWeight: 600, fontSize: 15, marginBottom: 2 }}>{u.full_name}</p>
                  <p style={{ color: c.textMuted, fontSize: 12, marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</p>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 99,
                      background: u.role === 'admin' ? 'rgba(139,92,246,0.15)' : 'rgba(59,130,246,0.15)',
                      color: u.role === 'admin' ? '#8B5CF6' : '#3B82F6',
                    }}>
                      {u.role.toUpperCase()}
                    </span>
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 99,
                      background: u.is_active ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                      color: u.is_active ? '#10B981' : '#EF4444',
                    }}>
                      {u.is_active ? 'ACTIVO' : 'INACTIVO'}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const UsersPage = () => (
  <AuthProvider>
    <ThemeProvider>
      <LangProvider>
        <UsersPageInner />
      </LangProvider>
    </ThemeProvider>
  </AuthProvider>
);