import {
    useEffect,
    useState
}
from "react";

import { FaFilter } from "react-icons/fa";

import {
    getGames,
    searchGames,
    getGenres,
    getPlatforms,
    getPublishers,
    getReleaseYears,
    getRequirements
}
from "../../api/game.api";

import GameCard
from "../../components/GameCard/GameCard";

import Sidebar
from "../../components/Sidebar/Siderbar";

import Filters
from "../../components/FilterGames/FilterGames";

import "./Games.css"

const Games = () => {

    const handleFilterChange = (name, value) => {
    setFilters(prev => ({
        ...prev,
        [name]: value
    }));
    setPage(1);
};

    const [games, setGames] =
    useState([]);

    const [loading, setLoading] =
    useState(true);

    const [search, setSearch] =
    useState("");

    const [filters, setFilters] = useState({
        genre: "",
        platform: "",
        maxPrice: "",
        publisher: "",
        releaseYear: "",
        requirement: "",
        sort: "newest"
    });

    const [genres, setGenres] = useState([]);
    const [platforms, setPlatforms] = useState([]);
    const [publishers, setPublishers] = useState([]);
    const [releaseYears, setReleaseYears] = useState([]);
    const [requirementsLevels, setRequirementsLevels] = useState([]);

    const [page, setPage] = useState(1);
    const limit = 12;
    const [totalPages, setTotalPages] = useState(1)

    const [total, setTotal] = useState(0);
    const start = (page - 1) * limit + 1;
    const end = Math.min(page * limit, total);

    const [sidebarOpen, setSidebarOpen] = useState(true);

    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const handleSearch =
            async () => {

                try {

                    const data =
                    await searchGames(
                        search
                    );

                    setGames(data);
                    setTotal(data.total);
                    setTotalPages(data.totalPages);

                } catch (error) {

                    console.error(
                        error
                    );
                }
            };

    const fetchCatalog = async (apiFunction, setter) => {
        try {
            setter(await apiFunction());
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchCatalog(getGenres, setGenres);
        fetchCatalog(getPlatforms, setPlatforms);
        fetchCatalog(getPublishers, setPublishers);
        fetchCatalog(getReleaseYears, setReleaseYears);
        fetchCatalog(getRequirements, setRequirementsLevels);
    }, []);

    useEffect(() => {

        const loadGames =
        async () => {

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

                console.error(error)

                console.error(
                    error.response?.data
                );

            } finally {

                setLoading(false);
            }

        };
        
        loadGames();

    }, [filters, page, search]);

    useEffect(()=>{
        window.scrollTo({
            top:0,
            behavior:"smooth"
        });
    },[page]);

    if (loading) {

        return (
            <div className="game-card skeleton">
                <div className="skeleton-image"></div>

                <div className="skeleton-title"></div>

                <div className="skeleton-price"></div>
            </div>
        );
    }

    const activeFiltersCount = Object.entries(filters).filter(([key, value]) => key !== "sort" && value !== "").length;

    return (

        <>
        <div className="catalog-header">
                <div className="catalog-title-container">
                    <h1>Catálogo</h1>
                    <button className="toggle-filters-btn" onClick={toggleSidebar}>
                        <FaFilter /> {sidebarOpen ? "Ocultar Filtros" : "Mostrar Filtros"}
                    </button>
                </div>
                
                <div className="search-box">
                    <input 
                        type="text"
                        placeholder="Buscar juego..."
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                    />
                    <button
                        onClick={handleSearch}
                        className="search-btn"
                    >
                        Buscar
                    </button>
                </div>
            </div>
            
        
        <div className={`catalog-container ${!sidebarOpen ? "sidebar-collapsed" : ""}`}>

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
                    setFilters({
                        genre: "",
                        platform: "",
                        maxPrice: "",
                        publisher: "",
                        releaseYear: "",
                        requirement: "",
                        sort: "newest"
                    });
                    setPage(1);
                }}
            />

             </Sidebar>


            <div className="catalog-content">

                <p className="pagination-numbers">
                        Mostrando {start}-{end} de {total} juegos
                    </p>

                {activeFiltersCount > 0 && (
                    <div className="active-filters-container">
                        <span className="active-filters-title">Filtros activos:</span>
                        <div className="active-filters-list">
                            {filters.genre && (
                                <div className="filter-chip">
                                    <span>Género: {genres.find(g => g.slug === filters.genre)?.name || filters.genre}</span>
                                    <button className="filter-chip-remove" onClick={() => handleFilterChange("genre", "")}>&times;</button>
                                </div>
                            )}
                            {filters.platform && (
                                <div className="filter-chip">
                                    <span>Plataforma: {platforms.find(p => p.slug === filters.platform)?.name || filters.platform}</span>
                                    <button className="filter-chip-remove" onClick={() => handleFilterChange("platform", "")}>&times;</button>
                                </div>
                            )}
                            {filters.maxPrice && (
                                <div className="filter-chip">
                                    <span>Precio Máx: {filters.maxPrice} $</span>
                                    <button className="filter-chip-remove" onClick={() => handleFilterChange("maxPrice", "")}>&times;</button>
                                </div>
                            )}
                            {filters.publisher && (
                                <div className="filter-chip">
                                    <span>Editorial: {publishers.find(pub => pub.slug === filters.publisher)?.name || filters.publisher}</span>
                                    <button className="filter-chip-remove" onClick={() => handleFilterChange("publisher", "")}>&times;</button>
                                </div>
                            )}
                            {filters.releaseYear && (
                                <div className="filter-chip">
                                    <span>Año: {filters.releaseYear}</span>
                                    <button className="filter-chip-remove" onClick={() => handleFilterChange("releaseYear", "")}>&times;</button>
                                </div>
                            )}
                            {filters.requirement && (
                                <div className="filter-chip">
                                    <span>Requisito: {requirementsLevels.find(req => req.slug === filters.requirement)?.name || filters.requirement}</span>
                                    <button className="filter-chip-remove" onClick={() => handleFilterChange("requirement", "")}>&times;</button>
                                </div>
                            )}
                            <button 
                                className="clear-all-chips-btn" 
                                onClick={() => {
                                    setFilters({
                                        genre: "",
                                        platform: "",
                                        maxPrice: "",
                                        publisher: "",
                                        releaseYear: "",
                                        requirement: "",
                                        sort: filters.sort
                                    });
                                    setPage(1);
                                }}
                            >
                                Limpiar todo
                            </button>
                        </div>
                    </div>
                )}

            {games.length === 0 ? (
                <div className="no-results glass-panel">
                    <p>No se encontraron juegos que coincidan con tu búsqueda.</p>
                </div>
            ) : (
                <div className="catalog-grid">
                    {games.map(
                        (game, index) => (
                            <GameCard
                                key={game.id}
                                game={game}
                                index={index}
                            />
                        )
                    )}
                </div>
            )}
            

            
            <div className="pagination">
                <div className="pagination-section">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(page - 1)}
                    >
                        Anterior
                    </button>
                    {Array.from({ length: totalPages }, (_, index) => (
                        <button
                            key={index + 1}
                            className={page === index + 1 ? "active-page" : ""}
                            onClick={() => setPage(index + 1)}
                        >
                            {index + 1}
                        </button>
                    ))}
                    <button
                        disabled={page === totalPages}
                        onClick={() => setPage(page + 1)}
                    >
                        Siguiente
                    </button>
                    </div>
                    <p className="pagination-numbers">
                        Mostrando {start}-{end} de {total} juegos
                    </p>
                </div>
            </div>
        </div>
    </>
    );
};

export default Games;