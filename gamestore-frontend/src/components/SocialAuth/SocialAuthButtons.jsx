/**
 * Componente de botones de autenticación social (OAuth 2.0) para los formularios de login y registro.
 * Inicia el flujo de autorización con Google redirigiendo al usuario a su pantalla de consentimiento.
 */
import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import "./SocialAuthButtons.css";

/**
 * Renderiza el divisor y el botón de acceso con Google OAuth 2.0.
 * @param {object} props - Propiedades del componente.
 * @param {boolean} [props.disabled=false] - Deshabilita el botón cuando el formulario padre está ocupado.
 */
const SocialAuthButtons = ({ disabled = false }) => {
    const [isRedirecting, setIsRedirecting] = useState(false);

    /**
     * Construye la URL de autorización OAuth 2.0 de Google con flujo `code`
     * y redirige la ventana actual al proveedor para completar el acceso.
     */
    const handleGoogleLoginRedirect = () => {
        setIsRedirecting(true);

        const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
        const redirectUri = `${window.location.origin}/auth/google/callback`;

        // Parámetros requeridos por Google OAuth 2.0 para obtener código de autorización y perfil básico
        const params = new URLSearchParams({
            client_id: clientId,
            redirect_uri: redirectUri,
            response_type: "code",
            scope: "openid email profile",
            access_type: "offline",
            prompt: "select_account"
        });

        window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    };

    return (
        <div className="social-auth-container">
            <div className="social-auth-divider">
                <span>o continúa con</span>
            </div>

            <div className="social-buttons-wrapper">
                <button
                    type="button"
                    className="social-btn-google"
                    onClick={handleGoogleLoginRedirect}
                    disabled={disabled || isRedirecting}
                >
                    <FcGoogle className="social-btn-icon" />
                    <span>
                        {isRedirecting ? "Redirigiendo a Google..." : "Continuar con Google"}
                    </span>
                </button>
            </div>
        </div>
    );
};

export default SocialAuthButtons;
