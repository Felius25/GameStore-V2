/**
 * Página de inicio de sesión (`Login`).
 * Gestiona la autenticación local con correo/contraseña y el acceso mediante
 * proveedores sociales (OAuth), incluyendo validaciones en cliente y redirección
 * a la ruta protegida solicitada originalmente.
 */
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

/**
 * Componente principal de la vista de inicio de sesión.
 */
const Login = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const { error: notifyError, success: notifySuccess } = useAlert();

    // Persiste en sessionStorage la ruta previa desde la cual se redirigió al login
    // para conservar el destino incluso después de flujos externos de OAuth.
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

    /** Alterna la visibilidad del campo de contraseña entre texto plano y oculto. */
    const toggleVisibility = () => {
        setShowPassword(!showPassword);
    };

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    /**
     * Valida individualmente un campo del formulario.
     * @param {string} name - Nombre del campo (`email` o `password`).
     * @param {string} value - Valor actual ingresado.
     * @returns {string} Mensaje de error o cadena vacía si es válido.
     */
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

    /**
     * Actualiza el estado del formulario y limpia o revalida errores visibles al escribir.
     */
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

    /**
     * Valida las credenciales en cliente, autentica contra la API y redirige al destino correspondiente.
     */
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validación previa de todos los campos antes de consultar al backend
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

        // Envío de credenciales y almacenamiento de sesión en el contexto global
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

    /**
     * Callback ejecutado cuando el inicio de sesión mediante proveedor social es exitoso.
     * @param {{ user: object, token: string }} result - Respuesta de autenticación.
     * @param {string} providerName - Nombre del proveedor externo (ej. Google).
     */
    const handleSocialSuccess = (result, providerName) => {
        login(result.user, result.token);
        notifySuccess(`¡Bienvenido de nuevo, ${result.user?.username || ""}!`, `Sesión Iniciada con ${providerName}`);
        const destination = sessionStorage.getItem("redirect_after_login") || location.state?.from?.pathname || "/";
        sessionStorage.removeItem("redirect_after_login");
        navigate(destination, { replace: true });
    };

    /**
     * Callback ejecutado cuando falla la autenticación mediante proveedor social.
     * @param {string} message - Mensaje de error devuelto por el flujo social.
     */
    const handleSocialError = (message) => {
        setAuthError(message);
        notifyError(message, "Error de Acceso");
    };

    return (
        <div className="auth-page-container">
            <div className="auth-card glass-panel">
                {/* Encabezado y logotipo de marca */}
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

                {/* Formulario de autenticación local */}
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

                {/* Botones de inicio de sesión social (OAuth) */}
                <SocialAuthButtons
                    onSuccess={handleSocialSuccess}
                    onError={handleSocialError}
                />

                {/* Enlaces auxiliares a registro y recuperación de contraseña */}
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