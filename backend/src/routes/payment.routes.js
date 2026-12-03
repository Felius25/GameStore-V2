/**
 * Rutas de procesamiento de pagos (montadas bajo `/api/payments`).
 * Gestiona la creación y aprobación de pagos del usuario, además del webhook de Wompi.
 */

const express =
require("express");

const router =
express.Router();

const paymentController =
require("../controllers/payment.controller");

const {authenticate} =
require("../middlewares/auth.middleware");

// POST /api/payments/create — [Autenticado] Crea una orden/transacción de pago para el carrito actual
router.post(
    "/create",
    authenticate,
    paymentController.createPayment
);
// POST /api/payments/approve/:reference — [Autenticado] Confirma/aprueba un pago mediante su referencia
router.post(
    "/approve/:reference",
    authenticate,
    paymentController.approvePayment
);
// POST /api/payments/webhook/wompi — [Público] Recibe notificaciones de eventos de pago enviadas por Wompi
router.post(
    "/webhook/wompi",
    paymentController.wompiWebhook
);

module.exports =
router;