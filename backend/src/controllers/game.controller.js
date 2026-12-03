/**
 * Controlador de videojuegos y catálogos.
 * Gestiona el CRUD de juegos, normalización de formularios multipart/form-data,
 * asociación de imágenes subidas a Cloudinary, administración de stock,
 * catálogos auxiliares (géneros, plataformas, editores, requisitos) e importación desde Steam.
 */
const gameService =
require("../services/game.service");

/**
 * Parsea de forma segura un campo que puede llegar como JSON serializado (desde FormData)
 * o como arreglo ya deserializado. Devuelve `fallback` si viene vacío o indefinido.
 */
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

/**
 * Extrae el identificador de 11 caracteres de un video de YouTube a partir de URLs
 * estándar (`watch?v=`, `youtu.be/`, `embed/`, `shorts/`) o retorna el ID si ya viene limpio.
 */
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

/**
 * Normaliza la lista de variantes por plataforma aceptando tanto camelCase como snake_case
 * y convirtiendo `platformId`, `price` y `stock` a valores numéricos.
 */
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

/**
 * Normaliza los tráilers recibidos (URLs o objetos) a un arreglo limpio de IDs de YouTube.
 */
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

/**
 * Unifica y tipa el cuerpo (`req.body`) al crear o actualizar un juego.
 * Soporta nombres de campos en camelCase y snake_case enviados desde formularios multipart.
 */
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

/**
 * Obtiene la URL final de un archivo procesado por Multer/Cloudinary (`secure_url` o `path`).
 */
const getUploadedUrl = (file) =>
    file?.secure_url ||
    file?.path ||
    null;

    /**
     * Combina los metadatos normalizados del juego con los archivos recién subidos (`req.files`).
     * Clasifica cada archivo según su `fieldname` (portada global, portada por plataforma o galería)
     * y aplica una cadena de fallbacks para asegurar que tanto el juego como sus plataformas tengan portada.
     */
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

/**
 * Lista videojuegos aplicando filtros opcionales de catálogo, rango de precios,
 * ordenamiento y paginación recibidos en `req.query`.
 */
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

/**
 * Obtiene el detalle completo de un videojuego (imágenes, tráilers, plataformas y géneros) por su ID.
 */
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

/**
 * Crea un nuevo videojuego normalizando el formulario y asociando los archivos subidos.
 */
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

/**
 * Actualiza los datos, relaciones e imágenes de un videojuego existente por su ID.
 */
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

/**
 * Elimina un videojuego del catálogo según su ID (`req.params.id`).
 */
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

/**
 * Incrementa el stock de un videojuego en una plataforma específica o en todas sus plataformas
 * cuando `platformId` no se envía.
 */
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

/**
 * Busca videojuegos en el catálogo local a partir del término `q` enviado en query params.
 */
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

/**
 * Obtiene el catálogo completo de géneros disponibles.
 */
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

/**
 * Convierte un texto libre en un slug URL-friendly en minúsculas, sin tildes ni caracteres especiales.
 */
const slugifyText = (text = "") =>
    String(text)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

/**
 * Crea un nuevo género generando automáticamente su `slug` si no se proporciona.
 */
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

/**
 * Obtiene el catálogo completo de plataformas disponibles.
 */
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

/**
 * Obtiene el catálogo completo de editores (publishers).
 */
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

/**
 * Crea un nuevo editor (publisher) validando su nombre y normalizando el `slug`.
 */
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

/**
 * Obtiene la lista de años de lanzamiento presentes en el catálogo para poblar filtros.
 */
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

/**
 * Obtiene los niveles de requisitos de sistema disponibles.
 */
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

/**
 * Obtiene los videojuegos destacados/populares para la portada de la tienda.
 */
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

/**
 * Obtiene los videojuegos agregados o lanzados más recientemente.
 */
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

/**
 * Obtiene juegos recomendados relacionados con el juego indicado por `req.params.id`.
 */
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

/**
 * Actúa como proxy hacia la API pública de búsqueda de Steam (`storesearch`).
 * Devuelve hasta 8 coincidencias resumidas (`appId`, `title`, `tinyImage`) para autocompletado en el panel admin.
 */
const searchExternalGames = async (req, res) => {
    try {
        const term = String(req.query.q || "").trim();
        if (!term) {
            return res.json([]);
        }

        // Consulta en español el catálogo de la tienda de Steam evitando CORS desde el navegador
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

/**
 * Consulta los detalles completos de un título en Steam (`appdetails`) mediante su `appId`
 * y transforma la respuesta (año, clasificación PEGI, capturas, descripción sin HTML y géneros)
 * al formato esperado por el formulario de creación de juegos.
 */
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

        // Extrae el primer año de 4 dígitos de la fecha textual de Steam; si falla usa el año actual
        const yearMatch = (info.release_date?.date || "").match(/\b(19\d{2}|20\d{2})\b/);
        const releaseYear = yearMatch ? Number(yearMatch[1]) : new Date().getFullYear();

        // Mapea la edad mínima reportada por Steam a las etiquetas de clasificación soportadas por la tienda
        const requiredAge = Number(info.required_age) || 0;
        let ageRating = "12+";
        if (requiredAge >= 18) ageRating = "18+";
        else if (requiredAge >= 16) ageRating = "16+";
        else if (requiredAge >= 12) ageRating = "12+";
        else if (requiredAge >= 7) ageRating = "7+";
        else if (requiredAge > 0) ageRating = "3+";

        // Toma hasta 6 capturas de pantalla y limpia etiquetas HTML de la descripción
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