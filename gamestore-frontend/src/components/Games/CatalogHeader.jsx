import { FaFilter } from "react-icons/fa";

const CatalogHeader = ({ search, onSearchChange, onSearchSubmit, sidebarOpen, onToggleSidebar }) => {
    return (
        <div className="catalog-header">
            <div className="catalog-title-container">
                <h1>Catálogo</h1>
                <button className="toggle-filters-btn" onClick={onToggleSidebar}>
                    <FaFilter /> {sidebarOpen ? "Ocultar Filtros" : "Mostrar Filtros"}
                </button>
            </div>
            
            <div className="search-box">
                <input 
                    type="text"
                    placeholder="Buscar juego..."
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                />
                <button
                    onClick={onSearchSubmit}
                    className="search-btn"
                >
                    Buscar
                </button>
            </div>
        </div>
    );
};

export default CatalogHeader;
