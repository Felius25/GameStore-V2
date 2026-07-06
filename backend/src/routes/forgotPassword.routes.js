const express = require('express');
const router = express.Router();
const forgotPasswordController = require('../controllers/forgotPassword.controller');

// Recuerda usar funciones flecha o bind si usas clases en tus controladores
router.post('/forgot-password', (req, res) => forgotPasswordController.requestPasswordReset(req, res));

// Ruta 2: Para cambiar la contraseña (POST http://localhost:3000/api/reset-password/8)
router.post('/reset-password/:id', (req, res) => forgotPasswordController.resetPassword(req, res));

module.exports = router;