import api from "./axios";

// Solicitar el enlace de recuperación enviando el correo
export const requestPasswordReset = async (email) => {
    const response = await api.post("/forgot-password", { email });
    return response.data;
};

// Enviar la nueva contraseña con las credenciales temporales de la URL
export const resetPassword = async (id, token, password) => {
    const response = await api.post(`/reset-password/${id}`, { token, password });
    return response.data;
};