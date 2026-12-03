/**
 * Servicio de videojuegos y catálogos (`game.service`).
 * Coordina la capa de repositorio para consultas filtradas, ensamblado completo de fichas de juegos,
 * operaciones CRUD, ajustes de stock y acceso a catálogos auxiliares (géneros, plataformas, editores, etc.).
 */
const gameRepository =
require("../repositories/game.repository");

/**
 * Obtiene el listado paginado y filtrado de videojuegos.
 * @param {Object} filters - Criterios de filtro, orden y paginación.
 */
const getGames = async (filters) => {

    return await gameRepository.getGames(filters);
};

/**
 * Ensambla la ficha detallada de un juego consultando en paralelo sus imágenes, tráilers,
 * plataformas y géneros, además de calcular precio mínimo, stock total y portada de respaldo.
 * @param {number|string} id - ID del videojuego.
 */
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

/**
 * Crea un nuevo videojuego garantizando que `imageUrl` tome la portada disponible o `null`.
 * @param {Object} gameData - Datos normalizados del juego y sus relaciones.
 */
const createGame = async (gameData) => {
    return await gameRepository.create({
        ...gameData,
        imageUrl: gameData.imageUrl || gameData.coverImage || null
    });
};

/**
 * Actualiza un videojuego existente verificando primero su existencia y conservando
 * la portada previa si no se envió una nueva.
 * @param {number} id - ID del videojuego.
 * @param {Object} gameData - Nuevos datos del videojuego.
 */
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

/**
 * Elimina un videojuego del catálogo tras confirmar que existe.
 * @param {number|string} id - ID del videojuego.
 */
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

/**
 * Incrementa el stock de un videojuego para una plataforma específica o para todas sus plataformas.
 * @param {number} id - ID del videojuego.
 * @param {number} amount - Unidades a sumar.
 * @param {number|null} platformId - ID de plataforma opcional.
 */
const addGameStock = async (id, amount, platformId = null) => {
    const game = await gameRepository.findFullById(id);
    if (!game) {
        throw new Error("Juego no encontrado");
    }
    await gameRepository.addStockToGame(id, amount, platformId);
};

/**
 * Busca videojuegos por término de texto.
 * @param {string} search - Texto de búsqueda.
 */
const searchGames = async (
    search
) => {

    return await
    gameRepository.searchGames(
        search
    );
};

/**
 * Obtiene el catálogo completo de géneros.
 */
const getGenres = async () => {
    return await gameRepository.getGenres();
};

/**
 * Crea un nuevo género en el catálogo.
 * @param {{name: string, slug: string}} data
 */
const createGenre = async (data) => {
    return await gameRepository.createGenre(data);
};

/**
 * Obtiene el catálogo completo de plataformas.
 */
const getPlatforms = async () => {
    return await gameRepository.getPlatforms();
}

/**
 * Obtiene el catálogo completo de editores (publishers).
 */
const getPublishers = async () => {
    return await gameRepository.getPublishers();
}

/**
 * Crea un nuevo editor (publisher) en el catálogo.
 * @param {{name: string, slug: string}} data
 */
const createPublisher = async (data) => {
    return await gameRepository.createPublisher(data);
};

/**
 * Obtiene los distintos años de lanzamiento disponibles en la tienda.
 */
const getReleaseYears = async () => {
    return await gameRepository.getReleaseYears();
}

/**
 * Obtiene los niveles de requisitos de hardware disponibles.
 */
const getRequirements = async () => {
    return await gameRepository.getRequirements();
}

/**
 * Obtiene los videojuegos más populares del catálogo.
 */
const getPopularGames = async () => {
    return await gameRepository.getPopularGames();
}

/**
 * Obtiene los lanzamientos o ingresos más recientes.
 */
const getRecentGames = async () => {
    return await gameRepository.getRecentGames();
}

/**
 * Obtiene videojuegos recomendados similares al juego indicado.
 * @param {number|string} gameId - ID del videojuego de referencia.
 */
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