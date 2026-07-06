import {
    useEffect,
    useState
}
from "react";

import {
    useParams
}
from "react-router-dom";

import {
    getGameById
}
from "../../api/game.api";

import { addToCart }
from "../../api/cart.api";

import PlatformIcon from "../../components/PlatformIcon/PlatformIcon";

import { formatCurrency } from "../../utils/formatCurrency";

import "./GameDetail.css";

const GameDetail = () => {

    const { id } =
    useParams();

    const [game, setGame] =
    useState(null);

    useEffect(() => {

        const loadGame =
        async () => {

            try {

                const data =
                await getGameById(id);

                setGame(data);

            } catch (error) {

                console.error(
                    error
                );
            }
        };

        loadGame();

    },
     [id]);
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

    if (!game) {

        return (
            <h2>
                Cargando...
            </h2>
        );
    }

    const isOutOfStock = game.stock <= 0;

    return (
        <div className="game-detail-container glass-panel">
            <div className="detail-left">
                <div className="detail-image-wrapper">
                    <img 
                        className="detail-image"
                        src={game.imageUrl}
                        alt={game.title}
                    />
                </div>
            </div>

            <div className="detail-right">
                <div className="detail-header">
                    <span className="detail-genre">{game.genre}</span>
                    <h1 className="detail-title">{game.title}</h1>
                </div>

                <p className="detail-description">
                    {game.description}
                </p>

                <div className="game-meta">
                    <div className="platform-container">
                        <PlatformIcon platform={game.platform} />
                        <span>{game.platform}</span>
                    </div>

                    <div>
                        <span>Edad recomendada: {game.age_rating}</span>
                    </div>
                </div>

                <div className="detail-meta">
                    <div className="meta-item">
                        <span className="meta-label">Precio</span>
                        <span className="meta-value detail-price">{formatCurrency(game.price)}</span>
                    </div>

                    <div className="meta-item">
                        <span className="meta-label">Disponibilidad</span>
                        <span className={`meta-value detail-stock ${isOutOfStock ? 'no-stock' : 'in-stock'}`}>
                            {isOutOfStock ? 'Agotado' : `${game.stock} unidades en stock`}
                        </span>
                    </div>
                </div>

                <div className="detail-actions">
                    <button
                        className="add-to-cart-btn"
                        onClick={handleAddToCart}
                        disabled={isOutOfStock}
                    >
                        {isOutOfStock ? 'No disponible' : 'Agregar al carrito'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GameDetail;