/**
 * @file FilterGames.jsx
 * @description Panel de filtros y ordenamiento para el catálogo de videojuegos.
 * Permite filtrar por género, plataforma, precio máximo, editorial, año de lanzamiento
 * y nivel de requisitos, además de restablecer todos los criterios.
 */

import "./FilterGames.css";

/**
 * Renderiza los controles de filtrado y ordenamiento del catálogo.
 *
 * @param {Object} props
 * @param {Object} props.filters - Estado actual de los filtros seleccionados.
 * @param {Function} props.onFilterChange - Callback `(key, value)` al modificar cualquier filtro.
 * @param {Array<Object>} [props.genres=[]] - Lista de géneros disponibles (`{ id, slug, name }`).
 * @param {Array<Object>} [props.platforms=[]] - Lista de plataformas disponibles (`{ id, slug, name }`).
 * @param {Array<Object>} [props.publishers=[]] - Lista de editoriales disponibles (`{ id, slug, name }`).
 * @param {Array<number|string>} [props.releaseYears=[]] - Años de lanzamiento disponibles.
 * @param {Array<Object>} [props.requirementsLevels=[]] - Niveles de requisitos disponibles (`{ id, slug, name }`).
 * @param {Function} props.onClear - Callback para restablecer todos los filtros a su estado inicial.
 * @returns {JSX.Element}
 */
const Filters = ({
    filters,
    onFilterChange,
    genres = [],
    platforms = [],
    publishers = [],
    releaseYears = [],
    requirementsLevels = [],
    onClear
}) => {
    return (
        <div className="filters-container">
            {/* Selector de criterio de ordenamiento */}
            <div className="filter-group">
                <label className="filter-label">Ordenar por</label>
                <div className="select-wrapper">
                    <select
                        value={filters.sort || "newest"}
                        onChange={(e) => onFilterChange("sort", e.target.value)}
                        className="filter-select"
                    >
                        <option value="newest">Más recientes</option>
                        <option value="oldest">Más antiguos</option>
                        <option value="price_asc">Precio: menor a mayor</option>
                        <option value="price_desc">Precio: mayor a menor</option>
                        <option value="title_asc">Nombre A-Z</option>
                        <option value="title_desc">Nombre Z-A</option>
                    </select>
                </div>
            </div>

            {/* Filtro por género */}
            <div className="filter-group">
                <label className="filter-label">Géneros</label>
                <div className="select-wrapper">
                    <select
                        value={filters.genre}
                        onChange={(e) => onFilterChange("genre", e.target.value)}
                        className="filter-select"
                    >
                        <option value="">Todos los géneros</option>
                        {genres.map((g) => (
                            <option key={g.id} value={g.slug}>
                                {g.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Filtro por plataforma */}
            <div className="filter-group">
                <label className="filter-label">Plataformas</label>
                <div className="select-wrapper">
                    <select
                        value={filters.platform}
                        onChange={(e) => onFilterChange("platform", e.target.value)}
                        className="filter-select"
                    >
                        <option value="">Todas las plataformas</option>
                        {platforms.map((p) => (
                            <option key={p.id} value={p.slug}>
                                {p.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Control deslizante para tope de precio máximo */}
            <div className="filter-group">
                <div className="filter-label-wrapper">
                    <label className="filter-label">Precio Máximo</label>
                    <span className="price-display">
                        {filters.maxPrice === "" ? "" : `${filters.maxPrice} $`}
                    </span>
                </div>
                
                <div className="input-wrapper">
                    <input
                        type="range"
                        min="0"
                        max="500000"
                        step="1000"   
                        value={filters.maxPrice === "" ? "0" : filters.maxPrice} 
                        onChange={(e) => onFilterChange("maxPrice", e.target.value)}
                        className="filter-input-range"
                    />
                </div>
            </div>

            {/* Filtro por editorial */}
            <div className="filter-group">
                <label className="filter-label">Editorial</label>
                <div className="select-wrapper">
                    <select
                        value={filters.publisher}
                        onChange={(e) => onFilterChange("publisher", e.target.value)}
                        className="filter-select"
                    >
                        <option value="">Todas las editoriales</option>
                        {publishers.map((pub) => (
                            <option key={pub.id} value={pub.slug}>
                                {pub.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Filtro por año de lanzamiento */}
            <div className="filter-group">
                <label className="filter-label">Año de Lanzamiento</label>
                <div className="select-wrapper">
                    <select
                        value={filters.releaseYear}
                        onChange={(e) => onFilterChange("releaseYear", e.target.value)}
                        className="filter-select"
                    >
                        <option value="">Todos los años</option>
                        {releaseYears.map((year) => (
                            <option key={year} value={year}>
                                {year}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Filtro por nivel de requisitos del sistema */}
            <div className="filter-group">
                <label className="filter-label">Requisitos</label>
                <div className="select-wrapper">
                    <select
                        value={filters.requirement}
                        onChange={(e) => onFilterChange("requirement", e.target.value)}
                        className="filter-select"
                    >
                        <option value="">Todos los requisitos</option>
                        {requirementsLevels.map((req) => (
                            <option key={req.id} value={req.slug}>
                                {req.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Botón para reiniciar todos los filtros */}
            <button type="button" onClick={onClear} className="clear-filters-btn">
                Limpiar Filtros
            </button>
        </div>
    );
};

export default Filters;