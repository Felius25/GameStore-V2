/**
 * @file CatalogHeader.jsx
 * @description Cabecera de la vista de catálogo de videojuegos. Contiene el título,
 * el botón para alternar la visibilidad del panel de filtros y la barra de búsqueda.
 */

import { FaFilter } from "react-icons/fa";

/**
 * Renderiza el encabezado del catálogo con control de panel lateral y buscador de texto.
 *
 * @param {Object} props
 * @param {string} props.search - Texto actual ingresado en la barra de búsqueda.
 * @param {Function} props.onSearchChange - Callback ejecutado al cambiar el texto de búsqueda.
 * @param {Function} props.onSearchSubmit - Callback ejecutado al presionar el botón "Buscar".
 * @param {boolean} props.sidebarOpen - Indica si el panel lateral de filtros está visible.
 * @param {Function} props.onToggleSidebar - Callback para mostrar u ocultar el panel de filtros.
 * @returns {JSX.Element}
 */
const CatalogHeader = ({ search, onSearchChange, onSearchSubmit, sidebarOpen, onToggleSidebar }) => {
    return (
        <div className="catalog-header">
            {/* Título del catálogo y botón para mostrar/ocultar filtros */}
            <div className="catalog-title-container">
                <h1>Catálogo</h1>
                <button className="toggle-filters-btn" onClick={onToggleSidebar}>
                    <FaFilter /> {sidebarOpen ? "Ocultar Filtros" : "Mostrar Filtros"}
                </button>
            </div>
            
            {/* Caja de búsqueda por nombre de videojuego */}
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
