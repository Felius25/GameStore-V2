const paymentRepository =
require("../repositories/payment.repository");

const cartRepository = require("../repositories/cart.repository")

const purchaseService = require("./purchase.service")

const crypto = require("crypto");

const createPayment =
async (
    userId
) => {

    const referenceCode =
        "ORDER-" + Date.now();

    const transactionId =
        "TX-" + Date.now();

    const cart =
    await cartRepository.findCartByUserId(
        userId
    );

    if (!cart) {
        throw new Error(
            "No existe carrito"
        );
    }

    const items =
    await cartRepository.getCartItems(
        cart.id
    );

    if (items.length === 0) {
        throw new Error(
            "El carrito está vacío"
        );
    }

    const total =
    items.reduce(
        (sum, item) =>
            sum + Number(item.subtotal),
        0
    );    

    await paymentRepository.createPayment(
        userId,
        transactionId,
        referenceCode,
        total,
        "PENDING"
    );

    const currency = "COP";

    const amountInCents =
    Math.round(total * 100);

    const signature =
    crypto
    .createHash("sha256")
    .update(
        `${referenceCode}${amountInCents}${currency}${process.env.WOMPI_INTEGRITY_SECRET}`
    )
    .digest("hex");

    return {
        transactionId,
        referenceCode,
        amountInCents,
        currency,
        signature,
        total
    };
};

const approvePayment =
async (referenceCode) => {

    const payment =
    await paymentRepository.findByReference(
        referenceCode
    );

    if (!payment) {

        throw new Error(
            "Pago no encontrado"
        );

    }

    if (
        payment.status ===
        "APPROVED"
    ) {

        throw new Error(
            "El pago ya fue aprobado"
        );

    }

    await paymentRepository.updateStatus(
        referenceCode,
        "APPROVED"
    );

    const purchase =
    await purchaseService.createPurchase(
        payment.user_id
    );

    return {
        payment,
        purchase
    };
};

module.exports = {
    createPayment,
    approvePayment
};