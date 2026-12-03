-- ============================================================================
-- GAMESTORE V2 - Datos iniciales (Seed)
-- ============================================================================
-- Ejecutar después de `gamestore_db.sql` para poblar los catálogos base
-- necesarios para crear videojuegos y usar los filtros de la tienda:
--   - requirements_levels (niveles de requerimientos)
--   - platforms           (plataformas de venta)
--   - genres              (géneros de videojuegos)
--   - publishers          (distribuidoras / editoras)
-- ============================================================================

-- ===========================================
-- 1. NIVELES DE REQUERIMIENTOS (requirements_levels)
-- Nota: En el backend (`game.repository.js`), los filtros se mapean por ID:
--       1 = bajo, 2 = medio, 3 = alto, 4 = ultra.
-- ===========================================

INSERT INTO requirements_levels (name, slug)
VALUES
('Low', 'low'),
('Medium', 'medium'),
('High', 'high'),
('Ultra', 'ultra');

-- ===========================================
-- 2. PLATAFORMAS (platforms)
-- `display_order` controla el orden en el catálogo y las tarjetas.
-- ===========================================

INSERT INTO platforms (name, slug, display_order)
VALUES
('PC', 'pc', 1),
('PlayStation 5', 'playstation-5', 2),
('Xbox Series X/S', 'xbox-series-xs', 3),
('Nintendo Switch', 'nintendo-switch', 4);

-- ===========================================
-- 3. GÉNEROS (genres)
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
-- 4. DISTRIBUIDORAS / EDITORAS (publishers)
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
