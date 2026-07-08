import api from "./axios";

export const getCart = async () => {

    const response =
    await api.get("/cart");

    return response.data;
};

export const addToCart = async (
    gamePlatformId,
    quantity = 1
) => {

    console.log({
        gamePlatformId,
        quantity
    });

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

export const deleteCartItem =
async (itemId) => {

    const response =
    await api.delete(
        `/cart/item/${itemId}`
    );

    return response.data;
};