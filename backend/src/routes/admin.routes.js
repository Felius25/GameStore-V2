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

router.get(
    "/stats",
    authenticate,
    requireRole("ADMIN"),
    adminController.getStats
);

router.get(
    "/top-games",
    authenticate,
    requireRole("ADMIN"),
    adminController.getTopGames
);

router.get(
    "/low-stock",
    authenticate,
    requireRole("ADMIN"),
    adminController.getLowStockGames
);

router.get(
    "/recent-purchases",
    authenticate,
    requireRole("ADMIN"),
    adminController.getRecentPurchases
);

router.get(
    "/all-users",
    authenticate,
    requireRole("ADMIN"),
    adminController.getAllUsers
)

router.get("/all-users/email",
    authenticate,
    requireRole("ADMIN"),
    adminController.searchUser
);

router.put(
    "/all-users/:id/role",
    authenticate,
    requireRole("ADMIN"),
    adminController.updateUserRole
);

module.exports =
router;