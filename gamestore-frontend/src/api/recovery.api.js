/**
 * Cliente API para el flujo de recuperación de contraseña.
 * Permite solicitar el envío del correo con enlace temporal y confirmar el cambio de clave.
 */
import api from "./axios";

/**
 * Solicita al backend el envío de un enlace de recuperación al correo indicado.
 * @param {string} email - Correo electrónico asociado a la cuenta.
 * @returns {Promise<Object>} Respuesta de confirmación del backend.
 */
export const requestPasswordReset = async (email) => {
    const response = await api.post("/forgot-password", { email });
    return response.data;
};

/**
 * Establece una nueva contraseña validando el identificador y token temporal recibidos en la URL.
 * @param {number|string} id - Identificador del usuario.
 * @param {string} token - Token temporal de verificación.
 * @param {string} password - Nueva contraseña elegida por el usuario.
 * @returns {Promise<Object>} Resultado del restablecimiento de contraseña.
 */
export const resetPassword = async (id, token, password) => {
    const response = await api.post(`/reset-password/${id}`, { token, password });
    return response.data;
};