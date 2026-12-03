-- ============================================================================
-- GAMESTORE V2 - Esquema completo de base de datos (MySQL 8.0+)
-- ============================================================================
-- Este script crea toda la estructura relacional alineada con el backend V2:
--   1. Autenticación local y social (OAuth)         -> users
--   2. Catálogos auxiliares del sistema             -> requirements_levels, platforms, genres, publishers
--   3. Catálogo de videojuegos y multimedia         -> games, game_genres, game_platforms, game_images, game_trailers
--   4. Carrito de compras por usuario               -> carts, cart_items
--   5. Órdenes, licencias digitales y pagos (Wompi) -> purchases, purchase_items, payments
-- ============================================================================

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

-- Descomenta las dos líneas siguientes si deseas crear y seleccionar la BD desde cero:
-- CREATE DATABASE IF NOT EXISTS `gamestore_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
-- USE `gamestore_db`;

-- ============================================================================
-- 1. USUARIOS (Autenticación local y OAuth)
-- ============================================================================

-- Almacena cuentas de clientes y administradores.
-- `password_hash` permite NULL para usuarios registrados únicamente mediante Google OAuth.
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del usuario',
  `username` varchar(100) NOT NULL COMMENT 'Nombre visible del usuario',
  `email` varchar(150) NOT NULL COMMENT 'Correo electrónico único para inicio de sesión',
  `password_hash` varchar(255) DEFAULT NULL COMMENT 'Hash bcrypt de la contraseña (NULL si es cuenta social)',
  `role` enum('CLIENT','ADMIN') NOT NULL DEFAULT 'CLIENT' COMMENT 'Rol de acceso en la plataforma',
  `auth_provider` varchar(50) DEFAULT 'local' COMMENT 'Proveedor de autenticación (local, google, etc.)',
  `provider_id` varchar(255) DEFAULT NULL COMMENT 'ID único del usuario en el proveedor OAuth externo',
  `avatar_url` varchar(500) DEFAULT NULL COMMENT 'URL de la foto de perfil del usuario',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de registro',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Última actualización del perfil',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_provider` (`auth_provider`,`provider_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================================
-- 2. CATÁLOGOS AUXILIARES DE VIDEOJUEGOS
-- ============================================================================

-- Niveles de requerimientos de hardware (1: Bajo, 2: Medio, 3: Alto, 4: Ultra).
DROP TABLE IF EXISTS `requirements_levels`;
CREATE TABLE `requirements_levels` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID del nivel de requerimientos',
  `name` varchar(50) NOT NULL COMMENT 'Nombre visible del nivel (ej. Low, Medium, High)',
  `slug` varchar(50) NOT NULL COMMENT 'Identificador amigable para filtros en URL',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_requirements_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Plataformas soportadas por la tienda (PC, PS5, Xbox Series X/S, Nintendo Switch, etc.).
DROP TABLE IF EXISTS `platforms`;
CREATE TABLE `platforms` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID de la plataforma',
  `name` varchar(100) NOT NULL COMMENT 'Nombre de la plataforma',
  `slug` varchar(100) NOT NULL COMMENT 'Slug único usado en filtros de catálogo',
  `display_order` int NOT NULL DEFAULT '0' COMMENT 'Orden de aparición en filtros y tarjetas',
  `is_active` tinyint(1) NOT NULL DEFAULT '1' COMMENT 'Indica si la plataforma está activa en el catálogo',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_platforms_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Géneros de videojuegos (Action, RPG, Soulslike, Indie, etc.).
DROP TABLE IF EXISTS `genres`;
CREATE TABLE `genres` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID del género',
  `name` varchar(100) NOT NULL COMMENT 'Nombre del género',
  `slug` varchar(100) NOT NULL COMMENT 'Slug único usado en filtros y búsquedas',
  `is_active` tinyint(1) NOT NULL DEFAULT '1' COMMENT 'Indica si el género está activo',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_genres_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Editoras / distribuidoras de videojuegos (Capcom, Rockstar Games, FromSoftware, etc.).
DROP TABLE IF EXISTS `publishers`;
CREATE TABLE `publishers` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID de la distribuidora',
  `name` varchar(150) NOT NULL COMMENT 'Nombre oficial de la distribuidora',
  `slug` varchar(150) NOT NULL COMMENT 'Slug único usado en filtros de catálogo',
  `is_active` tinyint(1) NOT NULL DEFAULT '1' COMMENT 'Indica si la distribuidora está activa',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_publishers_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================================
-- 3. CATÁLOGO DE VIDEOJUEGOS Y TABLAS RELACIONADAS
-- ============================================================================

-- Tabla principal de videojuegos (metadatos generales independientes de la plataforma).
-- El precio, stock y portada específica viven en `game_platforms`, y los géneros en `game_genres`.
DROP TABLE IF EXISTS `games`;
CREATE TABLE `games` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador único del videojuego',
  `title` varchar(150) NOT NULL COMMENT 'Título del videojuego',
  `description` text COMMENT 'Sinopsis o descripción detallada del juego',
  `age_rating` varchar(20) DEFAULT NULL COMMENT 'Clasificación por edad (ej. 3+, 7+, 12+, 16+, 18+)',
  `slug` varchar(160) NOT NULL COMMENT 'Identificador único legible para URLs',
  `developer` varchar(150) DEFAULT NULL COMMENT 'Estudio desarrollador del juego',
  `release_year` smallint DEFAULT NULL COMMENT 'Año de lanzamiento del juego',
  `publisher_id` int DEFAULT NULL COMMENT 'FK hacia la distribuidora en `publishers`',
  `requirements_level_id` int DEFAULT NULL COMMENT 'FK hacia el nivel de requerimientos en `requirements_levels`',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de alta en el catálogo',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Última edición del registro',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_games_slug` (`slug`),
  KEY `idx_games_title` (`title`),
  KEY `idx_games_release_year` (`release_year`),
  KEY `fk_games_publisher` (`publisher_id`),
  KEY `fk_games_requirements` (`requirements_level_id`),
  CONSTRAINT `fk_games_publisher` FOREIGN KEY (`publisher_id`) REFERENCES `publishers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_games_requirements` FOREIGN KEY (`requirements_level_id`) REFERENCES `requirements_levels` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Relación N:M entre videojuegos y géneros.
DROP TABLE IF EXISTS `game_genres`;
CREATE TABLE `game_genres` (
  `game_id` int NOT NULL COMMENT 'FK al videojuego',
  `genre_id` int NOT NULL COMMENT 'FK al género',
  PRIMARY KEY (`game_id`,`genre_id`),
  KEY `fk_gamegenres_genre` (`genre_id`),
  CONSTRAINT `fk_gamegenres_game` FOREIGN KEY (`game_id`) REFERENCES `games` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_gamegenres_genre` FOREIGN KEY (`genre_id`) REFERENCES `genres` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Variantes vendibles de un videojuego por plataforma (precio, inventario y portada).
-- Tanto `cart_items` como `purchase_items` referencian el `id` de esta tabla (`game_platform_id`).
DROP TABLE IF EXISTS `game_platforms`;
CREATE TABLE `game_platforms` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID único de la variante juego-plataforma (`gamePlatformId`)',
  `game_id` int NOT NULL COMMENT 'FK al videojuego en `games`',
  `platform_id` int NOT NULL COMMENT 'FK a la plataforma en `platforms`',
  `price` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT 'Precio de venta para esta plataforma (COP)',
  `stock` int NOT NULL DEFAULT '0' COMMENT 'Unidades/licencias disponibles en inventario',
  `cover_image_url` varchar(500) DEFAULT NULL COMMENT 'URL de la imagen de portada para esta plataforma',
  `display_order` int NOT NULL DEFAULT '0' COMMENT 'Orden preferente al listar plataformas del juego',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_game_platform` (`game_id`,`platform_id`),
  KEY `fk_gameplatforms_platform` (`platform_id`),
  KEY `idx_gameplatforms_stock` (`stock`),
  KEY `idx_gameplatforms_price` (`price`),
  CONSTRAINT `fk_gameplatforms_game` FOREIGN KEY (`game_id`) REFERENCES `games` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_gameplatforms_platform` FOREIGN KEY (`platform_id`) REFERENCES `platforms` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Galería de capturas e imágenes adicionales de cada videojuego.
DROP TABLE IF EXISTS `game_images`;
CREATE TABLE `game_images` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID de la imagen',
  `game_id` int NOT NULL COMMENT 'FK al videojuego',
  `image_url` varchar(500) NOT NULL COMMENT 'URL de la imagen (Cloudinary o externa)',
  `display_order` int NOT NULL DEFAULT '0' COMMENT 'Orden en el carrusel multimedia',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_gameimages_game_order` (`game_id`,`display_order`),
  CONSTRAINT `fk_gameimages_game` FOREIGN KEY (`game_id`) REFERENCES `games` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Tráilers de video (principalmente YouTube) asociados a cada videojuego.
DROP TABLE IF EXISTS `game_trailers`;
CREATE TABLE `game_trailers` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID del tráiler',
  `game_id` int NOT NULL COMMENT 'FK al videojuego',
  `provider` varchar(50) NOT NULL DEFAULT 'youtube' COMMENT 'Plataforma de video (por defecto youtube)',
  `video_id` varchar(100) NOT NULL COMMENT 'Identificador de 11 caracteres del video en YouTube',
  `thumbnail_url` varchar(500) DEFAULT NULL COMMENT 'URL de la miniatura del video',
  `display_order` int NOT NULL DEFAULT '0' COMMENT 'Orden en el carrusel multimedia',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_gametrailers_game_order` (`game_id`,`display_order`),
  CONSTRAINT `fk_gametrailers_game` FOREIGN KEY (`game_id`) REFERENCES `games` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================================
-- 4. CARRITO DE COMPRAS
-- ============================================================================

-- Carrito activo único por usuario (`UNIQUE user_id`).
DROP TABLE IF EXISTS `carts`;
CREATE TABLE `carts` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID del carrito',
  `user_id` int NOT NULL COMMENT 'FK al usuario propietario del carrito',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_carts_user` (`user_id`),
  CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Líneas de productos agregados a cada carrito, apuntando a la variante en `game_platforms`.
DROP TABLE IF EXISTS `cart_items`;
CREATE TABLE `cart_items` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID del ítem en el carrito',
  `cart_id` int NOT NULL COMMENT 'FK al carrito padre',
  `game_platform_id` int NOT NULL COMMENT 'FK a la variante juego-plataforma elegida',
  `quantity` int NOT NULL DEFAULT '1' COMMENT 'Cantidad de licencias seleccionadas',
  `unit_price` decimal(10,2) NOT NULL COMMENT 'Precio unitario capturado al añadir al carrito',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cart_game_platform` (`cart_id`,`game_platform_id`),
  KEY `fk_cartitem_game_platform` (`game_platform_id`),
  CONSTRAINT `fk_cartitem_cart` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cartitem_game_platform` FOREIGN KEY (`game_platform_id`) REFERENCES `game_platforms` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================================
-- 5. COMPRAS, CLAVES DIGITALES Y PAGOS (WOMPI)
-- ============================================================================

-- Encabezado de órdenes completadas por los usuarios.
DROP TABLE IF EXISTS `purchases`;
CREATE TABLE `purchases` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'Número/ID de la orden de compra',
  `user_id` int NOT NULL COMMENT 'FK al usuario comprador',
  `total` decimal(10,2) NOT NULL COMMENT 'Monto total pagado por la orden',
  `status` enum('PENDING','COMPLETED','CANCELLED') NOT NULL DEFAULT 'COMPLETED' COMMENT 'Estado de la orden',
  `purchase_date` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora de la compra',
  PRIMARY KEY (`id`),
  KEY `idx_purchase_user` (`user_id`),
  KEY `idx_purchase_date` (`purchase_date`),
  CONSTRAINT `fk_purchase_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Detalle de videojuegos adquiridos en cada compra junto con sus claves digitales generadas.
DROP TABLE IF EXISTS `purchase_items`;
CREATE TABLE `purchase_items` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID de la línea de compra',
  `purchase_id` int NOT NULL COMMENT 'FK a la orden en `purchases`',
  `game_platform_id` int NOT NULL COMMENT 'FK a la variante juego-plataforma comprada',
  `quantity` int NOT NULL COMMENT 'Cantidad de licencias adquiridas',
  `unit_price` decimal(10,2) NOT NULL COMMENT 'Precio unitario al momento de la compra',
  `subtotal` decimal(10,2) NOT NULL COMMENT 'Subtotal de la línea (`quantity * unit_price`)',
  `digital_key` text COMMENT 'Clave(s) digital(es) generada(s) para el usuario, separadas por coma',
  PRIMARY KEY (`id`),
  KEY `fk_purchaseitem_purchase` (`purchase_id`),
  KEY `fk_purchaseitem_game_platform` (`game_platform_id`),
  CONSTRAINT `fk_purchaseitem_game_platform` FOREIGN KEY (`game_platform_id`) REFERENCES `game_platforms` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_purchaseitem_purchase` FOREIGN KEY (`purchase_id`) REFERENCES `purchases` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Registro de transacciones e intenciones de pago gestionadas con la pasarela Wompi.
DROP TABLE IF EXISTS `payments`;
CREATE TABLE `payments` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID interno del pago',
  `purchase_id` int DEFAULT NULL COMMENT 'FK opcional a la compra generada tras aprobar el pago',
  `transaction_id` varchar(100) NOT NULL COMMENT 'Identificador de transacción generado/reportado',
  `user_id` int NOT NULL COMMENT 'FK al usuario que inicia el pago',
  `amount` decimal(10,2) NOT NULL COMMENT 'Monto total de la transacción',
  `payment_method` varchar(50) DEFAULT NULL COMMENT 'Método de pago utilizado (tarjeta, PSE, Nequi, etc.)',
  `status` enum('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING' COMMENT 'Estado del pago',
  `reference_code` varchar(100) NOT NULL COMMENT 'Código de referencia único usado en firma e idempotencia Wompi',
  `currency` varchar(10) NOT NULL DEFAULT 'COP' COMMENT 'Moneda de la transacción',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de creación de la intención de pago',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_payments_reference` (`reference_code`),
  KEY `fk_payments_user` (`user_id`),
  KEY `fk_payments_purchase` (`purchase_id`),
  CONSTRAINT `fk_payments_purchase` FOREIGN KEY (`purchase_id`) REFERENCES `purchases` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_payments_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;
/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;
