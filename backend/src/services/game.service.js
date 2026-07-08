const gameRepository =
require("../repositories/game.repository");

const getGames = async (filters) => {

    return await gameRepository.getGames(filters);
};

const getGameById = async (
    id
) => {

    const game =
    await gameRepository.findById(id);

    if (!game) {

        throw new Error(
            "Juego no encontrado"
        );
    }
    

    const images = await gameRepository.getImages(id);

    const trailers = await gameRepository.getTrailers(id);

    const platforms = await gameRepository.getPlatformsByGameId(id);

    return { ...game, images, trailers, platforms };
};



const createGame = async (
    gameData
) => {

    return await gameRepository.create(
        gameData.title,
        gameData.description,
        gameData.price,
        gameData.stock,
        gameData.genre,
        gameData.platform,
        gameData.age_rating,
        gameData.coverImage
    );
};

const updateGame = async (
    id,
    gameData
) => {

    const game =
    await gameRepository.findById(id);

    if (!game) {

        throw new Error(
            "Juego no encontrado"
        );
    }

    const finalImageUrl = gameData.coverImage || game.coverImage || game.coverImage;

    await gameRepository.update(
        id,
        gameData.title,
        gameData.description,
        gameData.price,
        gameData.stock,
        gameData.genre,
        gameData.platform,
        gameData.age_rating,
        finalImageUrl
    );
};

const deleteGame = async (
    id
) => {

    const game =
    await gameRepository.findById(id);

    if (!game) {

        throw new Error(
            "Juego no encontrado"
        );
    }

    await gameRepository.remove(id);
};

const searchGames = async (
    search
) => {

    return await
    gameRepository.searchGames(
        search
    );
};

const getGenres = async () => {
    return await gameRepository.getGenres();
};

const getPlatforms = async () => {
    return await gameRepository.getPlatforms();
}

const getPublishers = async () => {
    return await gameRepository.getPublishers();
}

const getReleaseYears = async () => {
    return await gameRepository.getReleaseYears();
}

const getRequirements = async () => {
    return await gameRepository.getRequirements();
}

const getPopularGames = async () => {
    return await gameRepository.getPopularGames();
}

const getRecentGames = async () => {
    return await gameRepository.getRecentGames();
}

const getRecommendedGames = async (gameId) => {
    return await gameRepository.getRecommendedGames(gameId);
}

module.exports = {
    getGames,
    getGameById,
    createGame,
    updateGame,
    deleteGame,
    searchGames,
    getGenres,
    getPlatforms,
    getPublishers,
    getReleaseYears,
    getRequirements,
    getPopularGames,
    getRecentGames,
    getRecommendedGames
};