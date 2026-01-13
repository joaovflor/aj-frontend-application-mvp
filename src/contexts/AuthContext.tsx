import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface User {
  id: string;
  email: string;
  name: string;
  tipo: "credor" | "administrador";
  companyId?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Verifica autenticação ao montar o componente
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    setIsLoading(true);
    try {
      const storedToken = localStorage.getItem("authToken");
      if (storedToken) {
        setToken(storedToken);
        const userResponse = await fetch(getApiUrl('/users/me'), {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${storedToken}`
          }
        });

        if (!userResponse.ok) {
          throw new Error('Erro ao buscar dados do usuário');
        }

        const userApiData = await userResponse.json();

        const userData: User = {
          id: userApiData.id,
          email: userApiData.email,
          name: userApiData.name,
          tipo: userApiData.role === 'ADMIN' ? 'administrador' : 'credor',
          companyId: userApiData.companyId,
        };

        setUser(userData);
      }
    } catch (error) {
      console.error("Erro ao verificar autenticação:", error);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const getApiUrl = (path: string) => {
    if (import.meta.env.PROD) {
      const baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://pqh3lpdcsk.execute-api.us-east-2.amazonaws.com';
      return `${baseUrl}${path}`;
    }
    // Em desenvolvimento, usa URLs relativas para passar pelo proxy do Vite
    return path;
  };

  const login = async (login: string, password: string) => {
    try {
      const response = await fetch('https://pqh3lpdcsk.execute-api.us-east-2.amazonaws.com' + '/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Credenciais inválidas');
      }

      const data = await response.json();

      const token = data.token || data.access_token;

      if (!token) {
        throw new Error('Token não recebido do servidor');
      }

      // Armazena o token primeiro
      localStorage.setItem("authToken", token);
      setToken(token);

      // Busca os dados completos do usuário usando o endpoint /users/me
      const userResponse = await fetch(getApiUrl('/users/me'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!userResponse.ok) {
        throw new Error('Erro ao buscar dados do usuário');
      }

      const userApiData = await userResponse.json();

      const userData: User = {
        id: userApiData.id,
        email: userApiData.email,
        name: userApiData.name,
        tipo: userApiData.role === 'ADMIN' ? 'administrador' : 'credor',
        companyId: userApiData.companyId || data.companyId,
      };
      setUser(userData);

      return userData;
    } catch (error) {
      console.error("Erro no login:", error);
      logout()
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("authToken");
    setToken(null);
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated: !!user && !!token,
    isAdmin: user?.tipo === "administrador",
    login,
    logout,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
