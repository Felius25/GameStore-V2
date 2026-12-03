/**
 * Rutas del panel de administración (montadas bajo `/api/admin`).
 * Todos los endpoints requieren autenticación válida y rol `ADMIN`.
 */

const express =
require("express");

const router =
express.Router();

const adminController =
require(
    "../controllers/admin.controller"
);

const { authenticate } =
require(
    "../middlewares/auth.middleware"
);

const {requireRole} =
require(
    "../middlewares/role.middleware"
);

// GET /api/admin/stats — [ADMIN] Obtiene estadísticas generales de ventas, usuarios e inventario
router.get(
    "/stats",
    authenticate,
    requireRole("ADMIN"),
    adminController.getStats
);

// GET /api/admin/top-games — [ADMIN] Obtiene los videojuegos más vendidos de la tienda
router.get(
    "/top-games",
    authenticate,
    requireRole("ADMIN"),
    adminController.getTopGames
);

// GET /api/admin/low-stock — [ADMIN] Lista los videojuegos con bajo stock disponible
router.get(
    "/low-stock",
    authenticate,
    requireRole("ADMIN"),
    adminController.getLowStockGames
);

// GET /api/admin/recent-purchases — [ADMIN] Obtiene las compras más recientes registradas
router.get(
    "/recent-purchases",
    authenticate,
    requireRole("ADMIN"),
    adminController.getRecentPurchases
);

// GET /api/admin/all-users — [ADMIN] Lista todos los usuarios registrados en la plataforma
router.get(
    "/all-users",
    authenticate,
    requireRole("ADMIN"),
    adminController.getAllUsers
)

// GET /api/admin/all-users/email — [ADMIN] Busca usuarios por dirección de correo electrónico
router.get("/all-users/email",
    authenticate,
    requireRole("ADMIN"),
    adminController.searchUser
);

// PUT /api/admin/all-users/:id/role — [ADMIN] Actualiza el rol asignado a un usuario por su ID
router.put(
    "/all-users/:id/role",
    authenticate,
    requireRole("ADMIN"),
    adminController.updateUserRole
);

module.exports =
router;