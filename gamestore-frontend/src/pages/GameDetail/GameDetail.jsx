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
    getGameById, getRecommendedGames
}
from "../../api/game.api";

import { addToCart }
from "../../api/cart.api";

import PlatformIcon from "../../components/PlatformIcon/PlatformIcon";

import { formatCurrency } from "../../utils/formatCurrency";

import SliderGames from "../../components/SliderGames/SliderGames";

import MediaSlider from "../../components/MediaSlider/MediaSlider";

import "./GameDetail.css";

const GameDetail = () => {

    const { id } =
    useParams();

    const [game, setGame] =
    useState(null);

    const [recommendedGames, setRecommendedGames] = useState([]);

    const [selectedPlatform, setSelectedPlatform] = useState(null);

    useEffect(() => {

        if (
            game?.platforms?.length > 0 &&
            !selectedPlatform
        ) {

            setSelectedPlatform(
             game.platforms[0]   
            );
        }
    }, [game]);

    useEffect(() => {

        const loadGame =
        async () => {

            try {

                const data =
                await getGameById(id);

                setGame(data);

                const recommended = await getRecommendedGames(id);

                setRecommendedGames(recommended);

            } catch (error) {

                console.error(
                    error
                );
            }
        };

        setGame(null);
        setSelectedPlatform(null);
        loadGame();

    },
     [id]);
        const handleAddToCart =
        async (platformId) => {

            try {

                await addToCart(
                    platformId,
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
                            onClick={() => handleAddToCart(selectedPlatform?.gamePlatformId)}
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