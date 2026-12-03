/**
 * Configuración de la instancia central de Axios para comunicarse con el backend.
 * Inyecta automáticamente el token JWT en cada petición saliente y gestiona
 * globalmente las respuestas 401 (sesión inválida o expirada).
 */
import axios from "axios";

// Instancia base apuntando al prefijo `/api` definido en las variables de entorno de Vite
const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api`
});

// Interceptor de petición: adjunta el token Bearer si existe una sesión activa en localStorage
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Interceptor de respuesta: ante un error 401 limpia el token y redirige al login
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            const currentPath = window.location.pathname;
            // Evita redirecciones redundantes cuando el usuario ya está en pantallas de acceso
            if (!currentPath.includes("/login") && !currentPath.includes("/register")) {
                localStorage.removeItem("token");
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);

export default api;