/**
 * @file CartSummary.jsx
 * @description Panel lateral de resumen del pedido dentro de la vista del carrito.
 * Presenta el conteo de artículos, total a pagar, botón principal de checkout
 * y distintivos de seguridad de pago.
 */

import { formatCurrency } from "../../utils/formatCurrency";
import { FaShieldAlt, FaBolt, FaLock } from "react-icons/fa";

/**
 * Muestra el resumen financiero del carrito y gestiona la acción de iniciar el pago.
 *
 * @param {Object} props
 * @param {number} props.itemCount - Cantidad total de ítems en el carrito.
 * @param {number} props.total - Monto total acumulado del pedido.
 * @param {Function} props.onPurchase - Callback que inicia el flujo de compra o redirige al login.
 * @param {boolean} [props.isCheckingOut=false] - Indica si se está procesando la orden actualmente.
 * @param {boolean} [props.isLoggedIn=true] - Indica si el usuario tiene sesión iniciada.
 * @returns {JSX.Element}
 */
const CartSummary = ({ itemCount, total, onPurchase, isCheckingOut = false, isLoggedIn = true }) => {
    return (
        <aside className="cart-summary-sidebar">
            <div className="summary-card glass-panel">
                <div className="summary-header">
                    <h2>Resumen del Pedido</h2>
                    <span className="items-count-badge">{itemCount} {itemCount === 1 ? "ítem" : "ítems"}</span>
                </div>

                {/* Desglose de subtotal, entrega digital, impuestos y total */}
                <div className="summary-details">
                    <div className="summary-row">
                        <span className="summary-label">Subtotal</span>
                        <span className="summary-val">{formatCurrency(total)}</span>
                    </div>

                    <div className="summary-row">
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

                {/* Botón de checkout con estado dinámico según procesamiento y autenticación */}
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
                    ) : !isLoggedIn ? (
                        <>
                            <FaLock className="checkout-lock-icon" />
                            <span>Iniciar Sesión para Comprar</span>
                        </>
                    ) : (
                        <>
                            <FaLock className="checkout-lock-icon" />
                            <span>Proceder al Pago</span>
                        </>
                    )}
                </button>

                {/* Aviso informativo para usuarios invitados sin sesión */}
                {!isLoggedIn && (
                    <p className="summary-guest-hint" style={{ marginTop: '12px', fontSize: '0.85rem', color: '#94a3b8', textAlign: 'center', lineHeight: '1.4' }}>
                        🔒 Inicia sesión o regístrate para procesar tu orden y recibir tus licencias.
                    </p>
                )}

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
