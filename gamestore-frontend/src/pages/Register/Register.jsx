import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../../api/auth.api";
import { useAlert } from "../../context/AlertContext";
import AlertBanner from "../../components/Alert/AlertBanner";
import faviconImg from "../../assets/Favicon.png";
import "./Register.css";

import { FaEye, FaEyeSlash } from 'react-icons/fa'

const Register = () => {
    const navigate = useNavigate();
    const { success: notifySuccess, error: notifyError } = useAlert();

    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const toggleVisibility = () => {
        setShowPassword(!showPassword);
    };

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: ""
    });

    const handleChange = (e) => {
        if (error) setError("");
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!formData.username.trim()) {
            const msg = "El nombre de usuario es obligatorio";
            setError(msg);
            return notifyError(msg, "Dato Faltante");
        }

        if (!formData.email.trim()) {
            const msg = "El correo es obligatorio";
            setError(msg);
            return notifyError(msg, "Dato Faltante");
        }
        
        if (formData.password.length < 6) {
            const msg = "La contraseña debe tener mínimo 6 caracteres";
            setError(msg);
            return notifyError(msg, "Seguridad Insuficiente");
        }

        try {
            const result = await registerUser(formData);
            notifySuccess(result.message || "¡Tu cuenta ha sido creada exitosamente!", "¡Registro Exitoso!");
            setTimeout(() => {
                navigate("/login");
            }, 1800);
        } catch (err) {
            const msg = err.response?.data?.message || "Error al registrar el usuario";
            setError(msg);
            notifyError(msg, "Error de Registro");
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
                >

                    <div className="form-group">
                        <label className="form-label">Nombre de Usuario</label>
                        <input
                            type="text"
                            name="username"
                            placeholder="Ej. GamerOne"
                            onChange={
                                handleChange
                            }
                            required
                        />
                    </div>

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
                                minLength={6}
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
                        Registrarse
                    </button>
                </form>

                <div className="auth-footer">
                    <span>¿Ya tienes una cuenta? </span>
                    <a href="/login">Inicia sesión aquí</a>
                </div>
            </div>
        </div>
    );
};

export default Register;