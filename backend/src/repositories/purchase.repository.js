const pool = require("../config/database");

const createPurchase = async (
    connection,
    userId,
    total
) => {

    const [result] =
    await connection.query(
        `
        INSERT INTO purchases
        (
            user_id,
            total
        )
        VALUES (?, ?)
        `,
        [
            userId,
            total
        ]
    );

    return result.insertId;
};

const createPurchaseItem = async (
    connection,
    purchaseId,
    gamePlatformId,
    quantity,
    unitPrice,
    subtotal
) => {
    await connection.query(
        `
        INSERT INTO purchase_items
        (
            purchase_id,
            game_platform_id,
            quantity,
            unit_price,
            subtotal
        )
        VALUES (?, ?, ?, ?, ?)
        `,
        [
            purchaseId,
            gamePlatformId,
            quantity,
            unitPrice,
            subtotal
        ]
    );
};

const findPurchasesByUser =
async (userId) => {

    const [rows] =
    await pool.query(
        `
        SELECT
            id,
            total,
            purchase_date
        FROM purchases
        WHERE user_id = ?
        ORDER BY purchase_date DESC
        `,
        [userId]
    );

    return rows;
};

const findPurchaseDetail =
async (
    purchaseId,
    userId
) => {

    const [rows] =
    await pool.query(
        `
       SELECT
            pi.id,
            g.title,
            pform.name AS platform,
            pi.quantity,
            pi.unit_price,
            pi.subtotal

        FROM purchase_items pi

        INNER JOIN game_platforms gp
            ON gp.id = pi.game_platform_id

        INNER JOIN games g
            ON g.id = gp.game_id

        INNER JOIN platforms pform
            ON pform.id = gp.platform_id

        INNER JOIN purchases p
            ON p.id = pi.purchase_id

        WHERE p.id = ?
        AND p.user_id = ?
        `,
        [
            purchaseId,
            userId
        ]
    );

    return rows;
};

const findPurchaseInvoice =
async (
    purchaseId,
    userId
) => {

    const [purchase] =
    await pool.execute(
        `
        SELECT 
            p.id,
            p.purchase_date,
            u.username,
            u.email
        FROM purchases p
        INNER JOIN users u
        ON p.user_id = u.id
        WHERE p.id = ?
        AND p.user_id = ?
        `,
        [
            purchaseId,
            userId
        ]
    );


    const [items] =
    await pool.execute(
        `
        SELECT
            g.title,
            p.name AS platform,
            pi.quantity,
            pi.unit_price,
            pi.subtotal

        FROM purchase_items pi

        INNER JOIN game_platforms gp
            ON gp.id = pi.game_platform_id

        INNER JOIN games g
            ON g.id = gp.game_id

        INNER JOIN platforms p
            ON p.id = gp.platform_id

        WHERE pi.purchase_id = ?
        `,
        [
            purchaseId
        ]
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