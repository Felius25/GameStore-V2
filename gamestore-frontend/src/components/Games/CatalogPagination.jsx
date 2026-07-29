const CatalogPagination = ({ page, totalPages, start, end, total, onPageChange }) => {
    return (
        <div className="pagination">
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
            <p className="pagination-numbers">
                Mostrando {start}-{end} de {total} juegos
            </p>
        </div>
    );
};

export default CatalogPagination;
