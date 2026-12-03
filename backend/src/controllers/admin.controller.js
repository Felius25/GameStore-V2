/**
 * Controlador de administración (AdminController).
 * Gestiona las peticiones HTTP del panel administrativo: estadísticas,
 * reportes de ventas/stock, listado/búsqueda de usuarios y cambio de roles.
 */
const adminService =
require(
    "../services/admin.service"
);

class AdminController {

    /**
     * Obtiene las estadísticas generales del dashboard administrativo.
     * @param {import("express").Request} req
     * @param {import("express").Response} res
     */
    async getStats(
        req,
        res
    ) {

        try {

            const stats =
            await adminService
            .getStats();

            res.json(stats);

        } catch (error) {

            console.error(error);

            res.status(500)
            .json({

                message:
                "Error obteniendo estadísticas"

            });
        }
    }

    /**
     * Devuelve el ranking de los videojuegos más vendidos.
     * @param {import("express").Request} req
     * @param {import("express").Response} res
     */
    async getTopGames(req, res) {

        try {

            const games =
            await adminService
            .getTopGames();

            res.json(games);

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message:
                "Error obteniendo top juegos"
            });
        }
    }

    /**
     * Obtiene los juegos cuyo inventario está por debajo del umbral indicado
     * mediante query param `threshold` (por defecto 5 unidades).
     * @param {import("express").Request} req
     * @param {import("express").Response} res
     */
    async getLowStockGames(req, res) {
        try {
            const threshold = req.query.threshold || 5;
            const games = await adminService.getLowStockGames(threshold);
            res.json(games);
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: "Error obteniendo juegos con bajo stock"
            });
        }
    }

    /**
     * Lista las compras más recientes realizadas en la plataforma.
     * @param {import("express").Request} req
     * @param {import("express").Response} res
     */
    async getRecentPurchases(
        req,
        res
    ) {

        try {

            const purchases =
            await adminService
            .getRecentPurchases();

            res.json(
                purchases
            );

        } catch (error) {

            console.error(error);

            res.status(500)
            .json({
                message:
                "Error obteniendo compras"
            });
        }
    }

    /**
     * Obtiene el listado completo de usuarios registrados.
     * @param {import("express").Request} req
     * @param {import("express").Response} res
     */
    async getAllUsers(
        req, res
    ) {
        try {

            const users = await adminService.getAllUsers();

            res.json(users);

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message:
                "Error obteniendo usuarios"
            });
        }
    }

    /**
     * Busca usuarios a partir del término `q` recibido por query string.
     * @param {import("express").Request} req
     * @param {import("express").Response} res
     */
    async searchUser(req, res) {
        try {
            const { q } = req.query;

            const users = await adminService.searchUser(
                q
            );

            res.json(
                users
            );

        } catch (error) {

            res.status(500).json({

                message:
                "Error buscando usuarios"

            });
        }
    }

    /**
     * Actualiza el rol de un usuario específico.
     * Pasa `req.user.id` para evitar que el administrador en sesión se degrade a sí mismo.
     * @param {import("express").Request} req
     * @param {import("express").Response} res
     */
    async updateUserRole(req, res) {
        try {
            const { id } = req.params;
            const { role } = req.body;

            if (!role) {
                return res.status(400).json({
                    message: "El rol es requerido"
                });
            }

            const result = await adminService.updateUserRole(id, role, req.user.id);
            res.json(result);
        } catch (error) {
            console.error(error);
            res.status(400).json({
                message: error.message || "Error al actualizar rol de usuario"
            });
        }
    }
};

module.exports =
new AdminController();