/**
 * @file Home.jsx
 * @description Página de inicio (landing principal) de GameStore.
 * Muestra el carrusel destacado (HeroSlider), barra de plataformas compatibles,
 * secciones deslizables de juegos populares y recientes, y bloque de propuesta de valor.
 */

import { Link } from "react-router-dom";

import { useState, useEffect } from "react";

import { getGames, getPopularGames, getRecentGames } from "../../api/game.api";

import { SiEpicgames } from "react-icons/si";
import { FaSteam, FaWindows, FaXbox, FaAndroid } from "react-icons/fa";
import { IoLogoPlaystation } from "react-icons/io";
import { 
    IoFlashOutline, 
    IoShieldCheckmarkOutline, 
    IoPricetagOutline, 
    IoHeadsetOutline, 
    IoCheckmarkCircle, 
    IoSparklesOutline 
} from "react-icons/io5";

import HeroSlider from "../../components/HeroSlider/HeroSlider";
import SliderGames from "../../components/SliderGames/SliderGames";

import "./Home.css";

/**
 * Componente principal de la página de inicio.
 * Carga de manera independiente las colecciones de juegos para evitar que un fallo en un
 * endpoint bloquee el renderizado del resto de las secciones.
 */
const Home = () => {

    const [games, setGames] = useState([]);
    const [popularGames, setPopularGames] = useState([]);
    const [recentGames, setRecentGames] = useState([]);
    const [loadingHero, setLoadingHero] = useState(true);
    const [loadingPopular, setLoadingPopular] = useState(true);
    const [loadingRecent, setLoadingRecent] = useState(true);

    // Consulta en paralelo el catálogo general, los más populares y los recién agregados
    useEffect(() => {
        const loadGames = async () => {
            try {
                // Promise.allSettled garantiza que cada sección cargue aun si alguna petición falla
                const [dataRes, popRes, recRes] = await Promise.allSettled([
                    getGames(),
                    getPopularGames(),
                    getRecentGames(),
                ]);

                if (dataRes.status === "fulfilled") {
                    setGames(dataRes.value?.games || []);
                }
                setLoadingHero(false);

                if (popRes.status === "fulfilled") {
                    setPopularGames(popRes.value || []);
                }
                setLoadingPopular(false);

                if (recRes.status === "fulfilled") {
                    setRecentGames(recRes.value || []);
                }
                setLoadingRecent(false);
            } catch (error) {
                console.error(error);
                setLoadingHero(false);
                setLoadingPopular(false);
                setLoadingRecent(false);
            }
        };

        loadGames();
    }, []);
    return (
        <>
        <div className="home-container">
            {/* Carrusel principal de juegos destacados */}
            <HeroSlider games={games} loading={loadingHero} />
            {/* Barra de plataformas compatibles con acceso directo al catálogo */}
            <section className="platforms-bar-section" aria-label="Plataformas compatibles">
                <div className="platforms-strip">
                    <div className="platforms-strip-header">
                        <div className="platforms-strip-badge">
                            <span className="platforms-badge-pulse" />
                            <span>COMPATIBILIDAD OFICIAL</span>
                        </div>
                        <span className="platforms-strip-tagline">
                            Activación instantánea y licencias digitales para tus plataformas favoritas
                        </span>
                    </div>

                    <div className="platforms-badges-track">
                        <Link to="/games" className="platform-badge-card platform-windows" title="Explorar catálogo de juegos para Windows">
                            <div className="platform-badge-icon-box">
                                <FaWindows className="platform-badge-icon" />
                            </div>
                            <div className="platform-badge-info">
                                <span className="platform-badge-name">Windows</span>
                                <span className="platform-badge-sub">PC Digital</span>
                            </div>
                        </Link>

                        <Link to="/games" className="platform-badge-card platform-steam" title="Explorar catálogo de juegos para Steam">
                            <div className="platform-badge-icon-box">
                                <FaSteam className="platform-badge-icon" />
                            </div>
                            <div className="platform-badge-info">
                                <span className="platform-badge-name">Steam</span>
                                <span className="platform-badge-sub">Steam Key</span>
                            </div>
                        </Link>

                        <Link to="/games" className="platform-badge-card platform-xbox" title="Explorar catálogo de juegos para Xbox">
                            <div className="platform-badge-icon-box">
                                <FaXbox className="platform-badge-icon" />
                            </div>
                            <div className="platform-badge-info">
                                <span className="platform-badge-name">Xbox</span>
                                <span className="platform-badge-sub">Series X|S & One</span>
                            </div>
                        </Link>

                        <Link to="/games" className="platform-badge-card platform-playstation" title="Explorar catálogo de juegos para PlayStation">
                            <div className="platform-badge-icon-box">
                                <IoLogoPlaystation className="platform-badge-icon" />
                            </div>
                            <div className="platform-badge-info">
                                <span className="platform-badge-name">PlayStation</span>
                                <span className="platform-badge-sub">PS5 & PS4</span>
                            </div>
                        </Link>

                        <Link to="/games" className="platform-badge-card platform-epic" title="Explorar catálogo de juegos para Epic Games">
                            <div className="platform-badge-icon-box">
                                <SiEpicgames className="platform-badge-icon" />
                            </div>
                            <div className="platform-badge-info">
                                <span className="platform-badge-name">Epic Games</span>
                                <span className="platform-badge-sub">Store & Launcher</span>
                            </div>
                        </Link>

                        <Link to="/games" className="platform-badge-card platform-android" title="Explorar catálogo de juegos para Android">
                            <div className="platform-badge-icon-box">
                                <FaAndroid className="platform-badge-icon" />
                            </div>
                            <div className="platform-badge-info">
                                <span className="platform-badge-name">Android</span>
                                <span className="platform-badge-sub">Mobile Gaming</span>
                            </div>
                        </Link>
                    </div>
                </div>
            </section>

            {/* Carrusel de juegos más populares */}
            <section id="popular-games" className="games-section">
                <h2 className="section-title">JUEGOS POPULARES</h2>
                <SliderGames 
                    games={popularGames} 
                    loading={loadingPopular} 
                    loadingMessage="Cargando juegos populares" 
                />
            </section>

            {/* Carrusel de lanzamientos recientemente incorporados */}
            <section id="recent-games" className="games-section">
                <h2 className="section-title">JUEGOS RECIENTEMENTE AGREGADOS</h2>
                <SliderGames 
                    games={recentGames} 
                    loading={loadingRecent} 
                    loadingMessage="Cargando juegos recientemente agregados" 
                />
            </section>

            {/* Sección de beneficios diferenciales y métricas de confianza */}
            <section id="features" className="features-section">
                <div className="features-header">
                    <span className="features-eyebrow">
                        <IoSparklesOutline className="features-eyebrow-icon" />
                        VENTAJAS EXCLUSIVAS
                    </span>
                    <h2 className="features-main-title">¿POR QUÉ ELEGIR GAMESTORE?</h2>
                    <p className="features-subtitle">
                        La plataforma definitiva para comprar tus videojuegos favoritos al mejor precio, con entrega inmediata y total tranquilidad.
                    </p>
                </div>

                <div className="features-grid">
                    <div className="feature-card glass-panel feature-card-lightning">
                        <div className="feature-watermark-icon">
                            <IoFlashOutline />
                        </div>
                        <div className="feature-top">
                            <div className="feature-icon-wrapper feature-icon-lightning">
                                <IoFlashOutline />
                            </div>
                            <span className="feature-badge">INMEDIATO</span>
                        </div>
                        <h3 className="feature-title">Entrega Digital Instantánea</h3>
                        <p className="feature-desc">
                            Recibe tus claves oficiales de activación y enlaces de descarga directamente en tu cuenta y correo en segundos.
                        </p>
                        <div className="feature-perk">
                            <IoCheckmarkCircle className="feature-perk-check" />
                            <span>Activación inmediata 24/7</span>
                        </div>
                    </div>

                    <div className="feature-card glass-panel feature-card-shield">
                        <div className="feature-watermark-icon">
                            <IoShieldCheckmarkOutline />
                        </div>
                        <div className="feature-top">
                            <div className="feature-icon-wrapper feature-icon-shield">
                                <IoShieldCheckmarkOutline />
                            </div>
                            <span className="feature-badge">100% SEGURO</span>
                        </div>
                        <h3 className="feature-title">Pagos & Licencias Garantizadas</h3>
                        <p className="feature-desc">
                            Cifrado SSL de última generación y códigos legítimos obtenidos directamente con distribuidores oficiales autorizados.
                        </p>
                        <div className="feature-perk">
                            <IoCheckmarkCircle className="feature-perk-check" />
                            <span>Claves verificadas y oficiales</span>
                        </div>
                    </div>

                    <div className="feature-card glass-panel feature-card-price">
                        <div className="feature-watermark-icon">
                            <IoPricetagOutline />
                        </div>
                        <div className="feature-top">
                            <div className="feature-icon-wrapper feature-icon-price">
                                <IoPricetagOutline />
                            </div>
                            <span className="feature-badge">HASTA 70% OFF</span>
                        </div>
                        <h3 className="feature-title">Precios & Ofertas Insuperables</h3>
                        <p className="feature-desc">
                            Descuentos masivos permanentes en títulos AAA e indie, con promociones flash semanales y recompensas exclusivas.
                        </p>
                        <div className="feature-perk">
                            <IoCheckmarkCircle className="feature-perk-check" />
                            <span>Garantía de mejor precio</span>
                        </div>
                    </div>

                    <div className="feature-card glass-panel feature-card-support">
                        <div className="feature-watermark-icon">
                            <IoHeadsetOutline />
                        </div>
                        <div className="feature-top">
                            <div className="feature-icon-wrapper feature-icon-support">
                                <IoHeadsetOutline />
                            </div>
                            <span className="feature-badge">SOPORTE GAMER</span>
                        </div>
                        <h3 className="feature-title">Atención Personalizada</h3>
                        <p className="feature-desc">
                            Equipo técnico disponible para guiarte en el canje, instalación y configuración en Steam, PlayStation, Xbox o PC.
                        </p>
                        <div className="feature-perk">
                            <IoCheckmarkCircle className="feature-perk-check" />
                            <span>Respuesta promedio &lt; 15 min</span>
                        </div>
                    </div>
                </div>

                {/* Barra de indicadores de confianza */}
                <div className="features-trust-bar glass-panel">
                    <div className="trust-stat-item">
                        <span className="trust-stat-number">+50,000</span>
                        <span className="trust-stat-label">Juegos Entregados</span>
                    </div>
                    <div className="trust-stat-divider" />
                    <div className="trust-stat-item">
                        <span className="trust-stat-number">100%</span>
                        <span className="trust-stat-label">Licencias Oficiales</span>
                    </div>
                    <div className="trust-stat-divider" />
                    <div className="trust-stat-item">
                        <span className="trust-stat-number">&lt; 60 seg</span>
                        <span className="trust-stat-label">Tiempo de Entrega</span>
                    </div>
                    <div className="trust-stat-divider" />
                    <div className="trust-stat-item">
                        <span className="trust-stat-number">4.9 / 5</span>
                        <span className="trust-stat-label">Satisfacción Gamer</span>
                    </div>
                </div>
            </section>

        </div>
        </>
    );
};

export default Home;