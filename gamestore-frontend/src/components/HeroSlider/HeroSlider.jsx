import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../HeroSlider/HeroSlider.css";

const HeroSlider = ({ games }) => {
  const [current, setCurrent] = useState(0);
  const [fade, setFade] = useState(true);

  // Limit to at most 4 games for 1 large + 3 small layout
  const sliderGames = games.slice(0, 4);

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

  if (!sliderGames.length) return null;

  const game = sliderGames[current % sliderGames.length];

  // Get the other 3 games as thumbnails
  const thumbnails = sliderGames
    .map((g, idx) => ({ game: g, index: idx }))
    .filter((item) => item.index !== (current % sliderGames.length));

  const handleThumbnailClick = (index) => {
    setFade(false);
    setTimeout(() => {
      setCurrent(index);
      setFade(true);
    }, 300);
  };

  return (

      <div className="hero-content-wrapper">
        {/* Main active game (Large Image & Details) */}
        <Link
          to={`/games/${game.id}`}
          className={`hero-main-card ${fade ? "fade-in" : "fade-out"}`}
        >
          <div className="hero-main-image-container">
            <img
              src={game.coverImage}
              alt={game.title}
              className="hero-main-image"
            />
          </div>

          <div className="hero-main-info">
            <span className="hero-genre-badge">{game.genres}</span>
            <h1 className="hero-title">{game.title}</h1>
            <p className="hero-description">
              Adquiere este increíble título digital en nuestra tienda con entrega inmediata y soporte garantizado.
            </p>
            <div className="hero-cta-btn">Ver Detalles</div>
          </div>
        </Link>

        {/* Sidebar: 3 vertical thumbnails (other games) */}
        {thumbnails.length > 0 && (
          <div className="hero-sidebar">
            {thumbnails.map((item) => (
              <div
                key={item.game.id}
                className="hero-sidebar-item"
                onClick={() => handleThumbnailClick(item.index)}
              >
                <div className="hero-sidebar-img-wrapper">
                  <img
                    src={item.game.coverImage}
                    alt={item.game.title}
                    className="hero-sidebar-img"
                  />
                </div>
                <div className="hero-sidebar-text">
                  <span className="hero-sidebar-genre">{item.game.genres}</span>
                  <h4 className="hero-sidebar-title">{item.game.title}</h4>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
  );
};

export default HeroSlider;