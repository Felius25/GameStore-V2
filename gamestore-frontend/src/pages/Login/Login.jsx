import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../../api/auth.api";
import { useAuth } from "../../context/AuthContext";
import { useAlert } from "../../context/AlertContext";
import AlertBanner from "../../components/Alert/AlertBanner";
import faviconImg from "../../assets/Favicon.png";
import "./Login.css";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const { error: notifyError, success: notifySuccess } = useAlert();

    const [showPassword, setShowPassword] = useState(false);
    const [authError, setAuthError] = useState("");

    const toggleVisibility = () => {
        setShowPassword(!showPassword);
    };

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        if (authError) {
            setAuthError("");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const result = await loginUser(formData);
            login(result.user, result.token);
            notifySuccess(`¡Bienvenido de nuevo, ${result.user?.username || ""}!`, "Sesión Iniciada");
            navigate("/");
        } catch (error) {
            const message =
                error.response?.data?.message ||
                "Contraseña o correo electrónico incorrectos";
            setAuthError(message);
            notifyError(message, "Error de Acceso");
        }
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
                >
                    <div className="form-group">
                        <label className="form-label">Correo Electrónico</label>
                        <input
                            type="email"
                            name="email"
                            placeholder="tu@email.com"
                            onChange={
                                handleChange
                            }
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Contraseña</label>
                        <div className="form-password">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                placeholder="••••••••"
                                onChange={
                                    handleChange
                                }
                                required
                            />
                            <span
                                onClick={toggleVisibility}
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </span>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="auth-btn"
                    >
                        Ingresar
                    </button>
                </form>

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