import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useAlert } from "../../context/AlertContext";
import { useCart } from "../../context/CartContext";
import { useState } from "react";
import logoImg from "../../assets/Logo.png";
import "./Navbar.css";

const Navbar = () => {
    const { user, logout } = useAuth();
    const { totalQuantity } = useCart();
    const { confirm: confirmAction, info: notifyInfo } = useAlert();
    const [isOpen, setIsOpen] = useState(false);

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    const closeMenu = () => {
        setIsOpen(false);
    };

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
                <Link to="/" className="nav-brand" aria-label="GameStore Inicio" onClick={closeMenu}>
                    <img src={logoImg} alt="GameStore" className="nav-logo" />
                </Link>

                <button 
                    className={`nav-toggle ${isOpen ? "open" : ""}`} 
                    onClick={toggleMenu}
                    aria-label="Abrir menú de navegación"
                >
                    <span className="bar"></span>
                    <span className="bar"></span>
                    <span className="bar"></span>
                </button>

                <div className={`nav-responsive-container ${isOpen ? "active" : ""}`}>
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