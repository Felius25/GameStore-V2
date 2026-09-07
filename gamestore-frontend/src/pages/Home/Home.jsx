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

const Home = () => {

    const [games, setGames] = useState([]);
    const [popularGames, setPopularGames] = useState([]);
    const [recentGames, setRecentGames] = useState([]);
    const [loadingHero, setLoadingHero] = useState(true);
    const [loadingPopular, setLoadingPopular] = useState(true);
    const [loadingRecent, setLoadingRecent] = useState(true);

    useEffect(() => {
        const loadGames = async () => {
            try {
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
            <HeroSlider games={games} loading={loadingHero} />
            {/* Platform Badges Bar */}
            <header className="platforms-bar-section">
                <div className="platforms-strip glass-panel">
                    <div className="platform-strip-item">
                        <FaWindows className="platform-strip-icon" />
                        <span className="platform-strip-text">Windows</span>
                    </div>
                    <div className="platform-strip-item">
                        <FaSteam className="platform-strip-icon" />
                        <span className="platform-strip-text">Steam</span>
                    </div>
                    <div className="platform-strip-item">
                        <FaXbox className="platform-strip-icon" />
                        <span className="platform-strip-text">Xbox</span>
                    </div>
                    <div className="platform-strip-item">
                        <IoLogoPlaystation className="platform-strip-icon" />
                        <span className="platform-strip-text">PlayStation</span>
                    </div>
                    <div className="platform-strip-item">
                        <SiEpicgames className="platform-strip-icon" />
                        <span className="platform-strip-text">Epic Games</span>
                    </div>
                    <div className="platform-strip-item">
                        <FaAndroid className="platform-strip-icon" />
                        <span className="platform-strip-text">Android</span>
                    </div>
                </div>
            </header>

            {/* Popular Games Slider */}
            <section id="popular-games" className="games-section">
                <h2 className="section-title">JUEGOS POPULARES</h2>
                <SliderGames 
                    games={popularGames} 
                    loading={loadingPopular} 
                    loadingMessage="Cargando juegos populares" 
                />
            </section>

            <section id="recent-games" className="games-section">
                <h2 className="section-title">JUEGOS RECIENTEMENTE AGREGADOS</h2>
                <SliderGames 
                    games={recentGames} 
                    loading={loadingRecent} 
                    loadingMessage="Cargando juegos recientemente agregados" 
                />
            </section>

            {/* Features Section */}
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

                {/* Trust Proof Metrics Bar */}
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