import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatCurrency } from "../../utils/formatCurrency";
import PlatformIcon from "../PlatformIcon/PlatformIcon";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { getPopularGames } from "../../api/game.api";
import LoadingBar from "../LoadingBar/LoadingBar";
import "./SliderGames.css";

const SliderGames = ({ games = [], loading = false, loadingMessage = "Cargando juegos" }) => {
  const sliderRef = useRef(null);

  if (loading) {
    return <LoadingBar variant="slider" message={loadingMessage} cardsCount={5} />;
  }

  if (!games || games.length === 0) {
    return (
      <div className="slider-no-games">
        No hay juegos disponibles en este momento.
      </div>
    );
  }

  const scrollLeft = () => {
    if (sliderRef.current) {
      const card = sliderRef.current.querySelector(".slider-game-card-wrapper");
      const cardWidth = card ? card.offsetWidth + 20 : 300; // card width + gap
      sliderRef.current.scrollBy({
        left: -cardWidth,
        behavior: "smooth",
      });
    }
  };

  const scrollRight = () => {
    if (sliderRef.current) {
      const card = sliderRef.current.querySelector(".slider-game-card-wrapper");
      const cardWidth = card ? card.offsetWidth + 20 : 300; // card width + gap
      sliderRef.current.scrollBy({
        left: cardWidth,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="slider-games-container">
      <button 
        className="slider-nav-btn prev" 
        onClick={scrollLeft} 
        aria-label="Juego anterior"
      >
        <FaChevronLeft size={40}/>
      </button>

      <div className="slider-games-track" ref={sliderRef}>
        {games.map((game) => {
          const isOutOfStock = game.stock <= 0;
          return (
            <div key={game.id} className="slider-game-card-wrapper">
              <Link 
                to={`/games/${game.id}`} 
                className={`slider-game-card ${isOutOfStock ? "out-of-stock" : ""}`}
              >
                <div className="slider-game-image-container">
                  <img 
                    src={game.coverImage} 
                    alt={game.title} 
                    className="slider-game-image" 
                  />
                  <span className="slider-game-genre-tag">{game.genres}</span>
                  {isOutOfStock && (
                    <span className="out-of-stock-badge">Agotado</span>
                  )}
                </div>
                <div className="slider-game-info">
                  <div className="slider-game-header">
                    <h3 className="slider-game-title" title={game.title}>
                      {game.title}
                    </h3>
                    {game.platforms && (
                      <div className="slider-game-platform">
                        <PlatformIcon platform={game.platforms} />
                      </div>
                    )}
                  </div>
                  <div className="slider-game-footer">
                    <span className="slider-game-price">
                      {formatCurrency(game.price)}
                    </span>
                    <span className={`slider-game-stock ${isOutOfStock ? "no-stock" : ""}`}>
                      {isOutOfStock ? "Agotado" : `${game.stock} disp.`}
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          );
        })}
      </div>

      <button 
        className="slider-nav-btn next" 
        onClick={scrollRight} 
        aria-label="Juego siguiente"
      >
        <FaChevronRight />
      </button>
    </div>
  );
};

export default SliderGames;