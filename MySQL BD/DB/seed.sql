-- ===========================================
-- GAMESTORE V2
-- Seed Database
-- ===========================================

-- Requirements Levels

-- Platforms

-- Genres

-- Publishers

-- Games

-- Game Genres

-- Game Platforms

-- ===========================================
-- REQUIREMENTS LEVELS
-- ===========================================

INSERT INTO requirements_levels (name, slug)
VALUES
('Low', 'low'),
('Medium', 'medium'),
('High', 'high');

-- ===========================================
-- PLATFORMS
-- ===========================================

INSERT INTO platforms (name, slug, display_order)
VALUES
('PC', 'pc', 1),
('PlayStation 5', 'playstation-5', 2),
('Xbox Series X/S', 'xbox-series-xs', 3),
('Nintendo Switch', 'nintendo-switch', 4);

-- ===========================================
-- GENRES
-- ===========================================

INSERT INTO genres (name, slug)
VALUES
('Action', 'action'),
('Adventure', 'adventure'),
('RPG', 'rpg'),
('Open World', 'open-world'),
('Soulslike', 'soulslike'),
('Shooter', 'shooter'),
('Horror', 'horror'),
('Strategy', 'strategy'),
('Simulation', 'simulation'),
('Sports', 'sports'),
('Racing', 'racing'),
('Indie', 'indie'),
('Sandbox', 'sandbox'),
('Survival', 'survival'),
('Hack and Slash', 'hack-and-slash'),
('Platformer', 'platformer');

-- ===========================================
-- PUBLISHERS
-- ===========================================

INSERT INTO publishers (name, slug)
VALUES
('Bandai Namco Entertainment', 'bandai-namco-entertainment'),
('Rockstar Games', 'rockstar-games'),
('CD Projekt Red', 'cd-projekt-red'),
('Electronic Arts', 'electronic-arts'),
('Ubisoft', 'ubisoft'),
('Bethesda Softworks', 'bethesda-softworks'),
('Capcom', 'capcom'),
('Square Enix', 'square-enix'),
('FromSoftware', 'fromsoftware'),
('Larian Studios', 'larian-studios');

