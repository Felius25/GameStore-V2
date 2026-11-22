const pool = require("../config/database");

const BASE_GAME_SELECT = `
    SELECT
        g.id,
        g.title,
        g.age_rating,
        g.slug,
        ANY_VALUE(gp.id) AS gamePlatformId,
        MIN(gp.price) AS price, 
        SUM(gp.stock) AS stock, 
        MIN(gp.stock) AS minPlatformStock,
        ANY_VALUE(gp.cover_image_url) AS coverImage,
        (
            SELECT GROUP_CONCAT(DISTINCT p.name ORDER BY gp_sub.display_order SEPARATOR ', ')
            FROM game_platforms gp_sub
            INNER JOIN platforms p ON p.id = gp_sub.platform_id
            WHERE gp_sub.game_id = g.id
        ) AS platforms,
        (
            SELECT GROUP_CONCAT(CONCAT(p.name, ':', gp_sub.stock) ORDER BY gp_sub.display_order SEPARATOR ' | ')
            FROM game_platforms gp_sub
            INNER JOIN platforms p ON p.id = gp_sub.platform_id
            WHERE gp_sub.game_id = g.id
        ) AS platformStocks,
        (
            SELECT GROUP_CONCAT(DISTINCT gen.name SEPARATOR ', ')
            FROM game_genres gg_sub
            INNER JOIN genres gen ON gen.id = gg_sub.genre_id
            WHERE gg_sub.game_id = g.id
        ) AS genres
    FROM games g
    INNER JOIN game_platforms gp ON gp.game_id = g.id
`;

const getGames = async (filters) => {
    const page = Number(filters.page) || 1;
    const limit = Number(filters.limit) || 12;
    const offset = (page - 1) * limit;

    const params = [];
    const conditions = ["1=1"];
    let extraJoins = "";
    let orderBy = "ORDER BY g.id DESC";

    if (filters.platform) {
        conditions.push(`EXISTS (
            SELECT 1 FROM game_platforms gpf
            INNER JOIN platforms pf ON pf.id = gpf.platform_id
            WHERE gpf.game_id = g.id AND pf.slug = ?
        )`);
        params.push(filters.platform);
    }

    if (filters.genre) {
        conditions.push(`EXISTS (
            SELECT 1 FROM game_genres gg
            INNER JOIN genres ge ON ge.id = gg.genre_id
            WHERE gg.game_id = g.id AND ge.slug = ?
        )`);
        params.push(filters.genre);
    }

    if (filters.publisher) {
        extraJoins += " INNER JOIN publishers pub ON pub.id = g.publisher_id";
        conditions.push("pub.slug = ?");
        params.push(filters.publisher);
    }

    if (filters.releaseYear) {
        conditions.push("g.release_year = ?");
        params.push(filters.releaseYear);
    }

    if (filters.requirement) {
        const mapaRequerimientos = { bajo: 1, medio: 2, alto: 3, ultra: 4 };
        const requirementId = mapaRequerimientos[filters.requirement.toLowerCase()];
        if (requirementId) {
            conditions.push("g.requirements_level_id = ?");
            params.push(requirementId);
        }
    }

    if (filters.maxPrice && Number(filters.maxPrice) >= 0) {
        conditions.push("gp.price <= ?");
        params.push(Number(filters.maxPrice));
    }

    switch (filters.sort) {
        case "newest":     orderBy = "ORDER BY g.release_year DESC"; break;
        case "oldest":     orderBy = "ORDER BY g.release_year ASC";  break;
        case "price_asc":  orderBy = "ORDER BY price ASC";           break;
        case "price_desc": orderBy = "ORDER BY price DESC";          break;
        case "title_asc":  orderBy = "ORDER BY g.title ASC";         break;
        case "title_desc": orderBy = "ORDER BY g.title DESC";        break;
        default:           orderBy = "ORDER BY g.id DESC";
    }

    const whereClause = "WHERE " + conditions.join(" AND ");

    const query = `
        ${BASE_GAME_SELECT}
        INNER JOIN platforms p ON p.id = gp.platform_id
        ${extraJoins}
        ${whereClause}
        GROUP BY g.id
        ${orderBy}
        LIMIT ? OFFSET ?
    `;

    const countQuery = `
        SELECT COUNT(DISTINCT g.id) AS total
        FROM games g
        INNER JOIN game_platforms gp ON gp.game_id = g.id
        INNER JOIN platforms p ON p.id = gp.platform_id
        ${extraJoins}
        ${whereClause}
    `;

    const [rows] = await pool.query(query, [...params, limit, offset]);
    const [[count]] = await pool.query(countQuery, params);

    return {
        games: rows,
        total: count.total,
        totalPages: Math.ceil(count.total / limit),
        page,
        limit
    };
};

const findById = async (id) => {
    const [rows] = await pool.query(
        `${BASE_GAME_SELECT} WHERE g.id = ?`,
        [id]
    );
    return rows[0];
};

const findFullById = async (id) => {
    const [rows] = await pool.query(
        `SELECT
            g.id,
            g.title,
            g.description,
            g.age_rating AS ageRating,
            g.slug,
            g.developer,
            g.release_year AS releaseYear,
            g.publisher_id AS publisherId,
            g.requirements_level_id AS requirementsLevelId,
            (
                SELECT GROUP_CONCAT(DISTINCT gen.name SEPARATOR ', ')
                FROM game_genres gg_sub
                INNER JOIN genres gen ON gen.id = gg_sub.genre_id
                WHERE gg_sub.game_id = g.id
            ) AS genres
        FROM games g
        WHERE g.id = ?`,
        [id]
    );
    return rows[0] || null;
};

const getGenreIdsByGameId = async (gameId) => {
    const [rows] = await pool.query(
        `SELECT gen.id, gen.name
         FROM game_genres gg
         INNER JOIN genres gen ON gen.id = gg.genre_id
         WHERE gg.game_id = ?`,
        [gameId]
    );
    return rows || [];
};

const getPlatformsByGameId = async (gameId) => {
    const [rows] = await pool.query(
        `SELECT 
            gp.platform_id AS platformId, 
            gp.id AS gamePlatformId,
            p.name AS platformName,  
            gp.price, 
            gp.stock, 
            gp.cover_image_url AS coverImage
        FROM game_platforms gp
        INNER JOIN platforms p ON p.id = gp.platform_id
        WHERE gp.game_id = ?`,
        [gameId]
    );
    return rows || [];
};

const getImagesByGameId = async (gameId) => {
    const [rows] = await pool.query(
        `SELECT image_url 
         FROM game_images
         WHERE game_id = ?
         ORDER BY display_order ASC`,
        [gameId]
    );
    return rows;
};

const getTrailersByGameId = async (gameId) => {
    const [rows] = await pool.query(
        `SELECT video_id 
         FROM game_trailers
         WHERE game_id = ?
         ORDER BY display_order ASC`,
        [gameId]
    );
    return rows;
};

const findPlatformById = async (gamePlatformId) => {
    const [rows] = await pool.query(
        `SELECT gp.id, gp.game_id, gp.price, gp.stock, gp.cover_image_url
         FROM game_platforms gp
         WHERE gp.id = ?`,
        [gamePlatformId]
    );
    return rows[0];
};

const create = async (gameData) => {
    const {
        title,
        description,
        ageRating,
        slug,
        developer,
        releaseYear,
        publisherId,
        requirementsLevelId,
        genres = [],
        platforms = [],
        images = [],
        trailers = []
    } = gameData;

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Insert juego principal
        const [result] = await connection.query(
            `INSERT INTO games (title, description, age_rating, slug, developer, release_year, publisher_id, requirements_level_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                title,
                description,
                ageRating || null,
                slug,
                developer || null,
                releaseYear || null,
                publisherId || null,
                requirementsLevelId || null
            ]
        );

        const newGameId = result.insertId;

        // 2. Batch insert géneros
        if (genres.length > 0) {
            const genreValues = genres.map(genreId => [newGameId, genreId]);
            await connection.query(
                "INSERT INTO game_genres (game_id, genre_id) VALUES ?",
                [genreValues]
            );
        }

        // 3. Batch insert plataformas
        if (platforms.length > 0) {
            const platformValues = platforms.map(p => [
                newGameId,
                p.platformId,
                p.price || 0,
                p.stock || 0,
                p.coverImageUrl || null
            ]);
            await connection.query(
                "INSERT INTO game_platforms (game_id, platform_id, price, stock, cover_image_url) VALUES ?",
                [platformValues]
            );
        }

        // 4. Batch insert imágenes de galería
        if (images.length > 0) {
            const imageValues = images.map((img, i) => [
                newGameId,
                typeof img === 'object' ? img.image_url : img,
                i + 1
            ]);
            await connection.query(
                "INSERT INTO game_images (game_id, image_url, display_order) VALUES ?",
                [imageValues]
            );
        }

        // 5. Batch insert trailers
        if (trailers.length > 0) {
            const trailerValues = trailers.map((tr, i) => [
                newGameId,
                typeof tr === 'object' ? tr.video_id : tr,
                i + 1,
                'youtube'
            ]);
            await connection.query(
                "INSERT INTO game_trailers (game_id, video_id, display_order, provider) VALUES ?",
                [trailerValues]
            );
        }

        await connection.commit();
        return newGameId;

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const update = async (
    id,
    {
        title,
        description,
        ageRating,
        slug,
        developer,
        releaseYear,
        publisherId,
        requirementsLevelId,
        genres = [],
        platforms = [],
        images = [],
        trailers = []
    }
) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Actualizar datos base del juego
        const [result] = await connection.query(
            `UPDATE games
             SET title = ?, description = ?, age_rating = ?, slug = ?, developer = ?, release_year = ?, publisher_id = ?, requirements_level_id = ?
             WHERE id = ?`,
            [
                title,
                description,
                ageRating || null,
                slug,
                developer || null,
                releaseYear || null,
                publisherId || null,
                requirementsLevelId || null,
                id
            ]
        );

        // 2. Actualizar géneros
        await connection.query("DELETE FROM game_genres WHERE game_id = ?", [id]);
        if (genres.length > 0) {
            const genreValues = genres.map(genreId => [id, genreId]);
            await connection.query(
                "INSERT INTO game_genres (game_id, genre_id) VALUES ?",
                [genreValues]
            );
        }

        // 3. Actualizar plataformas
        await connection.query("DELETE FROM game_platforms WHERE game_id = ?", [id]);
        if (platforms.length > 0) {
            const platformValues = platforms.map(p => [
                id,
                p.platformId,
                p.price || 0,
                p.stock || 0,
                p.coverImageUrl || null
            ]);
            await connection.query(
                "INSERT INTO game_platforms (game_id, platform_id, price, stock, cover_image_url) VALUES ?",
                [platformValues]
            );
        }

        // 4. Actualizar imágenes
        await connection.query("DELETE FROM game_images WHERE game_id = ?", [id]);
        const validImages = images
            .map(img => typeof img === 'object' ? img.image_url : img)
            .filter(Boolean);

        if (validImages.length > 0) {
            const imageValues = validImages.map((url, i) => [id, url, i + 1]);
            await connection.query(
                "INSERT INTO game_images (game_id, image_url, display_order) VALUES ?",
                [imageValues]
            );
        }

        // 5. Actualizar trailers
        await connection.query("DELETE FROM game_trailers WHERE game_id = ?", [id]);
        const validTrailers = trailers
            .map(tr => typeof tr === 'object' ? tr.video_id : tr)
            .filter(Boolean);

        if (validTrailers.length > 0) {
            const trailerValues = validTrailers.map((videoId, i) => [
                id,
                videoId,
                `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
                i + 1
            ]);
            await connection.query(
                "INSERT INTO game_trailers (game_id, video_id, thumbnail_url, display_order) VALUES ?",
                [trailerValues]
            );
        }

        await connection.commit();
        return result;

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const remove = async (id) => {
    const [result] = await pool.query("DELETE FROM games WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
        throw new Error("Game not found");
    }
    return result;
};

const addStockToGame = async (gameId, amount, platformId = null) => {
    const qty = Number(amount);
    if (!qty || qty <= 0) {
        throw new Error("La cantidad de stock a agregar debe ser mayor a 0");
    }

    if (platformId) {
        await pool.query(
            "UPDATE game_platforms SET stock = stock + ? WHERE game_id = ? AND platform_id = ?",
            [qty, gameId, Number(platformId)]
        );
    } else {
        await pool.query(
            "UPDATE game_platforms SET stock = stock + ? WHERE game_id = ?",
            [qty, gameId]
        );
    }
};

const updateStock = async (connection, gamePlatformId, newStock) => {
    if (newStock < 0) {
        throw new Error("Stock cannot be negative");
    }

    const [result] = await connection.query(
        "UPDATE game_platforms SET stock = ? WHERE id = ?",
        [newStock, gamePlatformId]
    );

    if (result.affectedRows === 0) {
        throw new Error("Game platform not found");
    }
    return result;
};

const searchGames = async (search) => {
    const [rows] = await pool.query(
        `${BASE_GAME_SELECT}
         INNER JOIN platforms p ON p.id = gp.platform_id
         LEFT JOIN game_genres gg ON gg.game_id = g.id
         LEFT JOIN genres gen ON gen.id = gg.genre_id
         WHERE g.title LIKE ?
         GROUP BY g.id
         ORDER BY g.id DESC`,
        [`%${search}%`]
    );
    return rows;
};

const getGenres = async () => {
    const [rows] = await pool.query(
        "SELECT id, name, slug FROM genres WHERE is_active = TRUE ORDER BY name"
    );
    return rows;
};

const createGenre = async ({ name, slug }) => {
    const [existing] = await pool.query(
        "SELECT id, name, slug FROM genres WHERE LOWER(name) = LOWER(?) OR slug = ? LIMIT 1",
        [name, slug]
    );
    if (existing.length > 0) {
        return existing[0];
    }

    const [result] = await pool.query(
        "INSERT INTO genres (name, slug, is_active) VALUES (?, ?, TRUE)",
        [name, slug]
    );
    return { id: result.insertId, name, slug };
};

const getPlatforms = async () => {
    const [rows] = await pool.query(
        "SELECT id, name, slug FROM platforms WHERE is_active = TRUE ORDER BY display_order"
    );
    return rows;
};

const getPublishers = async () => {
    const [rows] = await pool.query(
        "SELECT id, name, slug FROM publishers WHERE is_active = TRUE ORDER BY name"
    );
    return rows;
};

const createPublisher = async ({ name, slug }) => {
    const [existing] = await pool.query(
        "SELECT id, name, slug FROM publishers WHERE LOWER(name) = LOWER(?) OR slug = ? LIMIT 1",
        [name, slug]
    );
    if (existing.length > 0) {
        return existing[0];
    }

    const [result] = await pool.query(
        "INSERT INTO publishers (name, slug, is_active) VALUES (?, ?, TRUE)",
        [name, slug]
    );
    return { id: result.insertId, name, slug };
};

const getReleaseYears = async () => {
    const [rows] = await pool.query(
        "SELECT DISTINCT release_year FROM games WHERE release_year IS NOT NULL ORDER BY release_year DESC"
    );
    return rows.map(row => row.release_year);
};

const getRequirements = async () => {
    const [rows] = await pool.query(
        "SELECT id, name, slug FROM requirements_levels ORDER BY id"
    );
    return rows;
};

const getPopularGames = async () => {
    const [rows] = await pool.query(
        `${BASE_GAME_SELECT}
         LEFT JOIN purchase_items pi ON pi.game_platform_id = gp.id
         WHERE gp.stock > 0
         GROUP BY g.id
         ORDER BY COALESCE(SUM(pi.quantity), 0) DESC
         LIMIT 10`
    );
    return rows;
};

const getRecentGames = async () => {
    const [rows] = await pool.query(
        `${BASE_GAME_SELECT}
         WHERE gp.stock > 0
         GROUP BY g.id
         ORDER BY g.created_at DESC
         LIMIT 10`
    );
    return rows;
};

const getRecommendedGames = async (gameId) => {
    const [rows] = await pool.query(
        `SELECT
            g.id,
            g.title,
            g.age_rating,
            g.slug,
            ANY_VALUE(gp.id) AS gamePlatformId,
            MIN(gp.price) AS price,
            ANY_VALUE(gp.stock) AS stock,
            ANY_VALUE(gp.cover_image_url) AS coverImage,
            (
                SELECT GROUP_CONCAT(DISTINCT p.name ORDER BY gp_sub.display_order SEPARATOR ', ')
                FROM game_platforms gp_sub
                INNER JOIN platforms p ON p.id = gp_sub.platform_id
                WHERE gp_sub.game_id = g.id
            ) AS platforms,
            (
                SELECT GROUP_CONCAT(DISTINCT gen.name SEPARATOR ', ')
                FROM game_genres gg_sub
                INNER JOIN genres gen ON gen.id = gg_sub.genre_id
                WHERE gg_sub.game_id = g.id
            ) AS genres,
            COUNT(DISTINCT gg.genre_id) AS matches
        FROM games g
        INNER JOIN game_platforms gp ON gp.game_id = g.id
        INNER JOIN game_genres gg ON gg.game_id = g.id
        WHERE g.id <> ?
          AND gg.genre_id IN (SELECT genre_id FROM game_genres WHERE game_id = ?)
        GROUP BY g.id
        ORDER BY matches DESC
        LIMIT 10`,
        [gameId, gameId]
    );
    return rows;
};

const getImages = async (gameId) => {
    const [rows] = await pool.query(
        "SELECT image_url, display_order FROM game_images WHERE game_id = ? ORDER BY display_order",
        [gameId]
    );
    return rows;
};

const getTrailers = async (gameId) => {
    const [rows] = await pool.query(
        "SELECT provider, video_id, display_order FROM game_trailers WHERE game_id = ? ORDER BY display_order",
        [gameId]
    );
    return rows;
};

module.exports = {
    getGames,
    findById,
    findFullById,
    getGenreIdsByGameId,
    getPlatformsByGameId,
    findPlatformById,
    create,
    update,
    remove,
    addStockToGame,
    updateStock,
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
    getImages,
    getTrailers
};