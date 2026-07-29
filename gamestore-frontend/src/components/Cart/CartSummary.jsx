import { formatCurrency } from "../../utils/formatCurrency";

const CartSummary = ({ itemCount, total, onPurchase }) => {
    return (
        <div className="cart-summary-sidebar">
            <div className="summary-card glass-panel">
                <h2>Resumen de Orden</h2>
                <div className="summary-details">
                    <div className="summary-row">
                        <span>Productos ({itemCount})</span>
                        <span>{formatCurrency(total)}</span>
                    </div>
                    <div className="summary-row">
                        <span>Entrega</span>
                        <span className="free-shipping">Inmediata (Digital)</span>
                    </div>
                    <div className="summary-row total-row">
                        <span>Total:</span>
                        <span className="total-price-highlight">{formatCurrency(total)}</span>
                    </div>
                </div>
                <button
                    className="checkout-btn"
                    onClick={onPurchase}
                >
                    Finalizar Compra
                </button>
            </div>
        </div>
    );
};

export default CartSummary;
