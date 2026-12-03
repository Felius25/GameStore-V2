/**
 * Repositorio de pagos (acceso a MySQL).
 * Registra, actualiza y consulta el estado de las transacciones en la tabla `payments`
 * vinculadas a la pasarela de pago mediante su código de referencia.
 */
const pool = require("../config/database");

/**
 * Inserta un nuevo registro de pago en la tabla `payments` y devuelve su ID.
 * @param {number} userId - ID del usuario que realiza el pago.
 * @param {string} transactionId - Identificador de la transacción en la pasarela.
 * @param {string} referenceCode - Código único de referencia del pago.
 * @param {number} amount - Monto total del pago.
 * @param {string} status - Estado inicial de la transacción.
 * @returns {Promise<number>} ID del registro insertado.
 */
const createPayment = async (userId, transactionId, referenceCode, amount, status) => {
    const [result] = await pool.execute(
        `INSERT INTO payments (user_id, transaction_id, reference_code, amount, status)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, transactionId, referenceCode, amount, status]
    );
    return result.insertId;
};

/**
 * Actualiza el estado de un pago existente localizándolo por su código de referencia.
 * @param {string} referenceCode - Código de referencia único del pago.
 * @param {string} status - Nuevo estado reportado por el flujo de pago o webhook.
 * @returns {Promise<void>}
 */
const updateStatus = async (referenceCode, status) => {
    await pool.execute(
        "UPDATE payments SET status = ? WHERE reference_code = ?",
        [status, referenceCode]
    );
};

/**
 * Busca un registro de pago en `payments` usando su código de referencia.
 * @param {string} referenceCode - Código de referencia único del pago.
 * @returns {Promise<Object|undefined>} Registro del pago o `undefined` si no existe.
 */
const findByReference = async (referenceCode) => {
    const [rows] = await pool.execute(
        "SELECT * FROM payments WHERE reference_code = ?",
        [referenceCode]
    );
    return rows[0];
};

module.exports = {
    createPayment,
    updateStatus,
    findByReference
};