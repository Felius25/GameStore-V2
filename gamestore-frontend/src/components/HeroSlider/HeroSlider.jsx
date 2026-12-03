/**
 * Carrusel principal (Hero) para destacar hasta 5 juegos en la página de inicio.
 * Incluye reproducción automática con pausa al pasar el cursor, transición fade
 * y barra lateral de miniaturas interactivas.
 */
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { IoFlame, IoSparkles } from "react-icons/io5";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import LoadingBar from "../LoadingBar/LoadingBar";
import PlatformIcon from "../PlatformIcon/PlatformIcon";
import { formatCurrency } from "../../utils/formatCurrency";
import "./HeroSlider.css";

/**
 * Muestra el banner interactivo de juegos destacados.
 * @param {object} props - Propiedades del componente.
 * @param {Array<object>} [props.games=[]] - Lista de juegos candidatos a mostrarse.
 * @param {boolean} [props.loading=false] - Indica si los datos aún están cargando.
 */
const HeroSlider = ({ games = [], loading = false }) => {
  const [current, setCurrent] = useState(0);
  const [fade, setFade] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  // Limita el carrusel a un máximo de 5 juegos destacados
  const sliderGames = (games || []).slice(0, 5);

  /**
   * Cambia a la diapositiva indicada aplicando una transición fade de salida/entrada.
   * @param {number} newIndex - Índice de la nueva diapositiva.
   */
  const changeSlide = useCallback((newIndex) => {
    if (newIndex === current) return;
    setFade(false);
    setTimeout(() => {
      setCurrent(newIndex);
      setFade(true);
    }, 280);
  }, [current]);

  /** Avanza de forma circular a la siguiente diapositiva. */
  const handleNext = useCallback(() => {
    if (!sliderGames.length) return;
    const nextIndex = (current + 1) % sliderGames.length;
    changeSlide(nextIndex);
  }, [current, sliderGames.length, changeSlide]);

  /** Retrocede de forma circular a la diapositiva anterior. */
  const handlePrev = useCallback(() => {
    if (!sliderGames.length) return;
    const prevIndex = (current - 1 + sliderGames.length) % sliderGames.length;
    changeSlide(prevIndex);
  }, [current, sliderGames.length, changeSlide]);

  // Temporizador de avance automático cada 5.5 segundos; se detiene si el cursor pausa el carrusel
  useEffect(() => {
    if (!sliderGames.length || isPaused) return;

    const interval = setInterval(() => {
      handleNext();
    }, 5500);

    return () => clearInterval(interval);
  }, [sliderGames.length, isPaused, handleNext]);

  // Muestra el cargador específico de la sección hero mientras no haya datos listos
  if (loading || !sliderGames.length) {
    return <LoadingBar variant="hero" message="Cargando juegos destacados" />;
  }

  // Datos normalizados del juego actualmente activo en el carrusel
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
      {/* Fondo ambiental dinámico basado en la portada del juego activo */}
      <div 
        className="hero-ambient-glow" 
        style={{ backgroundImage: `url(${game.coverImage})` }} 
      />
      <div className="hero-ambient-overlay" />

      {/* Contenido principal del carrusel */}
      <div className="hero-content-wrapper">
        {/* Tarjeta principal del juego activo (portada + información) */}
        <div className="hero-main-area">
          <Link
            to={`/games/${game.id}`}
            className="hero-main-card"
          >
            {/* Portada del juego con efecto de reflejo y etiqueta de destacado */}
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

            {/* Columna de detalles del juego */}
            <div className={`hero-main-info ${fade ? "fade-in" : "fade-out"}`}>
              {/* Etiquetas de géneros e iconos de plataformas */}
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

              {/* Título del juego */}
              <h1 className="hero-title">{game.title}</h1>

              {/* Descripción recortada a 150 caracteres o texto por defecto */}
              <p className="hero-description">
                {game.description 
                  ? (game.description.length > 150 ? `${game.description.substring(0, 150)}...` : game.description)
                  : "Adquiere este título digital en nuestra tienda oficial con entrega inmediata y garantía de activación asegurada."}
              </p>

              {/* Fila de precio, estado de stock y botón de acción */}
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

          {/* Controles flotantes de navegación (contador y flechas) */}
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

        {/* Barra lateral vertical con miniaturas seleccionables de los juegos destacados */}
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

                    {/* Barra de progreso animada para el elemento activo */}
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