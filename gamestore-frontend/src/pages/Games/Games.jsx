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

const INITIAL_FILTERS = {
    genre: "",
    platform: "",
    maxPrice: "",
    publisher: "",
    releaseYear: "",
    requirement: "",
    sort: "newest"
};

const Games = () => {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState(INITIAL_FILTERS);

    const [genres, setGenres] = useState([]);
    const [platforms, setPlatforms] = useState([]);
    const [publishers, setPublishers] = useState([]);
    const [releaseYears, setReleaseYears] = useState([]);
    const [requirementsLevels, setRequirementsLevels] = useState([]);

    const [page, setPage] = useState(1);
    const limit = 12;
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const start = (page - 1) * limit + 1;
    const end = Math.min(page * limit, total);

    const handleFilterChange = (name, value) => {
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
        setPage(1);
    };

    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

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

    useEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }, [page]);

    return (
        <>
            <CatalogHeader
                search={search}
                onSearchChange={setSearch}
                onSearchSubmit={handleSearch}
                sidebarOpen={sidebarOpen}
                onToggleSidebar={toggleSidebar}
            />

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
                            setFilters(INITIAL_FILTERS);
                            setPage(1);
                        }}
                    />
                </Sidebar>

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