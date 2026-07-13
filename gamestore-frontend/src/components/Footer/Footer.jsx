import { Link } from "react-router-dom";
import { FaFacebook, FaTwitter, FaInstagram } from "react-icons/fa";
import "./Footer.css"

const Footer = () => {
    return (
        <footer>
            <div className="footer-content">
                <div className="footer-info">
                    <div className="footer-logo">
                        <h2>GAME<span>STORE</span></h2>
                    </div>
                    <p>© 2026 GameStore. Todos los derechos reservados.</p>
                </div>
                <div className="footer-links">
                    <h3>Enlaces</h3>
                    <ul>
                        <li><Link to="/">Inicio</Link></li>
                        <li><Link to="/games">Juegos</Link></li>
                    </ul>
                </div>
                <div className="footer-contact">
                    <h3>Contacto</h3>
                    <p>Email: felius25191@gmail.com</p>
                    <p>Teléfono: +123456789</p>
                </div>
                <div className="footer-social">
                    <h3>Redes sociales</h3>
                    <div className="social-icons">
                        <a href="#" target="_blank" rel="noopener noreferrer"><FaFacebook /></a>
                        <a href="#" target="_blank" rel="noopener noreferrer"><FaTwitter /></a>
                        <a href="#" target="_blank" rel="noopener noreferrer"><FaInstagram /></a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;