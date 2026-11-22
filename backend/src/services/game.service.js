const gameRepository =
require("../repositories/game.repository");

const getGames = async (filters) => {

    return await gameRepository.getGames(filters);
};

const getGameById = async (id) => {
    // 1. Buscamos el juego base en la tabla games
    const game = await gameRepository.findFullById(id);

    if (!game) {
        throw new Error("Juego no encontrado");
    }

    // 2. Traemos todas las relaciones en paralelo de forma segura
    const [images, trailers, platforms, genreIds] = await Promise.all([
        gameRepository.getImages(id),
        gameRepository.getTrailers(id),
        gameRepository.getPlatformsByGameId(id),
        gameRepository.getGenreIdsByGameId(id)
    ]);

    // 3. Calculamos datos agregados heredados
    const coverImage = platforms[0]?.coverImage || game.imageUrl || null;

    const price = platforms.length
        ? Math.min(...platforms.map((p) => Number(p.price)))
        : 0;

    const stock = platforms.reduce(
        (sum, p) => sum + Number(p.stock),
        0
    );

    // 4. Retornamos el objeto unificado garantizando la existencia de ambas nomenclaturas
    return {
        ...game,
        // Sincronización para que el Frontend y los normalizadores no fallen por diferencias de mayúsculas
        ageRating: game.ageRating || game.age_rating,
        releaseYear: game.releaseYear || game.release_year,
        publisherId: game.publisherId || game.publisher_id,
        requirementsLevelId: game.requirementsLevelId || game.requirements_level_id,
        
        // Enviamos ambas propiedades para que el 'handleEditClick' del frontend las lea sin importar el mapeo
        genres: genreIds, 
        genreIds: genreIds,
        
        coverImage,
        price,
        stock,
        images,
        trailers,
        platforms
    };
};

const createGame = async (gameData) => {
    return await gameRepository.create({
        ...gameData,
        imageUrl: gameData.imageUrl || gameData.coverImage || null
    });
};

const updateGame = async (id, gameData) => {
    const game = await gameRepository.findFullById(id);

    if (!game) {
        throw new Error("Juego no encontrado");
    }

    // Enviamos los datos limpios al método update del repositorio
    await gameRepository.update(id, {
        ...gameData,
        imageUrl: gameData.coverImage || gameData.imageUrl || game.imageUrl
    });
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

const addGameStock = async (id, amount, platformId = null) => {
    const game = await gameRepository.findFullById(id);
    if (!game) {
        throw new Error("Juego no encontrado");
    }
    await gameRepository.addStockToGame(id, amount, platformId);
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

const createGenre = async (data) => {
    return await gameRepository.createGenre(data);
};

const getPlatforms = async () => {
    return await gameRepository.getPlatforms();
}

const getPublishers = async () => {
    return await gameRepository.getPublishers();
}

const createPublisher = async (data) => {
    return await gameRepository.createPublisher(data);
};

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
    addGameStock,
    searchGames,
    getGenres,
    createGenre,
    getPlatforms,
    getPublishers,
    createPublisher,
    getReleaseYears,
    getRequirements,
    getPopularGames,
    getRecentGames,
    getRecommendedGames
};