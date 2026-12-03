/**
 * Repositorio de compras y facturación (acceso a MySQL).
 * Permite crear encabezados e ítems de órdenes dentro de transacciones externas y
 * consultar el historial, detalle con claves digitales y datos de factura por usuario.
 */
const pool = require("../config/database");

/**
 * Inserta el encabezado de una compra en `purchases` usando una conexión transaccional.
 * @param {import("mysql2/promise").PoolConnection} connection - Conexión activa con transacción iniciada.
 * @param {number} userId - ID del usuario comprador.
 * @param {number} total - Monto total de la orden.
 * @returns {Promise<number>} ID de la compra recién creada.
 */
const createPurchase = async (connection, userId, total) => {
    const [result] = await connection.query(
        "INSERT INTO purchases (user_id, total) VALUES (?, ?)",
        [userId, total]
    );
    return result.insertId;
};

/**
 * Inserta un ítem adquirido en `purchase_items` dentro de la misma transacción de compra.
 * @param {import("mysql2/promise").PoolConnection} connection - Conexión activa con transacción iniciada.
 * @param {number} purchaseId - ID de la compra padre.
 * @param {number} gamePlatformId - ID de la variante juego-plataforma adquirida.
 * @param {number} quantity - Cantidad comprada.
 * @param {number} unitPrice - Precio unitario al momento de la compra.
 * @param {number} subtotal - Subtotal calculado de la línea.
 * @param {string|null} [digitalKey=null] - Clave digital asignada al ítem, si aplica.
 * @returns {Promise<void>}
 */
const createPurchaseItem = async (connection, purchaseId, gamePlatformId, quantity, unitPrice, subtotal, digitalKey = null) => {
    await connection.query(
        `INSERT INTO purchase_items (purchase_id, game_platform_id, quantity, unit_price, subtotal, digital_key)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [purchaseId, gamePlatformId, quantity, unitPrice, subtotal, digitalKey]
    );
};

/**
 * Consulta el historial de compras de un usuario ordenado de la más reciente a la más antigua.
 * Incluye subconsultas `GROUP_CONCAT` para resumir títulos y portadas sin duplicar filas por ítem.
 * @param {number} userId - ID del usuario.
 * @returns {Promise<Array<Object>>}
 */
const findPurchasesByUser = async (userId) => {
    const [rows] = await pool.query(
        `SELECT
            p.id,
            p.total,
            p.purchase_date,
            COUNT(pi.id) AS items_count,
            COALESCE(SUM(pi.quantity), 0) AS total_items,
            (
                SELECT GROUP_CONCAT(DISTINCT g.title SEPARATOR ', ')
                FROM purchase_items pi2
                INNER JOIN game_platforms gp2 ON gp2.id = pi2.game_platform_id
                INNER JOIN games g ON g.id = gp2.game_id
                WHERE pi2.purchase_id = p.id
            ) AS games_summary,
            (
                SELECT GROUP_CONCAT(DISTINCT gp3.cover_image_url SEPARATOR ',,,')
                FROM purchase_items pi3
                INNER JOIN game_platforms gp3 ON gp3.id = pi3.game_platform_id
                WHERE pi3.purchase_id = p.id
            ) AS covers_preview
        FROM purchases p
        LEFT JOIN purchase_items pi ON pi.purchase_id = p.id
        WHERE p.user_id = ?
        GROUP BY p.id, p.total, p.purchase_date
        ORDER BY p.purchase_date DESC`,
        [userId]
    );
    return rows;
};

/**
 * Obtiene el detalle completo de los ítems de una compra (incluyendo plataforma y clave digital),
 * validando que la orden pertenezca al usuario indicado.
 * @param {number} purchaseId - ID de la compra.
 * @param {number} userId - ID del usuario propietario.
 * @returns {Promise<Array<Object>>}
 */
const findPurchaseDetail = async (purchaseId, userId) => {
    const [rows] = await pool.query(
        `SELECT
            pi.id,
            g.id AS gameId,
            g.title,
            gp.cover_image_url AS coverImage,
            pform.name AS platform,
            pi.quantity,
            pi.unit_price,
            pi.subtotal,
            pi.digital_key AS digitalKey,
            p.purchase_date,
            p.total AS orderTotal
        FROM purchase_items pi
        INNER JOIN game_platforms gp ON gp.id = pi.game_platform_id
        INNER JOIN games g ON g.id = gp.game_id
        INNER JOIN platforms pform ON pform.id = gp.platform_id
        INNER JOIN purchases p ON p.id = pi.purchase_id
        WHERE p.id = ? AND p.user_id = ?`,
        [purchaseId, userId]
    );
    return rows;
};

/**
 * Obtiene los datos necesarios para emitir la factura de una compra en dos consultas:
 * encabezado con datos del comprador y listado de ítems adquiridos con sus claves digitales.
 * @param {number} purchaseId - ID de la compra.
 * @param {number} userId - ID del usuario propietario.
 * @returns {Promise<Object>} Objeto combinado con los datos de la compra y su arreglo `items`.
 */
const findPurchaseInvoice = async (purchaseId, userId) => {
    // 1. Consultar cabecera de la compra y datos del usuario comprador
    const [purchase] = await pool.execute(
        `SELECT
            p.id,
            p.purchase_date,
            u.username,
            u.email
        FROM purchases p
        INNER JOIN users u ON p.user_id = u.id
        WHERE p.id = ? AND p.user_id = ?`,
        [purchaseId, userId]
    );

    // 2. Consultar detalle de ítems y claves digitales asociadas a la orden
    const [items] = await pool.execute(
        `SELECT
            g.title,
            p.name AS platform,
            pi.quantity,
            pi.unit_price,
            pi.subtotal,
            pi.digital_key AS digitalKey
        FROM purchase_items pi
        INNER JOIN game_platforms gp ON gp.id = pi.game_platform_id
        INNER JOIN games g ON g.id = gp.game_id
        INNER JOIN platforms p ON p.id = gp.platform_id
        WHERE pi.purchase_id = ?`,
        [purchaseId]
    );

    return {
        ...purchase[0],
        items
    };
};

module.exports = {
    createPurchase,
    createPurchaseItem,
    findPurchasesByUser,
    findPurchaseDetail,
    findPurchaseInvoice
};