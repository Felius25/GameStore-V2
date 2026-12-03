/**
 * Barra de navegación principal de GameStore.
 * Muestra el logotipo, enlaces de navegación según estado de sesión y rol,
 * contador de artículos del carrito, menú adaptable en móvil y cierre de sesión con confirmación.
 */
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useAlert } from "../../context/AlertContext";
import { useCart } from "../../context/CartContext";
import { useState } from "react";
import logoImg from "../../assets/Logo.png";
import "./Navbar.css";

/**
 * Componente de cabecera global conectado a los contextos de autenticación, carrito y alertas.
 */
const Navbar = () => {
    const { user, logout } = useAuth();
    const { totalQuantity } = useCart();
    const { confirm: confirmAction, info: notifyInfo } = useAlert();
    const [isOpen, setIsOpen] = useState(false);

    /** Alterna la apertura del menú hamburguesa en pantallas pequeñas. */
    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    /** Cierra el menú móvil tras seleccionar una ruta o cerrar sesión. */
    const closeMenu = () => {
        setIsOpen(false);
    };

    /** Solicita confirmación al usuario antes de cerrar su sesión activa. */
    const handleLogout = async () => {
        const confirmLogout = await confirmAction({
            title: "Cerrar Sesión",
            subtitle: "Sesión de Usuario",
            message: "¿Estás seguro de que deseas salir de tu cuenta en GameStore?",
            confirmText: "Cerrar Sesión",
            cancelText: "Permanecer",
            type: "warning",
        });

        if (!confirmLogout) {
            return;
        }

        logout();
        closeMenu();
        notifyInfo("Has cerrado sesión correctamente", "Hasta pronto");
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                {/* Marca y enlace a la página principal */}
                <Link to="/" className="nav-brand" aria-label="GameStore Inicio" onClick={closeMenu}>
                    <img src={logoImg} alt="GameStore" className="nav-logo" />
                </Link>

                {/* Botón hamburguesa para vista móvil */}
                <button 
                    className={`nav-toggle ${isOpen ? "open" : ""}`} 
                    onClick={toggleMenu}
                    aria-label="Abrir menú de navegación"
                >
                    <span className="bar"></span>
                    <span className="bar"></span>
                    <span className="bar"></span>
                </button>

                {/* Contenedor adaptable de enlaces principales y acciones de usuario */}
                <div className={`nav-responsive-container ${isOpen ? "active" : ""}`}>
                    {/* Enlaces de navegación principales (filtrados por sesión y rol) */}
                    <div className="nav-menu">
                        <Link to="/games" className="nav-item" onClick={closeMenu}>
                            Juegos
                        </Link>

                        <Link to="/cart" className="nav-item cart-nav-link" onClick={closeMenu}>
                            <span>Carrito</span>
                            {totalQuantity > 0 && (
                                <span className="nav-cart-badge">{totalQuantity}</span>
                            )}
                        </Link>

                        {user && (
                            <Link to="/purchases" className="nav-item" onClick={closeMenu}>
                                Compras
                            </Link>
                        )}

                        {user?.role === "ADMIN" && (
                            <Link to="/admin" className="nav-item admin-badge" onClick={closeMenu}>
                                Admin
                            </Link>
                        )}
                    </div>

                    {/* Sección de autenticación o información del usuario conectado */}
                    <div className="nav-user">
                        {!user ? (
                            <div className="auth-buttons">
                                <Link to="/login" className="nav-item login-link" onClick={closeMenu}>
                                    Login
                                </Link>
                                <Link to="/register" className="nav-item register-btn" onClick={closeMenu}>
                                    Registro
                                </Link>
                            </div>
                        ) : (
                            <div className="user-info">
                                <span className="user-name">
                                    {user.username}
                                </span>
                                <button
                                    className="logout-button"
                                    onClick={handleLogout}
                                >
                                    Salir
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;