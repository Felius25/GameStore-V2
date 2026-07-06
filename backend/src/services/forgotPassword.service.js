const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../config/database');// Ajusta a tu conexión real de MySQL

class ForgotPasswordService {
  async generateResetLink(email) {

  const [rows] = await db.query(
    'SELECT * FROM users WHERE email = ?',
    [email]
  );

  if (rows.length === 0) {
    throw new Error('EMAIL_NOT_FOUND');
  }

  const user = rows[0];

  const secret = process.env.JWT_SECRET + user.password_hash;

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email
    },
    secret,
    {
      expiresIn: '15m'
    }
  );

  const link =
    `${process.env.FRONTEND_URL}/reset-password/${user.id}/${token}`;

  try {

    const response = await fetch(
      'https://api.brevo.com/v3/smtp/email',
      {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'api-key': process.env.BREVO_API_KEY,
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          sender: {
            name: 'GameStore Support',
            email: process.env.BREVO_SENDER
          },
          to: [
            {
              email: user.email
            }
          ],
          subject: 'Recuperación de Contraseña - GameStore',
          htmlContent: `
            <h3>Restablece tu contraseña</h3>

            <p>
              Haz clic en el siguiente enlace para cambiar tu contraseña:
            </p>

            <a href="${link}">
              Restablecer contraseña
            </a>

            <p>
              Este enlace expirará en 15 minutos.
            </p>
          `
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Brevo Error:', data);
      throw new Error('EMAIL_SEND_FAILED');
      return {
        message: 'No se pudo procesar la solicitud'
      }
    }

    return {
      message: 'Enlace enviado al correo con éxito.'
    };

  } catch (error) {
    console.error('Error enviando correo:', error);
    throw error;
  }
}


  async updatePassword(id, token, newPassword) {

    const userId = parseInt(id, 10)
    // 1. Buscar usuario por ID
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
    if (rows.length === 0) {
      throw new Error('USER_NOT_FOUND');
    }
    const user = rows[0];

    // 2. Verificar token con la firma dinámica
    const secret = process.env.JWT_SECRET + user.password_hash;
    jwt.verify(token, secret);

    // 3. Hashear nueva contraseña e impactar en MySQL
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    if (newPassword.length < 8){
      throw new Error("PASSWORD_TOO_SHORT");
    }

    await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashedPassword, id]);
    return { message: "Contraseña actualizada correctamente." };
  }
}

module.exports = new ForgotPasswordService();