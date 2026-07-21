import { useEffect, useState } from "react";
import { getStats, getRecentPurchases, getTopGames, getAllUsers, searchUser } from "../../api/admin.api";

import { formatCurrency } from "../../utils/formatCurrency";

import "./AdminDashboard.css";

const AdminDashboard = () => {

    const [stats, setStats] = useState({
        users: 0,
        games: 0,
        purchases: 0,
        revenue: 0
    });

    const [recentPurchases, setRecentPurchases] =
useState([]);

    const [topGames, setTopGames] = useState([]);

    const [allUsers, setAllUsers] = useState([]);

    const [email, setEmail] = useState("");

    const handleSearch = 
            async () => {

                try {

                    if (email.trim() === "") {

                        const data = await searchUser();
                        setAllUsers(data);
                    } else {

                        const data = await searchUser(email);
                        setAllUsers(data);
                    }

                } catch (error) {

                    console.error(
                        error
                    );
                }
            };

    useEffect(() => {

        const loadStats = async () => {

            try {

                const data =
                await getStats();

                setStats(data);

            } catch (error) {

                console.error(error);

            }

            const purchases =
            await getRecentPurchases();

            setRecentPurchases(
                purchases
            );

            const topGames = await getTopGames();

            setTopGames( topGames );

            const allUsers = await getAllUsers();

            setAllUsers( allUsers );
        };

        loadStats();

    }, []);

    useEffect(() => {
        if (email.trim() !== "") {
            handleSearch();

        } else {

            const resetList = async () => {
                const users = await getAllUsers();
                setAllUsers(users);
            };
            resetList();
        };
    }, [email])

    return (
        <div className="admin-dashboard-container">
            <div className="dashboard-header">
                <h1 className="dashboard-title">Dashboard Analítico</h1>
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

            <div className="recent-purchases-section glass-panel">
                <h2>Usuarios</h2>

                <div className="table-responsive">
                    <input 
                        value={email}
                        placeholder="Buscar Correo" 
                        onChange={(e) => setEmail(e.target.value)}
                        className="input-text-area"
                    />

                    <button onClick={handleSearch}>
                        Buscar
                    </button>

                    <table className="dashboard-table">
                        <thead>
                            <tr>
                                <th>Usuario</th>
                                <th className="text-right">email</th>
                                <th className="text-right">role</th>
                                <th className="text-right">creado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {allUsers.map(user => (
                                <tr key={user.id}>
                                    <td className="username-cell">{user.username}</td>
                                    <td className="text-right username-cell">{user.email}</td>
                                    <td className="text-right username-cell">{user.role}</td>
                                    <td className="text-right purchase-date-cell">
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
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
                                        {new Date(purchase.purchase_date).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="recent-purchases-section glass-panel">
                <h2>Top Games</h2>
                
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
                                    <td className="text-right username-cell">{game.totalSold}</td>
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