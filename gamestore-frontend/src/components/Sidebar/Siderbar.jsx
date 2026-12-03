/**
 * Panel lateral reutilizable para alojar los filtros de búsqueda del catálogo.
 * Soporta colapso en escritorio mediante props y despliegue tipo acordeón en dispositivos móviles.
 */
import { useState } from "react";
import "./Sidebar.css";

/**
 * Contenedor lateral colapsable que envuelve controles de filtrado.
 * @param {object} props - Propiedades del componente.
 * @param {React.ReactNode} props.children - Controles de filtro renderizados en el interior.
 * @param {boolean} [props.open=true] - Controla si el panel está expandido en vista de escritorio.
 * @param {function} [props.onClose] - Callback opcional para cerrar el panel desde el padre.
 */
const Sidebar = ({ children, open = true, onClose }) => {
    // Controla la expansión local del panel en vista móvil
    const [isOpenMobile, setIsOpenMobile] = useState(false);

    return (
        <aside className={`sidebar ${!open ? "collapsed" : ""} ${isOpenMobile ? "is-open" : ""}`}>
            {/* Botón desplegable visible en pantallas pequeñas */}
            <button 
                className="sidebar-toggle" 
                onClick={() => setIsOpenMobile(!isOpenMobile)}
                aria-expanded={isOpenMobile}
            >
                <span className="sidebar-toggle-text">Filtros de Búsqueda</span>
                <span className="sidebar-toggle-icon">{isOpenMobile ? "▲" : "▼"}</span>
            </button>
            {/* Cuerpo del panel con cabecera y contenido de filtros */}
            <div className="sidebar-inner">
                <div className="sidebar-header">
                    <h2>Filtros</h2>
                </div>
                <div className="sidebar-content">
                    {children}
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;