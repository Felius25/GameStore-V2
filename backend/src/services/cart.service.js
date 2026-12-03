/**
 * Servicio del carrito de compras.
 * Administra la creación automática del carrito por usuario, validación de inventario
 * disponible, cálculo de totales y mantenimiento de sus ítems.
 */
const cartRepository =
require("../repositories/cart.repository");

const gameRepository =
require("../repositories/game.repository");

/**
 * Agrega un juego/plataforma al carrito del usuario.
 * Si el usuario aún no tiene carrito lo crea; si el producto ya está en el carrito
 * acumula la cantidad validando siempre contra el stock disponible.
 * @param {number} userId - ID del usuario propietario del carrito.
 * @param {number} gamePlatformId - ID de la relación juego-plataforma.
 * @param {number} quantity - Cantidad de unidades a añadir.
 */
const addToCart = async (
    userId,
    gamePlatformId,
    quantity
) => {

    // Obtiene el carrito existente o crea uno nuevo si es la primera vez del usuario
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

    // Verifica que la variante juego-plataforma exista y cuente con stock suficiente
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

    // Si el ítem ya existe en el carrito, suma cantidades validando el total acumulado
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

/**
 * Recupera los ítems del carrito del usuario y calcula el importe total.
 * Si el usuario aún no posee carrito devuelve una estructura vacía.
 * @param {number} userId - ID del usuario.
 * @returns {Promise<{items: Array, total: number}>}
 */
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

/**
 * Actualiza la cantidad de un ítem del carrito verificando que exista
 * y que la nueva cantidad no supere el stock real de la plataforma.
 * @param {number|string} itemId - ID del ítem en el carrito.
 * @param {number} quantity - Nueva cantidad deseada.
 */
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

/**
 * Elimina un ítem específico del carrito tras verificar su existencia.
 * @param {number|string} itemId - ID del ítem a eliminar.
 */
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

