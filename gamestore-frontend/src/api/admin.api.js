/**
 * Cliente API para operaciones del panel de administración.
 * Agrupa las peticiones HTTP hacia los endpoints `/admin/*` del backend
 * para consultar métricas, inventario, compras recientes y gestionar usuarios.
 */
import api from "./axios";

/**
 * Obtiene las estadísticas generales de la tienda (ventas, usuarios, juegos, ingresos).
 * @returns {Promise<Object>} Datos agregados para el dashboard administrativo.
 */
export const getStats =
async () => {

    const response =
    await api.get(
        "/admin/stats"
    );

    return response.data;
};

/**
 * Obtiene el listado de los videojuegos más vendidos.
 * @returns {Promise<Array>} Lista ordenada de juegos destacados por ventas.
 */
export const getTopGames =
async () => {

    const response =
    await api.get(
        "/admin/top-games"
    );

    return response.data;
};

/**
 * Consulta los videojuegos cuyo stock por plataforma está por debajo o igual al umbral indicado.
 * @param {number} [threshold=5] - Cantidad límite de unidades para considerar stock bajo.
 * @returns {Promise<Array>} Lista de registros con stock crítico.
 */
export const getLowStockGames = async (threshold = 5) => {
    const response = await api.get(
        `/admin/low-stock?threshold=${threshold}`
    );
    return response.data;
};

/**
 * Obtiene las compras realizadas recientemente en la plataforma.
 * @returns {Promise<Array>} Historial reciente de compras para monitoreo administrativo.
 */
export const getRecentPurchases =
async () => {

    const response =
    await api.get(
        "/admin/recent-purchases"
    );

    return response.data;
};

/**
 * Obtiene el listado completo de usuarios registrados.
 * @returns {Promise<Array>} Lista de usuarios del sistema.
 */
export const getAllUsers =
async () => {

    const response = 
    await api.get(
        "/admin/all-users"
    );

    return response.data;
}

/**
 * Busca usuarios cuyo correo electrónico coincida con el término proporcionado.
 * @param {string} email - Texto o correo a buscar.
 * @returns {Promise<Array>} Usuarios coincidentes con el filtro.
 */
export const searchUser = 
async (email) => {

    const response = 
    await api.get(
        `/admin/all-users/email?q=${email}`
    );

    return response.data;
};

/**
 * Actualiza el rol asignado a un usuario específico (por ejemplo, de usuario a administrador).
 * @param {number|string} userId - Identificador del usuario a modificar.
 * @param {string} role - Nuevo rol a asignar.
 * @returns {Promise<Object>} Respuesta del servidor con el resultado de la actualización.
 */
export const updateUserRole = async (userId, role) => {
    const response = await api.put(
        `/admin/all-users/${userId}/role`,
        { role }
    );

    return response.data;
};