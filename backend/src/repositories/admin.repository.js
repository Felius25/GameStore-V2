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
                g.price,
                g.stock,
                SUM(pi.quantity) AS totalSold
            FROM purchase_items pi
            INNER JOIN games g
                ON pi.game_id = g.id
            GROUP BY g.id, g.title, g.price, g.stock
            ORDER BY totalSold DESC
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