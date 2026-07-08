const paymentService =
require("../services/payment.service");

const purchaseService = require("../services/purchase.service")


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

const wompiWebhook = async (
    req,
    res
) => {

    try {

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