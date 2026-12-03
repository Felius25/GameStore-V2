/**
 * Servicio de compras (`purchase.service`).
 * Ejecuta el proceso transaccional de checkout (creación de orden, generación de claves digitales,
 * descuento de inventario y vaciado del carrito), además de consultar historial, detalle y emitir facturas PDF.
 */
const pool =
require("../config/database");

const purchaseRepository =
require("../repositories/purchase.repository");

const cartRepository =
require("../repositories/cart.repository");

const gameRepository =
require("../repositories/game.repository");

const invoiceService = require('./facture.service');

/**
 * Genera una clave digital aleatoria en formato `XXXXX-XXXXX-XXXXX`
 * excluyendo caracteres visualmente ambiguos (I, O, 0, 1).
 */
const generateSingleKey = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const seg = () => {
        let s = "";
        for (let i = 0; i < 5; i++) {
            s += chars[Math.floor(Math.random() * chars.length)];
        }
        return s;
    };
    return `${seg()}-${seg()}-${seg()}`;
};

/**
 * Genera tantas claves digitales como unidades adquiridas y las une separadas por coma.
 * @param {number} quantity - Cantidad de licencias a generar (mínimo 1).
 * @returns {string} Claves digitales separadas por `, `.
 */
const generateDigitalKeys = (quantity = 1) => {
    const count = Math.max(1, Number(quantity) || 1);
    const keys = [];
    for (let i = 0; i < count; i++) {
        keys.push(generateSingleKey());
    }
    return keys.join(", ");
};

/**
 * Convierte el carrito del usuario en una compra confirmada dentro de una transacción MySQL.
 * Garantiza atomicidad (commit o rollback completo) al registrar la orden, crear los ítems
 * con sus claves digitales, descontar el stock por plataforma y limpiar el carrito.
 * @param {number} userId - ID del usuario comprador.
 * @returns {Promise<{purchaseId: number, total: number}>}
 */
const createPurchase = async (
    userId
) => {

    const connection =
    await pool.getConnection();

    try {

        await connection.beginTransaction();

        // Buscar carrito

        const cart =
        await cartRepository.findCartByUserId(
            userId
        );

        if (!cart) {

            throw new Error(
                "No existe carrito"
            );
        }

        // Obtener items

        const items =
        await cartRepository.getCartItems(
            cart.id
        );

        if (items.length === 0) {

            throw new Error(
                "El carrito está vacío"
            );
        }

        // Calcular total

        const total =
        items.reduce(
            (sum, item) =>
                sum + Number(item.subtotal),
            0
        );

        // Crea la cabecera de la orden dentro de la transacción
        const purchaseId =
        await purchaseRepository.createPurchase(
            connection,
            userId,
            total
        );


        // Valida stock, genera claves digitales, registra cada ítem y descuenta inventario
        for (const item of items) {

            if (!item) {

                throw new Error(
                    "Juego no encontrado"
                );
            }

            if (
                item.stock <
                item.quantity
            ) {

                throw new Error(
                    `Stock insuficiente para ${game.title}`
                );
            }

            const digitalKey = generateDigitalKeys(item.quantity);

            await purchaseRepository.createPurchaseItem(
                connection,
                purchaseId,
                item.game_platform_id,
                item.quantity,
                item.unit_price,
                item.subtotal,
                digitalKey
            );

            const newStock =
                item.stock -
                item.quantity;

            await gameRepository.updateStock(
                connection,
                item.game_platform_id,
                newStock
            );
        }

        // Vacía el carrito y confirma todos los cambios de forma atómica
        await cartRepository.clearCart(
            connection,
            cart.id
        );

        await connection.commit();

        return {
            purchaseId,
            total
        };

    } catch (error) {

        // Revierte cualquier inserción o cambio de stock si falla algún paso
        await connection.rollback();

        throw error;

    } finally {

        connection.release();
    }
};

/**
 * Obtiene el historial resumido de compras de un usuario.
 * @param {number} userId - ID del usuario.
 */
const getPurchaseHistory =
async (userId) => {

    return await purchaseRepository
        .findPurchasesByUser(
            userId
        );
};

/**
 * Obtiene el detalle completo de una compra validando que pertenezca al usuario indicado.
 * @param {number|string} purchaseId - ID de la compra.
 * @param {number} userId - ID del usuario propietario.
 */
const getPurchaseDetail =
async (
    purchaseId,
    userId
) => {

    return await purchaseRepository
        .findPurchaseDetail(
            purchaseId,
            userId
        );
};

/**
 * Recupera los datos de facturación de una compra del usuario y delega la generación del PDF
 * al servicio de facturación (`facture.service`).
 * @param {number|string} purchaseId - ID de la compra.
 * @param {number} userId - ID del usuario propietario.
 * @returns {Promise<string>} Ruta absoluta del archivo PDF generado.
 */
const generateInvoice =
async (
    purchaseId,
    userId
) => {


    const purchase =
    await purchaseRepository
        .findPurchaseInvoice(
            purchaseId,
            userId
        );


    if (!purchase) {
        throw new Error(
            "Compra no encontrada"
        );
    }


    return await invoiceService
        .generateInvoice(
            purchase
        );
};


module.exports = {
    createPurchase,
    getPurchaseHistory,
    getPurchaseDetail,
    generateInvoice
};