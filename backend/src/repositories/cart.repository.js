const pool = require("../config/database");

const findCartByUserId = async (userId) => {

    const [rows] = await pool.query(
        `
        SELECT *
        FROM carts
        WHERE user_id = ?
        `,
        [userId]
    );

    return rows[0];
};

const createCart = async (userId) => {

    const [result] = await pool.query(
        `
        INSERT INTO carts(user_id)
        VALUES(?)
        `,
        [userId]
    );

    return result.insertId;
};

const findCartItem = async (
    cartId,
    gamePlatformId
) => {

    const [rows] = await pool.query(
        `
        SELECT *
        FROM cart_items
        WHERE cart_id = ?
        AND game_platform_id = ?
        `,
        [cartId, gamePlatformId]
    );

    return rows[0];
};

const createCartItem = async (
    cartId,
    gamePlatformId,
    quantity,
    unitPrice
) => {

    const [result] = await pool.query(
        `
        INSERT INTO cart_items
        (
            cart_id,
            game_platform_id,
            quantity,
            unit_price
        )
        VALUES (?, ?, ?, ?)
        `,
        [
            cartId,
            gamePlatformId,
            quantity,
            unitPrice
        ]
    );

    return result.insertId;
};

const updateCartItemQuantity = async (
    itemId,
    quantity
) => {

    await pool.query(
        `
        UPDATE cart_items
        SET quantity = ?
        WHERE id = ?
        `,
        [quantity, itemId]
    );
};

const getCartItems = async (
    cartId
) => {

    const [rows] = await pool.query(
        `
         SELECT
            ci.id,
            ci.game_platform_id,
            g.id AS gameId,

            g.title,

            gp.cover_image_url AS coverImage,
            gp.stock,

            p.id AS platformId,
            p.name AS platformName,

            ci.quantity,
            ci.unit_price,

            (
                SELECT GROUP_CONCAT(
                    DISTINCT gen.name
                    SEPARATOR ', '
                )
                FROM game_genres gg
                INNER JOIN genres gen
                    ON gen.id = gg.genre_id
                WHERE gg.game_id = g.id
            ) AS genres,

            (
                ci.quantity *
                ci.unit_price
            ) AS subtotal

        FROM cart_items ci

        INNER JOIN game_platforms gp
            ON gp.id = ci.game_platform_id

        INNER JOIN games g
            ON g.id = gp.game_id

        INNER JOIN platforms p
            ON p.id = gp.platform_id

        WHERE ci.cart_id = ?
        `,
        [cartId]
    );

    return rows;
};

const findCartItemById = async (
    itemId
) => {

    const [rows] = await pool.query(
        `
        SELECT *
        FROM cart_items
        WHERE id = ?
        `,
        [itemId]
    );

    return rows[0];
};

const deleteCartItem = async (
    itemId
) => {

    await pool.query(
        `
        DELETE FROM cart_items
        WHERE id = ?
        `,
        [itemId]
    );
};

const clearCart = async (
    connection,
    cartId
) => {

    await connection.query(
        `
        DELETE FROM cart_items
        WHERE cart_id = ?
        `,
        [cartId]
    );
};

module.exports = {
    findCartByUserId,
    createCart,
    findCartItem,
    createCartItem,
    updateCartItemQuantity,
    getCartItems,
    findCartItemById,
    deleteCartItem,
    clearCart
};