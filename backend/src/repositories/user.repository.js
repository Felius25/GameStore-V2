const pool = require("../config/database");

const findByEmail = async (email) => {

    const [rows] = await pool.query(
        "SELECT * FROM users WHERE email = ?",
        [email]
    );

    return rows[0];
};

const createUser = async (
    username,
    email,
    passwordHash
) => {

    const [result] = await pool.query(
        `
        INSERT INTO users
        (
            username,
            email,
            password_hash
        )
        VALUES (?, ?, ?)
        `,
        [
            username,
            email,
            passwordHash
        ]
    );

    return result.insertId;
};

const findById = async (id) => {

    const [rows] = await pool.query(
        `
        SELECT
            id,
            username,
            email,
            role
        FROM users
        WHERE id = ?
        `,
        [id]
    );

    return rows[0];
};

module.exports = {
    findByEmail,
    createUser,
    findById
};