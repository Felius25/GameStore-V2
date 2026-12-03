/**
 * Página de error 404 (`NotFound`).
 * Se renderiza cuando el usuario accede a una ruta inexistente en la aplicación,
 * ofreciendo una experiencia temática gamer con accesos rápidos de navegación.
 */
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
    FaGhost, 
    FaHome, 
    FaGamepad, 
    FaArrowLeft, 
    FaShoppingCart, 
    FaReceipt, 
    FaHeart, 
    FaRedo,
    FaCompass
} from "react-icons/fa";
import "./NotFound.css";

/**
 * Componente de vista 404 con interacción de vidas ("respawn") y atajos de navegación.
 */
const NotFound = () => {
    const navigate = useNavigate();
    const [lives, setLives] = useState(3);
    const [respawnText, setRespawnText] = useState("Reaparecer (Respawn)");
    const [isGlitching, setIsGlitching] = useState(false);

    // Actualiza el título de la pestaña del navegador al entrar a una ruta no encontrada
    useEffect(() => {
        document.title = "404 - Nivel No Encontrado | GameStore";
    }, []);

    /**
     * Activa la animación glitch, descuenta una vida del contador y redirige
     * al inicio tras una breve pausa visual.
     */
    const handleRespawnClick = () => {
        setIsGlitching(true);
        if (lives > 1) {
            setLives(prev => prev - 1);
            setRespawnText("¡Respawn exitoso! Reapareciendo en Base...");
            setTimeout(() => {
                navigate("/");
            }, 700);
        } else {
            setLives(0);
            setRespawnText("¡GAME OVER! Volviendo a la Base...");
            setTimeout(() => {
                navigate("/");
            }, 1000);
        }
    };

    return (
        <main className="notfound-page" id="notfound-container">
            <div className="notfound-ambient-glow" aria-hidden="true" />

            <div className="notfound-card glass-panel">
                {/* Badge de Estado Gamer */}
                <div className="notfound-status-badge">
                    <span className="pulse-dot" />
                    <span>ALERTA DE SISTEMA • ZONA NO EXPLORADA</span>
                </div>

                {/* Gran Ilustración 404 Glitch */}
                <div className={`notfound-glitch-wrapper ${isGlitching ? "active-glitch" : ""}`}>
                    <span className="notfound-digit" aria-hidden="true">4</span>
                    
                    <div className="notfound-center-avatar" title="Entidad del Vacío">
                        <div className="avatar-ring" />
                        <FaGhost className="ghost-character" />
                        <div className="ghost-shadow" />
                    </div>

                    <span className="notfound-digit" aria-hidden="true">4</span>
                </div>

                {/* Título Principal y Narrativa */}
                <h1 className="notfound-title">
                    ¡Nivel No Encontrado!
                </h1>

                <p className="notfound-description">
                    Parece que las coordenadas a las que intentas ingresar fueron borradas del mapa o teletransportadas a otra dimensión. 
                    No te preocupes, ningún juego fue dañado durante esta anomalía.
                </p>

                {/* Minijuego de Vidas Gamer */}
                <div className="gamer-stats-bar">
                    <span className="stats-label">Vidas Restantes:</span>
                    <div className="hearts-container">
                        {[...Array(3)].map((_, i) => (
                            <FaHeart 
                                key={i} 
                                className={`gamer-heart ${i < lives ? "heart-alive" : "heart-lost"}`} 
                            />
                        ))}
                    </div>
                </div>

                {/* Botones de Acción Primarios */}
                <div className="notfound-actions">
                    <button
                        type="button"
                        className="notfound-btn btn-respawn"
                        onClick={handleRespawnClick}
                        id="btn-respawn-home"
                    >
                        <FaRedo className="btn-icon spin-hover" />
                        <span>{respawnText}</span>
                    </button>

                    <Link to="/games" className="notfound-btn btn-catalog" id="btn-explore-games">
                        <FaGamepad className="btn-icon" />
                        <span>Explorar Catálogo</span>
                    </Link>

                    <button
                        type="button"
                        className="notfound-btn btn-back"
                        onClick={() => navigate(-1)}
                        id="btn-go-back"
                    >
                        <FaArrowLeft className="btn-icon" />
                        <span>Regresar Atrás</span>
                    </button>
                </div>

                {/* Puntos de Control Rápidos */}
                <div className="notfound-checkpoints">
                    <p className="checkpoints-title">
                        <FaCompass className="checkpoints-icon" /> 
                        Puntos de control recomendados:
                    </p>
                    <div className="checkpoints-grid">
                        <Link to="/" className="checkpoint-link">
                            <FaHome /> Inicio
                        </Link>
                        <Link to="/games" className="checkpoint-link">
                            <FaGamepad /> Catálogo
                        </Link>
                        <Link to="/cart" className="checkpoint-link">
                            <FaShoppingCart /> Mi Carrito
                        </Link>
                        <Link to="/purchases" className="checkpoint-link">
                            <FaReceipt /> Mis Compras
                        </Link>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default NotFound;
