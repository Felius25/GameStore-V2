const pool =
require("../config/database");

const purchaseRepository =
require("../repositories/purchase.repository");

const cartRepository =
require("../repositories/cart.repository");

const gameRepository =
require("../repositories/game.repository");

const invoiceService = require('./facture.service')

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

        const purchaseId =
        await purchaseRepository.createPurchase(
            connection,
            userId,
            total
        );


        for (const item of items) {

            const game =
            await gameRepository.findById(
                item.game_id,
            );

            if (!game) {

                throw new Error(
                    "Juego no encontrado"
                );
            }

            if (
                game.stock <
                item.quantity
            ) {

                throw new Error(
                    `Stock insuficiente para ${game.title}`
                );
            }

            await purchaseRepository.createPurchaseItem(
                connection,
                purchaseId,
                item.game_id,
                item.quantity,
                item.unit_price,
                item.subtotal
            );

            const newStock =
                game.stock -
                item.quantity;

            await gameRepository.updateStock(
                connection,
                item.game_id,
                newStock
            );
        }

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

        await connection.rollback();

        throw error;

    } finally {

        connection.release();
    }
};

const getPurchaseHistory =
async (userId) => {

    return await purchaseRepository
        .findPurchasesByUser(
            userId
        );
};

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