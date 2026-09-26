import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { IoFlame, IoSparkles } from "react-icons/io5";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import LoadingBar from "../LoadingBar/LoadingBar";
import PlatformIcon from "../PlatformIcon/PlatformIcon";
import { formatCurrency } from "../../utils/formatCurrency";
import "./HeroSlider.css";

const HeroSlider = ({ games = [], loading = false }) => {
  const [current, setCurrent] = useState(0);
  const [fade, setFade] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  // Up to 5 featured games
  const sliderGames = (games || []).slice(0, 5);

  const changeSlide = useCallback((newIndex) => {
    if (newIndex === current) return;
    setFade(false);
    setTimeout(() => {
      setCurrent(newIndex);
      setFade(true);
    }, 280);
  }, [current]);

  const handleNext = useCallback(() => {
    if (!sliderGames.length) return;
    const nextIndex = (current + 1) % sliderGames.length;
    changeSlide(nextIndex);
  }, [current, sliderGames.length, changeSlide]);

  const handlePrev = useCallback(() => {
    if (!sliderGames.length) return;
    const prevIndex = (current - 1 + sliderGames.length) % sliderGames.length;
    changeSlide(prevIndex);
  }, [current, sliderGames.length, changeSlide]);

  useEffect(() => {
    if (!sliderGames.length || isPaused) return;

    const interval = setInterval(() => {
      handleNext();
    }, 5500);

    return () => clearInterval(interval);
  }, [sliderGames.length, isPaused, handleNext]);

  if (loading || !sliderGames.length) {
    return <LoadingBar variant="hero" message="Cargando juegos destacados" />;
  }

  const game = sliderGames[current % sliderGames.length];
  const isOutOfStock = (game?.stock ?? 0) <= 0;
  const genresList = game?.genres ? game.genres.split(",").map(g => g.trim()).slice(0, 2) : [];
  const platformsList = game?.platforms ? game.platforms.split(",").map(p => p.trim()) : [];

  return (
    <div 
      className="hero-slider-container"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Dynamic Ambient Glow Backlight with Multi-layer Radial Overlays */}
      <div 
        className="hero-ambient-glow" 
        style={{ backgroundImage: `url(${game.coverImage})` }} 
      />
      <div className="hero-ambient-overlay" />

      {/* Main Slider Content */}
      <div className="hero-content-wrapper">
        {/* Main active game (Poster + Details) */}
        <div className="hero-main-area">
          <Link
            to={`/games/${game.id}`}
            className="hero-main-card"
          >
            {/* Game Cover Poster with Hologram / Glass treatment */}
            <div className={`hero-main-image-container ${fade ? "fade-in" : "fade-out"}`}>
              <img
                src={game.coverImage}
                alt={game.title}
                className="hero-main-image"
              />
              <div className="hero-poster-glass-reflection" />
              <div className="hero-poster-tag">
                <IoFlame className="hero-poster-tag-icon" />
                <span>DESTACADO</span>
              </div>
            </div>

            {/* Information Column */}
            <div className={`hero-main-info ${fade ? "fade-in" : "fade-out"}`}>
              {/* Top Meta Badges & Platforms */}
              <div className="hero-meta-row">
                <div className="hero-genres-wrapper">
                  {genresList.map((genre, idx) => (
                    <span key={idx} className="hero-genre-badge">{genre}</span>
                  ))}
                </div>

                {platformsList.length > 0 && (
                  <div className="hero-platforms-row">
                    {platformsList.map((platform, idx) => (
                      <div key={idx} className="hero-platform-chip" title={platform}>
                        <PlatformIcon platform={platform} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Title */}
              <h1 className="hero-title">{game.title}</h1>

              {/* Description */}
              <p className="hero-description">
                {game.description 
                  ? (game.description.length > 150 ? `${game.description.substring(0, 150)}...` : game.description)
                  : "Adquiere este título digital en nuestra tienda oficial con entrega inmediata y garantía de activación asegurada."}
              </p>

              {/* Price, Stock and Action Row */}
              <div className="hero-action-row">
                <div className="hero-price-container">
                  <span className="hero-price-label">Precio digital</span>
                  <div className="hero-price-val">
                    {game.price !== undefined ? formatCurrency(game.price) : "Gratis"}
                  </div>
                </div>

                <div className="hero-stock-badge-wrapper">
                  <span className={`hero-stock-badge ${isOutOfStock ? "out" : "in"}`}>
                    <span className="hero-stock-pulse-dot" />
                    {isOutOfStock ? "Agotado" : "Claves Disponibles"}
                  </span>
                </div>

                <div className="hero-cta-btn">
                  <span>Ver Detalles</span>
                  <span className="hero-cta-arrow">→</span>
                </div>
              </div>
            </div>
          </Link>

          {/* Floating Navigation Controls (Arrows & Counter) */}
          <div className="hero-controls-bar">
            <div className="hero-counter-badge">
              <span className="hero-counter-current">
                {String((current % sliderGames.length) + 1).padStart(2, "0")}
              </span>
              <span className="hero-counter-sep">/</span>
              <span className="hero-counter-total">
                {String(sliderGames.length).padStart(2, "0")}
              </span>
            </div>

            <div className="hero-arrows-group hero-arrow-group">
              <button 
                type="button"
                className="hero-nav-arrow" 
                onClick={handlePrev}
                aria-label="Juego anterior"
                title="Juego anterior"
              >
                <FaChevronLeft size={16} />
              </button>
              <button 
                type="button"
                className="hero-nav-arrow" 
                onClick={handleNext}
                aria-label="Siguiente juego"
                title="Siguiente juego"
              >
                <FaChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar: vertical thumbnails (all slider games) */}
        {sliderGames.length > 0 && (
          <div className="hero-sidebar">
            <div className="hero-sidebar-header">
              <span className="hero-sidebar-header-title">Destacados</span>
              <IoSparkles className="hero-sidebar-header-icon" />
            </div>

            <div className="hero-sidebar-list">
              {sliderGames.map((item, index) => {
                const isActive = index === current % sliderGames.length;
                const itemGenre = item?.genres ? item.genres.split(",")[0].trim() : "Juego";
                return (
                  <div
                    key={item.id || index}
                    className={`hero-sidebar-item ${isActive ? "active" : ""}`}
                    onClick={() => changeSlide(index)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") changeSlide(index); }}
                  >
                    <div className="hero-sidebar-img-wrapper">
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        className="hero-sidebar-img"
                        loading="lazy"
                      />
                    </div>
                    
                    <div className="hero-sidebar-text">
                      <span className="hero-sidebar-genre">{itemGenre}</span>
                      <h4 className="hero-sidebar-title" title={item.title}>
                        {item.title}
                      </h4>
                      <span className="hero-sidebar-price">
                        {item.price !== undefined ? formatCurrency(item.price) : ""}
                      </span>
                    </div>

                    {/* Progress bar and active glow indicator */}
                    {isActive && (
                      <div className="hero-progress-bar-container">
                        <div className={`hero-progress-bar ${isPaused ? "paused" : ""}`} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HeroSlider;