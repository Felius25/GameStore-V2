import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import "./SocialAuthButtons.css";

const SocialAuthButtons = ({ disabled = false }) => {
    const [isRedirecting, setIsRedirecting] = useState(false);

    const handleGoogleLoginRedirect = () => {
        setIsRedirecting(true);

        const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
        const redirectUri = `${window.location.origin}/auth/google/callback`;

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
