const cartRepository =
require("../repositories/cart.repository");

const gameRepository =
require("../repositories/game.repository");

const addToCart = async (
    userId,
    gameId,
    quantity
) => {

    let cart =
    await cartRepository.findCartByUserId(
        userId
    );

    if (!cart) {

        const cartId =
        await cartRepository.createCart(
            userId
        );

        cart = {
            id: cartId
        };
    }

    const game =
    await gameRepository.findById(
        gameId
    );

    if (!game) {

        throw new Error(
            "Juego no encontrado"
        );
    }

    if (game.stock < quantity) {

        throw new Error(
            "Stock insuficiente"
        );
    }

    const existingItem =
    await cartRepository.findCartItem(
        cart.id,
        gameId
    );

    if (existingItem) {

        const newQuantity =
        existingItem.quantity +
        quantity;

        if (
            newQuantity >
            game.stock
        ) {

            throw new Error(
                "Stock insuficiente"
            );
        }

        await cartRepository.updateCartItemQuantity(
            existingItem.id,
            newQuantity
        );

        return;
    }

    await cartRepository.createCartItem(
        cart.id,
        gameId,
        quantity,
        game.price
    );
};

const getCart = async (
    userId
) => {

    const cart =
    await cartRepository.findCartByUserId(
        userId
    );

    if (!cart) {

        return {
            items: [],
            total: 0
        };
    }

    const items =
    await cartRepository.getCartItems(
        cart.id
    );

    const total =
    items.reduce(
        (sum, item) =>
            sum + Number(item.subtotal),
        0
    );

    return {
        items,
        total
    };
};

const updateCartItem = async (
    itemId,
    quantity
) => {

    const item =
    await cartRepository.findCartItemById(
        itemId
    );

    if (!item) {

        throw new Error(
            "Item no encontrado"
        );
    }

    const game =
    await gameRepository.findById(
        item.game_id
    );

    if (!game) {

        throw new Error(
            "Juego no encontrado"
        );
    }

    if (quantity > game.stock) {

        throw new Error(
            "Stock insuficiente"
        );
    }

    await cartRepository.updateCartItemQuantity(
        itemId,
        quantity
    );
};

const removeCartItem = async (
    itemId
) => {

    const item =
    await cartRepository.findCartItemById(
        itemId
    );

    if (!item) {

        throw new Error(
            "Item no encontrado"
        );
    }

    await cartRepository.deleteCartItem(
        itemId
    );
};

module.exports = {
    addToCart,
    getCart,
    updateCartItem,
    removeCartItem
};

