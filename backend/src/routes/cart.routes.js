const express = require("express");

const router = express.Router();

const cartController =
require("../controllers/cart.controller");

const {
    authenticate
} = require(
    "../middlewares/auth.middleware"
);

router.post(
    "/add",
    authenticate,
    cartController.addToCart
);
router.get(
    "/",
    authenticate,
    cartController.getCart
);
router.put(
    "/item/:id",
    authenticate,
    cartController.updateCartItem
);
router.delete(
    "/item/:id",
    authenticate,
    cartController.removeCartItem
);

module.exports = router;