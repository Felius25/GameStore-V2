import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatCurrency } from "../../utils/formatCurrency";
import PlatformIcon from "../PlatformIcon/PlatformIcon";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import LoadingBar from "../LoadingBar/LoadingBar";
import "./SliderGames.css";

const SliderGames = ({ games = [], loading = false, loadingMessage = "Cargando juegos" }) => {
  const sliderRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScrollability = () => {
    if (sliderRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
    }
  };

  useEffect(() => {
    checkScrollability();
    const track = sliderRef.current;
    if (track) {
      track.addEventListener("scroll", checkScrollability, { passive: true });
      window.addEventListener("resize", checkScrollability);
      return () => {
        track.removeEventListener("scroll", checkScrollability);
        window.removeEventListener("resize", checkScrollability);
      };
    }
  }, [games, loading]);

  if (loading) {
    return <LoadingBar variant="slider" message={loadingMessage} cardsCount={6} />;
  }

  if (!games || games.length === 0) {
    return (
      <div className="slider-no-games">
        No hay juegos disponibles en este momento.
      </div>
    );
  }

  const scroll = (direction) => {
    if (sliderRef.current) {
      const card = sliderRef.current.querySelector(".slider-game-card-wrapper");
      const gap = 20;
      const cardWidth = card ? card.offsetWidth + gap : 280;
      const visibleCards = Math.round(sliderRef.current.clientWidth / cardWidth);
      const cardsToScroll = visibleCards >= 4 ? 2 : 1;
      
      sliderRef.current.scrollBy({
        left: direction * (cardWidth * cardsToScroll),
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="slider-games-container">
      <button 
        className={`slider-nav-btn prev ${!canScrollLeft ? "is-disabled" : ""}`} 
        onClick={() => scroll(-1)} 
        disabled={!canScrollLeft}
        aria-label="Juego anterior"
      >
        <FaChevronLeft size={18} />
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
        className={`slider-nav-btn next ${!canScrollRight ? "is-disabled" : ""}`} 
        onClick={() => scroll(1)} 
        disabled={!canScrollRight}
        aria-label="Juego siguiente"
      >
        <FaChevronRight size={18} />
      </button>
    </div>
  );
};

export default SliderGames;