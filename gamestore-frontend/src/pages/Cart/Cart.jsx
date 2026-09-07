import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCart, deleteCartItem, updateCartItem } from "../../api/cart.api";
import { createPurchase } from "../../api/purchase.api";
import { useAlert } from "../../context/AlertContext";
import CartItem from "../../components/Cart/CartItem";
import CartSummary from "../../components/Cart/CartSummary";
import { FaGamepad, FaArrowLeft, FaShoppingCart } from "react-icons/fa";
import "./Cart.css";

const Cart = () => {
    const { success: notifySuccess, error: notifyError } = useAlert();
    const [cart, setCart] = useState({
        items: [],
        total: 0
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [updatingItemId, setUpdatingItemId] = useState(null);

    const loadCart = async (showLoading = false) => {
        if (showLoading) setIsLoading(true);
        try {
            const data = await getCart();
            setCart(data || { items: [], total: 0 });
        } catch (error) {
            console.error("Error al cargar carrito:", error);
            notifyError("No se pudo cargar tu carrito", "Error");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadCart(true);
    }, []);

    const handleDelete = async (itemId) => {
        try {
            await deleteCartItem(itemId);
            notifySuccess("Producto eliminado del carrito", "Carrito Actualizado");
            await loadCart();
        } catch (error) {
            console.error(error);
            notifyError("No se pudo eliminar el producto", "Error");
        }
    };

    const handleUpdate = async (itemId, quantity) => {
        if (quantity < 1) return;
        setUpdatingItemId(itemId);
        try {
            await updateCartItem(itemId, quantity);
            await loadCart();
        } catch (error) {
            console.error(error);
            notifyError(
                error.response?.data?.message || "No se pudo actualizar la cantidad",
                "Error"
            );
        } finally {
            setUpdatingItemId(null);
        }
    };

    const handlePurchase = async () => {
        setIsCheckingOut(true);
        try {
            const paymentResult = await createPurchase();
            if (paymentResult === "SUCCESS") {
                setCart({
                    items: [],
                    total: 0
                });
                notifySuccess("¡Tu orden ha sido procesada con éxito!", "¡Compra Exitosa!");
            }
        } catch (error) {
            console.error(error);
            notifyError(
                error.response?.data?.message ||
                "Error al procesar la compra",
                "Fallo al Comprar"
            );
            await loadCart();
        } finally {
            setIsCheckingOut(false);
        }
    };

    const totalQuantity = cart.items.reduce((sum, item) => sum + (item.quantity || 1), 0);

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
                    />
                </div>
            )}
        </div>
    );
};

export default Cart;