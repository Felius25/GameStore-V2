/**
 * Repositorio de usuarios (acceso a MySQL).
 * Encapsula las consultas sobre la tabla `users` para autenticación local
 * y gestión de cuentas vinculadas a proveedores sociales (OAuth).
 */
const pool = require("../config/database");

/**
 * Busca un usuario por correo electrónico trayendo todas las columnas
 * (incluye `password_hash` para verificación de credenciales en login).
 * @param {string} email - Correo electrónico del usuario.
 * @returns {Promise<Object|undefined>}
 */
const findByEmail = async (email) => {
    const [rows] = await pool.query(
        "SELECT * FROM users WHERE email = ?",
        [email]
    );
    return rows[0];
};

/**
 * Registra un nuevo usuario con autenticación local (correo y contraseña hasheada).
 * @param {string} username - Nombre de usuario visible.
 * @param {string} email - Correo electrónico único.
 * @param {string} passwordHash - Contraseña previamente encriptada.
 * @returns {Promise<number>} ID del usuario creado.
 */
const createUser = async (username, email, passwordHash) => {
    const [result] = await pool.query(
        "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
        [username, email, passwordHash]
    );
    return result.insertId;
};

/**
 * Obtiene los datos públicos/de sesión de un usuario por su ID,
 * excluyendo `password_hash` por seguridad.
 * @param {number} id - ID del usuario.
 * @returns {Promise<Object|undefined>}
 */
const findById = async (id) => {
    const [rows] = await pool.query(
        "SELECT id, username, email, role, auth_provider, provider_id, avatar_url FROM users WHERE id = ?",
        [id]
    );
    return rows[0];
};

/**
 * Busca un usuario registrado mediante un proveedor OAuth específico y su identificador externo.
 * @param {string} provider - Nombre del proveedor social (ej. google, github).
 * @param {string} providerId - Identificador único del usuario en el proveedor externo.
 * @returns {Promise<Object|undefined>}
 */
const findByProvider = async (provider, providerId) => {
    const [rows] = await pool.query(
        "SELECT * FROM users WHERE auth_provider = ? AND provider_id = ?",
        [provider, providerId]
    );
    return rows[0];
};

/**
 * Crea un usuario proveniente de login social sin contraseña local (`password_hash = NULL`).
 * @param {Object} params - Datos del usuario obtenidos desde el proveedor OAuth.
 * @param {string} params.username - Nombre de usuario.
 * @param {string} params.email - Correo electrónico.
 * @param {string} params.provider - Proveedor OAuth.
 * @param {string} params.providerId - ID externo del usuario.
 * @param {string|null} [params.avatarUrl] - URL del avatar del proveedor.
 * @returns {Promise<number>} ID del usuario creado.
 */
const createSocialUser = async ({ username, email, provider, providerId, avatarUrl }) => {
    const [result] = await pool.query(
        "INSERT INTO users (username, email, password_hash, auth_provider, provider_id, avatar_url) VALUES (?, ?, NULL, ?, ?, ?)",
        [username, email, provider, providerId, avatarUrl || null]
    );
    return result.insertId;
};

/**
 * Vincula un proveedor OAuth a una cuenta existente en `users`,
 * conservando el avatar previo si el usuario ya tenía uno asignado (`COALESCE`).
 * @param {number} userId - ID del usuario existente.
 * @param {string} provider - Nombre del proveedor OAuth.
 * @param {string} providerId - ID externo en el proveedor.
 * @param {string|null} [avatarUrl] - URL del avatar recibido del proveedor.
 * @returns {Promise<void>}
 */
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