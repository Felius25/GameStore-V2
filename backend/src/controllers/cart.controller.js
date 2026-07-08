const cartService =
require("../services/cart.service");

const addToCart = async (
    req,
    res
) => {

    try {

        const {
            gamePlatformId,
            quantity
        } = req.body;

        await cartService.addToCart(
            req.user.id,
            gamePlatformId,
            quantity
        );

        res.status(201).json({
            message:
            "Producto agregado al carrito"
        });

    } catch (error) {

        res.status(400).json({
            message:
            error.message
        });

    }
};

const getCart = async (
    req,
    res
) => {

    try {

        const cart =
        await cartService.getCart(
            req.user.id
        );

        res.status(200).json(cart);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};

const updateCartItem =
async (req, res) => {

    try {

        await cartService.updateCartItem(
            req.params.id,
            req.body.quantity
        );

        res.status(200).json({
            message:
            "Cantidad actualizada"
        });

    } catch (error) {

        res.status(400).json({
            message:
            error.message
        });

    }
};

const removeCartItem =
async (req, res) => {

    try {

        await cartService.removeCartItem(
            req.params.id
        );

        res.status(200).json({
            message:
            "Item eliminado"
        });

    } catch (error) {

        res.status(400).json({
            message:
            error.message
        });

    }
};

module.exports = {
    addToCart,
    getCart,
    updateCartItem,
    removeCartItem
};