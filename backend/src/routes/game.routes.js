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
    "/",
    gameController.getGames
);
router.get(
    "/search",
    upload.single("image"),
    gameController.searchGames
);
router.get("/genres",
    gameController.getGenres
);
router.get("/platforms",
    gameController.getPlatforms
)
router.get("/publishers",
    gameController.getPublishers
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
    upload.single("image"),
    gameController.createGame
);
router.put(
    "/:id",
    authenticate,
    requireRole("ADMIN"),
    (req, res, next) => {
        upload.single("image")(req, res, (err) => {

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
router.delete(
    "/:id",
    authenticate,
    requireRole("ADMIN"),
    gameController.deleteGame
);


module.exports = router;