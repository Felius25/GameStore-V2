import { useState } from "react";
import { registerUser } from "../../api/auth.api";
import "./Register.css";

import { FaEye, FaEyeSlash } from 'react-icons/fa'

const Register = () => {

    const [error, setError] = useState("");

    const [showPassword, setShowPassword] = useState(false);

    const toggleVisibility = () => {
        setShowPassword(!showPassword);
    };

    const [formData, setFormData] =
    useState({
        username: "",
        email: "",
        password: ""
    });

    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]:
            e.target.value
        });
    };

    const handleSubmit =
    async (e) => {

        e.preventDefault();

        if (!formData.username.trim()) {
            return setError(
                "El nombre de usuario es obligatorio"
            )
        }

        if (!formData.email.trim()) {
            return setError(
                "El correo es obligatorio"
            )
        }
        
        if (formData.password.length < 6) {
            return setError(
                "La contraseña debe tener minimo 6 caracteres"
            );
        }

        try {

            const result =
            await registerUser(
                formData
            );

            alert(
                result.message
            );

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Error al registrar el usuario"
            );
        }
    };

    return (
        <div className="auth-page-container">
            <div className="auth-card glass-panel">
                <h2 className="auth-title">Crear Cuenta</h2>
                <p className="auth-subtitle">Regístrate para comprar tus juegos favoritos</p>
                
                <form
                    onSubmit={
                        handleSubmit
                    }
                    className="auth-form"
                >

                    {error && (
                        <p className="error">
                            {error}
                        </p>
                    )}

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