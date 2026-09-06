import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import LoadingBar from "../LoadingBar/LoadingBar";
import "../HeroSlider/HeroSlider.css";

const HeroSlider = ({ games = [], loading = false }) => {
  const [current, setCurrent] = useState(0);
  const [fade, setFade] = useState(true);

  // Limit to at most 4 games for 1 large + 3 small layout
  const sliderGames = (games || []).slice(0, 4);

  useEffect(() => {
    if (!sliderGames.length) return;

    // Set interval to auto-cycle the slides
    const interval = setInterval(() => {
      setFade(false);

      setTimeout(() => {
        setCurrent((prev) => (prev + 1) % sliderGames.length);
        setFade(true);
      }, 300);
    }, 5000);

    return () => clearInterval(interval);
  }, [sliderGames.length, current]); // Restart interval when current changes to avoid immediate transitions after click

  if (loading || !sliderGames.length) {
    return <LoadingBar variant="hero" message="Cargando juegos destacados" />;
  }

  const game = sliderGames[current % sliderGames.length];

  const handleThumbnailClick = (index) => {
    if (index === current) return;
    setFade(false);
    setTimeout(() => {
      setCurrent(index);
      setFade(true);
    }, 300);
  };

  return (
    <div className="hero-slider-container">
      {/* Dynamic Ambient Glow Backlight */}
      <div 
        className="hero-ambient-glow" 
        style={{ backgroundImage: `url(${game.coverImage})` }} 
      />

      <div className="hero-content-wrapper">
        {/* Main active game (Large Image & Details) */}
        <Link
          to={`/games/${game.id}`}
          className="hero-main-card"
        >
          <div className={`hero-main-image-container ${fade ? "fade-in" : "fade-out"}`}>
            <img
              src={game.coverImage}
              alt={game.title}
              className="hero-main-image"
            />
          </div>

          <div className={`hero-main-info ${fade ? "fade-in" : "fade-out"}`}>
            <span className="hero-genre-badge">{game.genres}</span>
            <h1 className="hero-title">{game.title}</h1>
            <p className="hero-description">
              Adquiere este increíble título digital en nuestra tienda con entrega inmediata y soporte garantizado.
            </p>
            <div className="hero-cta-btn">
              <span>Ver Detalles</span>
              <span className="hero-cta-arrow">→</span>
            </div>
          </div>
        </Link>

        {/* Sidebar: 4 vertical thumbnails (all slider games) */}
        {sliderGames.length > 0 && (
          <div className="hero-sidebar">
            {sliderGames.map((item, index) => {
              const isActive = index === current % sliderGames.length;
              return (
                <div
                  key={item.id}
                  className={`hero-sidebar-item ${isActive ? "active" : ""}`}
                  onClick={() => handleThumbnailClick(index)}
                >
                  <div className="hero-sidebar-img-wrapper">
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      className="hero-sidebar-img"
                    />
                  </div>
                  <div className="hero-sidebar-text">
                    <span className="hero-sidebar-genre">{item.genres}</span>
                    <h4 className="hero-sidebar-title">{item.title}</h4>
                  </div>
                  
                  {/* CSS-driven progress bar on the active item */}
                  {isActive && (
                    <div className="hero-progress-bar-container">
                      <div className="hero-progress-bar" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default HeroSlider;