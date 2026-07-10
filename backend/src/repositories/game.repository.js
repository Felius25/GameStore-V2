const pool = require("../config/database");

const BASE_GAME_SELECT = `
    SELECT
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
        ) AS genres
    FROM games g

        INNER JOIN game_platforms gp
                ON gp.game_id = g.id
    `

const getGames = async (filters) => {

    const page = Number(filters.page) || 1;
    const limit = Number(filters.limit) || 12;
    const offset = (page - 1) * limit;

    const params = [];
    let where = "WHERE 1=1";
    let extraJoins = "";
    let orderBy = "ORDER BY g.id DESC";

    if (filters.platform) {
        where += `
        AND EXISTS (
            SELECT 1
            FROM game_platforms gpf
            INNER JOIN platforms pf ON pf.id = gpf.platform_id
            WHERE gpf.game_id = g.id AND pf.slug = ?
        )`;
        params.push(filters.platform);
    }

    if (filters.genre) {
        where += `
        AND EXISTS (
            SELECT 1
            FROM game_genres gg
            INNER JOIN genres ge
                ON ge.id = gg.genre_id
            WHERE gg.game_id = g.id
            AND ge.slug = ?
        )
      `;
      params.push(filters.genre);
    }

    if (filters.publisher) {
        extraJoins += `
        INNER JOIN publishers pub
            ON pub.id = g.publisher_id
        `;
        where += " AND pub.slug = ?";
        params.push(filters.publisher)
    }
    
    if (filters.releaseYear) {
        where += " AND g.release_year = ?";
        params.push(filters.releaseYear);
    }

    if (filters.requirement) {
        const mapaRequerimientos = {
            'bajo': 1,      
            'medio': 2,   
            'alto': 3,
            'ultra': 4
        };

        const requirementId = mapaRequerimientos[filters.requirement.toLowerCase()];

        if (requirementId) {
            where += " AND g.requirements_level_id = ?";
            params.push(requirementId);
        }
    }

    if(filters.maxPrice &&
    Number(filters.maxPrice) >= 0){
        where += " AND gp.price <= ?";
        params.push(Number(filters.maxPrice));
    }

    
    switch (filters.sort) {

        case "newest":
            orderBy = "ORDER BY g.release_year DESC";
            break;

        case "oldest":
            orderBy = "ORDER BY g.release_year ASC";
            break;

        case "price_asc":
            orderBy = "ORDER BY price ASC";
            break;

        case "price_desc":
            orderBy = "ORDER BY price DESC";
            break;

        case "title_asc":
            orderBy = "ORDER BY g.title ASC";
            break;

        case "title_desc":
            orderBy = "ORDER BY g.title DESC";
            break;

        default:
            orderBy = "ORDER BY g.id DESC";
    }


    const query = `
    ${BASE_GAME_SELECT}

    INNER JOIN platforms p
        ON p.id = gp.platform_id

    ${extraJoins}

    ${where}

    GROUP BY g.id

    ${orderBy}

    LIMIT ?
    OFFSET ?
    `;

    const countQuery = `
    SELECT COUNT(DISTINCT g.id) AS total
    FROM games g

    INNER JOIN game_platforms gp
        ON gp.game_id = g.id

    INNER JOIN platforms p
        ON p.id = gp.platform_id

    ${extraJoins}    

    ${where}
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
        `
        ${BASE_GAME_SELECT}
        WHERE g.id = ?
        `,
        [id]
    );

    return rows[0];
};

const findFullById = async (id) => {

    const [rows] = await pool.query(
        `
        SELECT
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
        WHERE g.id = ?
        `,
        [id]
    );

    return rows[0] || null; // Retorna null explícito si no se encuentra
};

const getGenreIdsByGameId = async (gameId) => {

    const [rows] = await pool.query(
        `
        SELECT gen.id, gen.name
        FROM game_genres gg
        INNER JOIN genres gen ON gen.id = gg.genre_id
        WHERE gg.game_id = ?
        `,
        [gameId]
    );
    return rows || [];
};

const getPlatformsByGameId = async (gameId) => {

    const [rows] = await pool.query(
        `
         SELECT 
            gp.platform_id AS platformId, 
            gp.id AS gamePlatformId,
            p.name AS platformName,  
            gp.price, 
            gp.stock, 
            gp.cover_image_url AS coverImage
        FROM game_platforms gp
        INNER JOIN platforms p ON p.id = gp.platform_id -- Conexión para obtener el nombre
        WHERE gp.game_id = ?
        `,
        [gameId]
    );
    return rows || []; // Retorna array vacío explícito si no se encuentra
};

const getImagesByGameId = async (gameId) => {
    const [rows] = await pool.query(
        `
        SELECT image_url AS image_url 
        FROM game_images
        WHERE game_id = ?
        ORDER BY display_order ASC
        `,
        [gameId]
    );
    return rows;
};


const getTrailersByGameId = async (gameId) => {
    const [rows] = await pool.query(
        `
        SELECT video_id 
        FROM game_trailers
        WHERE game_id = ?
        ORDER BY display_order ASC
        `,
        [gameId]
    );
    return rows;
};

const findPlatformById = async (
    gamePlatformId
) => {

    const [rows] = await pool.query(
        `
        SELECT
            gp.id,
            gp.game_id,
            gp.price,
            gp.stock,
            gp.cover_image_url
        FROM game_platforms gp
        WHERE gp.id = ?
        `,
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
        
        // Relaciones que procesará el bucle después
        genres = [],
        platforms = [],
        images = [],
        trailers = []
    } = gameData;

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 1. INSERT LIMPIO EN LA TABLA GAMES (Sin ninguna columna de imágenes)
        const [result] = await connection.query(
            `
            INSERT INTO games (
                title, 
                description, 
                age_rating, 
                slug, 
                developer, 
                release_year, 
                publisher_id, 
                requirements_level_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `,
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

        // 2. INSERTAR GÉNEROS
        if (genres.length > 0) {
            const genreValues = genres.map(genreId => [newGameId, genreId]);
            await connection.query(
                `INSERT INTO game_genres (game_id, genre_id) VALUES ?`,
                [genreValues]
            );
        }

        // 3. INSERTAR PLATAFORMAS (Aquí es donde SÍ se guarda la portada de Cloudinary)
        for (const platform of platforms) {
            await connection.query(
                `
                INSERT INTO game_platforms (game_id, platform_id, price, stock, cover_image_url)
                VALUES (?, ?, ?, ?, ?)
                `,
                [
                    newGameId,
                    platform.platformId,
                    platform.price || 0,
                    platform.stock || 0,
                    platform.coverImageUrl || null // URL de Cloudinary asignada a esta plataforma
                ]
            );
        }

        // 4. INSERTAR GALERÍA DE IMÁGENES (Capturas de pantalla secundarias)
        for (let i = 0; i < images.length; i++) {
            await connection.query(
                `
                INSERT INTO game_images (game_id, image_url, display_order)
                VALUES (?, ?, ?)
                `,
                [newGameId, images[i], i + 1]
            );
        }

        // 5. INSERTAR TRAILERS
        for (let i = 0; i < trailers.length; i++) {
            const videoId = trailers[i];
            await connection.query(
                `
                INSERT INTO game_trailers (game_id, video_id, display_order, provider)
                VALUES (?, ?, ?, 'youtube')
                `,
                [newGameId, videoId, i + 1]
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
        ageRating, // Extraído del payload normalizado
        slug,
        developer,
        releaseYear, // Extraído del payload normalizado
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

        // 1. GAME: Actualización limpia sin la columna fantasma 'image_url'
        const [result] = await connection.query(
            `
            UPDATE games
            SET
                title = ?,
                description = ?,
                age_rating = ?,
                slug = ?,
                developer = ?,
                release_year = ?,
                publisher_id = ?,
                requirements_level_id = ?
            WHERE id = ?
            `,
            [
                title,
                description,
                ageRating || null, // Convertido a snake_case en la BD
                slug,
                developer || null,
                releaseYear || null, // Convertido a snake_case en la BD
                publisherId || null,
                requirementsLevelId || null,
                id
            ]
        );

        // 2. GENRES
        await connection.query(
            `
            DELETE FROM game_genres
            WHERE game_id = ?
            `,
            [id]
        );

        if (genres.length) {
            const genreValues = genres.map(
                genreId => [id, genreId]
            );

            await connection.query(
                `
                INSERT INTO game_genres (game_id, genre_id)
                VALUES ?
                `,
                [genreValues]
            );
        }

        // 3. PLATFORMS
        await connection.query(
            `
            DELETE FROM game_platforms
            WHERE game_id = ?
            `,
            [id]
        );

        for (const platform of platforms) {
            await connection.query(
                `
                INSERT INTO game_platforms (game_id, platform_id, price, stock, cover_image_url)
                VALUES (?, ?, ?, ?, ?)
                `,
                [
                    id,
                    platform.platformId,
                    platform.price || 0,
                    platform.stock || 0,
                    platform.coverImageUrl || null // Lee la propiedad mapeada por tu payload util
                ]
            );
        }

        // 4. IMAGES (Galería Cloudinary)
        await connection.query(
            `
            DELETE FROM game_images
            WHERE game_id = ?
            `,
            [id]
        );

        for (let i = 0; i < images.length; i++) {
            // El normalizador y el service envían un array plano de strings con las URLs
            const url = typeof images[i] === 'object' ? images[i].image_url : images[i];
            
            if (url) {
                await connection.query(
                    `
                    INSERT INTO game_images (game_id, image_url, display_order)
                    VALUES (?, ?, ?)
                    `,
                    [id, url, i + 1]
                );
            }
        }

        // 5. TRAILERS
        await connection.query(
            `
            DELETE FROM game_trailers
            WHERE game_id = ?
            `,
            [id]
        );

        for (let i = 0; i < trailers.length; i++) {
            // El normalizador limpia el array dejándolo plano con puros strings de IDs de 11 caracteres
            const videoId = typeof trailers[i] === 'object' ? trailers[i].video_id : trailers[i];

            if (videoId) {
                await connection.query(
                    `
                    INSERT INTO game_trailers (game_id, video_id, thumbnail_url, display_order)
                    VALUES (?, ?, ?, ?)
                    `,
                    [
                        id,
                        videoId,
                        `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
                        i + 1
                    ]
                );
            }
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

    const [result] = await pool.query(
        `
        DELETE FROM games
        WHERE id = ?
        `,
        [id]
    );

    if (result.affectedRows === 0) {
        throw new Error("Game not found");
    }

    return result;
};

const updateStock = async (
    connection,
    gamePlatformId,
    newStock
) => {

    if (newStock < 0) {
        throw new Error("Stock cannot be negative");
    }

    const [result] = await connection.query(
        `
        UPDATE game_platforms
        SET stock = ?
        WHERE id = ?
        `,
        [
            newStock,
            gamePlatformId
        ]
    );

    if (result.affectedRows === 0) {
        throw new Error("Game platform not found");
    }

    return result;
};

const searchGames = async (search) => {
    const [rows] = await pool.query(
        `
        ${BASE_GAME_SELECT}

        INNER JOIN platforms p
            ON p.id = gp.platform_id

        LEFT JOIN game_genres gg 
            ON gg.game_id = g.id
        LEFT JOIN genres gen 
            ON gen.id = gg.genre_id
        
        WHERE g.title LIKE ?

        GROUP BY g.id

        ORDER BY g.id DESC
        `,
        [`%${search}%`]
    );

    return rows;
};

const getGenres = async () => {
    const [rows] = await pool.query(`
        SELECT
            id,
            name,
            slug
        FROM genres
        WHERE is_active = TRUE
        ORDER BY name
    `);

    return rows;
};

const getPlatforms = async () => {
    const [rows] = await pool.query(`
        SELECT
            id,
            name,
            slug
        FROM platforms
        WHERE is_active = TRUE
        ORDER BY display_order
    `);

    return rows;
};

const getPublishers = async () => {
    const [rows] = await pool.query(`
        SELECT
            id,
            name,
            slug
        FROM publishers
        WHERE is_active = TRUE
        ORDER BY name
    `);

    return rows;
};

const getReleaseYears = async () => {
    const [rows] = await pool.query(`
        SELECT DISTINCT
            release_year
        FROM games
        WHERE release_year IS NOT NULL
        ORDER BY release_year DESC
    `);

    return rows.map(row => row.release_year);
};

const getRequirements = async () => {
    const [rows] = await pool.query(`
        SELECT
            id,
            name,
            slug
        FROM requirements_levels
        ORDER BY id
    `);

    return rows;
};

const getPopularGames = async () => {
    const [rows] = await pool.query(`
        ${BASE_GAME_SELECT}

        LEFT JOIN purchase_items pi
            ON pi.game_platform_id = gp.id

        WHERE gp.stock > 0

        GROUP BY g.id

        ORDER BY COALESCE(SUM(pi.quantity), 0) DESC

        LIMIT 10
        `);

    return rows;
}

const getRecentGames = async () => {
    const [rows] = await pool.query(`
        ${BASE_GAME_SELECT}

        WHERE gp.stock > 0
        GROUP BY g.id
        ORDER BY g.created_at DESC
        LIMIT 10
        `);

    return rows;
}

const getRecommendedGames = async (gameId) => {
    const [rows] = await pool.query(`
        SELECT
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

        INNER JOIN game_platforms gp
            ON gp.game_id = g.id

        INNER JOIN game_genres gg
            ON gg.game_id = g.id

        WHERE g.id <> ?

        AND gg.genre_id IN (
            SELECT genre_id
            FROM game_genres
            WHERE game_id = ?
        )

        GROUP BY g.id

        ORDER BY matches DESC

        LIMIT 10
        `, [gameId, gameId]);
        
        return rows;
}

const getImages = async (gameId) => {
    const [rows] = await pool.query(`
        SELECT
            image_url,
            display_order
        FROM game_images
        WHERE game_id = ?
        ORDER BY display_order;
        `, [gameId]);

    return rows;
}

const getTrailers = async (gameId) => {
    const [rows] = await pool.query(`
        SELECT
            provider,
            video_id,
            display_order
        FROM game_trailers
        WHERE game_id = ?
        ORDER BY display_order;
        `, [gameId]);

    return rows;
}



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
    updateStock,
    searchGames,
    getGenres,
    getPlatforms,
    getPublishers,
    getReleaseYears,
    getRequirements,
    getPopularGames,
    getRecentGames,
    getRecommendedGames,
    getImages,
    getTrailers
};