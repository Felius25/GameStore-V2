const forgotPasswordService = require('../services/forgotPassword.service');

class ForgotPasswordController {
  async requestPasswordReset(req, res) {
    const { email } = req.body;
    try {
      const result = await forgotPasswordService.generateResetLink(email);
      return res.status(200).json(result);
    } catch (error) {
      if (error.message === 'EMAIL_NOT_FOUND') {
        return res.status(404).json({ message: "El correo no está registrado." });
      }
      console.error(error);
      return res.status(500).json({ message: "Error interno del servidor." });
    }
  }

  async resetPassword(req, res) {
    const { id } = req.params;
    const { token, password } = req.body;
    try {
      const result = await forgotPasswordService.updatePassword(id, token, password);
      return res.status(200).json(result);
    } catch (error) {
      console.error(error)
      if (error.message === 'USER_NOT_FOUND') {
        return res.status(404).json({ message: "Usuario no encontrado." });
      }
      // Captura tokens expirados o firmas JWT inválidas
      return res.status(400).json({ message: "El enlace es inválido o ha expirado." });
    }
  }
}

module.exports = new ForgotPasswordController();