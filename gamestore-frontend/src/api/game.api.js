/**
 * Cliente API para el catálogo de videojuegos y sus metadatos.
 * Incluye operaciones CRUD administrativas, filtros, recomendaciones,
 * gestión de stock, catálogos auxiliares (géneros, plataformas, editores)
 * e integración con búsqueda en fuentes externas (Steam/API externa).
 */
import api from "./axios";

/**
 * Obtiene el listado de videojuegos con soporte opcional de filtros y paginación.
 * @param {Object} [params={}] - Parámetros de consulta (género, plataforma, precio, página, etc.).
 * @returns {Promise<Object|Array>} Resultado del catálogo de juegos.
 */
export const getGames = async (params = {}) => {

    const response =
    await api.get("/games", {
        params
    });

    return response.data;
};

/**
 * Obtiene el detalle completo de un videojuego por su identificador.
 * @param {number|string} id - ID del videojuego.
 * @returns {Promise<Object>} Datos detallados del juego.
 */
export const getGameById =
async (id) => {

    const response =
    await api.get(`/games/${id}`);

    return response.data;
};

/**
 * Crea un nuevo videojuego en el catálogo (acción administrativa).
 * @param {Object|FormData} gameData - Datos del videojuego a registrar.
 * @returns {Promise<Object>} Videojuego creado por el backend.
 */
export const createGame =
async (gameData) => {

    const response =
    await api.post(
        "/games",
        gameData
    );

    return response.data;
};

/**
 * Actualiza los datos de un videojuego existente (acción administrativa).
 * @param {number|string} id - ID del videojuego a actualizar.
 * @param {Object|FormData} gameData - Campos modificados del juego.
 * @returns {Promise<Object>} Respuesta con el juego actualizado.
 */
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

/**
 * Elimina un videojuego del catálogo (acción administrativa).
 * @param {number|string} id - ID del videojuego a eliminar.
 * @returns {Promise<Object>} Confirmación de eliminación.
 */
export const deleteGame =
async (id) => {

    const response =
    await api.delete(
        `/games/${id}`
    );

    return response.data;
};

/**
 * Incrementa el stock disponible de un videojuego (globalmente o para una plataforma específica).
 * @param {number|string} id - ID del videojuego.
 * @param {number} amount - Cantidad de unidades a añadir.
 * @param {number|string|null} [platformId=null] - ID opcional de la plataforma destino.
 * @returns {Promise<Object>} Estado actualizado del stock.
 */
export const addGameStock = async (id, amount, platformId = null) => {
    const response = await api.patch(`/games/${id}/stock`, {
        amount,
        platformId
    });
    return response.data;
};

/**
 * Realiza una búsqueda de videojuegos por texto combinada con filtros adicionales.
 * @param {string} search - Término de búsqueda libre.
 * @param {Object} gameData - Filtros adicionales que se envían como query params.
 * @returns {Promise<Object|Array>} Resultados coincidentes.
 */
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

/**
 * Obtiene todos los géneros disponibles para filtrado y formularios.
 * @returns {Promise<Array>} Lista de géneros.
 */
export const getGenres = async () => {

    const response = await api.get(
        "/games/genres"
    );

    return response.data;
};

/**
 * Registra un nuevo género de videojuegos en el sistema.
 * @param {string} name - Nombre del nuevo género.
 * @returns {Promise<Object>} Género creado.
 */
export const createGenre = async (name) => {
    const response = await api.post("/games/genres", { name });
    return response.data;
};

/**
 * Obtiene el listado de plataformas soportadas (PC, PS5, Xbox, etc.).
 * @returns {Promise<Array>} Lista de plataformas.
 */
export const getPlatforms = async () => {

    const response = await api.get(
        "/games/platforms"
    );

    return response.data;
};

/**
 * Obtiene el listado de distribuidores/editores (publishers) registrados.
 * @returns {Promise<Array>} Lista de editores.
 */
export const getPublishers = async () => {

    const response = await api.get(
        "/games/publishers"
    );

    return response.data;
};

/**
 * Registra un nuevo distribuidor/editor (publisher) en el sistema.
 * @param {string} name - Nombre del editor.
 * @returns {Promise<Object>} Editor creado.
 */
export const createPublisher = async (name) => {
    const response = await api.post("/games/publishers", { name });
    return response.data;
};

/**
 * Obtiene los años de lanzamiento existentes en el catálogo para poblar filtros.
 * @returns {Promise<Array>} Lista de años de lanzamiento.
 */
export const getReleaseYears = async () => {

    const response = await api.get(
        "/games/release-years"
    );

    return response.data;
};

/**
 * Obtiene los perfiles de requisitos técnicos disponibles para asociar a los juegos.
 * @returns {Promise<Array>} Lista de requisitos del sistema.
 */
export const getRequirements = async () => {

    const response = await api.get(
        "/games/requirements"
    );

    return response.data;
};

/**
 * Obtiene los videojuegos más populares para mostrar en secciones destacadas.
 * @returns {Promise<Array>} Lista de juegos populares.
 */
export const getPopularGames = async () => {

    const response = await api.get(
        "/games/popular"
    );

    return response.data;
};

/**
 * Obtiene los lanzamientos o incorporaciones más recientes del catálogo.
 * @returns {Promise<Array>} Lista de juegos recientes.
 */
export const getRecentGames = async () => {

    const response = await api.get(
        "/games/recent"
    );

    return response.data;
}

/**
 * Obtiene videojuegos recomendados relacionados con un juego específico.
 * @param {number|string} id - ID del juego base.
 * @returns {Promise<Array>} Lista de juegos recomendados.
 */
export const getRecommendedGames = async (id) => {

    const response = await api.get(
        `/games/${id}/recommendations`
    );

    return response.data;
}

/**
 * Busca videojuegos en el catálogo externo (por ejemplo Steam) para autocompletar formularios de creación.
 * @param {string} q - Texto de búsqueda del título.
 * @returns {Promise<Array>} Coincidencias devueltas por el servicio externo.
 */
export const searchExternalGames = async (q) => {
    const response = await api.get("/games/external/search", {
        params: { q }
    });
    return response.data;
};

/**
 * Obtiene los detalles de un videojuego desde la API externa a partir de su identificador `appId`.
 * @param {number|string} appId - Identificador del juego en la fuente externa.
 * @returns {Promise<Object>} Metadatos del juego importados desde el servicio externo.
 */
export const getExternalGameDetails = async (appId) => {
    const response = await api.get(`/games/external/${appId}`);
    return response.data;
};