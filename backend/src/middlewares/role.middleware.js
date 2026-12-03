/**
 * Middleware de autorización por roles.
 * Restringe el acceso a rutas específicas verificando que el usuario autenticado
 * posea el rol requerido (debe ejecutarse después de `authenticate`).
 */

/**
 * Genera un middleware que permite continuar solo si `req.user.role` coincide
 * con el rol indicado; de lo contrario, responde con HTTP 403 (Acceso denegado).
 *
 * @param {string} role - Rol requerido para acceder a la ruta (por ejemplo, "ADMIN").
 * @returns {import("express").RequestHandler} Middleware de verificación de rol.
 */
const requireRole = (role) => {

    return (req, res, next) => {

        if (req.user.role !== role) {

            return res.status(403).json({
                message: "Acceso denegado"
            });
        }

        next();
    };
};



module.exports = {
    requireRole
};