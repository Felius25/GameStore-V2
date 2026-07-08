const gameService =
require("../services/game.service");

const getGames =
async (req, res) => {

    try {

         const filters = {
            genre: req.query.genre,
            platform: req.query.platform,
            publisher: req.query.publisher,
            requirement: req.query.requirement,
            releaseYear: req.query.releaseYear,
            minPrice: req.query.minPrice,
            maxPrice: req.query.maxPrice,
            sort: req.query.sort,
            page: Number(req.query.page) || 1,
            limit: Number(req.query.limit) || 12
        };

        const games = await gameService.getGames(filters);

        res.status(200).json(games);

    } catch (error) {

        console.log("Error Real"), error

        console.error(error);

        res.status(500).json({
            message: error.message
        });

    }
};

const getGameById =
async (req, res) => {

    try {

        const game =
        await gameService.getGameById(
            req.params.id
        );

        res.status(200).json(game);

    } catch (error) {

        res.status(404).json({
            message: error.message
        });

    }
};

const createGame =
async (req, res) => {

    console.log(req.body);

    try {

        const gameData = {
            ...req.body
        };

        if (req.file) {

            gameData.coverImage =
                req.file.secure_url;
        }

        const gameId =
        await gameService.createGame(
            gameData
        );

        res.status(201).json({
            message:
            "Juego creado",
            gameId
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};

const updateGame =
async (req, res) => {

    console.log("ENTRO AL CONTROLADOR");

    try {

        const gameData = {
            ...req.body
        };

        if (req.file) {

            gameData.coverImage = req.file.secure_url;
        }

        await gameService.updateGame(
            req.params.id,
            gameData
        );

        res.status(200).json({
            message:
            "Juego actualizado"
        });

    } catch (error) {

        res.status(404).json({
            message: error.message
        });

    }
};

const deleteGame =
async (req, res) => {

    try {

        await gameService.deleteGame(
            req.params.id
        );

        res.status(200).json({
            message:
            "Juego eliminado"
        });

    } catch (error) {

        res.status(404).json({
            message: error.message
        });

    }
};

const searchGames = async (
    req,
    res
) => {

    try {

        const { q, coverImage } =
        req.query;

        const gameData = {};
        if (coverImage) {
            gameData.coverImage = coverImage;
        }

        const games =
        await gameService.searchGames(
            q,
            gameData
        );

        res.json(
            games
        );

    } catch (error) {

        console.error("EL ERROR REAL ES ESTE:", error);
        res.status(500).json({

            message:
            "Error buscando juegos"

        });
    }
};

const getGenres = async (req, res) => {
    try {

        const genres = await gameService.getGenres();

        res.json(genres);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getPlatforms = async (req, res) => {
    try {

        const platforms = await gameService.getPlatforms();

        res.json(platforms)

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getPublishers = async (req, res) => {
    try {

        const publishers = await gameService.getPublishers();

        res.json(publishers)

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getReleaseYears = async (req, res) => {
    try {

        const releaseYears = await gameService.getReleaseYears();

        res.json(releaseYears)

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getRequirements = async (req, res) => {
    try {

        const requirements = await gameService.getRequirements();

        res.json(requirements)

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getPopularGames = async (req, res) => {
    try {

        const popularGames = await gameService.getPopularGames();

        res.json(popularGames)
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getRecentGames = async (req, res) => {
    try {

        const popularGames = await gameService.getRecentGames();

        res.json(popularGames)
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getRecommendedGames = async (req, res) => {
    try {

        const { id } = req.params;

        const games =
            await gameService.getRecommendedGames(id);

        res.json(games);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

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
}