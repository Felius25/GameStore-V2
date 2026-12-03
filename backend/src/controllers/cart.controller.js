/**
 * Controlador del carrito de compras.
 * Gestiona las operaciones HTTP sobre el carrito del usuario autenticado:
 * agregar productos, consultar contenido, actualizar cantidades y eliminar ítems.
 */
const cartService =
require("../services/cart.service");

/**
 * Agrega una variante de juego/plataforma (`gamePlatformId`) con la cantidad indicada
 * al carrito del usuario autenticado.
 */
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

/**
 * Obtiene los ítems y el total acumulado del carrito del usuario autenticado.
 */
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

/**
 * Actualiza la cantidad de un ítem específico del carrito (`req.params.id`).
 */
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

/**
 * Elimina un ítem específico del carrito según su ID (`req.params.id`).
 */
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