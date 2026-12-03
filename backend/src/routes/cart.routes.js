/**
 * Rutas del carrito de compras (montadas bajo `/api/cart`).
 * Todos los endpoints requieren que el usuario esté autenticado.
 */

const express = require("express");

const router = express.Router();

const cartController =
require("../controllers/cart.controller");

const {
    authenticate
} = require(
    "../middlewares/auth.middleware"
);

// POST /api/cart/add — [Autenticado] Agrega un videojuego al carrito del usuario
router.post(
    "/add",
    authenticate,
    cartController.addToCart
);
// GET /api/cart — [Autenticado] Obtiene los productos y totales del carrito actual
router.get(
    "/",
    authenticate,
    cartController.getCart
);
// PUT /api/cart/item/:id — [Autenticado] Actualiza la cantidad de un ítem específico del carrito
router.put(
    "/item/:id",
    authenticate,
    cartController.updateCartItem
);
// DELETE /api/cart/item/:id — [Autenticado] Elimina un ítem específico del carrito
router.delete(
    "/item/:id",
    authenticate,
    cartController.removeCartItem
);

module.exports = router;