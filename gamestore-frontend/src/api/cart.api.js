/**
 * Cliente API para la gestión del carrito de compras en el backend.
 * Utilizado por CartContext cuando el usuario se encuentra autenticado.
 */
import api from "./axios";

/**
 * Obtiene el carrito actual del usuario autenticado con sus ítems y total.
 * @returns {Promise<Object>} Estado del carrito en el servidor.
 */
export const getCart = async () => {

    const response =
    await api.get("/cart");

    return response.data;
};

/**
 * Agrega un videojuego (por su relación juego-plataforma) al carrito del usuario.
 * @param {number|string} gamePlatformId - Identificador de la combinación juego-plataforma.
 * @param {number} [quantity=1] - Cantidad de unidades a agregar.
 * @returns {Promise<Object>} Respuesta del servidor tras agregar el ítem.
 */
export const addToCart = async (
    gamePlatformId,
    quantity = 1
) => {

    const response =
    await api.post(
        "/cart/add",
        {
            gamePlatformId,
            quantity
        }
    );

    return response.data;
};

/**
 * Actualiza la cantidad de un ítem existente en el carrito.
 * @param {number|string} itemId - Identificador del ítem del carrito.
 * @param {number} quantity - Nueva cantidad deseada.
 * @returns {Promise<Object>} Respuesta del servidor con el ítem actualizado.
 */
export const updateCartItem =
async (
    itemId,
    quantity
) => {

    const response =
    await api.put(
        `/cart/item/${itemId}`,
        {
            quantity
        }
    );

    return response.data;
};

/**
 * Elimina un ítem específico del carrito del usuario.
 * @param {number|string} itemId - Identificador del ítem a remover.
 * @returns {Promise<Object>} Confirmación de eliminación del servidor.
 */
export const deleteCartItem =
async (itemId) => {

    const response =
    await api.delete(
        `/cart/item/${itemId}`
    );

    return response.data;
};