/**
 * @file AdminDashboard.jsx
 * @description Panel analítico y operativo para administradores de GameStore.
 * Muestra indicadores globales (usuarios, juegos, compras, ingresos y stock en riesgo),
 * alertas de inventario crítico con reposición rápida, gestión de roles de usuarios,
 * historial de compras recientes y ranking de videojuegos más vendidos.
 */

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { 
    getStats, 
    getRecentPurchases, 
    getTopGames, 
    getAllUsers, 
    searchUser,
    updateUserRole,
    getLowStockGames
} from "../../api/admin.api";
import { addGameStock } from "../../api/game.api";
import { useAlert } from "../../context/AlertContext";
import { useAuth } from "../../context/AuthContext";
import { formatCurrency } from "../../utils/formatCurrency";
import PlatformIcon from "../../components/PlatformIcon/PlatformIcon";
import { 
    FaSearch, 
    FaUser, 
    FaCrown, 
    FaUsers, 
    FaExclamationTriangle, 
    FaBoxes, 
    FaArrowRight,
    FaCheckCircle
} from "react-icons/fa";

import "./AdminDashboard.css";

/**
 * Componente principal del Dashboard Analítico administrativo.
 * Centraliza métricas del negocio, reposición de stock en un clic y control de roles.
 */
const AdminDashboard = () => {
    const { success: notifySuccess, error: notifyError } = useAlert();
    const { user: currentUser } = useAuth();

    // Métricas resumidas del negocio mostradas en la cuadrícula superior
    const [stats, setStats] = useState({
        users: 0,
        games: 0,
        purchases: 0,
        revenue: 0,
        lowStock: 0
    });

    const [recentPurchases, setRecentPurchases] = useState([]);
    const [topGames, setTopGames] = useState([]);
    const [lowStockGames, setLowStockGames] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [email, setEmail] = useState("");
    const [updatingUserId, setUpdatingUserId] = useState(null);
    const [restockingRowId, setRestockingRowId] = useState(null);

    /**
     * Repone rápidamente unidades de stock para una combinación juego/plataforma
     * directamente desde la tabla de alertas y refresca las métricas afectadas.
     * @param {Object} game - Fila del juego con stock bajo (gameId, platformId, gamePlatformId, etc.).
     * @param {number} [amount=10] - Cantidad de unidades a sumar al inventario.
     */
    const handleQuickDashboardRestock = async (game, amount = 10) => {
        setRestockingRowId(game.gamePlatformId);
        try {
            await addGameStock(game.gameId, amount, game.platformId || null);
            notifySuccess(
                `Se agregaron +${amount} unidades a "${game.title}" (${game.platform_name}).`,
                "Stock Repuesto"
            );
            // Recarga estadísticas y lista de alertas para reflejar el nuevo inventario
            const [statsData, lowStockData] = await Promise.all([
                getStats(),
                getLowStockGames(5)
            ]);
            if (statsData) setStats(statsData);
            if (lowStockData) setLowStockGames(lowStockData);
        } catch (error) {
            console.error("Error al reponer stock desde dashboard:", error);
            notifyError("No se pudo reponer el stock.", "Error");
        } finally {
            setRestockingRowId(null);
        }
    };

    /**
     * Filtra la tabla de usuarios consultando por correo o restaurando el listado completo si está vacío.
     */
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

    /**
     * Modifica el rol (CLIENT / ADMIN) de un usuario aplicando actualización optimista
     * y revirtiendo el estado local si la petición al servidor falla.
     * @param {Object} targetUser - Usuario cuyo rol se desea modificar.
     * @param {string} newRole - Nuevo rol asignado ("CLIENT" o "ADMIN").
     */
    const handleRoleChange = async (targetUser, newRole) => {
        if (targetUser.role === newRole) return;

        // Bloqueo de seguridad: evita que el administrador actual se quite sus propios permisos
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

    // Carga inicial en paralelo de todas las métricas y tablas del dashboard
    useEffect(() => {
        const loadDashboardData = async () => {
            try {
                const [statsData, purchasesData, topGamesData, usersData, lowStockData] = await Promise.all([
                    getStats(),
                    getRecentPurchases(),
                    getTopGames(),
                    getAllUsers(),
                    getLowStockGames(5)
                ]);

                if (statsData) setStats(statsData);
                if (purchasesData) setRecentPurchases(purchasesData);
                if (topGamesData) setTopGames(topGamesData);
                if (usersData) setAllUsers(usersData);
                if (lowStockData) setLowStockGames(lowStockData);
            } catch (error) {
                console.error("Error al cargar datos del dashboard:", error);
            }
        };

        loadDashboardData();
    }, []);

    // Aplica debounce de 300ms al buscador de usuarios por correo para evitar peticiones excesivas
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

    // Conteo detallado de niveles de urgencia de stock
    const outOfStockCount = lowStockGames.filter(g => Number(g.stock) === 0).length;
    const criticalStockCount = lowStockGames.filter(g => Number(g.stock) > 0 && Number(g.stock) <= 2).length;
    const moderateLowCount = lowStockGames.filter(g => Number(g.stock) > 2 && Number(g.stock) <= 5).length;

    return (
        <div className="admin-dashboard-container">
            <div className="dashboard-header">
                <div>
                    <h1 className="dashboard-title">Dashboard Analítico</h1>
                    <p className="dashboard-subtitle">Control de ventas, catálogo, inventario y gestión de usuarios.</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <Link to="/admin/games" className="secondary-btn manage-games-nav-btn">
                        <FaBoxes /> Gestionar Juegos
                    </Link>
                    <button className="secondary-btn back-panel-btn" onClick={() => window.history.back()}>
                        Volver al Panel
                    </button>
                </div>
            </div>

            {/* ALERTA / ALARMA VISUAL DE STOCK BAJO */}
            {lowStockGames.length > 0 && (
                <div className="admin-low-stock-banner glass-panel">
                    <div className="alarm-beacon-box">
                        <span className="beacon-pulse"></span>
                        <FaExclamationTriangle className="alarm-icon" />
                    </div>

                    <div className="alarm-content">
                        <div className="alarm-headline">
                            <h3 className="alarm-title">
                                ¡Alerta de Inventario Crítico! ({lowStockGames.length} {lowStockGames.length === 1 ? 'juego en riesgo' : 'juegos en riesgo'})
                            </h3>
                            <div className="alarm-badges-row">
                                {outOfStockCount > 0 && (
                                    <span className="alarm-badge out-of-stock">
                                        🔴 {outOfStockCount} Agotado{outOfStockCount > 1 ? 's' : ''}
                                    </span>
                                )}
                                {criticalStockCount > 0 && (
                                    <span className="alarm-badge critical-stock">
                                        🟠 {criticalStockCount} Crítico (1-2 unid.)
                                    </span>
                                )}
                                {moderateLowCount > 0 && (
                                    <span className="alarm-badge moderate-stock">
                                        🟡 {moderateLowCount} Bajo (3-5 unid.)
                                    </span>
                                )}
                            </div>
                        </div>
                        <p className="alarm-description">
                            Detectamos títulos con existencias mínimas o agotadas. Actualiza las unidades disponibles para evitar que los clientes se queden sin licencias digitales.
                        </p>
                    </div>

                    <div className="alarm-actions">
                        <Link to="/admin/games" className="alarm-action-btn primary-alarm-btn">
                            <FaBoxes /> Reponer Stock Ahora
                        </Link>
                    </div>
                </div>
            )}

            {/* Cuadrícula de tarjetas con indicadores clave (KPIs) */}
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

                {/* Tarjeta indicadora del estado de stock en riesgo */}
                <div className={`stat-card glass-panel ${lowStockGames.length > 0 ? 'stock-warning-card' : 'stock-safe-card'}`}>
                    <div className={`stat-icon-wrapper ${lowStockGames.length > 0 ? 'stock-alarm-icon' : 'stock-safe-icon'}`}>
                        {lowStockGames.length > 0 ? '⚠️' : '📦'}
                    </div>
                    <div className="stat-info">
                        <span className="stat-label">Stock en Riesgo</span>
                        <h3 className="stat-value" style={{ color: lowStockGames.length > 0 ? '#fb7185' : '#34d399' }}>
                            {lowStockGames.length}
                        </h3>
                        <span className="stat-sublabel">
                            {lowStockGames.length > 0 ? 'Requieren reposición' : 'Inventario óptimo'}
                        </span>
                    </div>
                </div>
            </div>

            {/* SECCIÓN DEDICADA: ALERTA DE STOCK CRÍTICO */}
            <div className="recent-purchases-section glass-panel low-stock-section">
                <div className="users-section-topbar">
                    <div className="users-title-block">
                        <div className="title-with-badge">
                            <FaExclamationTriangle className="section-icon-warning" />
                            <h2>Alertas de Inventario: Stock Bajo o Agotado</h2>
                            <span className={`count-pill ${lowStockGames.length > 0 ? 'warning-pill' : 'safe-pill'}`}>
                                {lowStockGames.length}
                            </span>
                        </div>
                        <p className="users-hint">
                            Monitor en tiempo real de títulos con existencias iguales o menores a 5 unidades.
                        </p>
                    </div>

                    <Link to="/admin/games" className="secondary-btn manage-inventory-top-btn">
                        <FaBoxes /> Administrar Catálogo
                    </Link>
                </div>

                {lowStockGames.length === 0 ? (
                    <div className="safe-inventory-box">
                        <FaCheckCircle className="safe-inventory-icon" />
                        <div>
                            <h4>¡Inventario en estado excelente!</h4>
                            <p>No hay juegos con stock crítico en este momento. Todos los títulos cuentan con más de 5 unidades disponibles.</p>
                        </div>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="dashboard-table low-stock-table">
                            <thead>
                                <tr>
                                    <th>Juego</th>
                                    <th className="text-center">Plataforma</th>
                                    <th className="text-center">Estado del Stock</th>
                                    <th className="text-right">Precio</th>
                                    <th className="text-right">Acción</th>
                                </tr>
                            </thead>
                            <tbody>
                                {lowStockGames.map((game) => {
                                    const isZero = Number(game.stock) === 0;
                                    const isCritical = Number(game.stock) > 0 && Number(game.stock) <= 2;

                                    return (
                                        <tr key={`${game.gamePlatformId}-${game.platform_name}`} className={isZero ? "out-of-stock-row" : ""}>
                                            <td className="username-cell">
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                                    {game.coverImage && (
                                                        <img 
                                                            src={game.coverImage} 
                                                            alt={game.title} 
                                                            className="game-thumbnail" 
                                                        />
                                                    )}
                                                    <div>
                                                        <span style={{ fontWeight: 600, display: 'block', color: 'var(--text-main)' }}>
                                                            {game.title}
                                                        </span>
                                                        <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                                                            ID Juego: #{game.gameId} | Plataforma ID: #{game.gamePlatformId}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="text-center">
                                                <span className="platform-tag-pill">
                                                    <PlatformIcon platform={game.platform_name} />
                                                    <span style={{ marginLeft: '6px' }}>{game.platform_name}</span>
                                                </span>
                                            </td>

                                            <td className="text-center">
                                                <span className={`stock-status-badge ${isZero ? 'badge-danger' : isCritical ? 'badge-critical' : 'badge-warning'}`}>
                                                    <span className="badge-pulse-dot"></span>
                                                    {isZero ? 'Agotado (0 unid.)' : `${game.stock} unid. restantes`}
                                                </span>
                                            </td>

                                            <td className="text-right purchase-total">
                                                {formatCurrency(game.price)}
                                            </td>

                                            <td className="text-right">
                                                <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center', justifyContent: 'flex-end' }}>
                                                    <button
                                                        type="button"
                                                        className="reponer-btn"
                                                        onClick={() => handleQuickDashboardRestock(game, 10)}
                                                        disabled={restockingRowId === game.gamePlatformId}
                                                        title="Sumar +10 unidades inmediatamente"
                                                    >
                                                        <span>{restockingRowId === game.gamePlatformId ? "..." : "+10 Stock"}</span>
                                                    </button>
                                                    <Link to="/admin/games" className="reponer-btn" title="Ir al catálogo de juegos">
                                                        <span>Ir</span>
                                                        <FaArrowRight />
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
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

            {/* Tabla de compras más recientes */}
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

            {/* Tabla de videojuegos con mayor volumen de ventas */}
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