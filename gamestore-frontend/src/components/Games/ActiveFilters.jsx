/**
 * @file ActiveFilters.jsx
 * @description Barra de chips que muestra los filtros actualmente activos en el
 * catálogo de juegos y permite quitar cada uno de forma individual o limpiar todos.
 */

/**
 * Renderiza las etiquetas de filtros activos resolviendo el nombre legible
 * a partir de los catálogos auxiliares (géneros, plataformas, editoriales, requisitos).
 *
 * @param {Object} props
 * @param {Object} props.filters - Objeto con los filtros activos del catálogo.
 * @param {Array<Object>} props.genres - Catálogo de géneros para resolver el nombre por `slug`.
 * @param {Array<Object>} props.platforms - Catálogo de plataformas para resolver el nombre por `slug`.
 * @param {Array<Object>} props.publishers - Catálogo de editoriales para resolver el nombre por `slug`.
 * @param {Array<Object>} props.requirementsLevels - Catálogo de niveles de requisitos para resolver el nombre por `slug`.
 * @param {Function} props.onFilterChange - Callback `(key, "")` para remover un filtro individual.
 * @param {Function} props.onClearAll - Callback para limpiar todos los filtros activos a la vez.
 * @returns {JSX.Element|null}
 */
const ActiveFilters = ({
    filters,
    genres,
    platforms,
    publishers,
    requirementsLevels,
    onFilterChange,
    onClearAll
}) => {
    // Cuenta solo los filtros con valor activo, excluyendo "sort" porque el ordenamiento no es removible
    const activeFiltersCount = Object.entries(filters).filter(
        ([key, value]) => key !== "sort" && value !== ""
    ).length;

    if (activeFiltersCount === 0) return null;

    return (
        <div className="active-filters-container">
            <span className="active-filters-title">Filtros activos:</span>
            <div className="active-filters-list">
                {filters.genre && (
                    <div className="filter-chip">
                        <span>Género: {genres.find(g => g.slug === filters.genre)?.name || filters.genre}</span>
                        <button className="filter-chip-remove" onClick={() => onFilterChange("genre", "")}>&times;</button>
                    </div>
                )}
                {filters.platform && (
                    <div className="filter-chip">
                        <span>Plataforma: {platforms.find(p => p.slug === filters.platform)?.name || filters.platform}</span>
                        <button className="filter-chip-remove" onClick={() => onFilterChange("platform", "")}>&times;</button>
                    </div>
                )}
                {filters.maxPrice && (
                    <div className="filter-chip">
                        <span>Precio Máx: {filters.maxPrice} $</span>
                        <button className="filter-chip-remove" onClick={() => onFilterChange("maxPrice", "")}>&times;</button>
                    </div>
                )}
                {filters.publisher && (
                    <div className="filter-chip">
                        <span>Editorial: {publishers.find(pub => pub.slug === filters.publisher)?.name || filters.publisher}</span>
                        <button className="filter-chip-remove" onClick={() => onFilterChange("publisher", "")}>&times;</button>
                    </div>
                )}
                {filters.releaseYear && (
                    <div className="filter-chip">
                        <span>Año: {filters.releaseYear}</span>
                        <button className="filter-chip-remove" onClick={() => onFilterChange("releaseYear", "")}>&times;</button>
                    </div>
                )}
                {filters.requirement && (
                    <div className="filter-chip">
                        <span>Requisito: {requirementsLevels.find(req => req.slug === filters.requirement)?.name || filters.requirement}</span>
                        <button className="filter-chip-remove" onClick={() => onFilterChange("requirement", "")}>&times;</button>
                    </div>
                )}
                <button className="clear-all-chips-btn" onClick={onClearAll}>
                    Limpiar todo
                </button>
            </div>
        </div>
    );
};

export default ActiveFilters;
