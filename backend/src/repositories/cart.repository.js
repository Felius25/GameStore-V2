/**
 * Repositorio del carrito de compras (acceso a MySQL).
 * Gestiona la persistencia de carritos (`carts`) y sus productos (`cart_items`),
 * incluyendo el vaciado transaccional al concretar una compra.
 */
const pool = require("../config/database");

/**
 * Busca el carrito asociado a un usuario en la tabla `carts`.
 * @param {number} userId - ID del usuario propietario.
 * @returns {Promise<Object|undefined>} Registro del carrito o `undefined` si no existe.
 */
const findCartByUserId = async (userId) => {
    const [rows] = await pool.query(
        "SELECT * FROM carts WHERE user_id = ?",
        [userId]
    );
    return rows[0];
};

/**
 * Crea un nuevo carrito para el usuario indicado y devuelve el ID generado.
 * @param {number} userId - ID del usuario.
 * @returns {Promise<number>} ID del carrito recién insertado.
 */
const createCart = async (userId) => {
    const [result] = await pool.query(
        "INSERT INTO carts (user_id) VALUES (?)",
        [userId]
    );
    return result.insertId;
};

/**
 * Busca si una variante juego-plataforma específica ya está agregada en un carrito.
 * @param {number} cartId - ID del carrito.
 * @param {number} gamePlatformId - ID de la relación juego-plataforma.
 * @returns {Promise<Object|undefined>} Ítem encontrado o `undefined`.
 */
const findCartItem = async (cartId, gamePlatformId) => {
    const [rows] = await pool.query(
        "SELECT * FROM cart_items WHERE cart_id = ? AND game_platform_id = ?",
        [cartId, gamePlatformId]
    );
    return rows[0];
};

/**
 * Inserta un nuevo ítem en `cart_items` con la cantidad y precio unitario correspondiente.
 * @param {number} cartId - ID del carrito.
 * @param {number} gamePlatformId - ID de la variante juego-plataforma.
 * @param {number} quantity - Cantidad de unidades.
 * @param {number} unitPrice - Precio unitario registrado al agregar el ítem.
 * @returns {Promise<number>} ID del ítem creado.
 */
const createCartItem = async (cartId, gamePlatformId, quantity, unitPrice) => {
    const [result] = await pool.query(
        `INSERT INTO cart_items (cart_id, game_platform_id, quantity, unit_price)
         VALUES (?, ?, ?, ?)`,
        [cartId, gamePlatformId, quantity, unitPrice]
    );
    return result.insertId;
};

/**
 * Actualiza la cantidad de unidades de un ítem existente en el carrito.
 * @param {number} itemId - ID del registro en `cart_items`.
 * @param {number} quantity - Nueva cantidad de unidades.
 * @returns {Promise<void>}
 */
const updateCartItemQuantity = async (itemId, quantity) => {
    await pool.query(
        "UPDATE cart_items SET quantity = ? WHERE id = ?",
        [quantity, itemId]
    );
};

/**
 * Obtiene todos los ítems de un carrito enriquecidos con información del juego,
 * plataforma, stock disponible, géneros concatenados y subtotal por línea.
 * @param {number} cartId - ID del carrito a consultar.
 * @returns {Promise<Array<Object>>}
 */
const getCartItems = async (cartId) => {
    const [rows] = await pool.query(
        `SELECT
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
                SELECT GROUP_CONCAT(DISTINCT gen.name SEPARATOR ', ')
                FROM game_genres gg
                INNER JOIN genres gen ON gen.id = gg.genre_id
                WHERE gg.game_id = g.id
            ) AS genres,
            (ci.quantity * ci.unit_price) AS subtotal
        FROM cart_items ci
        INNER JOIN game_platforms gp ON gp.id = ci.game_platform_id
        INNER JOIN games g ON g.id = gp.game_id
        INNER JOIN platforms p ON p.id = gp.platform_id
        WHERE ci.cart_id = ?`,
        [cartId]
    );
    return rows;
};

/**
 * Recupera un ítem puntual del carrito a partir de su ID primario.
 * @param {number} itemId - ID del ítem en `cart_items`.
 * @returns {Promise<Object|undefined>}
 */
const findCartItemById = async (itemId) => {
    const [rows] = await pool.query(
        "SELECT * FROM cart_items WHERE id = ?",
        [itemId]
    );
    return rows[0];
};

/**
 * Elimina un ítem individual de la tabla `cart_items`.
 * @param {number} itemId - ID del ítem a eliminar.
 * @returns {Promise<void>}
 */
const deleteCartItem = async (itemId) => {
    await pool.query(
        "DELETE FROM cart_items WHERE id = ?",
        [itemId]
    );
};

/**
 * Vacía todos los ítems de un carrito dentro de una transacción externa.
 * Recibe la conexión transaccional para garantizar atomicidad junto con la creación de la compra.
 * @param {import("mysql2/promise").PoolConnection} connection - Conexión activa con transacción iniciada.
 * @param {number} cartId - ID del carrito a vaciar.
 * @returns {Promise<void>}
 */
const clearCart = async (connection, cartId) => {
    await connection.query(
        "DELETE FROM cart_items WHERE cart_id = ?",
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