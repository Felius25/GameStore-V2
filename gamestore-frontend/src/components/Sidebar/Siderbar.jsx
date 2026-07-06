import { useState } from "react";
import "./Sidebar.css";

const Sidebar = ({ children, open = true, onClose }) => {
    const [isOpenMobile, setIsOpenMobile] = useState(false);

    return (
        <aside className={`sidebar ${!open ? "collapsed" : ""} ${isOpenMobile ? "is-open" : ""}`}>
            <button 
                className="sidebar-toggle" 
                onClick={() => setIsOpenMobile(!isOpenMobile)}
                aria-expanded={isOpenMobile}
            >
                <span className="sidebar-toggle-text">Filtros de Búsqueda</span>
                <span className="sidebar-toggle-icon">{isOpenMobile ? "▲" : "▼"}</span>
            </button>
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