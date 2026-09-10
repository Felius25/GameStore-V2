import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { loginUser } from "../../api/auth.api";
import { useAuth } from "../../context/AuthContext";
import { useAlert } from "../../context/AlertContext";
import AlertBanner from "../../components/Alert/AlertBanner";
import ValidationBubble from "../../components/ValidationBubble/ValidationBubble";
import faviconImg from "../../assets/Favicon.png";
import "./Login.css";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import SocialAuthButtons from "../../components/SocialAuth/SocialAuthButtons";

const Login = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const { error: notifyError, success: notifySuccess } = useAlert();

    useEffect(() => {
        if (location.state?.from?.pathname) {
            sessionStorage.setItem("redirect_after_login", location.state.from.pathname);
        }
    }, [location]);

    const [showPassword, setShowPassword] = useState(false);
    const [authError, setAuthError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({
        email: "",
        password: ""
    });

    const toggleVisibility = () => {
        setShowPassword(!showPassword);
    };

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const validateField = (name, value) => {
        if (name === "email") {
            if (!value.trim()) return "Ingresa tu correo electrónico";
            if (!value.includes("@")) return "Falta el símbolo '@' en el correo electrónico";
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value.trim())) return "Introduce un correo válido (ej. usuario@correo.com)";
            return "";
        }
        if (name === "password") {
            if (!value) return "Ingresa tu contraseña";
            return "";
        }
        return "";
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (authError) {
            setAuthError("");
        }
        if (fieldErrors[name]) {
            const err = validateField(name, value);
            setFieldErrors(prev => ({
                ...prev,
                [name]: err
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const emailErr = validateField("email", formData.email);
        const passwordErr = validateField("password", formData.password);

        const newErrors = {
            email: emailErr,
            password: passwordErr
        };
        setFieldErrors(newErrors);

        if (emailErr || passwordErr) {
            return;
        }

        try {
            const result = await loginUser(formData);
            login(result.user, result.token);
            notifySuccess(`¡Bienvenido de nuevo, ${result.user?.username || ""}!`, "Sesión Iniciada");
            const destination = sessionStorage.getItem("redirect_after_login") || location.state?.from?.pathname || "/";
            sessionStorage.removeItem("redirect_after_login");
            navigate(destination, { replace: true });
        } catch (error) {
            const message =
                error.response?.data?.message ||
                "Contraseña o correo electrónico incorrectos";
            setAuthError(message);
            notifyError(message, "Error de Acceso");
        }
    };

    const handleSocialSuccess = (result, providerName) => {
        login(result.user, result.token);
        notifySuccess(`¡Bienvenido de nuevo, ${result.user?.username || ""}!`, `Sesión Iniciada con ${providerName}`);
        const destination = sessionStorage.getItem("redirect_after_login") || location.state?.from?.pathname || "/";
        sessionStorage.removeItem("redirect_after_login");
        navigate(destination, { replace: true });
    };

    const handleSocialError = (message) => {
        setAuthError(message);
        notifyError(message, "Error de Acceso");
    };

    return (
        <div className="auth-page-container">
            <div className="auth-card glass-panel">
                <div className="auth-brand-badge">
                    <Link to="/" title="Ir al Inicio">
                        <img src={faviconImg} alt="GameStore" className="auth-brand-icon" />
                    </Link>
                </div>
                <h2 className="auth-title">Iniciar Sesión</h2>
                <p className="auth-subtitle">Accede a tu cuenta de GameStore</p>
                
                <AlertBanner
                    type="error"
                    title="Acceso Denegado"
                    message={authError}
                    onClose={() => setAuthError("")}
                />

                <form
                    onSubmit={handleSubmit}
                    className="auth-form"
                    noValidate
                >
                    <div className="form-group">
                        <label className="form-label">Correo Electrónico</label>
                        <input
                            type="email"
                            name="email"
                            className={fieldErrors.email ? "input-invalid" : ""}
                            placeholder="tu@email.com"
                            value={formData.email}
                            onChange={handleChange}
                        />
                        <ValidationBubble message={fieldErrors.email} />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Contraseña</label>
                        <div className="form-password">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                className={fieldErrors.password ? "input-invalid" : ""}
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleChange}
                            />
                            <span
                                onClick={toggleVisibility}
                                style={{ cursor: "pointer" }}
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </span>
                        </div>
                        <ValidationBubble message={fieldErrors.password} />
                    </div>

                    <button
                        type="submit"
                        className="auth-btn"
                    >
                        Ingresar
                    </button>
                </form>

                <SocialAuthButtons
                    onSuccess={handleSocialSuccess}
                    onError={handleSocialError}
                />

                <div className="auth-footer">
                    <span>¿No tienes una cuenta? </span>
                    <a href="/register">Regístrate aquí</a>
                    <div style={{ textAlign: 'right', marginTop: '10px', marginBottom: '15px' }}>
                        <Link 
                        to="/forgot-password"
                        style={{ color: '#007bff', textDecoration: 'none', fontSize: '14px' }} 
                        >
                        ¿Olvidaste tu contraseña?
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;