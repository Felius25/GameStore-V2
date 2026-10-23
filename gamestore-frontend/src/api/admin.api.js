import api from "./axios";

export const getStats =
async () => {

    const response =
    await api.get(
        "/admin/stats"
    );

    return response.data;
};

export const getTopGames =
async () => {

    const response =
    await api.get(
        "/admin/top-games"
    );

    return response.data;
};

export const getLowStockGames = async (threshold = 5) => {
    const response = await api.get(
        `/admin/low-stock?threshold=${threshold}`
    );
    return response.data;
};

export const getRecentPurchases =
async () => {

    const response =
    await api.get(
        "/admin/recent-purchases"
    );

    return response.data;
};

export const getAllUsers =
async () => {

    const response = 
    await api.get(
        "/admin/all-users"
    );

    return response.data;
}

export const searchUser = 
async (email) => {

    const response = 
    await api.get(
        `/admin/all-users/email?q=${email}`
    );

    return response.data;
};

export const updateUserRole = async (userId, role) => {
    const response = await api.put(
        `/admin/all-users/${userId}/role`,
        { role }
    );

    return response.data;
};