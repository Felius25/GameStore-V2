const pool = require("../config/database");

class AdminRepository {

    async getStats() {

        const [[users]] =
        await pool.query(`
            SELECT COUNT(*) AS total
            FROM users
        `);

        const [[games]] =
        await pool.query(`
            SELECT COUNT(*) AS total
            FROM games
        `);

        const [[purchases]] =
        await pool.query(`
            SELECT COUNT(*) AS total
            FROM purchases
        `);

        const [[revenue]] =
        await pool.query(`
            SELECT
            COALESCE(
                SUM(total),
                0
            ) AS total
            FROM purchases
        `);



        return {

            users:
            users.total,

            games:
            games.total,

            purchases:
            purchases.total,

            revenue:
            revenue.total

        };
    }

    async getTopGames() {

        const [rows] =
        await pool.query(`
            SELECT 
                g.id,
                g.title,
                MIN(gp.price) AS price,
                SUM(gp.stock) AS stock,
                sales.totalSold
            FROM games g
            INNER JOIN game_platforms gp ON g.id = gp.game_id
            INNER JOIN (
                SELECT gp_sub.game_id, SUM(pi.quantity) AS totalSold
                FROM purchase_items pi
                INNER JOIN game_platforms gp_sub ON pi.game_platform_id = gp_sub.id
                GROUP BY gp_sub.game_id
            ) sales ON g.id = sales.game_id
            GROUP BY g.id, g.title, sales.totalSold
            ORDER BY sales.totalSold DESC
            LIMIT 5
        `);

        return rows;
    }

    async getRecentPurchases() {

        const [rows] =
        await pool.query(`
            SELECT
                p.id,
                p.total,
                p.purchase_date,
                u.username
            FROM purchases p
            INNER JOIN users u
                ON p.user_id = u.id
            ORDER BY p.purchase_date DESC
            LIMIT 5
        `);

        return rows;
    }

    async getAllUsers() {

        const [rows] = await pool.query(`
            SELECT 
                id,
                username,
                email,
                role,
                created_at
            FROM users
            ORDER BY created_at DESC
            LIMIT 5
            `);

        return rows;
    }

    async searchUser(search) {

        const [rows] = await pool.query(`
            SELECT
                id,
                username,
                email,
                role,
                created_at
            FROM users
            WHERE email LIKE ?
            `,
            [`%${search}%`]
        );

        return rows;
    }
    
    async searchGame(search) {

        const [rows] = await pool.query(`
            
            `)
    }
};

module.exports =
new AdminRepository();