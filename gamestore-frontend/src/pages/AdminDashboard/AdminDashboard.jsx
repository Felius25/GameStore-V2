import { useEffect, useState } from "react";
import { 
    getStats, 
    getRecentPurchases, 
    getTopGames, 
    getAllUsers, 
    searchUser,
    updateUserRole 
} from "../../api/admin.api";
import { useAlert } from "../../context/AlertContext";
import { useAuth } from "../../context/AuthContext";
import { formatCurrency } from "../../utils/formatCurrency";
import { FaSearch, FaUserShield, FaUser, FaCrown, FaUsers } from "react-icons/fa";

import "./AdminDashboard.css";

const AdminDashboard = () => {
    const { success: notifySuccess, error: notifyError } = useAlert();
    const { user: currentUser } = useAuth();

    const [stats, setStats] = useState({
        users: 0,
        games: 0,
        purchases: 0,
        revenue: 0
    });

    const [recentPurchases, setRecentPurchases] = useState([]);
    const [topGames, setTopGames] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [email, setEmail] = useState("");
    const [updatingUserId, setUpdatingUserId] = useState(null);

    const handleSearch = async () => {
        try {
            if (email.trim() === "") {
                const data = await getAllUsers();
                setAllUsers(data || []);
            } else {
                const data = await searchUser(email.trim());
                setAllUsers(data || []);
            }
        } catch (error) {
            console.error("Error buscando usuarios:", error);
        }
    };

    const handleRoleChange = async (targetUser, newRole) => {
        if (targetUser.role === newRole) return;

        if (currentUser && Number(currentUser.id) === Number(targetUser.id)) {
            notifyError("Por seguridad no puedes cambiar tu propio rol de administrador.", "Acción restringida");
            return;
        }

        const prevRole = targetUser.role;
        setUpdatingUserId(targetUser.id);

        // Actualización optimista en la interfaz
        setAllUsers(prev => prev.map(u => u.id === targetUser.id ? { ...u, role: newRole } : u));

        try {
            await updateUserRole(targetUser.id, newRole);
            notifySuccess(`El rol de "${targetUser.username}" ahora es ${newRole}.`, "Rol Actualizado");
        } catch (error) {
            console.error(error);
            // Revertir si hubo error
            setAllUsers(prev => prev.map(u => u.id === targetUser.id ? { ...u, role: prevRole } : u));
            notifyError(
                error.response?.data?.message || "No se pudo actualizar el rol del usuario",
                "Error al Modificar Rol"
            );
        } finally {
            setUpdatingUserId(null);
        }
    };

    useEffect(() => {
        const loadDashboardData = async () => {
            try {
                const [statsData, purchasesData, topGamesData, usersData] = await Promise.all([
                    getStats(),
                    getRecentPurchases(),
                    getTopGames(),
                    getAllUsers()
                ]);

                if (statsData) setStats(statsData);
                if (purchasesData) setRecentPurchases(purchasesData);
                if (topGamesData) setTopGames(topGamesData);
                if (usersData) setAllUsers(usersData);
            } catch (error) {
                console.error("Error al cargar datos del dashboard:", error);
            }
        };

        loadDashboardData();
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (email.trim() !== "") {
                handleSearch();
            } else {
                const resetList = async () => {
                    const users = await getAllUsers();
                    setAllUsers(users || []);
                };
                resetList();
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [email]);

    return (
        <div className="admin-dashboard-container">
            <div className="dashboard-header">
                <div>
                    <h1 className="dashboard-title">Dashboard Analítico</h1>
                    <p className="dashboard-subtitle">Control de ventas, catálogo y gestión de roles de usuarios.</p>
                </div>
                <button className="secondary-btn back-panel-btn" onClick={() => window.history.back()}>
                    Volver al Panel
                </button>
            </div>

            {/* Stats Indicators Grid */}
            <div className="stats-grid">
                <div className="stat-card glass-panel">
                    <div className="stat-icon-wrapper users-icon">👥</div>
                    <div className="stat-info">
                        <span className="stat-label">Usuarios</span>
                        <h3 className="stat-value">{stats.users}</h3>
                    </div>
                </div>

                <div className="stat-card glass-panel">
                    <div className="stat-icon-wrapper games-icon">🎮</div>
                    <div className="stat-info">
                        <span className="stat-label">Juegos</span>
                        <h3 className="stat-value">{stats.games}</h3>
                    </div>
                </div>

                <div className="stat-card glass-panel">
                    <div className="stat-icon-wrapper purchases-icon">🛒</div>
                    <div className="stat-info">
                        <span className="stat-label">Compras</span>
                        <h3 className="stat-value">{stats.purchases}</h3>
                    </div>
                </div>

                <div className="stat-card glass-panel">
                    <div className="stat-icon-wrapper revenue-icon">💰</div>
                    <div className="stat-info">
                        <span className="stat-label">Ingresos</span>
                        <h3 className="stat-value">{formatCurrency(stats.revenue)}</h3>
                    </div>
                </div>
            </div>

            {/* Gestión de Usuarios Registrados y Roles */}
            <div className="recent-purchases-section glass-panel users-management-card">
                <div className="users-section-topbar">
                    <div className="users-title-block">
                        <div className="title-with-badge">
                            <FaUsers className="section-icon-users" />
                            <h2>Usuarios Registrados</h2>
                            <span className="count-pill">{allUsers.length}</span>
                        </div>
                        <p className="users-hint">Administra y modifica los permisos de acceso (CLIENT / ADMIN) en tiempo real.</p>
                    </div>

                    <div className="user-search-wrapper">
                        <FaSearch className="search-icon-svg" />
                        <input 
                            type="text"
                            value={email}
                            placeholder="Buscar usuario por correo..." 
                            onChange={(e) => setEmail(e.target.value)}
                            className="user-search-input"
                        />
                        {email && (
                            <button 
                                type="button" 
                                className="clear-search-btn"
                                onClick={() => setEmail("")}
                                title="Limpiar filtro"
                            >
                                ×
                            </button>
                        )}
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="dashboard-table users-table">
                        <thead>
                            <tr>
                                <th>Usuario</th>
                                <th>Correo Electrónico</th>
                                <th>Rol en Plataforma</th>
                                <th className="text-right">Fecha Registro</th>
                            </tr>
                        </thead>
                        <tbody>
                            {allUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="empty-table-cell">
                                        No se encontraron usuarios que coincidan con la búsqueda.
                                    </td>
                                </tr>
                            ) : (
                                allUsers.map(user => {
                                    const isSelf = currentUser && Number(currentUser.id) === Number(user.id);
                                    const isUpdating = updatingUserId === user.id;

                                    return (
                                        <tr key={user.id} className={isSelf ? "current-user-row" : ""}>
                                            <td className="username-cell">
                                                <div className="user-profile-cell">
                                                    <div className={`user-avatar ${user.role.toLowerCase()}`}>
                                                        {user.role === "ADMIN" ? <FaCrown /> : <FaUser />}
                                                    </div>
                                                    <span className="user-name-text">{user.username}</span>
                                                    {isSelf && <span className="self-tag">(Tú)</span>}
                                                </div>
                                            </td>

                                            <td className="user-email-cell">{user.email}</td>

                                            <td className="role-management-cell">
                                                <div className="role-selector-box">
                                                    <select
                                                        className={`role-select ${user.role.toLowerCase()}`}
                                                        value={user.role}
                                                        onChange={(e) => handleRoleChange(user, e.target.value)}
                                                        disabled={isUpdating || isSelf}
                                                        title={isSelf ? "No puedes cambiar tu propio rol" : "Modificar rol de usuario"}
                                                    >
                                                        <option value="CLIENT">CLIENT</option>
                                                        <option value="ADMIN">ADMIN</option>
                                                    </select>

                                                    {isUpdating && <span className="role-spinner"></span>}
                                                </div>
                                            </td>

                                            <td className="text-right purchase-date-cell">
                                                {new Date(user.created_at).toLocaleDateString("es-CO", {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric"
                                                })}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Recent Purchases Section */}
            <div className="recent-purchases-section glass-panel">
                <h2>Últimas Compras</h2>
                
                <div className="table-responsive">
                    <table className="dashboard-table">
                        <thead>
                            <tr>
                                <th>Usuario</th>
                                <th className="text-right">email</th>
                                <th className="text-right">Total</th>
                                <th className="text-right">Fecha</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentPurchases.map(purchase => (
                                <tr key={purchase.id}>
                                    <td className="username-cell">{purchase.username}</td>
                                    <td className="text-right username-cell">{purchase.email}</td>
                                    <td className="text-right purchase-total">{formatCurrency(purchase.total)}</td>
                                    <td className="text-right purchase-date-cell">
                                        {new Date(purchase.purchase_date).toLocaleDateString("es-CO")}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Top Games Section */}
            <div className="recent-purchases-section glass-panel">
                <h2>Top Juegos Más Vendidos</h2>
                
                <div className="table-responsive">
                    <table className="dashboard-table">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th className="text-right username-cell">Plataforma</th>
                                <th className="text-right username-cell">Ventas</th>
                                <th className="text-right purchase-total">Precio</th>
                            </tr>
                        </thead>
                        <tbody>
                            {topGames.map(game => (
                                <tr key={`${game.id}-${game.platform_name}`}>
                                    <td className="username-cell">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            {game.coverImage && (
                                                <img 
                                                    src={game.coverImage} 
                                                    alt={game.title} 
                                                    className="game-thumbnail" 
                                                />
                                            )}
                                            <span>{game.title}</span>
                                        </div>
                                    </td>
                                    <td className="text-right username-cell">{game.platform_name}</td>
                                    <td className="text-right username-cell">{game.totalSold} unid.</td>
                                    <td className="text-right purchase-total">{formatCurrency(game.price)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;