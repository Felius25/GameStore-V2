/**
 * @file Footer.jsx
 * @description Pie de página global de GameStore. Incluye formulario de suscripción
 * al boletín de ofertas, información de marca, enlaces de navegación/cuenta,
 * canales de contacto, redes sociales y barra legal.
 */

import { useState } from "react";
import { Link } from "react-router-dom";
import { 
    FaDiscord, 
    FaSteam, 
    FaTwitter, 
    FaInstagram, 
    FaYoutube 
} from "react-icons/fa";
import { 
    IoMailOutline, 
    IoShieldCheckmarkOutline, 
    IoFlashOutline, 
    IoGameControllerOutline,
    IoCheckmarkCircle
} from "react-icons/io5";
import { SiVisa, SiMastercard, SiPaypal } from "react-icons/si";
import { useAlert } from "../../context/AlertContext";
import logoImg from "../../assets/Logo.png";
import "./Footer.css";

/**
 * Renderiza el pie de página principal de la tienda con suscripción interactiva
 * al newsletter respaldada por notificaciones de `AlertContext`.
 *
 * @returns {JSX.Element}
 */
const Footer = () => {
    const [newsletterEmail, setNewsletterEmail] = useState("");
    const [isSubscribed, setIsSubscribed] = useState(false);
    const { success: notifySuccess, warning: notifyWarning } = useAlert();

    /**
     * Valida el correo ingresado para el boletín, marca la suscripción local
     * y muestra una alerta de confirmación o advertencia.
     *
     * @param {React.FormEvent<HTMLFormElement>} e - Evento de envío del formulario.
     */
    const handleNewsletterSubmit = (e) => {
        e.preventDefault();
        if (!newsletterEmail.trim()) {
            notifyWarning("Por favor ingresa un correo electrónico válido.", "Campo Requerido");
            return;
        }

        setIsSubscribed(true);
        notifySuccess("¡Te has suscrito con éxito a nuestras ofertas y promociones exclusivas!", "¡Bienvenido Gamer!");
        setNewsletterEmail("");
    };

    return (
        <footer className="footer-container">
            {/* Franja superior de suscripción al newsletter y beneficios */}
            <div className="footer-newsletter-wrapper">
                <div className="footer-newsletter glass-panel">
                    <div className="newsletter-info">
                        <div className="newsletter-icon-box">
                            <IoFlashOutline />
                        </div>
                        <div>
                            <h3 className="newsletter-title">Únete a la Comunidad Gamer</h3>
                            <p className="newsletter-desc">
                                Recibe ofertas flash de hasta 70% OFF, sorteos semanales y códigos de descuento directo en tu correo.
                            </p>
                        </div>
                    </div>

                    <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
                        <div className="newsletter-input-group">
                            <IoMailOutline className="newsletter-input-icon" />
                            <input
                                type="email"
                                placeholder="Tu correo electrónico gamer..."
                                value={newsletterEmail}
                                onChange={(e) => setNewsletterEmail(e.target.value)}
                                className="newsletter-input"
                                aria-label="Correo para newsletter"
                            />
                        </div>
                        <button type="submit" className="newsletter-btn">
                            {isSubscribed ? (
                                <>
                                    <IoCheckmarkCircle /> ¡Suscrito!
                                </>
                            ) : (
                                "Suscribirme"
                            )}
                        </button>
                    </form>
                </div>
            </div>

            {/* Cuadrícula principal del pie de página */}
            <div className="footer-main">
                <div className="footer-grid">
                    {/* Columna 1: Identidad de marca y sellos de pago seguro */}
                    <div className="footer-col footer-col-brand">
                        <Link to="/" className="footer-logo" aria-label="GameStore Inicio">
                            <img src={logoImg} alt="GameStore" className="footer-logo-img" />
                        </Link>
                        <p className="footer-brand-desc">
                            Tu plataforma definitiva para la adquisición instantánea de licencias digitales de videojuegos para PC y consolas. Códigos 100% verificados y soporte garantizado.
                        </p>
                        
                        {/* Distintivos de métodos de pago seguros */}
                        <div className="footer-payments-block">
                            <span className="footer-payments-title">
                                <IoShieldCheckmarkOutline className="shield-icon" /> Pagos 100% Seguros
                            </span>
                            <div className="footer-payment-icons">
                                <span className="payment-badge" title="Visa"><SiVisa /></span>
                                <span className="payment-badge" title="Mastercard"><SiMastercard /></span>
                                <span className="payment-badge" title="PayPal"><SiPaypal /></span>
                            </div>
                        </div>
                    </div>

                    {/* Columna 2: Enlaces de exploración del catálogo */}
                    <div className="footer-col">
                        <h4 className="footer-col-title">Explorar</h4>
                        <ul className="footer-links-list">
                            <li><Link to="/">Inicio</Link></li>
                            <li><Link to="/games">Catálogo de Juegos</Link></li>
                            <li><a href="/#popular-games">Juegos Populares</a></li>
                            <li><a href="/#recent-games">Novedades</a></li>
                            <li><a href="/#features">¿Por Qué Elegirnos?</a></li>
                        </ul>
                    </div>

                    {/* Columna 3: Accesos de cuenta y privacidad */}
                    <div className="footer-col">
                        <h4 className="footer-col-title">Tu Cuenta</h4>
                        <ul className="footer-links-list">
                            <li><Link to="/cart">Mi Carrito</Link></li>
                            <li><Link to="/purchases">Historial de Compras</Link></li>
                            <li><Link to="/login">Iniciar Sesión</Link></li>
                            <li><Link to="/register">Crear Cuenta</Link></li>
                            <li><Link to="/privacy-policy">Políticas de Privacidad</Link></li>
                        </ul>
                    </div>

                    {/* Columna 4: Estado del servicio, contacto y redes sociales */}
                    <div className="footer-col footer-col-contact">
                        <h4 className="footer-col-title">Contacto & Redes</h4>
                        
                        {/* Indicador visual de disponibilidad de servidores */}
                        <div className="footer-status-pill">
                            <span className="status-pulse-dot" />
                            <span>Servidores Operativos 24/7</span>
                        </div>

                        <div className="footer-contact-item">
                            <IoMailOutline className="contact-item-icon" />
                            <a href="mailto:soporte@gamestore.com">soporte@gamestore.com</a>
                        </div>

                        <div className="footer-social-section">
                            <span className="footer-social-label">Síguenos en redes</span>
                            <div className="footer-social-icons">
                                <a 
                                    href="https://discord.com" 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="social-btn discord" 
                                    title="Comunidad de Discord"
                                    aria-label="Discord"
                                >
                                    <FaDiscord />
                                </a>
                                <a 
                                    href="https://store.steampowered.com" 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="social-btn steam" 
                                    title="Grupo de Steam"
                                    aria-label="Steam"
                                >
                                    <FaSteam />
                                </a>
                                <a 
                                    href="https://x.com" 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="social-btn twitter" 
                                    title="Síguenos en X"
                                    aria-label="Twitter / X"
                                >
                                    <FaTwitter />
                                </a>
                                <a 
                                    href="https://instagram.com" 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="social-btn instagram" 
                                    title="Instagram Oficial"
                                    aria-label="Instagram"
                                >
                                    <FaInstagram />
                                </a>
                                <a 
                                    href="https://youtube.com" 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="social-btn youtube" 
                                    title="Canal de YouTube"
                                    aria-label="YouTube"
                                >
                                    <FaYoutube />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Barra inferior: derechos de autor y enlaces legales */}
            <div className="footer-bottom-bar">
                <div className="footer-bottom-content">
                    <p className="footer-copyright">
                        © 2026 <span className="brand-accent">GAMESTORE</span>. Todos los derechos reservados.
                    </p>
                    <div className="footer-legal-links">
                        <Link to="/privacy-policy" style={{ color: '#94a3b8', textDecoration: 'none', marginRight: '15px' }}>
                            Políticas de Privacidad
                        </Link>
                        <span className="made-with-tag">
                            Hecho con <span className="bolt">⚡</span> para la comunidad gamer
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;