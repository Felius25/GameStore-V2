/**
 * @file AdminPanel.jsx
 * @description Página de entrada al área de administración de GameStore.
 * Presenta accesos rápidos hacia el Dashboard Analítico y la Gestión del Catálogo de juegos.
 */

import { Link } from "react-router-dom";
import "./AdminPanel.css";

/**
 * Componente de menú principal para administradores.
 * Renderiza tarjetas de navegación hacia las secciones administrativas.
 */
const AdminPanel = () => {
    return (
        <div className="admin-panel-container">
            <h1 className="admin-title">Panel de Control</h1>
            <p className="admin-subtitle">Gestiona las estadísticas de la tienda y el catálogo de videojuegos</p>

            {/* Tarjetas de acceso rápido a módulos administrativos */}
            <div className="admin-cards-grid">
                <Link to="/admin/dashboard" className="admin-action-card glass-panel">
                    <div className="action-icon">📊</div>
                    <div className="action-content">
                        <h3>Dashboard Analítico</h3>
                        <p>Visualiza usuarios registrados, ingresos generados, volumen de compras totales e historial de transacciones.</p>
                    </div>
                    <span className="card-arrow">→</span>
                </Link>

                <Link to="/admin/games" className="admin-action-card glass-panel">
                    <div className="action-icon">🎮</div>
                    <div className="action-content">
                        <h3>Gestionar Juegos</h3>
                        <p>Crea nuevos videojuegos, actualiza precios, incrementa stock, sube portadas o elimina elementos del catálogo.</p>
                    </div>
                    <span className="card-arrow">→</span>
                </Link>
            </div>
        </div>
    );
};

export default AdminPanel;