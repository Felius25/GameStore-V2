import { Link } from "react-router-dom";

import { useState, useEffect, use } from "react";

import { getGames, getPopularGames, getRecentGames } from "../../api/game.api";

import { SiEpicgames } from "react-icons/si";
import { FaSteam, FaWindows, FaXbox, FaAndroid } from "react-icons/fa";
import { IoLogoPlaystation } from "react-icons/io";


import HeroSlider from "../../components/HeroSlider/HeroSlider";
import SliderGames from "../../components/SliderGames/SliderGames";

import "./Home.css";

const Home = () => {

    const [games, setGames] = useState([]);
    const [popularGames, setPopularGames] = useState([]);
    const [recentGames, setRecentGames] = useState([]);

    useEffect(() => {
        const loadGames = async () => {
            try {
                const data = await getGames();
                setGames(data.games);

                const popular = await getPopularGames();

                setPopularGames(
                popular
                );

                const recent = await getRecentGames();

                setRecentGames(
                    recent
                );

            } catch (error) {
                console.error(error);
            }
        };

        loadGames();
    }, []);
    return (
        <>
        <div className="home-container">
            <HeroSlider games={games} />
            {/* Hero Section */}
            <header className="hero-section">
                <div className="icons-slider">
                        <div className="icon-slider-item">
                            <FaWindows className="icon-slider-icon" />
                            <p className="icon-slider-text">Windows</p>
                        </div>
                        <div className="icon-slider-item">
                            <FaSteam className="icon-slider-icon" />
                            <p className="icon-slider-text">Steam</p>
                        </div>
                        <div className="icon-slider-item">
                            <FaXbox className="icon-slider-icon" />
                            <p className="icon-slider-text">Xbox</p>
                        </div>
                        <div className="icon-slider-item">
                            <FaAndroid className="icon-slider-icon" />
                            <p className="icon-slider-text">Android</p>
                        </div>
                        <div className="icon-slider-item">
                            <IoLogoPlaystation className="icon-slider-icon" />
                            <p className="icon-slider-text">PlayStation</p>
                        </div>
                        <div className="icon-slider-item">
                            <SiEpicgames className="icon-slider-icon" />
                            <p className="icon-slider-text">Epic Games</p>
                        </div>
                </div>
            </header>
            {/* Popular Games Slider */}
            <section id="popular-games" className="games-section">
                <h2 className="section-title">JUEGOS POPULARES</h2>
                <SliderGames games={popularGames} />
            </section>

            <section id="recent-games" className="games-section">
                <h2 className="section-title">JUEGOS RECIENTEMENTE AGREGADOS</h2>
                <SliderGames games={recentGames} />
            </section>

            {/* Features Section */}
            <section id="features" className="features-section">
                <h2 className="section-title">¿POR QUÉ ELEGIR GAMESTORE?</h2>
                <div className="features-grid">
                    <div className="feature-card glass-panel">
                        <div className="feature-icon">⚡</div>
                        <h3>Entrega Inmediata</h3>
                        <p>Recibe tus códigos digitales de activación al instante tras realizar tu compra.</p>
                    </div>
                    <div className="feature-card glass-panel">
                        <div className="feature-icon">🛡️</div>
                        <h3>Pagos 100% Seguros</h3>
                        <p>Nuestra pasarela de pagos protege tus datos con encriptación avanzada de extremo a extremo.</p>
                    </div>
                    <div className="feature-card glass-panel">
                        <div className="feature-icon">💬</div>
                        <h3>Soporte Técnico</h3>
                        <p>Equipo especializado disponible para ayudarte a activar tus juegos en cualquier plataforma.</p>
                    </div>
                </div>
            </section>

        </div>
        </>
    );
};

export default Home;