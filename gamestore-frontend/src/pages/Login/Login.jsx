import { useState } from "react";

import { Link } from 'react-router-dom';

import {
    loginUser
} from "../../api/auth.api";

import {
    useAuth
} from "../../context/AuthContext";

import {
    useNavigate
} from "react-router-dom";
import "./Login.css";

import { FaEye, FaEyeSlash } from "react-icons/fa";

const Login = () => {

    const navigate =
    useNavigate();

    const { login } =
    useAuth();

    const [showPassword, setShowPassword] = useState(false);

    const toggleVisibility = () => {
        setShowPassword(!showPassword);
    };

    const [formData, setFormData] =
    useState({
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

        try {

            const result =
            await loginUser(
                formData
            );

            login(
                result.user,
                result.token
            );

            navigate("/");

        } catch (error) {

            alert(
                error.response?.data?.message ||
                "Credenciales incorrectas"
            );
        }
    };

    return (
        <div className="auth-page-container">
            <div className="auth-card glass-panel">
                <h2 className="auth-title">Iniciar Sesión</h2>
                <p className="auth-subtitle">Accede a tu cuenta de GameStore</p>
                
                <form
                    onSubmit={
                        handleSubmit
                    }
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