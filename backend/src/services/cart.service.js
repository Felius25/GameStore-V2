const cartRepository =
require("../repositories/cart.repository");

const gameRepository =
require("../repositories/game.repository");

const addToCart = async (
    userId,
    gamePlatformId,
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

    const gamePlatform =
    await gameRepository.findPlatformById(
        gamePlatformId
    );

    if (!gamePlatform) {
        throw new Error(
            "Juego no encontrado"
        );
    }

    if (gamePlatform.stock < quantity) {
        throw new Error(
            "Stock insuficiente"
        );
    }

    const existingItem =
    await cartRepository.findCartItem(
        cart.id,
        gamePlatformId
    );

    if (existingItem) {

        const newQuantity =
        existingItem.quantity +
        quantity;

        if (
            newQuantity >
            gamePlatform.stock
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
        gamePlatformId,
        quantity,
        gamePlatform.price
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

    const gamePlatform =
    await gameRepository.findPlatformById(
        item.game_platform_id
    );

    if (!gamePlatform) {

        throw new Error(
            "Plataforma del juego no encontrada"
        );
    }

    if (quantity > gamePlatform.stock) {

        throw new Error(
            `Stock insuficiente. Stock disponible: ${gamePlatform.stock}`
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

