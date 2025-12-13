import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface User {
  id: string;
  email: string;
  nome: string;
  tipo: "credor" | "administrador";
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

  const checkAuth = () => {
    setIsLoading(true);
    try {
      const storedToken = localStorage.getItem("authToken");
      const storedUser = localStorage.getItem("authUser");

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Erro ao verificar autenticação:", error);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      // TODO: Substituir por chamada real à API quando disponível
      /*
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        throw new Error('Credenciais inválidas');
      }

      const data = await response.json();
      */

      // Mock de resposta - Simula delay da API
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Usuários mocados
      const mockUsers = {
        "credor@teste.com": {
          id: "1",
          email: "credor@teste.com",
          nome: "João da Silva",
          tipo: "credor" as const,
          password: "credor123",
        },
        "admin@teste.com": {
          id: "2",
          email: "admin@teste.com",
          nome: "Administrador Judicial",
          tipo: "administrador" as const,
          password: "admin123",
        },
        "teste@gmail.com": {
          id: "3",
          email: "teste@gmail.com",
          nome: "Teste User",
          tipo: "credor" as const,
          password: "Teste123",
        },
      };

      const mockUser = mockUsers[email as keyof typeof mockUsers];

      if (!mockUser || mockUser.password !== password) {
        throw new Error("Credenciais inválidas");
      }

      // Simula token JWT
      const mockToken = `mock_jwt_token_${mockUser.id}_${Date.now()}`;

      const userData: User = {
        id: mockUser.id,
        email: mockUser.email,
        nome: mockUser.nome,
        tipo: mockUser.tipo,
      };

      // Armazena no localStorage
      localStorage.setItem("authToken", mockToken);
      localStorage.setItem("authUser", JSON.stringify(userData));

      // Atualiza estado
      setToken(mockToken);
      setUser(userData);
    } catch (error) {
      console.error("Erro no login:", error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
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
