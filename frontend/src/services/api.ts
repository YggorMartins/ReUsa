import axios from "axios";

export const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV ? "/api" : "http://localhost:3333"),
});

// Injeta automaticamente o token JWT no cabeçalho de cada requisição
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("@ReUsa:token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepta respostas para deslogar em caso de 401 não autorizado
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      localStorage.getItem("@ReUsa:token")
    ) {
      localStorage.removeItem("@ReUsa:token");
      localStorage.removeItem("@ReUsa:user");
      // Se não for na rota de login/auth
      if (!window.location.pathname.includes("/auth")) {
        window.dispatchEvent(new Event("auth-expired"));
      }
    }
    return Promise.reject(error);
  },
);
