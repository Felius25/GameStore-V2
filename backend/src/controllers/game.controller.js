const gameService =
require("../services/game.service");

const parseJsonField = (value, fallback = []) => {

    if (value === undefined || value === null || value === "") {
        return fallback;
    }

    if (Array.isArray(value)) {
        return value;
    }

    if (typeof value === "string") {
        return JSON.parse(value);
    }

    return fallback;
};

const extractYoutubeVideoId = (input) => {

    if (!input) {
        return "";
    }

    const value = String(input).trim();

    if (/^[a-zA-Z0-9_-]{11}$/.test(value)) {
        return value;
    }

    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
        /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/
    ];

    for (const pattern of patterns) {
        const match = value.match(pattern);

        if (match) {
            return match[1];
        }
    }

    return value;
};

const normalizePlatforms = (platforms = []) =>
    platforms.map((platform) => ({
        platformId: Number(
            platform.platformId ||
            platform.platform_id
        ),
        price: Number(platform.price),
        stock: Number(platform.stock),
        coverImageUrl:
            platform.coverImageUrl ||
            platform.cover_image_url ||
            null
    }));

const normalizeTrailers = (trailers = []) =>
    trailers
        .map((trailer) => {

            if (typeof trailer === "string") {
                return extractYoutubeVideoId(trailer);
            }

            return extractYoutubeVideoId(
                trailer.url ||
                trailer.video_id ||
                trailer.videoId
            );
        })
        .filter(Boolean);

const normalizeGamePayload = (body) => {

    const genres = parseJsonField(body.genres, [])
        .map((id) => Number(id))
        .filter(Boolean);

    const platforms = normalizePlatforms(
        parseJsonField(body.platforms, [])
    );

    const existingImages = parseJsonField(
        body.existingImages || body.existing_images,
        []
    );

    const newImageUrls = parseJsonField(body.images, [])
        .filter((url) => typeof url === "string");

    const trailers = normalizeTrailers(
        parseJsonField(body.trailers, [])
    );

    return {
        title: body.title,
        description: body.description,
        ageRating: body.ageRating || body.age_rating,
        slug: body.slug,
        developer: body.developer,
        releaseYear: Number(body.releaseYear || body.release_year),
        publisherId: Number(body.publisherId || body.publisher_id),
        requirementsLevelId: Number(
            body.requirementsLevelId ||
            body.requirements_level_id
        ),
        coverImage: body.coverImage || body.cover_image_url || null,
        genres,
        platforms,
        existingImages,
        newImageUrls,
        trailers
    };
};

const getUploadedUrl = (file) =>
    file?.secure_url ||
    file?.path ||
    null;

    const applyUploadedFiles = (payload, files = []) => {

        const gameData = {
            title: payload.title,
            description: payload.description,
            ageRating: payload.ageRating,
            slug: payload.slug,
            developer: payload.developer,
            releaseYear: payload.releaseYear,
            publisherId: payload.publisherId,
            requirementsLevelId: payload.requirementsLevelId,
            genres: payload.genres,
            platforms: payload.platforms,
            trailers: payload.trailers,
            // Unificamos las imágenes existentes y las nuevas URLs de Cloudinary
            images: [...payload.existingImages, ...payload.newImageUrls]
        };
    
        for (const file of files) {
            const url = getUploadedUrl(file);
            if (!url) continue;
    
            // 1. Capturar la portada global (si el front la envía directamente)
            if (file.fieldname === "image" || file.fieldname === "coverImage") {
                gameData.coverImage = url;
                continue;
            }
    
            // 2. Capturar portadas específicas de cada plataforma (platform_cover_0, platform_cover_1, etc.)
            const platformMatch = file.fieldname.match(/^platform_cover_(\d+)$/);
            if (platformMatch) {
                const index = Number(platformMatch[1]);
                if (gameData.platforms[index]) {
                    gameData.platforms[index].coverImageUrl = url;
                }
                continue;
            }
    
            // 3. Capturar imágenes de la galería ( gallery_images, gallery_image_0, etc. )
            // Modificamos este condicional para que acepte tanto el nombre plano como indexado
            if (
                file.fieldname === "gallery_images" || 
                file.fieldname.startsWith("gallery_images") ||
                file.fieldname.startsWith("gallery_image")
            ) {
                gameData.images.push(url);
            }
        }
    
        // Fallbacks automáticos de portadas
        if (!gameData.coverImage && payload.coverImage) {
            gameData.coverImage = payload.coverImage;
        }

        if (!gameData.coverImage && gameData.platforms[0]?.coverImageUrl) {
            gameData.coverImage = gameData.platforms[0].coverImageUrl;
        }

        if (!gameData.coverImage && gameData.images.length) {
            gameData.coverImage = gameData.images[0];
        }

        // Si se subió una portada principal pero las plataformas no tienen portada propia, la heredan
        if (gameData.coverImage) {
            gameData.platforms = gameData.platforms.map((platform) => ({
                ...platform,
                coverImageUrl: platform.coverImageUrl || gameData.coverImage
            }));
        }

        // Mapeo final para que coincida exactamente con la columna de tu tabla GAMES (image_url)
        gameData.imageUrl = gameData.coverImage;
    
        return gameData;
    };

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

    try {

        const payload = normalizeGamePayload(req.body);

        const gameData = applyUploadedFiles(
            payload,
            req.files || []
        );

        const gameId =
            await gameService.createGame(
                gameData
            );

        res.status(201).json({
            message: "Juego creado",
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

    try {

        const payload = normalizeGamePayload(req.body);

        const gameData = applyUploadedFiles(
            payload,
            req.files || []
        );

        await gameService.updateGame(
            Number(req.params.id),
            gameData
        );

        res.status(200).json({
            message: "Juego actualizado"
        });

    } catch (error) {

        res.status(500).json({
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

const addGameStock = async (req, res) => {
    try {
        const gameId = Number(req.params.id);
        const amount = Number(req.body.amount);
        const platformId = req.body.platformId ? Number(req.body.platformId) : null;

        await gameService.addGameStock(gameId, amount, platformId);
        res.status(200).json({ message: "Stock actualizado correctamente" });
    } catch (error) {
        res.status(400).json({ message: error.message });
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

const slugifyText = (text = "") =>
    String(text)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

const createGenre = async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        if (!name) {
            return res.status(400).json({ message: "El nombre del género es obligatorio." });
        }

        const slug = slugifyText(req.body.slug || name);
        const genre = await gameService.createGenre({ name, slug });
        res.status(201).json(genre);
    } catch (error) {
        res.status(500).json({ message: error.message });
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

const createPublisher = async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        if (!name) {
            return res.status(400).json({ message: "El nombre del editor es obligatorio." });
        }

        const slug = slugifyText(req.body.slug || name);
        const publisher = await gameService.createPublisher({ name, slug });
        res.status(201).json(publisher);
    } catch (error) {
        res.status(500).json({ message: error.message });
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

const searchExternalGames = async (req, res) => {
    try {
        const term = String(req.query.q || "").trim();
        if (!term) {
            return res.json([]);
        }

        const url = `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(term)}&l=spanish&cc=US`;
        const response = await fetch(url);
        const data = await response.json();

        const items = (data.items || []).slice(0, 8).map((item) => ({
            appId: item.id,
            title: item.name,
            tinyImage: item.tiny_image,
        }));

        res.json(items);
    } catch (error) {
        console.error("Error buscando en Steam:", error);
        res.status(500).json({ message: "No se pudo consultar el catálogo externo." });
    }
};

const getExternalGameDetails = async (req, res) => {
    try {
        const { appId } = req.params;
        const url = `https://store.steampowered.com/api/appdetails?appids=${encodeURIComponent(appId)}&l=spanish`;
        const response = await fetch(url);
        const data = await response.json();

        const entry = data?.[appId];
        if (!entry || !entry.success || !entry.data) {
            return res.status(404).json({ message: "No se encontraron detalles para este juego." });
        }

        const info = entry.data;

        const yearMatch = (info.release_date?.date || "").match(/\b(19\d{2}|20\d{2})\b/);
        const releaseYear = yearMatch ? Number(yearMatch[1]) : new Date().getFullYear();

        const requiredAge = Number(info.required_age) || 0;
        let ageRating = "12+";
        if (requiredAge >= 18) ageRating = "18+";
        else if (requiredAge >= 16) ageRating = "16+";
        else if (requiredAge >= 12) ageRating = "12+";
        else if (requiredAge >= 7) ageRating = "7+";
        else if (requiredAge > 0) ageRating = "3+";

        const screenshots = (info.screenshots || [])
            .slice(0, 6)
            .map((s) => s.path_full || s.path_thumbnail)
            .filter(Boolean);

        const cleanDescription = (info.short_description || info.detailed_description || "")
            .replace(/<[^>]*>/g, "")
            .trim();

        res.json({
            appId: info.steam_appid,
            title: info.name || "",
            description: cleanDescription,
            developer: (info.developers || [])[0] || "",
            publisherName: (info.publishers || [])[0] || "",
            releaseYear,
            ageRating,
            coverImage: info.header_image || screenshots[0] || "",
            screenshots,
            genres: (info.genres || []).map((g) => g.description),
        });
    } catch (error) {
        console.error("Error obteniendo detalles de Steam:", error);
        res.status(500).json({ message: "Error al importar datos del juego." });
    }
};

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
    getRecommendedGames,
    searchExternalGames,
    getExternalGameDetails
}