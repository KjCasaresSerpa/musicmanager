import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { playSound } from '../../../utils/sounds';

export const useLogin = () => {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await login(email, password);
      playSound('login');
      window.location.href = '/dashboard';
    } catch (err: any) {
      playSound('error');
      setError(
        err.response?.data?.detail?.message || 'Credenciales inválidas'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return { handleLogin, isLoading, error };
};
