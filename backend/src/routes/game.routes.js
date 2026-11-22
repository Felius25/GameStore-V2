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

router.get(
    "/external/search",
    authenticate,
    requireRole("ADMIN"),
    gameController.searchExternalGames
);
router.get(
    "/external/:appId",
    authenticate,
    requireRole("ADMIN"),
    gameController.getExternalGameDetails
);
router.get(
    "/search",
    gameController.searchGames
);
router.get("/genres",
    gameController.getGenres
);
router.post(
    "/genres",
    authenticate,
    requireRole("ADMIN"),
    gameController.createGenre
);
router.get("/platforms",
    gameController.getPlatforms
)
router.get("/publishers",
    gameController.getPublishers
);
router.post(
    "/publishers",
    authenticate,
    requireRole("ADMIN"),
    gameController.createPublisher
);
router.get(
    "/release-years",
    gameController.getReleaseYears
);
router.get(
    "/requirements",
    gameController.getRequirements  
);
router.get(
    "/popular",
    gameController.getPopularGames
);
router.get(
    "/recent",
    gameController.getRecentGames
);
router.get(
    "/",
    gameController.getGames
);

router.get(
    "/:id",
    gameController.getGameById
);
router.get(
    "/:id/recommendations",
    gameController.getRecommendedGames
)

router.post(
    "/",
    authenticate,
    requireRole("ADMIN"),
    upload.any(),
    gameController.createGame
);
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
router.patch(
    "/:id/stock",
    authenticate,
    requireRole("ADMIN"),
    gameController.addGameStock
);
router.delete(
    "/:id",
    authenticate,
    requireRole("ADMIN"),
    gameController.deleteGame
);


module.exports = router;