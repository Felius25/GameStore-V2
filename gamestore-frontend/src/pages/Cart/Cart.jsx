/**
 * @file Cart.jsx
 * @description Página del carrito de compras de GameStore.
 * Permite visualizar, actualizar cantidades, eliminar productos y finalizar la compra,
 * soportando tanto a usuarios autenticados como a visitantes en modo invitado.
 */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPurchase } from "../../api/purchase.api";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useAlert } from "../../context/AlertContext";
import CartItem from "../../components/Cart/CartItem";
import CartSummary from "../../components/Cart/CartSummary";
import { FaGamepad, FaArrowLeft, FaShoppingCart, FaUserLock } from "react-icons/fa";
import "./Cart.css";

/**
 * Componente principal de la vista del carrito.
 * Coordina el estado del carrito (vía CartContext) con el flujo de pago/checkout.
 */
const Cart = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const {
        cart,
        isLoading,
        deleteCartItemById,
        updateCartItemQty,
        clearCart,
        loadCart,
        totalQuantity
    } = useCart();
    const { success: notifySuccess, error: notifyError, info: notifyInfo } = useAlert();

    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [updatingItemId, setUpdatingItemId] = useState(null);

    /**
     * Elimina un ítem específico del carrito y muestra una notificación de resultado.
     * @param {number|string} itemId - Identificador del elemento en el carrito.
     */
    const handleDelete = async (itemId) => {
        try {
            await deleteCartItemById(itemId);
            notifySuccess("Producto eliminado del carrito", "Carrito Actualizado");
        } catch (error) {
            console.error(error);
            notifyError("No se pudo eliminar el producto", "Error");
        }
    };

    /**
     * Actualiza la cantidad de un ítem del carrito, bloqueando controles mientras responde la API.
     * @param {number|string} itemId - Identificador del elemento en el carrito.
     * @param {number} quantity - Nueva cantidad deseada (debe ser >= 1).
     */
    const handleUpdate = async (itemId, quantity) => {
        if (quantity < 1) return;
        setUpdatingItemId(itemId);
        try {
            await updateCartItemQty(itemId, quantity);
        } catch (error) {
            console.error(error);
            notifyError(
                error.message || error.response?.data?.message || "No se pudo actualizar la cantidad",
                "Error"
            );
        } finally {
            setUpdatingItemId(null);
        }
    };

    /**
     * Ejecuta el flujo de compra del carrito.
     * Si el usuario es invitado, guarda la ruta de retorno y lo redirige al login.
     * Si está autenticado, invoca el checkout y limpia el carrito si el pago es exitoso.
     */
    const handlePurchase = async () => {
        // Si no está registrado o logueado, redirigir al login guardando la intención de compra
        if (!user) {
            notifyInfo(
                "Debes iniciar sesión para realizar la compra. Tus productos están a salvo en tu carrito.",
                "Iniciar Sesión Requerido"
            );
            sessionStorage.setItem("redirect_after_login", "/cart");
            navigate("/login", { state: { from: { pathname: "/cart" } } });
            return;
        }

        setIsCheckingOut(true);
        try {
            const paymentResult = await createPurchase();
            if (paymentResult === "SUCCESS") {
                await clearCart();
                notifySuccess("¡Tu orden ha sido procesada con éxito!", "¡Compra Exitosa!");
            }
        } catch (error) {
            console.error(error);
            notifyError(
                error.response?.data?.message || "Error al procesar la compra",
                "Fallo al Comprar"
            );
            // Recarga el carrito para reflejar posibles cambios de stock o precios tras un fallo
            await loadCart();
        } finally {
            setIsCheckingOut(false);
        }
    };

    // Estado de carga inicial mientras se sincroniza el carrito
    if (isLoading) {
        return (
            <div className="cart-page-container">
                <div className="cart-loading-state">
                    <div className="cart-spinner"></div>
                    <p>Cargando tu carrito de compras...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-page-container">
            {/* Cabecera del Carrito */}
            <div className="cart-header-row">
                <div className="cart-title-wrapper">
                    <div className="cart-title-with-icon">
                        <FaShoppingCart className="cart-title-icon" />
                        <h1 className="cart-title-main">Mi Carrito</h1>
                    </div>
                    {cart.items.length > 0 && (
                        <span className="cart-badge-count">
                            {totalQuantity} {totalQuantity === 1 ? "artículo" : "artículos"}
                        </span>
                    )}
                </div>

                <Link to="/games" className="continue-shopping-link">
                    <FaArrowLeft className="back-arrow-icon" />
                    <span>Continuar comprando</span>
                </Link>
            </div>

            {/* Aviso informativo para usuarios no logueados */}
            {!user && cart.items.length > 0 && (
                <div className="cart-guest-banner glass-panel">
                    <div className="cart-guest-banner-info">
                        <FaUserLock className="cart-guest-banner-icon" />
                        <div>
                            <strong>Modo Invitado Activo:</strong> Puedes gestionar tu carrito libremente. Al hacer clic en <em>Iniciar Sesión para Comprar</em>, ingresarás a tu cuenta y tus juegos se sincronizarán al instante.
                        </div>
                    </div>
                    <Link
                        to="/login"
                        state={{ from: { pathname: "/cart" } }}
                        onClick={() => sessionStorage.setItem("redirect_after_login", "/cart")}
                        className="cart-guest-banner-btn"
                    >
                        Iniciar Sesión
                    </Link>
                </div>
            )}

            {/* Contenido: Vacío o Lista con Resumen */}
            {cart.items.length === 0 ? (
                <div className="empty-cart-message glass-panel">
                    <div className="empty-cart-icon-wrapper">
                        <FaGamepad className="empty-cart-gamepad" />
                    </div>
                    <h2>Tu carrito está vacío</h2>
                    <p className="empty-cart-subtitle">
                        Aún no has añadido ningún juego a tu inventario. Explora los últimos lanzamientos y ofertas especiales.
                    </p>
                    <Link to="/games" className="explore-catalog-btn">
                        <FaGamepad /> Explorar Catálogo Gamer
                    </Link>
                </div>
            ) : (
                <div className="cart-content-layout">
                    <div className="cart-items-list">
                        {cart.items.map((item) => (
                            <CartItem
                                key={item.id}
                                item={item}
                                onUpdate={handleUpdate}
                                onDelete={handleDelete}
                                isUpdating={updatingItemId === item.id}
                            />
                        ))}
                    </div>

                    <CartSummary
                        itemCount={cart.items.length}
                        total={cart.total}
                        onPurchase={handlePurchase}
                        isCheckingOut={isCheckingOut}
                        isLoggedIn={Boolean(user)}
                    />
                </div>
            )}
        </div>
    );
};

export default Cart;