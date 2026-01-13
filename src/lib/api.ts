import axios, { AxiosInstance, AxiosError } from 'axios';

// Detecta o ambiente e retorna a URL base correta
const getApiBaseUrl = () => {
  // Em produção, usa a variável de ambiente ou a URL padrão da API
  if (import.meta.env.PROD) {
    return import.meta.env.VITE_API_BASE_URL || 'https://pqh3lpdcsk.execute-api.us-east-2.amazonaws.com';
  }
  // Em desenvolvimento, usa URLs relativas para passar pelo proxy do Vite
  return '';
};

const API_BASE_URL = getApiBaseUrl();

// Cliente API autenticado (com token)
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Cliente API público (sem token)
export const publicApiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptador para adicionar token nos headers
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.debug('[API] Token adicionado ao header Authorization');
    }
    return config;
  },
  (error) => {
    console.error('[API] Erro no interceptador de request:', error);
    return Promise.reject(error);
  }
);

// Interceptador para tratamento de erros (API autenticada)
apiClient.interceptors.response.use(
  (response) => {
    console.debug('[API] Resposta sucesso:', response.config.url);
    return response;
  },
  (error: AxiosError) => {
    const status = error.response?.status;
    const config = error.config;

    console.error(`[API] Erro ${status} em ${config?.url}:`, error.response?.data);

    switch (status) {
      case 400:
        console.error('Bad Request - Verifique os dados enviados');
        break;
      case 401:
        console.error('Unauthorized - Token inválido ou expirado');
        // Limpa TUDO do localStorage
        localStorage.removeItem('authToken');
        localStorage.removeItem('authUser');
        // Força reload completo da página (evita cache)
        window.location.replace('/auth');
        break;
      case 403:
        console.error('Forbidden - Você não tem permissão para acessar este recurso');
        // Redireciona usuários sem permissão para a página inicial
        window.location.replace('/');
        break;
      case 404:
        console.error('Not Found - Recurso não encontrado');
        break;
      case 500:
        console.error('Internal Server Error - Erro no servidor');
        break;
      default:
        console.error('Erro na requisição:', error.message);
    }

    return Promise.reject(error);
  }
);

// Interceptador para tratamento de erros (API pública)
publicApiClient.interceptors.response.use(
  (response) => {
    console.debug('[Public API] Resposta sucesso:', response.config.url);
    return response;
  },
  (error: AxiosError) => {
    const status = error.response?.status;
    const config = error.config;

    console.error(`[Public API] Erro ${status} em ${config?.url}:`, error.response?.data);

    switch (status) {
      case 400:
        console.error('Bad Request - Verifique os dados enviados');
        break;
      case 404:
        console.error('Not Found - Recurso não encontrado');
        break;
      case 500:
        console.error('Internal Server Error - Erro no servidor');
        break;
      default:
        console.error('Erro na requisição:', error.message);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
