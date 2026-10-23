import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getGameById, getRecommendedGames } from "../../api/game.api";
import { useCart } from "../../context/CartContext";
import { useAlert } from "../../context/AlertContext";
import PlatformIcon from "../../components/PlatformIcon/PlatformIcon";
import { formatCurrency } from "../../utils/formatCurrency";
import SliderGames from "../../components/SliderGames/SliderGames";
import MediaSlider from "../../components/MediaSlider/MediaSlider";
import "./GameDetail.css";

const GameDetail = () => {
    const { id } = useParams();
    const { addToCartItem } = useCart();
    const { success: notifySuccess, error: notifyError } = useAlert();
    const [game, setGame] = useState(null);
    const [recommendedGames, setRecommendedGames] = useState([]);
    const [selectedPlatform, setSelectedPlatform] = useState(null);

    useEffect(() => {
        if (game?.platforms?.length > 0 && !selectedPlatform) {
            setSelectedPlatform(game.platforms[0]);
        }
    }, [game]);

    useEffect(() => {
        const loadGame = async () => {
            try {
                const data = await getGameById(id);
                setGame(data);
                const recommended = await getRecommendedGames(id);
                setRecommendedGames(recommended);
            } catch (error) {
                console.error(error);
            }
        };

        setGame(null);
        setSelectedPlatform(null);
        loadGame();
    }, [id]);

    const handleAddToCart = async () => {
        if (!selectedPlatform) return;
        try {
            await addToCartItem({
                gamePlatformId: selectedPlatform.gamePlatformId,
                quantity: 1,
                gameId: game.id,
                title: game.title,
                coverImage: selectedPlatform.coverImage || game.coverImage,
                stock: selectedPlatform.stock,
                platformId: selectedPlatform.id,
                platformName: selectedPlatform.platformName,
                unit_price: selectedPlatform.price,
                genres: Array.isArray(game.genres) 
                    ? game.genres.map(g => (typeof g === "object" ? g.name : g)).join(", ") 
                    : (game.genres || "")
            });
            notifySuccess(`"${game?.title || 'Juego'}" fue añadido a tu carrito`, "¡Añadido al Carrito!");
        } catch (error) {
            notifyError(
                error.message || error.response?.data?.message || "No se pudo agregar el juego al carrito",
                "Error al Agregar"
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
        <>
        <div className="game-detail-main">
            <div className="game-detail-container glass-panel">
                <div className="detail-left">
                    <MediaSlider
                        key={selectedPlatform?.id || selectedPlatform?.name}
                        coverImage={selectedPlatform?.coverImage || game.coverImage}
                        images={game.images}
                        trailers={game.trailers}
                        title={game.title}
                    />
                </div>

                <div className="detail-right">
                    <div className="detail-header">
                        <div className="detail-genres">
                            {game?.genres && Array.isArray(game.genres) ? (
                                    game.genres.map((genre) => (
                                        <span key={genre.id} className="detail-genre">
                                            {genre.name}
                                        </span>
                                    ))
                                ) : (
                                    <span className="no-genres">Sin géneros</span>
                                )}
                        </div>
                        <h1 className="detail-title">{game.title}</h1>
                    </div>

                    <p className="detail-description">
                        {game.description}
                    </p>

                    <div className="game-meta">
                        <div className="platform-container">
                            <div style={{ display: 'flex', flexDirection: 'row', gap: '8px' }}>
                                    {game?.platforms?.map(platform => (
                                    <button 
                                    key={platform.gamePlatformId}
                                    className="platform-icon-button"
                                    onClick={() => setSelectedPlatform(platform)}>
                                        <PlatformIcon key={platform.gamePlatformId} platform={platform.platformName.trim()}/>
                                    </button>
                                    ))}
                                </div>
                        </div>

                        

                        <div>
                            <span>Edad recomendada: {game.ageRating}</span>
                        </div>
                    </div>

                    <div className="detail-meta">
                        <div className="meta-item">
                            <span className="meta-label">Precio</span>
                            <span className="meta-value detail-price">{formatCurrency(selectedPlatform?.price)}</span>
                        </div>

                        <div className="meta-item">
                            <span className="meta-label">Disponibilidad</span>
                            <span className={`meta-value detail-stock ${selectedPlatform?.stock <= 0 ? 'no-stock' : 'in-stock'}`}>
                                {selectedPlatform?.stock <= 0 ? 'Agotado' : `${selectedPlatform?.stock} unidades en stock`}
                            </span>
                        </div>
                    </div>

                    <div className="detail-actions">
                        <button
                            className="add-to-cart-btn"
                            onClick={handleAddToCart}
                            disabled={selectedPlatform?.stock <= 0}
                        >
                            {selectedPlatform?.stock <= 0 ? 'No disponible' : 'Agregar al carrito'}
                        </button>
                    </div>
                </div>
            </div>

                <section id="popular-games" className="games-section">
                    <h2 className="section-title">JUEGOS RECOMENDADOS</h2>
                    <SliderGames games={recommendedGames} />
                </section>
        </div>
        </>
    );
    
};

export default GameDetail;