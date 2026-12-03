/**
 * @file CartItem.jsx
 * @description Tarjeta individual de un videojuego dentro del carrito de compras.
 * Muestra la portada, plataforma, géneros, disponibilidad, controles de cantidad,
 * subtotal calculado y botón de eliminación.
 */

import { useState } from "react";
import { Link } from "react-router-dom";
import { formatCurrency } from "../../utils/formatCurrency";
import PlatformIcon from "../PlatformIcon/PlatformIcon";
import { FaTrashAlt, FaGamepad } from "react-icons/fa";

/**
 * Renderiza un ítem del carrito con controles interactivos para actualizar su cantidad o quitarlo.
 *
 * @param {Object} props
 * @param {Object} props.item - Datos del producto en el carrito (id, gameId, title, coverImage, unit_price, quantity, subtotal, stock, platformName, genres).
 * @param {Function} props.onUpdate - Callback `(itemId, newQuantity)` para actualizar la cantidad.
 * @param {Function} props.onDelete - Callback `(itemId)` para eliminar el ítem del carrito.
 * @param {boolean} [props.isUpdating=false] - Deshabilita controles mientras hay una actualización en curso.
 * @returns {JSX.Element}
 */
const CartItem = ({ item, onUpdate, onDelete, isUpdating = false }) => {
    // Controla el fallback al ícono genérico si falla la carga de la portada
    const [imgError, setImgError] = useState(false);
    // Verifica si el ítem tiene ID de juego válido para enlazar a su página de detalles
    const hasGameLink = Boolean(item.gameId);
    // Impide incrementar la cantidad cuando se alcanza el stock disponible
    const isMaxStock = item.stock && item.quantity >= item.stock;

    return (
        <div className="cart-item-card glass-panel">
            {/* Imagen de portada del juego */}
            <div className="cart-item-image-wrapper">
                {hasGameLink ? (
                    <Link to={`/games/${item.gameId}`} className="cart-image-link" title={`Ver detalles de ${item.title}`}>
                        {item.coverImage && !imgError ? (
                            <img
                                src={item.coverImage}
                                alt={item.title}
                                className="cart-item-img"
                                onError={() => setImgError(true)}
                                loading="lazy"
                            />
                        ) : (
                            <div className="cart-item-img-placeholder">
                                <FaGamepad className="placeholder-icon" />
                            </div>
                        )}
                    </Link>
                ) : (
                    <div className="cart-image-link">
                        {item.coverImage && !imgError ? (
                            <img
                                src={item.coverImage}
                                alt={item.title}
                                className="cart-item-img"
                                onError={() => setImgError(true)}
                                loading="lazy"
                            />
                        ) : (
                            <div className="cart-item-img-placeholder">
                                <FaGamepad className="placeholder-icon" />
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Información del juego */}
            <div className="cart-item-info">
                <div className="cart-item-header">
                    {hasGameLink ? (
                        <Link to={`/games/${item.gameId}`} className="cart-item-title-link">
                            <h3 className="cart-item-title">{item.title}</h3>
                        </Link>
                    ) : (
                        <h3 className="cart-item-title">{item.title}</h3>
                    )}

                    <div className="cart-item-badges">
                        {item.platformName && (
                            <span className="cart-platform-badge">
                                <PlatformIcon platform={item.platformName} />
                                <span className="platform-text">{item.platformName}</span>
                            </span>
                        )}

                        {item.genres && (
                            <div className="cart-genres-list">
                                {item.genres.split(", ").slice(0, 2).map((genre, idx) => (
                                    <span key={idx} className="cart-genre-tag">
                                        {genre}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="cart-item-pricing-meta">
                    <span className="unit-price-label">
                        Precio unitario: <strong>{formatCurrency(item.unit_price)}</strong>
                    </span>
                    {item.stock !== undefined && (
                        <span className={`stock-status-pill ${item.stock <= 3 ? "low-stock" : ""}`}>
                            {item.stock <= 3 ? `¡Solo quedan ${item.stock} disponibles!` : "Licencia Digital Inmediata"}
                        </span>
                    )}
                </div>
            </div>

            {/* Controles de cantidad, subtotal y eliminación */}
            <div className="cart-item-actions">
                <div className="quantity-control-group">
                    <div className="quantity-selector">
                        <button
                            type="button"
                            className="qty-btn"
                            onClick={() => onUpdate(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1 || isUpdating}
                            title="Disminuir cantidad"
                            aria-label="Disminuir cantidad"
                        >
                            -
                        </button>
                        <span className="qty-number">{item.quantity}</span>
                        <button
                            type="button"
                            className="qty-btn"
                            onClick={() => onUpdate(item.id, item.quantity + 1)}
                            disabled={isMaxStock || isUpdating}
                            title={isMaxStock ? "Alcanzaste el límite de stock" : "Aumentar cantidad"}
                            aria-label="Aumentar cantidad"
                        >
                            +
                        </button>
                    </div>
                    {isMaxStock && (
                        <span className="max-stock-notice">Máx. disponible</span>
                    )}
                </div>

                <div className="cart-item-subtotal">
                    <span className="subtotal-label">Subtotal</span>
                    <span className="subtotal-price">{formatCurrency(item.subtotal)}</span>
                </div>

                <button
                    type="button"
                    className="cart-remove-btn danger-btn"
                    onClick={() => onDelete(item.id)}
                    title="Eliminar del carrito"
                    aria-label={`Eliminar ${item.title} del carrito`}
                >
                    <FaTrashAlt className="remove-icon" />
                    <span className="remove-text">Eliminar</span>
                </button>
            </div>
        </div>
    );
};

export default CartItem;
