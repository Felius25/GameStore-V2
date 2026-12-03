/**
 * Rutas de autenticación y perfil de usuario (montadas bajo `/api/auth`).
 * Gestiona registro, inicio de sesión tradicional, autenticación con Google y consulta de perfil.
 */

const express = require("express");

const router = express.Router();

const authController =
require("../controllers/auth.controller");

const {
    authenticate
} = require(
    "../middlewares/auth.middleware"
);

// POST /api/auth/register — [Público] Registra una nueva cuenta de usuario
router.post(
    "/register",
    authController.register
);
// POST /api/auth/login — [Público] Autentica al usuario con correo/contraseña y devuelve JWT
router.post(
    "/login",
    authController.login
);
// POST /api/auth/google — [Público] Inicia sesión o registra al usuario mediante Google OAuth
router.post(
    "/google",
    authController.googleAuth
);
// GET /api/auth/profile — [Autenticado] Obtiene los datos del perfil del usuario en sesión
router.get(
    "/profile",
    authenticate,
    authController.getProfile
);

module.exports = router;