const pool = require("../config/database");

const findByEmail = async (email) => {
    const [rows] = await pool.query(
        "SELECT * FROM users WHERE email = ?",
        [email]
    );
    return rows[0];
};

const createUser = async (username, email, passwordHash) => {
    const [result] = await pool.query(
        "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
        [username, email, passwordHash]
    );
    return result.insertId;
};

const findById = async (id) => {
    const [rows] = await pool.query(
        "SELECT id, username, email, role, auth_provider, provider_id, avatar_url FROM users WHERE id = ?",
        [id]
    );
    return rows[0];
};

const findByProvider = async (provider, providerId) => {
    const [rows] = await pool.query(
        "SELECT * FROM users WHERE auth_provider = ? AND provider_id = ?",
        [provider, providerId]
    );
    return rows[0];
};

const createSocialUser = async ({ username, email, provider, providerId, avatarUrl }) => {
    const [result] = await pool.query(
        "INSERT INTO users (username, email, password_hash, auth_provider, provider_id, avatar_url) VALUES (?, ?, NULL, ?, ?, ?)",
        [username, email, provider, providerId, avatarUrl || null]
    );
    return result.insertId;
};

const linkSocialProvider = async (userId, provider, providerId, avatarUrl) => {
    await pool.query(
        "UPDATE users SET auth_provider = ?, provider_id = ?, avatar_url = COALESCE(avatar_url, ?) WHERE id = ?",
        [provider, providerId, avatarUrl || null, userId]
    );
};

module.exports = {
    findByEmail,
    createUser,
    findById,
    findByProvider,
    createSocialUser,
    linkSocialProvider
};