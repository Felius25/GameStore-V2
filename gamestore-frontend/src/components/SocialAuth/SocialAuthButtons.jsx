import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { loginWithGoogleApi } from "../../api/auth.api";
import "./SocialAuthButtons.css";

const SocialAuthButtons = ({ onSuccess, onError }) => {
    const [isLoading, setIsLoading] = useState(false);

    const handleGoogleSuccess = async (credentialResponse) => {
        if (!credentialResponse?.credential) {
            if (onError) onError("No se recibió credencial de Google");
            return;
        }

        try {
            setIsLoading(true);
            const result = await loginWithGoogleApi(credentialResponse.credential);
            if (onSuccess) onSuccess(result, "Google");
        } catch (error) {
            const msg = error.response?.data?.message || "Error al iniciar sesión con Google";
            if (onError) onError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleError = () => {
        if (onError) onError("Error o cancelación al conectar con Google");
    };

    return (
        <div className="social-auth-container">
            <div className="social-auth-divider">
                <span>o continúa con</span>
            </div>

            <div className="social-buttons-wrapper">
                <div className="google-btn-container">
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={handleGoogleError}
                        theme="filled_blue"
                        size="large"
                        shape="rectangular"
                        text="continue_with"
                        width="100%"
                        locale="es"
                    />
                </div>
            </div>
        </div>
    );
};

export default SocialAuthButtons;
