/**
 * @file Games.jsx
 * @description Página del catálogo completo de videojuegos de GameStore.
 * Administra búsqueda por texto, filtros combinables en barra lateral (género, plataforma,
 * precio máximo, editor, año, requisitos y ordenamiento), etiquetas de filtros activos y paginación.
 */

import { useEffect, useState } from "react";
import {
    getGames,
    searchGames,
    getGenres,
    getPlatforms,
    getPublishers,
    getReleaseYears,
    getRequirements
} from "../../api/game.api";

import GameCard from "../../components/GameCard/GameCard";
import Sidebar from "../../components/Sidebar/Siderbar";
import Filters from "../../components/FilterGames/FilterGames";
import CatalogHeader from "../../components/Games/CatalogHeader";
import ActiveFilters from "../../components/Games/ActiveFilters";
import CatalogPagination from "../../components/Games/CatalogPagination";
import LoadingBar from "../../components/LoadingBar/LoadingBar";

import "./Games.css";

// Valores por defecto para los filtros y ordenamiento del catálogo
const INITIAL_FILTERS = {
    genre: "",
    platform: "",
    maxPrice: "",
    publisher: "",
    releaseYear: "",
    requirement: "",
    sort: "newest"
};

/**
 * Componente principal del catálogo público de videojuegos.
 * Sincroniza las opciones de filtrado, resultados paginados y estado de búsqueda con la API.
 */
const Games = () => {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState(INITIAL_FILTERS);

    // Catálogos auxiliares que alimentan los selectores de filtros
    const [genres, setGenres] = useState([]);
    const [platforms, setPlatforms] = useState([]);
    const [publishers, setPublishers] = useState([]);
    const [releaseYears, setReleaseYears] = useState([]);
    const [requirementsLevels, setRequirementsLevels] = useState([]);

    // Estado de paginación y visibilidad del panel lateral de filtros
    const [page, setPage] = useState(1);
    const limit = 12;
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [sidebarOpen, setSidebarOpen] = useState(true);

    // Rango numérico de resultados mostrados en la página actual
    const start = (page - 1) * limit + 1;
    const end = Math.min(page * limit, total);

    /**
     * Actualiza un filtro específico y reinicia la paginación a la primera página.
     * @param {string} name - Nombre de la clave del filtro.
     * @param {string|number} value - Valor seleccionado para el filtro.
     */
    const handleFilterChange = (name, value) => {
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
        setPage(1);
    };

    /**
     * Alterna la apertura o cierre de la barra lateral de filtros.
     */
    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

    /**
     * Ejecuta una búsqueda de juegos por el término actual escrito en la barra de búsqueda.
     */
    const handleSearch = async () => {
        try {
            const data = await searchGames(search);
            setGames(data);
            setTotal(data.total);
            setTotalPages(data.totalPages);
        } catch (error) {
            console.error(error);
        }
    };

    /**
     * Helper genérico para consultar una lista de catálogo y guardarla en su estado local.
     * @param {Function} apiFunction - Función de consulta a la API.
     * @param {Function} setter - Función setter de React correspondiente.
     */
    const fetchCatalog = async (apiFunction, setter) => {
        try {
            setter(await apiFunction());
        } catch (error) {
            console.error(error);
        }
    };

    // Carga única de opciones disponibles para los filtros al montar el componente
    useEffect(() => {
        fetchCatalog(getGenres, setGenres);
        fetchCatalog(getPlatforms, setPlatforms);
        fetchCatalog(getPublishers, setPublishers);
        fetchCatalog(getReleaseYears, setReleaseYears);
        fetchCatalog(getRequirements, setRequirementsLevels);
    }, []);

    // Recarga la lista de videojuegos cuando cambian los filtros, la página o el término de búsqueda
    useEffect(() => {
        const loadGames = async () => {
            try {
                if (search.trim()) {
                    await handleSearch();
                } else {
                    const data = await getGames({
                        genre: filters.genre,
                        platform: filters.platform,
                        maxPrice: filters.maxPrice,
                        publisher: filters.publisher,
                        releaseYear: filters.releaseYear,
                        requirement: filters.requirement,
                        sort: filters.sort,
                        page,
                        limit
                    });

                    setGames(data.games);
                    setTotal(data.total);
                    setTotalPages(data.totalPages);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        loadGames();
    }, [filters, page, search]);

    // Desplaza suavemente hacia la parte superior al cambiar de página
    useEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }, [page]);

    return (
        <>
            {/* Encabezado del catálogo con buscador y botón para colapsar filtros */}
            <CatalogHeader
                search={search}
                onSearchChange={setSearch}
                onSearchSubmit={handleSearch}
                sidebarOpen={sidebarOpen}
                onToggleSidebar={toggleSidebar}
            />

            <div className={`catalog-container ${!sidebarOpen ? "sidebar-collapsed" : ""}`}>
                {/* Panel lateral de filtros */}
                <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)}>
                    <Filters
                        filters={filters}
                        onFilterChange={handleFilterChange}
                        genres={genres}
                        platforms={platforms}
                        publishers={publishers}
                        releaseYears={releaseYears}
                        requirementsLevels={requirementsLevels}
                        onClear={() => {
                            setFilters(INITIAL_FILTERS);
                            setPage(1);
                        }}
                    />
                </Sidebar>

                {/* Área principal: contador, chips de filtros activos, grilla de tarjetas y paginación */}
                <div className="catalog-content" style={{ position: "relative" }}>
                    {loading && <LoadingBar variant="top" />}

                    <p className="pagination-numbers">
                        {loading ? "Cargando catálogo..." : `Mostrando ${start}-${end} de ${total} juegos`}
                    </p>

                    <ActiveFilters
                        filters={filters}
                        genres={genres}
                        platforms={platforms}
                        publishers={publishers}
                        requirementsLevels={requirementsLevels}
                        onFilterChange={handleFilterChange}
                        onClearAll={() => {
                            setFilters({ ...INITIAL_FILTERS, sort: filters.sort });
                            setPage(1);
                        }}
                    />

                    {loading ? (
                        <LoadingBar 
                            variant="catalog" 
                            message="Sincronizando catálogo de juegos" 
                            cardsCount={8} 
                        />
                    ) : games.length === 0 ? (
                        <div className="no-results glass-panel">
                            <p>No se encontraron juegos que coincidan con tu búsqueda.</p>
                        </div>
                    ) : (
                        <div className="catalog-grid">
                            {games.map((game, index) => (
                                <GameCard
                                    key={game.id}
                                    game={game}
                                    index={index}
                                />
                            ))}
                        </div>
                    )}

                    {!loading && totalPages > 1 && (
                        <CatalogPagination
                            page={page}
                            totalPages={totalPages}
                            start={start}
                            end={end}
                            total={total}
                            onPageChange={setPage}
                        />
                    )}
                </div>
            </div>
        </>
    );
};

export default Games;