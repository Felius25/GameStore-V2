/**
 * @file GameCard.jsx
 * @description Tarjeta visual de un videojuego utilizada en el catálogo y en
 * las secciones destacadas de la página principal. Muestra portada, géneros,
 * plataformas, clasificación por edad, precio y disponibilidad.
 */

import { Link } from "react-router-dom";
import { formatCurrency } from "../../utils/formatCurrency";
import PlatformIcon from "../PlatformIcon/PlatformIcon";
import { useCart } from "../../context/CartContext";
import { useAlert } from "../../context/AlertContext";
import "./GameCard.css";

/**
 * Renderiza la tarjeta interactiva de un videojuego con enlace a su página de detalles.
 *
 * @param {Object} props
 * @param {Object} props.game - Datos del videojuego (id, title, coverImage, genres, platforms, age_rating, price, stock).
 * @param {number} [props.index=0] - Posición en la lista usada para escalonar el retraso de la animación de entrada.
 * @returns {JSX.Element}
 */
const GameCard = ({
    game,
    index = 0
}) => {
    const { addToCartItem } = useCart();
    const { success: notifySuccess, error: notifyError } = useAlert();
    const isOutOfStock = game.stock <= 0;

    /**
     * Agrega una unidad del videojuego al carrito mediante `CartContext`
     * y notifica el resultado al usuario.
     */
    const handleAddToCart = async () => {
        try {
            await addToCartItem({
                gamePlatformId: game.id,
                quantity: 1,
                gameId: game.id,
                title: game.title,
                coverImage: game.coverImage,
                stock: game.stock,
                unit_price: game.price,
                genres: game.genres || ""
            });
            notifySuccess(`"${game.title}" agregado al carrito`, "¡Añadido al Carrito!");
        } catch (error) {
            notifyError(
                error.message || error.response?.data?.message || "Error al agregar al carrito",
                "Error al Agregar"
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
                    {/* Portada del juego y hasta 3 etiquetas de género superpuestas */}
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

                    {/* Información principal: título, plataformas, clasificación, precio y stock */}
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
                    <button
                        className="add-to-cart-btn-gamecard"
                        disabled={isOutOfStock}
                        to={`/games/${game.id}`}
                    >
                        {isOutOfStock ? 'No disponible' : 'Ver detalles'}
                    </button>
                </Link>
            </div>
    );
};

export default GameCard;