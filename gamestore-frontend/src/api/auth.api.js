/**
 * Cliente API para la autenticación de usuarios.
 * Encapsula las peticiones de registro, inicio de sesión tradicional
 * y autenticación federada mediante Google OAuth.
 */
import api from "./axios";

/**
 * Registra una nueva cuenta de usuario en el backend.
 * @param {Object} userData - Datos de registro del usuario (nombre, correo, contraseña, etc.).
 * @returns {Promise<Object>} Respuesta del servidor con el usuario creado y/o token.
 */
export const registerUser =
async (userData) => {

    const response =
    await api.post(
        "/auth/register",
        userData
    );

    return response.data;
};

/**
 * Inicia sesión con correo electrónico y contraseña.
 * @param {Object} credentials - Credenciales de acceso del usuario.
 * @returns {Promise<Object>} Datos del usuario autenticado y token JWT.
 */
export const loginUser =
async (credentials) => {

    const response =
    await api.post(
        "/auth/login",
        credentials
    );

    return response.data;
};

/**
 * Autentica o registra a un usuario mediante Google OAuth.
 * Acepta tanto un string con el ID token (`credential`) como un objeto con el payload completo.
 * @param {string|Object} data - Credencial de Google o payload con código/datos OAuth.
 * @returns {Promise<Object>} Datos de sesión y token JWT emitidos por el backend.
 */
export const loginWithGoogleApi = async (data) => {
    // Normaliza la entrada cuando se recibe directamente el token como cadena
    const payload = typeof data === "string" ? { credential: data } : data;
    const response = await api.post("/auth/google", payload);
    return response.data;
};