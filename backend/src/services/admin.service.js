/**
 * Servicio de administración (AdminService).
 * Encapsula la lógica de negocio para las consultas del panel administrativo
 * y valida las reglas de seguridad al modificar roles de usuarios.
 */
const adminRepository =
require(
    "../repositories/admin.repository"
);

class AdminService {

    /**
     * Obtiene las métricas generales del sistema (usuarios, ventas, ingresos, etc.).
     */
    async getStats() {

        return await
        adminRepository.getStats();
    }

    /**
     * Obtiene los videojuegos con mayor volumen de ventas.
     */
    async getTopGames() {

        return await
        adminRepository.getTopGames();
    }

    /**
     * Obtiene las variantes de juegos cuyo stock es menor o igual a `threshold`.
     * @param {number|string} threshold - Umbral máximo de unidades para alertar bajo inventario.
     */
    async getLowStockGames(threshold) {
        return await adminRepository.getLowStockGames(threshold);
    }

    /**
     * Obtiene el listado de compras más recientes registradas en la tienda.
     */
    async getRecentPurchases() {

        return await
        adminRepository
        .getRecentPurchases();
    }

    /**
     * Obtiene todos los usuarios registrados para su administración.
     */
    async getAllUsers() {

        return await
        adminRepository.getAllUsers();
    }

    /**
     * Busca usuarios cuyo correo coincida con el término proporcionado.
     * @param {string} email - Término de búsqueda por correo electrónico.
     */
    async searchUser(email) {

        return await
        adminRepository.searchUser(email);
    }

    /**
     * Actualiza el rol de un usuario validando que el rol sea válido (`CLIENT` o `ADMIN`)
     * y evitando que el administrador autenticado elimine sus propios privilegios.
     * @param {number|string} userId - ID del usuario a modificar.
     * @param {string} role - Nuevo rol deseado.
     * @param {number|string} currentAdminId - ID del administrador que ejecuta la acción.
     */
    async updateUserRole(userId, role, currentAdminId) {
        const validRoles = ["CLIENT", "ADMIN"];
        const normalizedRole = role ? role.toUpperCase().trim() : "";

        if (!validRoles.includes(normalizedRole)) {
            throw new Error("Rol inválido. Debe ser CLIENT o ADMIN");
        }

        // Protección contra auto-degradación para no dejar al administrador sin acceso
        if (Number(userId) === Number(currentAdminId) && normalizedRole !== "ADMIN") {
            throw new Error("No puedes removerte tu propio rol de administrador");
        }

        const success = await adminRepository.updateUserRole(userId, normalizedRole);
        if (!success) {
            throw new Error("Usuario no encontrado");
        }

        return {
            message: "Rol actualizado exitosamente",
            userId: Number(userId),
            role: normalizedRole
        };
    }
}

module.exports =
new AdminService();