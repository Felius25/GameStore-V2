/**
 * Rutas del catálogo de videojuegos (montadas bajo `/api/games`).
 * Combina endpoints públicos de consulta/búsqueda/filtros con endpoints administrativos
 * para importar datos externos, gestionar catálogos auxiliares y administrar juegos e inventario.
 */

const express = require("express");

const router = express.Router();

const gameController =
require("../controllers/game.controller");

const {
    authenticate
} = require(
    "../middlewares/auth.middleware"
);

const {
    requireRole
} = require(
    "../middlewares/role.middleware"
);

const upload =
require("../middlewares/upload.middleware");

// GET /api/games/external/search — [ADMIN] Busca videojuegos en la API externa (ej. Steam) para importación
router.get(
    "/external/search",
    authenticate,
    requireRole("ADMIN"),
    gameController.searchExternalGames
);
// GET /api/games/external/:appId — [ADMIN] Obtiene los detalles de un videojuego externo por su `appId`
router.get(
    "/external/:appId",
    authenticate,
    requireRole("ADMIN"),
    gameController.getExternalGameDetails
);
// GET /api/games/search — [Público] Busca y filtra videojuegos del catálogo local
router.get(
    "/search",
    gameController.searchGames
);
// GET /api/games/genres — [Público] Lista todos los géneros disponibles
router.get("/genres",
    gameController.getGenres
);
// POST /api/games/genres — [ADMIN] Crea un nuevo género en el catálogo
router.post(
    "/genres",
    authenticate,
    requireRole("ADMIN"),
    gameController.createGenre
);
// GET /api/games/platforms — [Público] Lista todas las plataformas disponibles
router.get("/platforms",
    gameController.getPlatforms
)
// GET /api/games/publishers — [Público] Lista todos los publishers (editores/distribuidores)
router.get("/publishers",
    gameController.getPublishers
);
// POST /api/games/publishers — [ADMIN] Crea un nuevo publisher en el catálogo
router.post(
    "/publishers",
    authenticate,
    requireRole("ADMIN"),
    gameController.createPublisher
);
// GET /api/games/release-years — [Público] Obtiene los años de lanzamiento disponibles para filtros
router.get(
    "/release-years",
    gameController.getReleaseYears
);
// GET /api/games/requirements — [Público] Obtiene los requisitos del sistema registrados
router.get(
    "/requirements",
    gameController.getRequirements  
);
// GET /api/games/popular — [Público] Lista los videojuegos más populares
router.get(
    "/popular",
    gameController.getPopularGames
);
// GET /api/games/recent — [Público] Lista los videojuegos agregados recientemente
router.get(
    "/recent",
    gameController.getRecentGames
);
// GET /api/games — [Público] Obtiene el listado general del catálogo de videojuegos
router.get(
    "/",
    gameController.getGames
);

// GET /api/games/:id — [Público] Obtiene el detalle completo de un videojuego por su ID
// (declarado después de las rutas estáticas para evitar colisiones de enrutamiento)
router.get(
    "/:id",
    gameController.getGameById
);
// GET /api/games/:id/recommendations — [Público] Obtiene videojuegos recomendados relacionados con `:id`
router.get(
    "/:id/recommendations",
    gameController.getRecommendedGames
)

// POST /api/games — [ADMIN] Crea un nuevo videojuego y sube sus imágenes a Cloudinary
router.post(
    "/",
    authenticate,
    requireRole("ADMIN"),
    upload.any(),
    gameController.createGame
);
// PUT /api/games/:id — [ADMIN] Actualiza un videojuego existente y sus imágenes,
// envolviendo Multer para capturar y reportar errores de carga antes del controlador
router.put(
    "/:id",
    authenticate,
    requireRole("ADMIN"),
    (req, res, next) => {
        upload.any()(req, res, (err) => {

            if (err) {
                console.error("ERROR MULTER:");
                console.error(err);
                return res.status(500).json(err);
            }

            next();
        });
    },
    gameController.updateGame
);
// PATCH /api/games/:id/stock — [ADMIN] Incrementa o actualiza el stock disponible de un videojuego
router.patch(
    "/:id/stock",
    authenticate,
    requireRole("ADMIN"),
    gameController.addGameStock
);
// DELETE /api/games/:id — [ADMIN] Elimina un videojuego del catálogo por su ID
router.delete(
    "/:id",
    authenticate,
    requireRole("ADMIN"),
    gameController.deleteGame
);


module.exports = router;