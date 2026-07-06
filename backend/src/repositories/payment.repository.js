const pool = require("../config/database")

const createPayment = async (
    userId,
    transactionId,
    referenceCode,
    amount,
    status
) => {

    const [result] = await pool.execute(
        `
        INSERT INTO payments
        (
            user_id,
            transaction_id,
            reference_code,
            amount,
            status
        )
        VALUES (?, ?, ?, ?, ?)
        `,
        [
            userId,
            transactionId,
            referenceCode,
            amount,
            status
        ]
    );

    return result.insertId;
};

const updateStatus = async (
    referenceCode,
    status
) => {

    await pool.execute(
        `
        UPDATE payments
        SET status = ?
        WHERE reference_code = ?
        `,
        [
            status,
            referenceCode
        ]
    );
};

const findByReference = async (
    referenceCode
) => {

    const [rows] = await pool.execute(
        `
        SELECT *
        FROM payments
        WHERE reference_code = ?
        `,
        [referenceCode]
    );

    return rows[0];
};

module.exports = {
    createPayment,
    updateStatus,
    findByReference
};