const express =
require("express");

const router =
express.Router();

const paymentController =
require("../controllers/payment.controller");

const {authenticate} =
require("../middlewares/auth.middleware");

router.post(
    "/create",
    authenticate,
    paymentController.createPayment
);
router.post(
    "/approve/:reference",
    authenticate,
    paymentController.approvePayment
);
router.post(
    "/webhook/wompi",
    paymentController.wompiWebhook
);

console.log("Payment routes cargadas");

module.exports =
router;