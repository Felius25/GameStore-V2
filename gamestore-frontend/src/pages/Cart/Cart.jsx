import { useEffect, useState } from "react";
import { getCart, deleteCartItem, updateCartItem } from "../../api/cart.api";
import { createPurchase } from "../../api/purchase.api";
import { useAlert } from "../../context/AlertContext";
import CartItem from "../../components/Cart/CartItem";
import CartSummary from "../../components/Cart/CartSummary";
import "./Cart.css";

const Cart = () => {
    const { success: notifySuccess, error: notifyError } = useAlert();
    const [cart, setCart] = useState({
        items: [],
        total: 0
    });

    const loadCart = async () => {
        try {
            const data = await getCart();
            setCart(data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        loadCart();
    }, []);

    const handleDelete = async (itemId) => {
        await deleteCartItem(itemId);
        notifySuccess("Producto eliminado del carrito", "Carrito Actualizado");
        loadCart();
    };

    const handleUpdate = async (itemId, quantity) => {
        try {
            await updateCartItem(itemId, quantity);
            loadCart();
        } catch (error) {
            console.error(error);
            notifyError("No se pudo actualizar la cantidad", "Error");
        }
    };

    const handlePurchase = async () => {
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
            notifyError(
                error.response?.data?.message ||
                "Error al procesar la compra",
                "Fallo al Comprar"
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
                            <CartItem
                                key={item.id}
                                item={item}
                                onUpdate={handleUpdate}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>

                    <CartSummary
                        itemCount={cart.items.length}
                        total={cart.total}
                        onPurchase={handlePurchase}
                    />
                </div>
            )}
        </div>
    );
};

export default Cart;