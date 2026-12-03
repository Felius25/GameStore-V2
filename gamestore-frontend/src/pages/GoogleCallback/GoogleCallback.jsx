/**
 * @file GoogleCallback.jsx
 * @description Página receptora del flujo OAuth 2.0 de Google.
 * Captura el código de autorización devuelto en la URL, lo intercambia con el backend
 * para iniciar sesión en GameStore y redirige al usuario a su destino previo.
 */

import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { loginWithGoogleApi } from "../../api/auth.api";
import { useAuth } from "../../context/AuthContext";
import { useAlert } from "../../context/AlertContext";
import "./GoogleCallback.css";

/**
 * Componente que procesa la redirección de Google OAuth y muestra un estado de carga
 * mientras se validan las credenciales en el servidor.
 */
const GoogleCallback = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const { success: notifySuccess, error: notifyError } = useAlert();
    // Evita que React StrictMode ejecute dos veces el intercambio del código OAuth (de un solo uso)
    const processedRef = useRef(false);

    useEffect(() => {
        if (processedRef.current) return;
        processedRef.current = true;

        // Extrae el código de autorización o error desde los query params de la URL
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");
        const error = params.get("error");

        if (error) {
            notifyError("Inicio de sesión con Google cancelado o denegado", "Acceso Cancelado");
            navigate("/login");
            return;
        }

        if (!code) {
            notifyError("No se recibió el código de autorización de Google", "Error de Acceso");
            navigate("/login");
            return;
        }

        /**
         * Envía el código OAuth y la URI de redirección al backend para obtener
         * el token JWT y los datos del usuario autenticado.
         */
        const handleExchange = async () => {
            try {
                const redirectUri = `${window.location.origin}/auth/google/callback`;
                const result = await loginWithGoogleApi({ code, redirectUri });

                login(result.user, result.token);
                notifySuccess(`¡Bienvenido de nuevo, ${result.user?.username || ""}!`, "Sesión Iniciada con Google");
                // Recupera la ruta pendiente guardada antes del login (ej. /cart) o vuelve al inicio
                const destination = sessionStorage.getItem("redirect_after_login") || "/";
                sessionStorage.removeItem("redirect_after_login");
                navigate(destination, { replace: true });
            } catch (err) {
                const msg = err.response?.data?.message || "Error al autenticar con Google";
                notifyError(msg, "Error de Acceso");
                navigate("/login");
            }
        };

        handleExchange();
    }, [login, navigate, notifyError, notifySuccess]);

    return (
        <div className="google-callback-container">
            <div className="google-callback-card">
                <div className="google-spinner" />
                <h2 className="google-callback-title">Conectando con Google...</h2>
                <p className="google-callback-desc">
                    Estamos verificando tus credenciales y configurando tu sesión de GameStore.
                </p>
            </div>
        </div>
    );
};

export default GoogleCallback;
