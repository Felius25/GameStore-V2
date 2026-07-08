import {
    useEffect,
    useState
}
from "react";

import {
    getCart,
    deleteCartItem,
    updateCartItem
}
from "../../api/cart.api";

import {
    createPurchase
}
from "../../api/purchase.api";

import { formatCurrency } from "../../utils/formatCurrency";

import "./Cart.css";

const Cart = () => {

    const [cart, setCart] =
    useState({
        items: [],
        total: 0
    });

    const loadCart =
    async () => {

        try {

            const data =
            await getCart();

            setCart(data);

        } catch (error) {

            console.error(
                error
            );
        }
    };

    useEffect(() => {

        loadCart();

    }, []);

    const handleDelete =
    async (itemId) => {

        await deleteCartItem(
            itemId
        );

        loadCart();
    };

    const handleUpdate =
    async (
        itemId,
        quantity
    ) => {

        try {

            await updateCartItem(
                itemId,
                quantity
            );

            loadCart();

        } catch (error) {

            console.error(
                error
            );
        }
    };

    const handlePurchase =
    async () => {

        try {

            const paymentResult =
            await createPurchase();

            if (paymentResult === "SUCCESS") {
            setCart({
                items: [],
                total: 0
            });
            alert("¡Compra procesada con éxito!");
        }

        } catch (error) {

            alert(
                error.response?.data?.message ||
                "Error al comprar"
            );

            loadCart(); 
        }
    };

    return (
        <div className="cart-page-container">
            <h1 className="cart-title-main">Mi Carrito</h1>

            {cart.items.length === 0 ? (
                <div className="empty-cart-message glass-panel">
                    <p>Tu carrito está vacío.</p>
                </div>
            ) : (
                <div className="cart-content-layout">

                    <div className="cart-items-list">
                        {cart.items.map((item) => (
                            <div key={item.id} className="cart-item-card glass-panel">
                                <div className="cart-item-info">
                                    <h3>{item.title}</h3>
                                    <p>
                                        {item.platformName}
                                    </p>
                                </div>

                                <div className="cart-item-actions">
                                    <div className="quantity-selector">
                                        <button
                                            className="qty-btn"
                                            onClick={() =>
                                                handleUpdate(
                                                    item.id,
                                                    item.quantity - 1
                                                )
                                            }
                                            disabled={item.quantity <= 1}
                                        >
                                            -
                                        </button>
                                        <span className="qty-number">{item.quantity}</span>
                                        <button
                                            className="qty-btn"
                                            onClick={() =>
                                                handleUpdate(
                                                    item.id,
                                                    item.quantity + 1
                                                )
                                            }
                                        >
                                            +
                                        </button>
                                    </div>

                                    <div className="cart-item-subtotal">
                                        <span className="subtotal-label">Subtotal:</span>
                                        <span className="subtotal-price">{formatCurrency(item.subtotal)}</span>
                                    </div>

                                    <button
                                        className="remove-btn danger-btn"
                                        onClick={() => handleDelete(item.id)}
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Right Column: Order Summary Panel */}
                    <div className="cart-summary-sidebar">
                        <div className="summary-card glass-panel">
                            <h2>Resumen de Orden</h2>
                            <div className="summary-details">
                                <div className="summary-row">
                                    <span>Productos ({cart.items.length})</span>
                                    <span>{formatCurrency(cart.total)}</span>
                                </div>
                                <div className="summary-row">
                                    <span>Entrega</span>
                                    <span className="free-shipping">Inmediata (Digital)</span>
                                </div>
                                <div className="summary-row total-row">
                                    <span>Total:</span>
                                    <span className="total-price-highlight">{formatCurrency(cart.total)}</span>
                                </div>
                            </div>
                            <button
                                className="checkout-btn"
                                onClick={handlePurchase}
                            >
                                Finalizar Compra
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Cart;