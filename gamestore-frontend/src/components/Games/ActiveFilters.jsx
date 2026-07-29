const ActiveFilters = ({
    filters,
    genres,
    platforms,
    publishers,
    requirementsLevels,
    onFilterChange,
    onClearAll
}) => {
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
