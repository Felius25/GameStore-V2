/**
 * Controlador de pagos.
 * Expone los endpoints para crear una intención de pago con firma Wompi,
 * aprobar pagos por referencia y recibir notificaciones asíncronas vía webhook de Wompi.
 */
const paymentService =
require("../services/payment.service");

const purchaseService = require("../services/purchase.service")


/**
 * Genera un registro de pago pendiente a partir del carrito del usuario autenticado
 * y devuelve los parámetros firmados necesarios para el widget/checkout de Wompi.
 */
const createPayment =
async (req, res) => {

    try {

        const payment =
            await paymentService.createPayment(
                req.user.id
            );

        res.status(201).json(
            payment
        );

    } catch (error) {

        res.status(500).json({
            message:
            error.message
        });

    }
};

/**
 * Aprueba manualmente o desde el flujo de retorno un pago identificado por su código de referencia,
 * disparando la creación de la compra asociada.
 */
const approvePayment =
async (req, res) => {

    try {

        const payment =
        await paymentService.approvePayment(
            req.params.reference
        );

        res.json({
            paymentStatus:
            "APPROVED",
            payment
        });

    } catch (error) {

        res.status(400).json({
            message:
            error.message
        });

    }

};

/**
 * Webhook receptor de eventos de transacción enviados por Wompi.
 * Si el estado es `APPROVED`, aprueba el pago e ignora de forma idempotente
 * reintentos duplicados para evitar errores 500 ante la pasarela.
 */
const wompiWebhook = async (
    req,
    res
) => {

    try {

        // Extrae el estado y la referencia del evento enviado por Wompi
        const transaction =
        req.body.data.transaction;

        const status =
        transaction.status;

        const referenceCode =
        transaction.reference;

        console.log(
            "STATUS:",
            status
        );

        console.log(
            "REFERENCE:",
            referenceCode
        );

        // Solo procesa la orden cuando Wompi confirma la aprobación del pago
        if (
            status === "APPROVED"
        ) {

            try {

                await paymentService
                    .approvePayment(
                        referenceCode
                    );

                console.log(
                    "Pago aprobado"
                );

            } catch (error) {

                // Idempotencia: Wompi puede reenviar el mismo webhook varias veces
                if (
                    error.message ===
                    "El pago ya fue aprobado"
                ) {

                    console.log(
                        "Webhook duplicado ignorado"
                    );

                } else {

                    throw error;

                }

            }

        }

        return res.status(200).json({
            success: true,
            message: "Webhook procesado correctamente"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({ 
            success: false, 
            error: "Error interno del servidor",
            details: error.message 
        });

    }

};

module.exports = {
    createPayment,
    approvePayment,
    wompiWebhook
};