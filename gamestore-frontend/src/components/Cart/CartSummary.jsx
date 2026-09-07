import { formatCurrency } from "../../utils/formatCurrency";
import { FaShieldAlt, FaBolt, FaLock } from "react-icons/fa";

const CartSummary = ({ itemCount, total, onPurchase, isCheckingOut = false }) => {
    return (
        <aside className="cart-summary-sidebar">
            <div className="summary-card glass-panel">
                <div className="summary-header">
                    <h2>Resumen del Pedido</h2>
                    <span className="items-count-badge">{itemCount} {itemCount === 1 ? "ítem" : "ítems"}</span>
                </div>

                <div className="summary-details">
                    <div className="summary-row">
                        <span className="summary-label">Subtotal</span>
                        <span className="summary-val">{formatCurrency(total)}</span>
                    </div>

                    <div className="summary-row">
                        <span className="summary-label">Entrega</span>
                        <span className="free-shipping">
                            <FaBolt className="bolt-icon" /> Inmediata (Digital)
                        </span>
                    </div>

                    <div className="summary-row">
                        <span className="summary-label">Impuestos (IVA)</span>
                        <span className="summary-val-muted">Incluido</span>
                    </div>

                    <div className="summary-row total-row">
                        <span className="total-label">Total a pagar:</span>
                        <span className="total-price-highlight">{formatCurrency(total)}</span>
                    </div>
                </div>

                <button
                    type="button"
                    className="checkout-btn"
                    onClick={onPurchase}
                    disabled={isCheckingOut || itemCount === 0}
                >
                    {isCheckingOut ? (
                        <>
                            <span className="btn-spinner"></span>
                            <span>Procesando orden...</span>
                        </>
                    ) : (
                        <>
                            <FaLock className="checkout-lock-icon" />
                            <span>Proceder al Pago</span>
                        </>
                    )}
                </button>

                {/* Sellos de confianza y seguridad gamer */}
                <div className="summary-trust-badges">
                    <div className="trust-badge-item">
                        <FaShieldAlt className="trust-icon" />
                        <span>Transacción 100% Protegida por Wompi</span>
                    </div>
                    <div className="trust-badge-item">
                        <FaBolt className="trust-icon" />
                        <span>Entrega y activación instantánea</span>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default CartSummary;
