/**
 * Middleware de autenticación basada en JSON Web Tokens (JWT).
 * Protege rutas privadas verificando que la petición incluya un token válido
 * y adjunta los datos decodificados del usuario en `req.user`.
 */

const jwt = require("jsonwebtoken");

/**
 * Valida el token JWT enviado en el encabezado `Authorization` (formato `Bearer <token>`).
 * Si es válido, inyecta el payload en `req.user` y continúa al siguiente middleware;
 * en caso contrario, responde con estado HTTP 401 (No autorizado).
 *
 * @param {import("express").Request} req - Objeto de petición HTTP.
 * @param {import("express").Response} res - Objeto de respuesta HTTP.
 * @param {import("express").NextFunction} next - Función para continuar el flujo de middlewares.
 */
const authenticate = (
    req,
    res,
    next
) => {

    try {

        // Verifica que exista el encabezado Authorization
        const authHeader =
        req.headers.authorization;

        if (!authHeader) {

            return res.status(401).json({
                message: "Debes iniciar sesión para acceder a esta funcionalidad"
            });
        }

        // Extrae el token eliminando el prefijo "Bearer"
        const token =
        authHeader.split(" ")[1];

        // Verifica firma y vigencia del token contra el secreto del servidor
        const decoded =
        jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Adjunta la información del usuario autenticado a la petición
        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Debes iniciar sesión para acceder a esta funcionalidad"
        });

    }
};

module.exports = {
    authenticate
};