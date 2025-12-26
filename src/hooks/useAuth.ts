import { useEffect, useState } from 'react';

const TOKEN_KEY = 'authToken';

export const useAuth = () => {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // Tentar recuperar token do localStorage na primeira renderização
    const storedToken = localStorage.getItem(TOKEN_KEY);
    if (storedToken) {
      setToken(storedToken);
    }
  }, []);

  const setAuthToken = (newToken: string) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
  };

  const clearAuthToken = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  };

  return {
    token,
    setAuthToken,
    clearAuthToken,
    isAuthenticated: !!token,
  };
};
