const adminService =
require(
    "../services/admin.service"
);

class AdminController {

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