import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../../api/auth.api";
import { useAuth } from "../../context/AuthContext";
import { useAlert } from "../../context/AlertContext";
import AlertBanner from "../../components/Alert/AlertBanner";
import ValidationBubble from "../../components/ValidationBubble/ValidationBubble";
import SocialAuthButtons from "../../components/SocialAuth/SocialAuthButtons";
import faviconImg from "../../assets/Favicon.png";
import "./Register.css";

import { FaEye, FaEyeSlash } from 'react-icons/fa';

const Register = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const { success: notifySuccess, error: notifyError } = useAlert();

    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({
        username: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const toggleVisibility = () => {
        setShowPassword(!showPassword);
    };

    const toggleConfirmVisibility = () => {
        setShowConfirmPassword(!showConfirmPassword);
    };

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const validateField = (name, value, currentFormData = formData) => {
        if (name === "username") {
            if (!value.trim()) return "El nombre de usuario es obligatorio";
            if (value.trim().length < 3) return "Debe tener al menos 3 caracteres";
            return "";
        }
        if (name === "email") {
            if (!value.trim()) return "El correo electrónico es obligatorio";
            if (!value.includes("@")) return "Falta el símbolo '@' en el correo electrónico";
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value.trim())) return "Introduce un correo válido (ej. usuario@correo.com)";
            return "";
        }
        if (name === "password") {
            if (!value) return "La contraseña es obligatoria";
            if (value.length < 6) return "La contraseña debe tener mínimo 6 caracteres";
            return "";
        }
        if (name === "confirmPassword") {
            if (!value) return "Confirma tu contraseña";
            if (value !== currentFormData.password) return "Las contraseñas no coinciden";
            return "";
        }
        return "";
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (error) setError("");
        const updatedData = {
            ...formData,
            [name]: value
        };
        setFormData(updatedData);

        if (fieldErrors[name]) {
            const err = validateField(name, value, updatedData);
            setFieldErrors(prev => ({
                ...prev,
                [name]: err
            }));
        }

        // Si cambia la contraseña y ya había escrito en confirmación, revalidar coincidencia
        if (name === "password" && updatedData.confirmPassword) {
            const confirmErr = validateField("confirmPassword", updatedData.confirmPassword, updatedData);
            setFieldErrors(prev => ({
                ...prev,
                confirmPassword: confirmErr
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const usernameErr = validateField("username", formData.username);
        const emailErr = validateField("email", formData.email);
        const passwordErr = validateField("password", formData.password);
        const confirmPasswordErr = validateField("confirmPassword", formData.confirmPassword);

        const newErrors = {
            username: usernameErr,
            email: emailErr,
            password: passwordErr,
            confirmPassword: confirmPasswordErr
        };
        setFieldErrors(newErrors);

        if (usernameErr || emailErr || passwordErr || confirmPasswordErr) {
            return;
        }

        try {
            const { confirmPassword, ...payload } = formData;
            const result = await registerUser(payload);
            notifySuccess(result.message || "¡Tu cuenta ha sido creada exitosamente!", "¡Registro Exitoso!");
            setTimeout(() => {
                navigate("/login");
            }, 1800);
        } catch (err) {
            const msg = err.response?.data?.message || "Error al registrar el usuario";
            setError(msg);
            notifyError(msg, "Error de Registro");

            if (msg.toLowerCase().includes("correo")) {
                setFieldErrors(prev => ({ ...prev, email: msg }));
            }
        }
    };

    const handleSocialSuccess = (result, providerName) => {
        login(result.user, result.token);
        notifySuccess(`¡Bienvenido, ${result.user?.username || ""}!`, `Cuenta vinculada con ${providerName}`);
        const destination = sessionStorage.getItem("redirect_after_login") || "/";
        sessionStorage.removeItem("redirect_after_login");
        navigate(destination, { replace: true });
    };

    const handleSocialError = (message) => {
        setError(message);
        notifyError(message, "Error de Registro");
    };

    return (
        <div className="auth-page-container">
            <div className="auth-card glass-panel">
                <div className="auth-brand-badge">
                    <Link to="/" title="Ir al Inicio">
                        <img src={faviconImg} alt="GameStore" className="auth-brand-icon" />
                    </Link>
                </div>
                <h2 className="auth-title">Crear Cuenta</h2>
                <p className="auth-subtitle">Regístrate para comprar tus juegos favoritos</p>
                
                <AlertBanner
                    type="error"
                    title="Atención"
                    message={error}
                    onClose={() => setError("")}
                />

                <form
                    onSubmit={handleSubmit}
                    className="auth-form"
                    noValidate
                >

                    <div className="form-group">
                        <label className="form-label">Nombre de Usuario</label>
                        <input
                            type="text"
                            name="username"
                            className={fieldErrors.username ? "input-invalid" : ""}
                            placeholder="Ej. GamerOne"
                            value={formData.username}
                            onChange={handleChange}
                        />
                        <ValidationBubble message={fieldErrors.username} />
                    </div>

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

                    <div className="form-group">
                        <label className="form-label">Confirmar Contraseña</label>
                        <div className="form-password">
                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                name="confirmPassword"
                                className={fieldErrors.confirmPassword ? "input-invalid" : ""}
                                placeholder="••••••••"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                            />
                            <span
                                onClick={toggleConfirmVisibility}
                                style={{ cursor: "pointer" }}
                            >
                                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                            </span>
                        </div>
                        <ValidationBubble message={fieldErrors.confirmPassword} />
                    </div>

                    <button
                        type="submit"
                        className="auth-btn"
                    >
                        Registrarse
                    </button>
                </form>

                <SocialAuthButtons
                    onSuccess={handleSocialSuccess}
                    onError={handleSocialError}
                />

                <div className="auth-footer">
                    <span>¿Ya tienes una cuenta? </span>
                    <a href="/login">Inicia sesión aquí</a>
                </div>
            </div>
        </div>
    );
};

export default Register;