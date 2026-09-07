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

    async getRecentPurchases() {

        const [rows] =
        await pool.query(`
            SELECT
                p.id,
                p.total,
                p.purchase_date,
                u.username,
                u.email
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
            LIMIT 50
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
            ORDER BY created_at DESC
            LIMIT 50
            `,
            [`%${search}%`]
        );

        return rows;
    }

    async updateUserRole(userId, role) {

        const [result] = await pool.query(`
            UPDATE users
            SET role = ?
            WHERE id = ?
            `,
            [role, userId]
        );

        return result.affectedRows > 0;
    }
    
    async searchGame(search) {

        const [rows] = await pool.query(`
            
            `)
    }
};

module.exports =
new AdminRepository();