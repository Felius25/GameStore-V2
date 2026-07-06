import { Link }
from "react-router-dom";

import { formatCurrency } from "../../utils/formatCurrency"

import PlatformIcon from "../PlatformIcon/PlatformIcon";

import "./GameCard.css"

import { addToCart }
from "../../api/cart.api";

const GameCard = ({
    game,
    index = 0
}) => {

    const isOutOfStock = game.stock <= 0;

    const handleAddToCart =
        async () => {

            try {

                await addToCart(
                    game.id,
                    1
                );

                alert(
                    "Juego agregado al carrito"
                );

            } catch (error) {

                alert(
                    error.response?.data?.message ||
                    "Error al agregar"
                );
            }
        };

    return (
        
            <div 
                className={`game-card-item glass-panel ${isOutOfStock ? 'out-of-stock-card' : ''}`}
                style={{ animationDelay: `${index * 60}ms` }}
            >
                <Link 
                    to={`/games/${game.id}`}
                    className="details-btn-link"
                >
                    <div className="card-image-wrapper">
                        <img className="card-image"
                            src={game.coverImage}
                            alt={game.title}
                        />
                        <div className="genres-vertical-container">
                        {game?.genres ? (
                            game.genres.split(', ').slice(0, 3).map((genre, index) => (
                            <span key={index} className="genre-badge">
                                {genre}
                            </span>
                            ))
                        ) : (
                            <span className="no-genres">Sin géneros</span>
                        )}
                        </div>
                    </div>

                    <div className="card-content">
                        <div className="card-title">
                            <h3>
                                {game.title}
                            </h3>

                        </div>

                        <div>
                            <div style={{ display: 'flex', flexDirection: 'row', gap: '8px' }}>
                                {game?.platforms?.split(', ').map((name, index) => (
                                <PlatformIcon key={index} platform={name.trim()} />
                                ))}
                            </div>
                        </div>

                        <span className="card-title">Edad recomendada: {game.age_rating}</span>

                        <div className="card-details">
                            <div className="detail-row">
                                <span className="detail-label">Precio:</span>
                                <span className="detail-value price-tag">{formatCurrency(game.price)}</span>
                            </div>
                            
                            <div className="detail-row">
                                <span className="detail-label">Disponibilidad:</span>
                                <span className={`detail-value stock-tag ${isOutOfStock ? 'no-stock' : 'in-stock'}`}>
                                    {isOutOfStock ? 'Agotado' : `${game.stock} unid.`}
                                </span>
                            </div>
                        </div>  
                    </div>
                </Link>
                <button
                        className="add-to-cart-btn-gamecard"
                        onClick={handleAddToCart}
                        disabled={isOutOfStock}
                    >
                        {isOutOfStock ? 'No disponible' : 'Agregar al carrito'}
                    </button>
            </div>
    );
};

export default GameCard;