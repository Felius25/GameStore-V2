/**
 * Rutas para recuperación y restablecimiento de contraseña (montadas bajo `/api`).
 * Expone endpoints públicos para solicitar el enlace de recuperación y actualizar la contraseña.
 */

const express = require('express');
const router = express.Router();
const forgotPasswordController = require('../controllers/forgotPassword.controller');

// POST /api/forgot-password — [Público] Solicita el restablecimiento de contraseña y envía instrucciones al correo.
// Se usa función flecha para conservar el contexto `this` de la clase del controlador.
router.post('/forgot-password', (req, res) => forgotPasswordController.requestPasswordReset(req, res));

// POST /api/reset-password/:id — [Público] Cambia la contraseña del usuario indicado por `:id`
router.post('/reset-password/:id', (req, res) => forgotPasswordController.resetPassword(req, res));

module.exports = router;