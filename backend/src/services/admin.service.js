const adminRepository =
require(
    "../repositories/admin.repository"
);

class AdminService {

    async getStats() {

        return await
        adminRepository.getStats();
    }

    async getTopGames() {

        return await
        adminRepository.getTopGames();
    }

    async getLowStockGames(threshold) {
        return await adminRepository.getLowStockGames(threshold);
    }

    async getRecentPurchases() {

        return await
        adminRepository
        .getRecentPurchases();
    }

    async getAllUsers() {

        return await
        adminRepository.getAllUsers();
    }

    async searchUser(email) {

        return await
        adminRepository.searchUser(email);
    }

    async updateUserRole(userId, role, currentAdminId) {
        const validRoles = ["CLIENT", "ADMIN"];
        const normalizedRole = role ? role.toUpperCase().trim() : "";

        if (!validRoles.includes(normalizedRole)) {
            throw new Error("Rol inválido. Debe ser CLIENT o ADMIN");
        }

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