/**
 * Rutas de compras y facturación (montadas bajo `/api/purchases`).
 * Todos los endpoints requieren que el usuario esté autenticado.
 */

const express = require("express");

const router = express.Router();

const purchaseController =
require("../controllers/purchase.controller");

const {
    authenticate
} = require(
    "../middlewares/auth.middleware"
);

// POST /api/purchases — [Autenticado] Registra una nueva compra a partir del carrito del usuario
router.post(
    "/",
    authenticate,
    purchaseController.createPurchase
);
// GET /api/purchases/history — [Autenticado] Obtiene el historial de compras del usuario autenticado
router.get(
    "/history",
    authenticate,
    purchaseController.getPurchaseHistory
);
// GET /api/purchases/:id — [Autenticado] Obtiene el detalle de una compra específica por su ID
router.get(
    "/:id",
    authenticate,
    purchaseController.getPurchaseDetail
);
// GET /api/purchases/:id/invoice — [Autenticado] Genera o descarga la factura de una compra específica
router.get(
    "/:id/invoice",
    authenticate,
    purchaseController.invoice
)

module.exports = router;