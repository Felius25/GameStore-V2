import api from "./axios";

export const getGames = async (params = {}) => {

    const response =
    await api.get("/games", {
        params
    });

    return response.data;
};

export const getGameById =
async (id) => {

    const response =
    await api.get(`/games/${id}`);

    return response.data;
};

export const createGame =
async (gameData) => {

    const response =
    await api.post(
        "/games",
        gameData
    );

    return response.data;
};

export const updateGame =
async (
    id,
    gameData
) => {

    const response =
    await api.put(
        `/games/${id}`,
        gameData
    );

    return response.data;
};

export const deleteGame =
async (id) => {

    const response =
    await api.delete(
        `/games/${id}`
    );

    return response.data;
};

export const addGameStock = async (id, amount, platformId = null) => {
    const response = await api.patch(`/games/${id}/stock`, {
        amount,
        platformId
    });
    return response.data;
};

export const searchGames =
async (search, gameData) => {

    const response =
    await api.get(
        '/games/search',{
            params: {
                q: search,
                ...gameData
            }
        });

    return response.data;
};

export const getGenres = async () => {

    const response = await api.get(
        "/games/genres"
    );

    return response.data;
};

export const createGenre = async (name) => {
    const response = await api.post("/games/genres", { name });
    return response.data;
};

export const getPlatforms = async () => {

    const response = await api.get(
        "/games/platforms"
    );

    return response.data;
};

export const getPublishers = async () => {

    const response = await api.get(
        "/games/publishers"
    );

    return response.data;
};

export const createPublisher = async (name) => {
    const response = await api.post("/games/publishers", { name });
    return response.data;
};

export const getReleaseYears = async () => {

    const response = await api.get(
        "/games/release-years"
    );

    return response.data;
};

export const getRequirements = async () => {

    const response = await api.get(
        "/games/requirements"
    );

    return response.data;
};

export const getPopularGames = async () => {

    const response = await api.get(
        "/games/popular"
    );

    return response.data;
};

export const getRecentGames = async () => {

    const response = await api.get(
        "/games/recent"
    );

    return response.data;
}

export const getRecommendedGames = async (id) => {

    const response = await api.get(
        `/games/${id}/recommendations`
    );

    return response.data;
}

export const searchExternalGames = async (q) => {
    const response = await api.get("/games/external/search", {
        params: { q }
    });
    return response.data;
};

export const getExternalGameDetails = async (appId) => {
    const response = await api.get(`/games/external/${appId}`);
    return response.data;
};