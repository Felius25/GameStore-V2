const express = require("express");

const router = express.Router();

const purchaseController =
require("../controllers/purchase.controller");

const {
    authenticate
} = require(
    "../middlewares/auth.middleware"
);

router.post(
    "/",
    authenticate,
    purchaseController.createPurchase
);
router.get(
    "/history",
    authenticate,
    purchaseController.getPurchaseHistory
);
router.get(
    "/:id",
    authenticate,
    purchaseController.getPurchaseDetail
);
router.get(
    "/:id/invoice",
    authenticate,
    purchaseController.invoice
)

module.exports = router;