const pool = require("../config/database");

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
            'low': 1,      
            'medium': 2,   
            'high': 3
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
        SELECT 
            id, 
            title, 
            description, 
            price, 
            stock, 
            genre,
            platform,
            age_rating, 
            image_url AS imageUrl
        FROM games
        WHERE id = ?
        `,
        [id]
    );

    return rows[0];
};

const create = async (
    title,
    description,
    price,
    stock,
    genre,
    platform,
    age_rating,
    imageUrl
) => {

    console.log({
    title,
    genre,
    platform,
    age_rating
    });

    const [result] = await pool.query(
        `
        INSERT INTO games
        (
            title,
            description,
            price,
            stock,
            genre,
            platform,
            age_rating,
            image_url
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
            title,
            description,
            price,
            stock,
            genre,
            platform,
            age_rating,
            imageUrl
        ]
    );

    return result.insertId;
};

const update = async (
    id,
    title,
    description,
    price,
    stock,
    genre,
    platform,
    age_rating,
    imageUrl
) => {

    const [result] = await pool.query(
        `
        UPDATE games
        SET
            title = ?,
            description = ?,
            price = ?,
            stock = ?,
            genre = ?,
            platform = ?,
            age_rating = ?,
            image_url = ?
        WHERE id = ?
        `,
        [
            title,
            description,
            price,
            stock,
            genre,
            platform,
            age_rating,
            imageUrl,
            id
        ]
    );

    return result;
};

const remove = async (id) => {

    const [result] =
    await pool.query(
        `
        DELETE FROM games
        WHERE id = ?
        `,
        [id]
    );

    return result;
};

const updateStock = async (
    connection,
    gameId,
    newStock
) => {

    await connection.query(
        `
        UPDATE games
        SET stock = ?
        WHERE id = ?
        `,
        [
            newStock,
            gameId
        ]
    );
};

const searchGames = async (search) => {
    const [rows] = await pool.query(
        `
        SELECT
            g.id,
            g.title,
            g.age_rating,
            g.slug,
            ANY_VALUE(gp.id) AS gamePlatformId,
            ANY_VALUE(gp.price) AS price, 
            ANY_VALUE(gp.stock) AS stock, 
            ANY_VALUE(gp.cover_image_url) AS coverImage,

            GROUP_CONCAT(DISTINCT p.name ORDER BY gp.display_order SEPARATOR ', ') AS platforms, 
            GROUP_CONCAT(DISTINCT gen.name SEPARATOR ', ') AS genres
        FROM games g

        INNER JOIN game_platforms gp
            ON gp.game_id = g.id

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
        SELECT
            g.id,
            g.title,
            g.price,
            g.stock,
            g.genre,
            g.platform,
            g.image_url as imageUrl,
            coalesce(SUM(pi.quantity), 0) AS totalSold
        FROM games g
        LEFT JOIN purchase_items pi
            ON g.id = pi.game_id
        WHERE g.stock > 0
        GROUP BY g.id, g.title, g.price, g.stock, g.genre, g.platform, g.image_url
        ORDER BY totalSold DESC
        LIMIT 10
        `);

    return rows;
}

const getRecentGames = async () => {
    const [rows] = await pool.query(`
        SELECT
            id,
            title,
            price,
            stock,
            genre,
            platform,
            created_at,
            image_url as imageUrl
        FROM games 
        WHERE stock > 0
        GROUP BY id, title, price, stock, genre, platform, image_url
        ORDER BY created_at DESC
        LIMIT 10
        `);

    return rows;
}



module.exports = {
    getGames,
    findById,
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
    getRecentGames
};