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
}

module.exports =
new AdminService();