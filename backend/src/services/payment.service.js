/**
 * Servicio de pagos (`payment.service`).
 * Gestiona la creación de intenciones de pago para la pasarela Wompi (cálculo de monto en centavos
 * y firma criptográfica de integridad SHA-256) y la aprobación de pagos que dispara el registro de compra.
 */
const paymentRepository =
require("../repositories/payment.repository");

const cartRepository = require("../repositories/cart.repository")

const purchaseService = require("./purchase.service")

const crypto = require("crypto");

/**
 * Crea una transacción en estado `PENDING` a partir del carrito actual del usuario
 * y genera la firma de integridad requerida por Wompi para abrir el checkout.
 * @param {number} userId - ID del usuario que inicia el pago.
 * @returns {Promise<Object>} Datos de referencia, monto en centavos, moneda, firma SHA-256 y total.
 */
const createPayment =
async (
    userId
) => {

    // Genera identificadores únicos temporales para la orden y la transacción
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

    // Persiste el intento de pago en estado pendiente antes de redirigir al usuario a Wompi
    await paymentRepository.createPayment(
        userId,
        transactionId,
        referenceCode,
        total,
        "PENDING"
    );

    const currency = "COP";

    // Wompi exige el valor expresado en centavos (entero)
    const amountInCents =
    Math.round(total * 100);

    // Firma de integridad Wompi: SHA-256 de (referencia + montoEnCentavos + moneda + secreto de integridad)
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

/**
 * Marca un pago como `APPROVED` validando que exista y no haya sido aprobado previamente,
 * y luego convierte el carrito del usuario en una compra confirmada.
 * @param {string} referenceCode - Código de referencia de la transacción (ej. `ORDER-...`).
 * @returns {Promise<{payment: Object, purchase: Object}>}
 */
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

    // Una vez aprobado el pago, materializa la orden, genera claves y descuenta stock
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