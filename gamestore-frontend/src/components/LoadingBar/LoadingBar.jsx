import { FaGamepad } from "react-icons/fa";
import "./LoadingBar.css";

const LoadingBar = ({
  variant = "bar", // "bar" | "top" | "hero" | "slider" | "catalog"
  message = "Cargando...",
  cardsCount = 4,
}) => {
  // Top thin progress bar
  if (variant === "top") {
    return (
      <div className="gamer-top-bar" role="progressbar" aria-label="Cargando">
        <div className="gamer-top-bar-fill" />
      </div>
    );
  }

  // Hero section loader
  if (variant === "hero") {
    return (
      <div className="gamer-loading-hero" role="status" aria-label="Cargando destacados">
        <div className="gamer-loading-container">
          <div className="gamer-loading-header">
            <span className="gamer-loading-icon">
              <FaGamepad />
            </span>
            <span className="gamer-loading-text">
              {message || "Cargando destacados"}
              <span className="gamer-loading-dots">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </span>
            </span>
          </div>

          <div className="gamer-progress-track">
            <div className="gamer-progress-fill" />
          </div>
        </div>
      </div>
    );
  }

  // Horizontal Slider loader
  if (variant === "slider") {
    return (
      <div className="gamer-loading-slider" role="status" aria-label="Cargando juegos">
        <div className="gamer-loading-container" style={{ padding: "0.5rem 0" }}>
          <div className="gamer-loading-header">
            <span className="gamer-loading-icon">
              <FaGamepad />
            </span>
            <span className="gamer-loading-text">
              {message || "Cargando juegos"}
              <span className="gamer-loading-dots">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </span>
            </span>
          </div>

          <div className="gamer-progress-track">
            <div className="gamer-progress-fill" />
          </div>
        </div>

        <div className="gamer-slider-cards-placeholder">
          {Array.from({ length: cardsCount || 6 }).map((_, idx) => (
            <div key={idx} className="gamer-card-placeholder">
              <div className="gamer-card-placeholder-img" />
              <div className="gamer-card-placeholder-body">
                <div className="gamer-card-placeholder-line title" />
                <div className="gamer-card-placeholder-line subtitle" />
                <div className="gamer-card-placeholder-footer">
                  <div className="gamer-card-placeholder-chip price" />
                  <div className="gamer-card-placeholder-chip stock" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Catalog / Games Page loader
  if (variant === "catalog") {
    return (
      <div className="gamer-loading-catalog" role="status" aria-label="Cargando catálogo">
        <div className="gamer-loading-container">
          <div className="gamer-loading-header">
            <span className="gamer-loading-icon">
              <FaGamepad />
            </span>
            <span className="gamer-loading-text">
              {message || "Sincronizando catálogo"}
              <span className="gamer-loading-dots">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </span>
            </span>
          </div>

          <div className="gamer-progress-track">
            <div className="gamer-progress-fill" />
          </div>
        </div>

        <div className="gamer-catalog-grid-placeholder">
          {Array.from({ length: cardsCount || 8 }).map((_, idx) => (
            <div key={idx} className="gamer-catalog-card-placeholder" />
          ))}
        </div>
      </div>
    );
  }

  // Standard inline loading bar
  return (
    <div className="gamer-loading-container" role="status" aria-label={message}>
      <div className="gamer-loading-header">
        <span className="gamer-loading-icon">
          <FaGamepad />
        </span>
        <span className="gamer-loading-text">
          {message}
          <span className="gamer-loading-dots">
            <span>.</span>
            <span>.</span>
            <span>.</span>
          </span>
        </span>
      </div>

      <div className="gamer-progress-track">
        <div className="gamer-progress-fill" />
      </div>
    </div>
  );
};

export default LoadingBar;
