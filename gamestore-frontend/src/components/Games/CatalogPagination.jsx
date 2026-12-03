/**
 * Componente de paginación para el catálogo de juegos.
 * Muestra los controles de navegación entre páginas y el rango de resultados visibles.
 */

/**
 * Renderiza los botones de paginación y el contador de elementos mostrados.
 * @param {object} props - Propiedades de paginación.
 * @param {number} props.page - Número de página actual (base 1).
 * @param {number} props.totalPages - Cantidad total de páginas disponibles.
 * @param {number} props.start - Índice del primer juego mostrado en la página actual.
 * @param {number} props.end - Índice del último juego mostrado en la página actual.
 * @param {number} props.total - Cantidad total de juegos en el catálogo filtrado.
 * @param {function} props.onPageChange - Callback invocado con el nuevo número de página al navegar.
 */
const CatalogPagination = ({ page, totalPages, start, end, total, onPageChange }) => {
    return (
        <div className="pagination">
            {/* Botones de navegación anterior, páginas individuales y siguiente */}
            <div className="pagination-section">
                <button
                    disabled={page === 1}
                    onClick={() => onPageChange(page - 1)}
                >
                    Anterior
                </button>
                {Array.from({ length: totalPages }, (_, index) => (
                    <button
                        key={index + 1}
                        className={page === index + 1 ? "active-page" : ""}
                        onClick={() => onPageChange(index + 1)}
                    >
                        {index + 1}
                    </button>
                ))}
                <button
                    disabled={page === totalPages}
                    onClick={() => onPageChange(page + 1)}
                >
                    Siguiente
                </button>
            </div>
            {/* Resumen del rango de resultados visibles */}
            <p className="pagination-numbers">
                Mostrando {start}-{end} de {total} juegos
            </p>
        </div>
    );
};

export default CatalogPagination;
