import { formatCurrency } from "../../utils/formatCurrency";

const CartItem = ({ item, onUpdate, onDelete }) => {
    return (
        <div className="cart-item-card glass-panel">
            <div className="cart-item-info">
                <h3>{item.title}</h3>
                <p>{item.platformName}</p>
            </div>

            <div className="cart-item-actions">
                <div className="quantity-selector">
                    <button
                        className="qty-btn"
                        onClick={() => onUpdate(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                    >
                        -
                    </button>
                    <span className="qty-number">{item.quantity}</span>
                    <button
                        className="qty-btn"
                        onClick={() => onUpdate(item.id, item.quantity + 1)}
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
                    onClick={() => onDelete(item.id)}
                >
                    Eliminar
                </button>
            </div>
        </div>
    );
};

export default CartItem;
