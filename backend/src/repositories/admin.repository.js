/**
 * Repositorio del módulo de administración (acceso a MySQL).
 * Centraliza las consultas de métricas del panel administrativo, control de
 * inventario con bajo stock, rankings de ventas, compras recientes y gestión de usuarios.
 */
const pool = require("../config/database");

class AdminRepository {
    /**
     * Obtiene las métricas generales del dashboard administrativo:
     * total de usuarios, juegos, compras, ingresos acumulados y variantes con stock <= 5.
     * @returns {Promise<{users: number, games: number, purchases: number, revenue: number, lowStock: number}>}
     */
    async getStats() {
        const [[users]] = await pool.query("SELECT COUNT(*) AS total FROM users");
        const [[games]] = await pool.query("SELECT COUNT(*) AS total FROM games");
        const [[purchases]] = await pool.query("SELECT COUNT(*) AS total FROM purchases");
        const [[revenue]] = await pool.query("SELECT COALESCE(SUM(total), 0) AS total FROM purchases");
        const [[lowStock]] = await pool.query("SELECT COUNT(*) AS total FROM game_platforms WHERE stock <= 5");

        return {
            users: users.total,
            games: games.total,
            purchases: purchases.total,
            revenue: revenue.total,
            lowStock: lowStock.total
        };
    }

    /**
     * Lista las variantes juego-plataforma cuyo stock es menor o igual al umbral indicado,
     * ordenadas de menor stock a mayor para priorizar la reposición.
     * @param {number} [threshold=5] - Umbral máximo de stock considerado bajo.
     * @returns {Promise<Array<Object>>}
     */
    async getLowStockGames(threshold = 5) {
        const [rows] = await pool.query(`
            SELECT
                gp.id AS gamePlatformId,
                gp.platform_id AS platformId,
                g.id AS gameId,
                g.title,
                p.name AS platform_name,
                gp.stock,
                gp.price,
                gp.cover_image_url AS coverImage
            FROM game_platforms gp
            INNER JOIN games g ON gp.game_id = g.id
            INNER JOIN platforms p ON gp.platform_id = p.id
            WHERE gp.stock <= ?
            ORDER BY gp.stock ASC, g.title ASC
        `, [Number(threshold) || 5]);
        return rows;
    }

    /**
     * Obtiene los 5 juegos/plataformas más vendidos sumando las unidades registradas en `purchase_items`.
     * @returns {Promise<Array<Object>>}
     */
    async getTopGames() {
        const [rows] = await pool.query(`
            SELECT
                g.id,
                g.title,
                p.name AS platform_name,
                gp.cover_image_url AS coverImage,
                gp.price,
                SUM(pi.quantity) AS totalSold
            FROM purchase_items pi
            INNER JOIN game_platforms gp ON pi.game_platform_id = gp.id
            INNER JOIN games g ON gp.game_id = g.id
            INNER JOIN platforms p ON gp.platform_id = p.id
            GROUP BY gp.id, g.id, g.title, p.name, gp.cover_image_url, gp.price
            ORDER BY totalSold DESC
            LIMIT 5
        `);
        return rows;
    }

    /**
     * Consulta las 5 compras más recientes junto con los datos básicos del usuario comprador.
     * @returns {Promise<Array<Object>>}
     */
    async getRecentPurchases() {
        const [rows] = await pool.query(`
            SELECT
                p.id,
                p.total,
                p.purchase_date,
                u.username,
                u.email
            FROM purchases p
            INNER JOIN users u ON p.user_id = u.id
            ORDER BY p.purchase_date DESC
            LIMIT 5
        `);
        return rows;
    }

    /**
     * Recupera los últimos 50 usuarios registrados ordenados por fecha de creación descendente.
     * @returns {Promise<Array<Object>>}
     */
    async getAllUsers() {
        const [rows] = await pool.query(`
            SELECT id, username, email, role, created_at
            FROM users
            ORDER BY created_at DESC
            LIMIT 50
        `);
        return rows;
    }

    /**
     * Busca hasta 50 usuarios cuyo correo electrónico coincida parcialmente con el término indicado.
     * @param {string} search - Texto a buscar dentro del campo `email`.
     * @returns {Promise<Array<Object>>}
     */
    async searchUser(search) {
        const [rows] = await pool.query(`
            SELECT id, username, email, role, created_at
            FROM users
            WHERE email LIKE ?
            ORDER BY created_at DESC
            LIMIT 50
        `, [`%${search}%`]);
        return rows;
    }

    /**
     * Actualiza el rol asignado a un usuario en la tabla `users`.
     * @param {number} userId - ID del usuario a modificar.
     * @param {string} role - Nuevo rol a establecer.
     * @returns {Promise<boolean>} `true` si se actualizó al menos una fila.
     */
    async updateUserRole(userId, role) {
        const [result] = await pool.query(
            "UPDATE users SET role = ? WHERE id = ?",
            [role, userId]
        );
        return result.affectedRows > 0;
    }
}

module.exports = new AdminRepository();