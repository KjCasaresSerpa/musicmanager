import { useState } from 'react';
import { motion } from 'framer-motion';
import { Music, Mail, Lock, Loader2 } from 'lucide-react';
import { useLogin } from '../hooks/useLogin';
import { AuthProvider } from '../../../context/AuthContext';

const LoginFormInner = () => {
  const { handleLogin, isLoading, error } = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLogin(email, password);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>

      {/* Fondo animado */}
      <div style={{ position: 'absolute', inset: 0 }}>
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.3, 0.2] }}
          transition={{ duration: 4, repeat: Infinity }}
          style={{ position: 'absolute', top: '-20%', left: '-10%', width: 600, height: 600, background: 'radial-gradient(circle, #7C3AED, transparent)', borderRadius: '50%', filter: 'blur(80px)' }}
        />
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.2, 0.3, 0.2] }}
          transition={{ duration: 5, repeat: Infinity, delay: 1 }}
          style={{ position: 'absolute', bottom: '-20%', right: '-10%', width: 500, height: 500, background: 'radial-gradient(circle, #DB2777, transparent)', borderRadius: '50%', filter: 'blur(80px)' }}
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 6, repeat: Infinity, delay: 0.5 }}
          style={{ position: 'absolute', top: '40%', left: '40%', width: 300, height: 300, background: 'radial-gradient(circle, #2563EB, transparent)', borderRadius: '50%', filter: 'blur(60px)' }}
        />
      </div>

      {/* Partículas */}
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          style={{ position: 'absolute', width: 4, height: 4, background: '#fff', borderRadius: '50%', opacity: 0.3, left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
          animate={{ y: [0, -30, 0], opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 2 + Math.random() * 3, repeat: Infinity, delay: Math.random() * 2 }}
        />
      ))}

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 440, padding: '0 16px' }}
      >
        <div style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 24, padding: 40, boxShadow: '0 25px 50px rgba(0,0,0,0.5)' }}>

          {/* Logo */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}
          >
            <div style={{ width: 80, height: 80, background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 32px rgba(139,92,246,0.4)' }}>
              <Music style={{ width: 40, height: 40, color: '#fff' }} />
            </div>
          </motion.div>

          {/* Título */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{ textAlign: 'center', marginBottom: 32 }}
          >
            <h1 style={{ fontSize: 28, fontWeight: 700, color: '#fff', marginBottom: 8 }}>MusicManager</h1>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>Inicia sesión para continuar</p>
          </motion.div>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12, padding: '12px 16px', marginBottom: 24, color: '#FCA5A5', fontSize: 14, textAlign: 'center' }}
            >
              {error}
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Email */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              style={{ position: 'relative' }}
            >
              <Mail style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', width: 18, height: 18, color: 'rgba(255,255,255,0.3)' }} />
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ width: '100%', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 12, padding: '16px 16px 16px 48px', color: '#fff', fontSize: 15, outline: 'none', boxSizing: 'border-box' }}
              />
            </motion.div>

            {/* Password */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              style={{ position: 'relative' }}
            >
              <Lock style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', width: 18, height: 18, color: 'rgba(255,255,255,0.3)' }} />
              <input
                type="password"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ width: '100%', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 12, padding: '16px 16px 16px 48px', color: '#fff', fontSize: 15, outline: 'none', boxSizing: 'border-box' }}
              />
            </motion.div>

            {/* Botón */}
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              style={{ background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', border: 'none', borderRadius: 12, padding: '16px', color: '#fff', fontWeight: 600, fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: isLoading ? 0.7 : 1, boxShadow: '0 4px 24px rgba(139,92,246,0.4)', marginTop: 8 }}
            >
              {isLoading ? <Loader2 style={{ width: 20, height: 20, animation: 'spin 1s linear infinite' }} /> : 'Iniciar Sesión'}
            </motion.button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export const LoginForm = () => {
  return (
    <AuthProvider>
      <LoginFormInner />
    </AuthProvider>
  );
};